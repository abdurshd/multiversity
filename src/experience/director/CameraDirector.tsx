import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useStreetBeat } from '../walk/streets';
import { useExperience } from '../store';
import type { CameraShot, CastPlacement, Vec3 } from '../types';
import { useTimurNavigation } from '../ui/timurNavigation';
import { simRef } from '../battle/BattleView';
import { useBattleHud, type BattleState } from '../battle/battleSim';
import { fieldFov, fieldShot, type Vantage } from './fieldShot';
import { bestVantage } from './vantage';
import { cutIn, overture, touched, triumph } from './fieldMoves';
import { battleDeployment } from '../battle/deployment';
import { walkShot } from './walkShot';
import { shake } from './shake';
import { clearLens, clearTraffic, clearWay, surveyStreet, type Clearance } from '../walk/clearance';
import { walker } from '../walk/walkState';
import { useSettled } from '../walk/leisure';
import { useLeisure } from '../walk/pastimes';
import { captain, layOut } from '../battle/leadership';
import { overBarrel } from '../battle/Gunner';
import { FIELD_METRE } from '../battle/scale';
import { cut, shotOf } from './cut';
import { TalkCamera, useTalk } from './talk';
import { DecisionCamera } from './decision';
import { useVerdict } from './verdict';

const UPWARD = new THREE.Vector3(0, 1, 0);
const v = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);


/** The hand that holds the lens: it breathes at rest and takes up the beat of the steps at a run. */
const sway = { beat: 0, run: 0 };
function breathe(camera: THREE.PerspectiveCamera, now: number, pace: number, dt: number) {
    sway.run += (Math.min(1.6, pace) - sway.run) * (1 - Math.exp(-dt * 3));
    sway.beat += dt * (6 + sway.run * 4.2);
    const run = Math.max(0, sway.run - .25), rest = 1 - Math.min(1, sway.run);
    camera.rotateX(Math.sin(now * .62) * .0021 * rest + Math.sin(sway.beat * 2) * .0013 * run);
    camera.rotateY(Math.sin(now * .43 + 1) * .0026 * rest + Math.sin(sway.beat) * .0011 * run);
    camera.rotateZ(Math.sin(sway.beat) * .0014 * run);
}

/** Smooth ease-in-out for cinematic glides. */
const ease = (t: number) => t * t * (3 - 2 * t);

interface CompiledShot {
    pos: THREE.CatmullRomCurve3;
    look: THREE.CatmullRomCurve3;
    duration: number;
    fov: number;
}

function compileShots(shots: CameraShot[], baseFov: number): CompiledShot[] {
    return shots.map((s) => ({
        pos: new THREE.CatmullRomCurve3(
            (s.path.length > 1 ? s.path : [...s.path, ...s.path]).map(v)
        ),
        look: new THREE.CatmullRomCurve3(
            (s.lookPath.length > 1 ? s.lookPath : [...s.lookPath, ...s.lookPath]).map(v)
        ),
        duration: s.duration,
        fov: s.fov ?? baseFov,
    }));
}

const interiorBeats = new Set([
    'council-choice', 'heir-choice', 'otrar-choice', 'declaration-choice', 'convention-choice', 'london-talks',
    'kings-trial', 'brumaire-choice', 'emancipation-choice', 'cabinet-1940', 'munich-choice', 'nuke-choice',
    'crisis-choice', 'trains-choice', 'terms-choice', 'zimmermann-choice', 'armistice-choice', 'battle-of-britain',
]);
const interiorEnvironments = new Set([
    'assembly-1825', 'winter-palace-1825', 'fortress-1826', 'irkutsk-1827', 'smolny-1917', 'telegraph-1917', 'tauride-1918', 'union-hall-1991', 'viskuli-hall-1991', 'versailles', 'compiegne', 'southwick-1944', 'fords-theatre', 'coach-house-1791', 'sleeping-car-1861',
    'munich-court-1924', 'reich-office-1933', 'wolfsschanze-1944', 'white-house-1962', 'serpukhov-1983', 'b59-1962', 'burgerbrau-1939', 'moscow-1950', 'washington-1950',
    'ai-control', 'ai-datacenter', 'ai-cellar', 'covid-hospital', 'covid-ward', 'covid-depot', 'covid-flat',
]);

function fitCast(position: THREE.Vector3, target: THREE.Vector3, cast: CastPlacement[], aspect: number, fov: number) {
    const center = new THREE.Vector3();
    for (const actor of cast) center.add(v(actor.position));
    center.divideScalar(cast.length);
    const offset = position.clone().sub(target);
    const distance = Math.max(1, offset.length());
    const height = Math.min(4.5, distance * 0.23);
    center.y += height;
    if (center.distanceTo(target) >= distance * 0.7) return;
    const right = new THREE.Vector3(offset.z, 0, -offset.x).normalize();
    const halfWidth = cast.reduce((width, actor) =>
        Math.max(width, Math.abs(v(actor.position).sub(center).dot(right)) + height * 0.7), 0);
    const viewWidth = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * aspect;
    target.lerp(center, 0.78);
    position.copy(target).addScaledVector(offset, THREE.MathUtils.clamp(halfWidth / (viewWidth * distance * 0.78), 1, 2.15));
}

/**
 * Owns the camera. Cinematic beats fly the camera along splines; interactive
 * beats hand control to constrained OrbitControls; transitions are blended.
 */
export function CameraDirector({ ready }: { ready: boolean }) {
    const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
    const beat = useStreetBeat();
    const phase = useExperience((s) => s.phase);
    const aiming = useBattleHud((s) => s.targeting === 'strike');
    const briefing = useBattleHud((s) => s.intro);
    const afoot = useBattleHud((s) => s.ground);
    const chapter = useExperience((s) => s.script?.chapterId);
    const timur = chapter === 'timur-legacy';
    const opening = useExperience((s) => s.script?.beats[s.script.startBeat]);
    const previous = useExperience((s) => s.script?.beats[s.previousBeatId]);
    const endingShot = useExperience((s) => s.ending?.camera);
    const narrationIndex = useExperience((s) => s.narrationIndex);
    const battleRunKey = useExperience((s) => s.battleRunKey);
    const command = useTimurNavigation((s) => s.command);
    const revision = useTimurNavigation((s) => s.revision);
    const size = useThree((s) => s.size);
    const consumedRevision = useRef(revision);
    const transition = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
    const activeHotspotId = useExperience((s) => s.activeHotspotId);

    const landmark = useMemo(() => {
        if (beat?.kind !== 'explore' || !beat.walk || !activeHotspotId) return null;
        const palace = beat.environment === 'seoul-1945' && activeHotspotId === 'gate';
        const spot = beat.hotspots.find(item => item.id === activeHotspotId), shot = spot?.closeUp;
        if (!timur && !palace && !spot?.glasses) return null;
        if (!shot?.path.length || !shot.lookPath.length) return null;
        return { position: v(shot.path[0]), target: v(shot.lookPath[0]), glasses: spot?.glasses ? shot.fov ?? 14 : 0 };
    }, [activeHotspotId, beat, timur]);
    const returnBoom = useRef<THREE.Vector3 | null>(null);
    const controlsRef = useRef<OrbitControlsImpl | null>(null);
    const clockRef = useRef(0);
    const shotPosition = useRef(new THREE.Vector3());
    const shotTarget = useRef(new THREE.Vector3());
    const lookRef = useRef(new THREE.Vector3());
    const framed = useRef(false);

    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const shot = useRef<ReturnType<typeof fieldShot> | null>(null);
    const lastSample = useRef(-1);
    /** Where the fight is watched from, on a plan of the buildings and trees around it. */
    const watch = useRef<{ sim: BattleState; map: Clearance; at: number; surveys: number; from: Vantage } | null>(null);
    const wasChoosing = useRef(false);
    /** When the day was decided, and whether a cut has just ended. */
    const outcomeAt = useRef(0), cutOver = useRef(false);
    const aspect = size.width / Math.max(1, size.height);
    const portrait = size.width < 768 && size.width < size.height;

    const cinematic = phase === 'cinematic' && beat?.kind === 'cinematic';
    const walking = beat?.kind === 'explore' && !!beat.walk;
    const arrivalTime = useRef(0);
    /** Where the lens stands as the last picture opens, seen from what it looks at once it drifts. */
    const farewell = useRef(new THREE.Vector3());
    const decided = useVerdict((s) => !!s.taken);
    const followTarget = useRef(new THREE.Vector3());
    const scene = useThree((s) => s.scene);
    const boom = useRef({ free: 1, held: false, full: new THREE.Vector3() });
    const dragging = useRef(false);
    /** The step down from the hill to the commander: where the lens came from, and how far it has got. */
    const descent = useRef({ t: 0, landed: false, fov: 38, eye: new THREE.Vector3(), aim: new THREE.Vector3() });
    const pressed = useRef(false);
    /** How far the lens looks ahead of the walker, and the turn that takes it out from behind a wall. */
    const lead = useRef(new THREE.Vector3());
    const dodge = useRef({ turn: 0, wait: 0 });
    /** Seconds since the player last turned the view by hand. */
    const handsOff = useRef(9);
    const field = beat?.kind === 'battle' ? battleDeployment(beat) : null;
    const interior = beat && (beat.kind === 'explore' || beat.kind === 'choice')
        && (interiorEnvironments.has(beat.environment) || interiorBeats.has(beat.id))
        // an aisle or a small room is walked with the lens at the shoulder: from further back it would stand on the roof
        && !(beat.kind === 'explore' && (beat.environment === 'sleeping-car-1861' || beat.environment === 'covid-flat'));
    const siege = field?.objective.terrain === 'wall' || beat?.kind === 'battle' && beat.environment === 'yorktown';
    const directedEnding = beat?.kind === 'ending' && !beat.camera && !endingShot && (timur || chapter === 'korea-destiny');

    const compiled = useMemo<CompiledShot[]>(() => {
        if (beat?.kind === 'cinematic') return compileShots(beat.shots, 50);
        return [];
    }, [beat]);

    const overview = useMemo<ReturnType<typeof walkShot> | { position: THREE.Vector3; target: THREE.Vector3 } | null>(() => {
        if (beat?.kind === 'explore' && beat.walk) {
            return walkShot(beat, beat.walk, portrait, !!interior);
        }
        if (beat?.kind === 'explore' || beat?.kind === 'choice') {
            const position = v(beat.camera.position);
            const target = v(beat.camera.target);
            if (portrait && beat.kind === 'choice' && beat.cast?.length) {
                fitCast(position, target, beat.cast, size.width / size.height, 63);
            }
            return { position, target };
        }
        return field ? fieldShot(field, aspect, false) : null;
    }, [aspect, beat, field, interior, portrait, size.width, size.height]);
    const orbitLimit = useMemo(() => {
        if (field || !overview || !(interior || siege)) return undefined;
        const offset = overview.position.clone().sub(overview.target);
        const angle = Math.atan2(offset.x, offset.z);
        const radius = offset.length();
        const polar = Math.atan2(Math.hypot(offset.x, offset.z), offset.y);
        return {
            minAzimuth: angle - (siege ? 0.59 : 0.35),
            maxAzimuth: angle + (siege ? 0.59 : 0.35),
            minDistance: radius * (siege ? 0.51 : 0.74),
            maxDistance: radius * (siege ? 1.25 : 1.20),
            minPolar: Math.max(0.15, polar - (siege ? 0.35 : 0.21)),
            maxPolar: Math.min(Math.PI * 0.49, polar + (siege ? 0.24 : 0.17)),
        };
    }, [field, interior, overview, siege]);

    // A small vertical lens shift keeps the subject above the controls without
    // pointing the orbit at a different location.
    useLayoutEffect(() => {
        if (!size.width || !size.height || directedEnding) return;
        if (phase === 'ending') {
            camera.setViewOffset(size.width, size.height, portrait ? 0 : size.width * 0.12, portrait ? size.height * 0.24 : 0, size.width, size.height);
            return;
        }
        const shift = phase === 'choice' ? 0.16 : phase === 'battle' ? (briefing ? 0.19 : 0.055) : phase === 'cinematic' ? 0.075 : 0.07;
        if (phase === 'battle' || walking) camera.clearViewOffset();
        else if (portrait) camera.setViewOffset(size.width, size.height, 0, size.height * shift, size.width, size.height);
        else camera.clearViewOffset();
    }, [walking, briefing, camera, directedEnding, phase, portrait, size.height, size.width]);

    /** Moves the picture up, as a share of its height, so that the panel with an order's choices does not lie over the commander. */
    const lift = useRef(0);
    const raise = (to: number, dt: number) => {
        if (lift.current === to) return;
        lift.current += (to - lift.current) * (reduced ? 1 : 1 - Math.exp(-dt * 6));
        if (Math.abs(lift.current - to) < .002) lift.current = to;
        if (lift.current) camera.setViewOffset(size.width, size.height, 0, lift.current * size.height, size.width, size.height);
        else camera.clearViewOffset();
    };

    // Reset clocks on beat change; aim orbit camera for interactive beats.
    useLayoutEffect(() => {
        clockRef.current = 0;
        boom.current.held = false;
        boom.current.free = 1;
        transition.current = null;
        returnBoom.current = null;
        if (field) useBattleHud.setState({ manualView: false });
        lastSample.current = -1;
        shot.current = null;
        if (!beat) return;
        if (beat.kind === 'ending') {
            if (directedEnding) return;
            const shot = previous?.kind === 'cinematic' ? previous.shots[previous.shots.length - 1]
                : !framed.current && opening?.kind === 'cinematic' ? opening.shots[0] : undefined;
            const authored = beat.camera ?? endingShot ?? (shot && {
                position: shot.path[shot.path.length - 1],
                target: shot.lookPath[shot.lookPath.length - 1],
                fov: shot.fov,
            });
            if (authored) {
                camera.position.copy(v(authored.position));
                lookRef.current.copy(v(authored.target));
            }
            const fov = authored?.fov ?? 50;
            camera.fov = portrait ? Math.max(fov, 64) : fov;
            if (portrait && !beat.camera && !endingShot && previous && 'cast' in previous && previous.cast?.length) {
                fitCast(camera.position, lookRef.current, previous.cast, size.width / size.height, camera.fov);
            }
            controlsRef.current?.target.copy(lookRef.current);
            camera.lookAt(lookRef.current);
            camera.updateProjectionMatrix();
            framed.current = !!authored;
            farewell.current.copy(camera.position);
            return;
        }
        framed.current = true;
        arrivalTime.current = reduced ? 4 : 0;
        if (overview && 'start' in overview && !reduced) {
            camera.position.copy(overview.start);
            lookRef.current.copy(overview.look);
            controlsRef.current?.target.copy(overview.look);
        } else if (overview) {
            camera.position.copy(overview.position);
            lookRef.current.copy(overview.target);
            controlsRef.current?.target.copy(overview.target);
        } else if (beat.kind === 'cinematic' && compiled.length) {
            camera.position.copy(compiled[0].pos.points[0]);
            lookRef.current.copy(compiled[0].look.points[0]);
        }
        camera.lookAt(lookRef.current);
        const baseFov = compiled[0]?.fov ?? 50;
        camera.fov = overview && 'start' in overview ? (reduced ? overview.fov : overview.lens) : field ? fieldFov(aspect) : portrait ? Math.max(baseFov, 63) : baseFov;
        camera.updateProjectionMatrix();
    }, [reduced, aspect, field, battleRunKey, beat, endingShot, camera, compiled, directedEnding, opening, overview, portrait, previous, size.width, size.height]);

    useLayoutEffect(() => {
        clockRef.current = 0;
    }, [narrationIndex]);

    useEffect(() => {
        if (beat?.kind !== 'explore' || !overview || beat.walk) return;
        if (!activeHotspotId) {
            transition.current = overview;
            return;
        }

        const hotspot = beat.hotspots.find((item) => item.id === activeHotspotId);
        if (!hotspot) return;
        const shot = hotspot.closeUp;
        if (shot?.path.length && shot.lookPath.length) {
            transition.current = {
                position: v(shot.path[shot.path.length - 1]),
                target: v(shot.lookPath[shot.lookPath.length - 1]),
            };
        } else {
            const target = v(hotspot.position);
            target.y += 2;
            const offset = overview.position.clone().sub(overview.target);
            offset.setLength(THREE.MathUtils.clamp(offset.length() * 0.67, 28, 85));
            transition.current = { position: target.clone().add(offset), target };
        }
    }, [activeHotspotId, beat, overview]);

    // while a decision is weighed and taken, the camera answers to it
    const decision = useRef<DecisionCamera | null>(null);
    useEffect(() => {
        if (beat?.kind !== 'choice' || !overview) return;
        const mine = decision.current = new DecisionCamera(beat, overview, portrait, reduced, scene);
        return () => { mine.leave(); decision.current = null; };
    }, [beat, overview, portrait, reduced, scene]);

    // whoever is spoken to on a walk is looked at over the player's shoulder
    const talk = useRef<TalkCamera | null>(null);
    const talking = useTalk(s => s.on);
    useEffect(() => {
        if (!walking) return;
        const mine = talk.current = new TalkCamera(scene, reduced, portrait);
        return () => { mine.leave(); talk.current = null; };
    }, [walking, beat, portrait, reduced, scene]);

    // Opt-in touch controls for the Timur slice. Requests move the camera only,
    // preserving visited landmarks, effects, and narrative progress.
    useEffect(() => {
        if (revision === consumedRevision.current) return;
        consumedRevision.current = revision;
        if (!timur || beat?.kind !== 'explore') return;
        const controls = controlsRef.current;
        if (!controls) return;
        if (command === 'overview') {
            transition.current = { position: v(beat.camera.position), target: v(beat.camera.target) };
        } else if (command === 'in' || command === 'out') {
            const offset = camera.position.clone().sub(controls.target);
            offset.setLength(THREE.MathUtils.clamp(offset.length() * (command === 'in' ? 0.75 : 1.33), 10, 120));
            transition.current = { position: controls.target.clone().add(offset), target: controls.target.clone() };
        }
    }, [revision, command, timur, beat, camera]);

    // Before the orbit controls read the camera again, put it back at the distance the player chose.
    useFrame(() => {
        if (!boom.current.held) return;
        boom.current.held = false;
        camera.position.copy(boom.current.full);
    }, -2);

    useFrame(({ clock }, delta) => {
        const dt = Number.isFinite(delta) ? THREE.MathUtils.clamp(delta, 0, 0.25) : 0;

        // behind the last page the picture stays alive: a slow drift towards what is left
        if (beat?.kind === 'ending' && !directedEnding && framed.current) {
            if (!ready || reduced || cut.closed) return;
            if (!clockRef.current) {
                // some sets frame their own last picture
                if (camera.position.distanceToSquared(farewell.current) > 1e-4) { framed.current = false; return; }
                farewell.current.sub(lookRef.current);
            }
            clockRef.current += dt;
            const near = 1 - .09 * (1 - Math.exp(-clockRef.current / 22));
            shotPosition.current.copy(farewell.current).multiplyScalar(near).applyAxisAngle(UPWARD, .075 * Math.sin(clockRef.current * .055));
            camera.position.copy(lookRef.current).add(shotPosition.current);
            camera.lookAt(lookRef.current);
            return;
        }

        if (cinematic && compiled.length > 0) {
            if (!ready || cut.closed) return;
            const lineCount = Math.max(1, beat.narration.length);
            const shotCount = compiled.length;
            const moreShots = shotCount > lineCount;
            const index = shotOf(shotCount, lineCount, narrationIndex);
            const shot = compiled[index];
            const firstLine = moreShots ? narrationIndex : Math.ceil(index * lineCount / shotCount);
            const linesInShot = moreShots ? 1 : Math.ceil((index + 1) * lineCount / shotCount) - firstLine;
            const duration = Math.max(0.01, shot.duration) / linesInShot;
            clockRef.current = reduced ? duration * .5 : Math.min(duration, clockRef.current + dt);
            const progress = ease((narrationIndex - firstLine + clockRef.current / duration) / linesInShot);
            shot.pos.getPoint(progress, shotPosition.current);
            shot.look.getPoint(progress, shotTarget.current);
            const alpha = reduced || cut.snap ? 1 : 1 - Math.exp(-dt * 4);
            cut.snap = false;
            camera.position.lerp(shotPosition.current, alpha);
            lookRef.current.lerp(shotTarget.current, alpha);
            if (camera.position.distanceToSquared(lookRef.current) > 0.001) camera.lookAt(lookRef.current);
            const fov = portrait ? Math.max(shot.fov, 63) : shot.fov;
            if (Math.abs(camera.fov - fov) > 0.1) {
                camera.fov = THREE.MathUtils.lerp(camera.fov, fov, alpha);
                camera.updateProjectionMatrix();
            }
            return;
        }

        const controls = controlsRef.current;
        if (decision.current) {
            if (controls && ready && !cut.closed) decision.current.update(dt, camera, controls.target);
            return;
        }
        if (controls && field && useBattleHud.getState().ground && simRef.state?.leader) {
            const laid = overBarrel(simRef.state);
            if (laid) {
                // over the barrel of the gun he serves himself; when he steps back the lens returns to his shoulder from here
                const k = reduced ? 1 : 1 - Math.exp(-dt * (camera.position.distanceTo(laid.position) > 2 ? 4.5 : 13));
                camera.position.lerp(laid.position, k);
                controls.target.lerp(laid.target, k);
                camera.lookAt(controls.target);
                if (Math.abs(camera.fov - laid.fov) > .05) { camera.fov = THREE.MathUtils.lerp(camera.fov, laid.fov, k); camera.updateProjectionMatrix(); }
                descent.current.landed = false;
                descent.current.t = 0;
                boom.current.free = 1;
                boom.current.held = false;
                raise(useBattleHud.getState().event ? .2 : 0, dt);
                if (!reduced) shake(camera, dt);
                return;
            }
            // behind the commander's shoulder, among his men
            const from = descent.current, height = field.elevation?.(captain.x, captain.z) ?? 0, metre = FIELD_METRE * (captain.mounted ? 1.5 : 1);
            const side = shotPosition.current.copy(camera.position).sub(controls.target).setY(0).normalize();
            const wanted = followTarget.current.set(captain.x + side.z * .5 * metre, height + (captain.mounted ? 2.35 : 1.62) * FIELD_METRE, captain.z - side.x * .5 * metre);
            if (captain.since < .05 || !from.landed && from.t === 0) {
                from.t = 0;
                from.eye.copy(camera.position);
                from.aim.copy(controls.target);
                from.fov = camera.fov;
                from.landed = false;
                handsOff.current = 9;
            }
            if (!from.landed) {
                from.t = Math.min(1, from.t + (reduced ? 1 : dt / 1.05));
                const t = ease(from.t), back = 4.7 * metre;
                shotPosition.current.set(captain.x - Math.sin(captain.heading) * back, height + 1.62 * FIELD_METRE + 1.15 * metre, captain.z - Math.cos(captain.heading) * back);
                controls.target.lerpVectors(from.aim, wanted, t);
                camera.position.lerpVectors(from.eye, shotPosition.current, t);
                camera.position.y = Math.max(camera.position.y, (field.elevation?.(camera.position.x, camera.position.z) ?? 0) + 1.6);
                camera.fov = THREE.MathUtils.lerp(from.fov, portrait ? 66 : 52, t);
                camera.updateProjectionMatrix();
                camera.lookAt(controls.target);
                if (from.t < 1) return;
                from.landed = true;
                boom.current.free = 1;
            }
            const pace = captain.speed / FIELD_METRE;
            handsOff.current = pressed.current ? 0 : handsOff.current + dt;
            if (!reduced && pace > .4 && handsOff.current > 1.1) {
                const back = shotPosition.current.copy(camera.position).sub(controls.target);
                let off = captain.heading + Math.PI - Math.atan2(back.x, back.z);
                off = Math.atan2(Math.sin(off), Math.cos(off));
                if (Math.abs(off) < 2.5) {
                    back.applyAxisAngle(UPWARD, off * (1 - Math.exp(-dt * Math.min(1.5, .35 + pace * .2))));
                    camera.position.copy(controls.target).add(back);
                }
            }
            const lens = (portrait ? 66 : 52) + (reduced ? 0 : Math.min(1, pace / 10) * 11 + (1 - boom.current.free) * 12);
            if (Math.abs(camera.fov - lens) > .05) {
                camera.fov = THREE.MathUtils.lerp(camera.fov, lens, 1 - Math.exp(-dt * 3));
                camera.updateProjectionMatrix();
            }
            const step = wanted.sub(controls.target).multiplyScalar(1 - Math.exp(-dt * 11));
            controls.target.add(step);
            camera.position.add(step);
            controls.update();
            const ground = (field.elevation?.(camera.position.x, camera.position.z) ?? 0) + 1.1;
            if (camera.position.y < ground) { camera.position.y = ground; camera.lookAt(controls.target); }
            const free = captain.plan ? Math.max(.3, clearWay(captain.plan, controls.target, camera.position)) : 1;
            boom.current.free += (free - boom.current.free) * (1 - Math.exp(-dt * (free < boom.current.free ? 14 : 2.2)));
            if (boom.current.free < .995) {
                boom.current.full.copy(camera.position);
                boom.current.held = true;
                camera.position.lerpVectors(controls.target, boom.current.full, boom.current.free);
                camera.lookAt(controls.target);
            }
            raise(useBattleHud.getState().event ? .2 : 0, dt);
            if (!reduced) shake(camera, dt);
            return;
        }
        if (lift.current) raise(0, 9);
        if (descent.current.landed || descent.current.t) {
            // back up the hill
            descent.current.landed = false;
            descent.current.t = 0;
            boom.current.held = false;
            boom.current.free = 1;
            shot.current = null;
        }
        /** The lens of the field, unless a cut has its own. */
        const lensTo = (fov: number, at: number) => {
            if (Math.abs(camera.fov - fov) < .05) return;
            camera.fov = THREE.MathUtils.lerp(camera.fov, fov, at);
            camera.updateProjectionMatrix();
        };
        if (controls && field && useBattleHud.getState().manualView) {
            // Lens framing can aim below the ground. Keep manual zoom above
            // the surface even after panning from the road onto a ridge.
            const p = camera.position;
            const floor = (field.elevation?.(p.x,p.z) ?? 0) + 2.4;
            if (p.y < floor) {
                p.y = floor;
                controls.update();
            }
            lensTo(fieldFov(aspect), reduced ? 1 : 1 - Math.exp(-dt * 3));
            if (!reduced) shake(camera, dt);
            return;
        }
        // while the player aims the picture stands still, once it has come back from a cut or a flight
        const away = !!shot.current && (cutOver.current || camera.position.distanceTo(shot.current.position) > 14);
        if (controls && field && !useBattleHud.getState().manualView && (!aiming || away)) {
            const sim = simRef.state;
            if (!sim || sim.deployment !== field) return;
            const choosing = !!useBattleHud.getState().event;
            if (!shot.current || sim.time - lastSample.current > .15 || choosing !== wasChoosing.current) {
                let post = watch.current;
                if (post?.sim !== sim || post.surveys < 2 && sim.time > 1) {
                    // a second look once everything on the field has loaded
                    const map = surveyStreet(scene, [-110, 110, -110, 110], 2, .08);
                    layOut(sim, surveyStreet(scene, [-110, 110, -110, 110], 0, false, FIELD_METRE), map);
                    post = watch.current = { sim, map, at: -9, surveys: post?.sim === sim ? 2 : 1, from: post?.sim === sim ? post.from : { turn: 0, rise: 0 } };
                }
                // a decision steps back to show the field above the text, so its place is chosen anew
                if (Math.abs(sim.time - post.at) > 2.5 || choosing !== wasChoosing.current) {
                    post.at = sim.time;
                    post.from = bestVantage(post.map, field, aspect, sim, post.from, choosing);
                }
                shot.current = fieldShot(field, aspect, choosing, sim, post.from);
                lastSample.current = sim.time;
                wasChoosing.current = choosing;
            }
            const frame = shot.current, map = watch.current!.map, wide = fieldFov(aspect);
            // the opening flight, a cut into the thick of it, or the cheering men at the end
            if (!reduced && !portrait) {
                const now = performance.now();
                if (sim.outcome && !outcomeAt.current) outcomeAt.current = now;
                if (!sim.outcome) outcomeAt.current = 0;
                const flight = overture(sim, field, map, { ...frame, fov: wide }, briefing, dt);
                const cutting = flight ? null : cutIn(sim, field, map, !briefing && !choosing && !aiming, dt);
                const end = sim.outcome ? triumph(sim, field, map, (now - outcomeAt.current) / 1000) : null;
                const special = flight ?? cutting?.frame ?? end;
                if (special) {
                    // cuts are hard, the flight has its own ease, and the last picture is a slow way down
                    const at = flight || cutting ? 1 : 1 - Math.exp(-dt * 1.5);
                    camera.position.lerp(special.position, at);
                    controls.target.lerp(special.target, at);
                    if (briefing) {
                        const { descentAt } = useBattleHud.getState();
                        if (descentAt) camera.position.y += (1 - ease(THREE.MathUtils.clamp((performance.now() - descentAt - 540) / 1400, 0, 1))) * 190;
                    }
                    lensTo(special.fov, at);
                    camera.lookAt(controls.target);
                    if (cutting) cutOver.current = true;
                    shake(camera, dt);
                    return;
                }
                if (cutOver.current) {
                    // back to the hill with one more cut, not a flight through the ranks
                    cutOver.current = false;
                    camera.position.copy(frame.position);
                    controls.target.copy(frame.target);
                    lensTo(wide, 1);
                }
            }
            const alpha = reduced || briefing ? 1 : 1 - Math.exp(-dt * (choosing ? 7 : sim.time < 12 ? 2.2 : 1.25));
            lensTo(wide, reduced || briefing ? 1 : 1 - Math.exp(-dt * 3));
            controls.target.lerp(frame.target, alpha);
            const surge = sim.abilities.charge.active > 0;
            const volley = sim.units.some(u => sim.time - u.lastAttack < .2);
            // the lens closes in while a line gives way, and leans towards a company on the march
            const breaking = sim.routTimer > 0 && !sim.outcome;
            const push = reduced || choosing ? 0 : breaking ? .2 : sim.outcome ? .12 : surge ? .12 : volley ? .05 : 0;
            shotPosition.current.copy(frame.position).lerp(frame.target, push);
            const march = reduced || choosing ? undefined : sim.marches.find(m => m && m.t < 3.2);
            if (march) {
                const lean = Math.sin(march.t / 3.2 * Math.PI) * .3;
                followTarget.current.set(march.x, field.elevation?.(march.x, march.z) ?? 0, march.z).sub(frame.target).multiplyScalar(lean);
                shotPosition.current.add(followTarget.current);
                controls.target.addScaledVector(followTarget.current, alpha);
            }
            const descentAt = useBattleHud.getState().descentAt;
            if (briefing && descentAt && !reduced) {
                const remaining = 1 - ease(THREE.MathUtils.clamp((performance.now() - descentAt - 540) / 1400, 0, 1));
                shotPosition.current.lerp(frame.target, remaining * .72);
                shotPosition.current.y += remaining * 226;
            }
            camera.position.lerp(shotPosition.current, alpha);
            controls.update();
            if (!reduced) shake(camera, dt);
            return;
        }
        if (controls && walker.active && beat?.kind === 'explore' && overview && 'start' in overview) {
            // follow the player: move camera and orbit centre by the same step, so a manual orbit is kept
            const wanted = followTarget.current.copy(walker.position);
            wanted.add(overview.aim);
            // whoever has sat down is watched for a while from farther off, by a lens that drifts
            const rest = useSettled.getState().down ? useLeisure.getState().on?.kind : undefined, still = rest === 'bench' || rest === 'fire';
            if (still) wanted.y -= walker.metre * (rest === 'bench' ? .55 : .1);
            if (!interior && !reduced) {
                const ahead = Math.min(1.3, walker.pace) * walker.metre * .85;
                shotPosition.current.set(Math.sin(walker.heading) * ahead, 0, Math.cos(walker.heading) * ahead);
                wanted.add(lead.current.lerp(shotPosition.current, 1 - Math.exp(-dt * 1.7)));
            }
            if (!landmark && !returnBoom.current && talk.current?.update(dt, camera, controls.target, { home: wanted, lens: overview.fov, free: boom.current.free, things: !timur })) {
                arrivalTime.current = 4;
                handsOff.current = 9;
                return;
            }
            // Show the actual building when a stop is only a vantage point.
            // Retain the player's chosen orbit for the walk back.
            if (landmark || returnBoom.current) {
                if (!returnBoom.current) returnBoom.current = camera.position.clone().sub(controls.target);
                arrivalTime.current = 4;
                const eye = landmark?.position ?? shotPosition.current.copy(wanted).add(returnBoom.current);
                const aim = landmark?.target ?? wanted;
                const blend = reduced ? 1 : 1 - Math.exp(-dt * 7);
                if (landmark?.glasses) {
                    // the eye goes to the glass at once, and the hand is never quite still
                    clockRef.current += dt;
                    controls.target.copy(aim);
                    if (!reduced) controls.target.add(shotTarget.current.set(Math.sin(clockRef.current * .7) * 1.6, Math.sin(clockRef.current * 1.1) * .5, 0));
                    camera.position.copy(eye);
                    camera.fov = landmark.glasses;
                    camera.lookAt(controls.target);
                    camera.updateProjectionMatrix();
                    return;
                }
                if (camera.fov < 30) {
                    camera.position.copy(eye);
                    controls.target.copy(aim);
                    camera.fov = overview.fov;
                    camera.updateProjectionMatrix();
                }
                controls.target.lerp(aim, blend);
                camera.position.lerp(eye, blend);
                controls.update();
                if (!landmark && controls.target.distanceToSquared(aim) < .001) returnBoom.current = null;
                return;
            }
            // Set the shot after OrbitControls updates. The establishing radius can
            // exceed the manual zoom limit, particularly at Westminster.
            if (arrivalTime.current < 4) {
                if (ready && !cut.closed) arrivalTime.current += dt * (walker.goal ? 3 : 1);
                const t = ease(THREE.MathUtils.clamp((arrivalTime.current - 1.45) / 2.55, 0, 1));
                controls.target.lerpVectors(overview.look, wanted, t);
                // it lands on this side of the wall behind the walker, not in it
                const seat = shotPosition.current.copy(wanted).add(overview.boom), open = !interior && walker.plan ? Math.max(.16, clearLens(walker.plan, wanted, seat, walker.metre * .42)) : 1;
                if (t === 1 && open < .995) {
                    boom.current.free = open;
                    boom.current.full.copy(seat);
                    boom.current.held = true;
                }
                camera.position.copy(wanted).addScaledVector(overview.boom, open).lerp(overview.start, 1 - t);
                camera.lookAt(controls.target);
                camera.fov = THREE.MathUtils.lerp(overview.lens, overview.fov, t);
                camera.updateProjectionMatrix();
                return;
            }
            const open = activeHotspotId && beat.hotspots.find((item) => item.id === activeHotspotId);
            // It swings round behind the walker's shoulder, unless the player holds the view or walks towards the lens.
            handsOff.current = dragging.current ? 0 : handsOff.current + dt;
            const narrow = beat.environment === 'sleeping-car-1861', plan = interior || narrow ? null : walker.plan, wide = walker.metre * .42;
            const back = shotPosition.current.copy(camera.position).sub(controls.target);
            // out from behind a wall: the lens goes round to the nearest side with a view
            const out = dodge.current;
            if (plan && !open && !reduced && handsOff.current > .9) {
                out.wait -= dt;
                if (out.wait < 0) {
                    out.wait = .3;
                    out.turn = 0;
                    let best = clearLens(plan, controls.target, camera.position, wide);
                    if (best < .72) for (const turn of [.35, -.35, .7, -.7, 1.1, -1.1, 1.5, -1.5]) {
                        const free = clearLens(plan, controls.target, lookRef.current.copy(back).applyAxisAngle(UPWARD, turn).add(controls.target), wide) - Math.abs(turn) * .16;
                        if (free > best + .1) { best = free; out.turn = turn; }
                    }
                }
                if (out.turn) {
                    const turn = out.turn * (1 - Math.exp(-dt * 1.8));
                    out.turn -= turn;
                    camera.position.copy(controls.target).add(back.applyAxisAngle(UPWARD, turn));
                }
            } else out.turn = 0;
            if (!open && !interior && !reduced && !out.turn && walker.pace > .28 && handsOff.current > 1.3) {
                let off = walker.heading + Math.PI - Math.atan2(back.x, back.z);
                off = Math.atan2(Math.sin(off), Math.cos(off));
                if (Math.abs(off) < 2.4) {
                    back.applyAxisAngle(UPWARD, off * (1 - Math.exp(-dt * (rest === 'cart' ? 2.6 : .85) * walker.pace)));
                    lookRef.current.copy(controls.target).add(back);
                    // not into a wall that it has just come round
                    if (!plan || clearLens(plan, controls.target, lookRef.current, wide) > .7 || boom.current.free < .7) camera.position.copy(lookRef.current);
                }
            }
            if (still && !open && !reduced && handsOff.current > 1.6) {
                // round to where the face is seen against the street, then on, very slowly
                let off = walker.heading + .75 - Math.atan2(back.x, back.z);
                off = Math.atan2(Math.sin(off), Math.cos(off));
                const turn = Math.abs(off) > .5 ? Math.sign(off) * Math.min(.34, Math.abs(off) * .5) * dt : Math.sin(clock.elapsedTime * .11) * .03 * dt;
                camera.position.copy(controls.target).add(back.applyAxisAngle(UPWARD, turn));
            }
            if (!reduced) {
                // a longer lens at rest, a wider one at a run
                const lens = overview.fov - (still ? 9 : 0) + Math.max(0, walker.pace - .55) * 9.5 + (1 - boom.current.free) * 14;
                if (Math.abs(camera.fov - lens) > .05) {
                    camera.fov = THREE.MathUtils.lerp(camera.fov, lens, 1 - Math.exp(-dt * 3));
                    camera.updateProjectionMatrix();
                }
            }
            if (open) wanted.lerp(v(open.position).setY(open.position[1] + 4), 0.5);
            // it trails a little behind quick steps, and less up and down than along
            const step = wanted.sub(controls.target).multiplyScalar(1 - Math.exp(-dt * (reduced ? 9 : 5.2)));
            controls.target.add(step);
            camera.position.add(step);
            controls.update();
            // pulled down to look up at a tower, the lens stays above the ground and comes closer instead
            const ground = walker.position.y + walker.metre * .34, under = camera.position.y < ground ? Math.max(.16, (controls.target.y - ground) / Math.max(.01, controls.target.y - camera.position.y)) : 1;
            // stay on this side of the walls: the lens comes closer, and goes back out when the way is free
            if (!interior) {
                const free = narrow ? 1 : Math.max(.16, Math.min(under, walker.plan ? clearLens(walker.plan, controls.target, camera.position, wide) : 1, clearTraffic(walker.movers, controls.target, camera.position, wide * .6)));
                boom.current.free += (free - boom.current.free) * (under < 1 && free === under ? 1 : 1 - Math.exp(-dt * (free < boom.current.free ? 14 : 2.2)));
                if (boom.current.free < .995) {
                    boom.current.full.copy(camera.position);
                    boom.current.held = true;
                    camera.position.lerpVectors(controls.target, boom.current.full, boom.current.free);
                    // so close, look lower: the figure stays whole and clear of the buttons
                    if (under === 1) {
                        shotPosition.current.copy(controls.target).y -= (1 - boom.current.free) * walker.metre * .62;
                        camera.lookAt(shotPosition.current);
                    }
                }
            }
            if (!reduced && !open) breathe(camera, clock.elapsedTime, walker.pace, dt);
            return;
        }
        const destination = transition.current;
        if (!controls || !destination) return;
        const alpha = 1 - Math.exp(-dt * 5);
        camera.position.lerp(destination.position, alpha);
        controls.target.lerp(destination.target, alpha);
        if (camera.position.distanceToSquared(destination.position) < 0.0025
            && controls.target.distanceToSquared(destination.target) < 0.0025) transition.current = null;
        controls.update();
    });

    // On a battlefield a click gives an order. Only a drag or the wheel takes the camera out of the director's hands.
    const canvas = useThree((s) => s.gl.domElement);
    useEffect(() => {
        if (!field) return;
        let travel = 0;
        const take = () => {
            const hud = useBattleHud.getState(), target = controlsRef.current?.target;
            if (hud.manualView || hud.intro || hud.ground || !target) return;
            const y = (field.elevation?.(target.x, target.z) ?? 0) + 2;
            if (target.y < y && camera.position.y > y) target.lerp(camera.position, (y - target.y) / (camera.position.y - target.y));
            useBattleHud.setState({ manualView: true });
        };
        const down = () => { travel = 0; };
        const move = (event: PointerEvent) => {
            const way = Math.hypot(event.movementX, event.movementY);
            if (way) touched(way);
            if (!pressed.current) return;
            travel += way;
            if (travel > 7) take();
        };
        const key = () => { if (!useBattleHud.getState().intro) touched(); };
        canvas.addEventListener('pointerdown', down);
        window.addEventListener('pointermove', move);
        window.addEventListener('keydown', key);
        canvas.addEventListener('wheel', take, { passive: true });
        canvas.addEventListener('wheel', key, { passive: true });
        return () => {
            window.removeEventListener('keydown', key);
            canvas.removeEventListener('wheel', key);
            canvas.removeEventListener('pointerdown', down);
            window.removeEventListener('pointermove', move);
            canvas.removeEventListener('wheel', take);
        };
    }, [camera, canvas, field]);

    const interactive = !cinematic && phase !== 'loading' && phase !== 'ending';
    /** Outdoors the player may orbit all the way round; indoors the room's limits apply. */
    const freeWalk = walking && !interior;

    return (
        <OrbitControls
            ref={controlsRef}
            enabled={interactive && !landmark && !talking && !aiming && !decided && !(field && briefing)}
            onStart={() => {
                transition.current = null;
                decision.current?.grab();
                if (overview && 'start' in overview && arrivalTime.current < 4) {
                    arrivalTime.current = 4;
                    controlsRef.current?.target.copy(walker.position).add(overview.aim);
                    camera.position.copy(walker.position).add(overview.aim).add(overview.boom);
                    camera.fov = overview.fov;
                    camera.updateProjectionMatrix();
                }
                if (field) pressed.current = true;
                else dragging.current = true;
            }}
            onEnd={() => { pressed.current = dragging.current = false; }}
            touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
            rotateSpeed={portrait ? 0.65 : 1}
            enablePan={phase === 'battle' && !afoot}
            enableDamping
            dampingFactor={0.08}
            minDistance={field && afoot ? 6 : freeWalk ? (landmark ? 3 : overview && 'metre' in overview ? overview.metre * 2.8 : 10) : orbitLimit?.minDistance ?? (phase === 'battle' ? 13 : 8)}
            maxDistance={field && afoot ? 24 : freeWalk ? 70 : orbitLimit?.maxDistance ?? (phase === 'battle' ? 420 : Math.max(120, overview ? overview.position.distanceTo(overview.target) + 20 : 0))}
            minAzimuthAngle={freeWalk ? -Infinity : orbitLimit?.minAzimuth ?? -Infinity}
            maxAzimuthAngle={freeWalk ? Infinity : orbitLimit?.maxAzimuth ?? Infinity}
            maxPolarAngle={field && afoot ? 1.62 : orbitLimit?.maxPolar ?? Math.PI * (phase === 'battle' ? 0.47 : freeWalk ? .66 : 0.48)}
            minPolarAngle={field && afoot ? .7 : orbitLimit?.minPolar ?? 0.15}
        />
    );
}
