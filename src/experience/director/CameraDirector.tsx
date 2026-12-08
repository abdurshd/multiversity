import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useCurrentBeat, useExperience } from '../store';
import type { CameraShot, CastPlacement, Vec3 } from '../types';
import { useTimurNavigation } from '../ui/timurNavigation';
import { simRef } from '../battle/BattleView';
import { useBattleHud } from '../battle/battleSim';
import { battleDeployment, deploymentCenter } from '../battle/deployment';
import { walker } from '../walk/walkState';

const v = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);
const upright = new THREE.Vector3(0, 1, 0);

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
]);
const interiorEnvironments = new Set([
    'assembly-1825', 'smolny-1917', 'union-hall-1991', 'versailles', 'compiegne', 'southwick-1944', 'fords-theatre',
    'munich-court-1924', 'reich-office-1933', 'wolfsschanze-1944', 'white-house-1962',
    'ai-control', 'ai-datacenter', 'covid-hospital', 'covid-depot',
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
    const beat = useCurrentBeat();
    const phase = useExperience((s) => s.phase);
    const aiming = useBattleHud((s) => s.targeting === 'strike');
    const briefing = useBattleHud((s) => s.intro);
    const chapter = useExperience((s) => s.script?.chapterId);
    const timur = chapter === 'timur-legacy';
    const opening = useExperience((s) => s.script?.beats[s.script.startBeat]);
    const previous = useExperience((s) => s.script?.beats[s.previousBeatId]);
    const narrationIndex = useExperience((s) => s.narrationIndex);
    const battleRunKey = useExperience((s) => s.battleRunKey);
    const command = useTimurNavigation((s) => s.command);
    const revision = useTimurNavigation((s) => s.revision);
    const size = useThree((s) => s.size);
    const consumedRevision = useRef(revision);
    const transition = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
    const activeHotspotId = useExperience((s) => s.activeHotspotId);

    const controlsRef = useRef<OrbitControlsImpl | null>(null);
    const clockRef = useRef(0);
    const shotPosition = useRef(new THREE.Vector3());
    const shotTarget = useRef(new THREE.Vector3());
    const lookRef = useRef(new THREE.Vector3());
    const framed = useRef(false);
    const manualOrbit = useRef(false);
    const battleFraming = useRef(false);
    const portrait = size.width < 768 && size.width < size.height;

    const cinematic = phase === 'cinematic' && beat?.kind === 'cinematic';
    const walking = beat?.kind === 'explore' && !!beat.walk;
    const focusId = useExperience((s) => s.focusId);
    const followTarget = useRef(new THREE.Vector3());
    const field = beat?.kind === 'battle' ? battleDeployment(beat) : null;
    const lineX = field ? field.player.at[0] - field.enemy.at[0] : 0;
    const lineZ = field ? field.player.at[1] - field.enemy.at[1] : 0;
    const battleTurn = Math.abs(lineX) > Math.abs(lineZ) ? Math.atan2(lineX, lineZ) : 0;
    const interior = beat && (beat.kind === 'explore' || beat.kind === 'choice')
        && (interiorEnvironments.has(beat.environment) || interiorBeats.has(beat.id));
    const siege = field?.objective.terrain === 'wall' || beat?.kind === 'battle' && beat.environment === 'yorktown';
    const directedEnding = beat?.kind === 'ending' && !beat.camera && (timur || chapter === 'korea-destiny');

    const compiled = useMemo<CompiledShot[]>(() => {
        if (beat?.kind === 'cinematic') return compileShots(beat.shots, 50);
        return [];
    }, [beat]);

    const overview = useMemo(() => {
        if (beat?.kind === 'explore' && beat.walk) {
            // third-person start: keep the authored viewing direction, pull in behind the player
            const target = v(beat.walk.start).add(new THREE.Vector3(0, 5.5, 0));
            const offset = v(beat.camera.position).sub(v(beat.camera.target));
            // rooms are small: stay close enough to remain inside the walls
            offset.setLength(interior ? (portrait ? 32 : 25) : (portrait ? 44 : 34));
            offset.y = Math.max(offset.y, interior ? 8.5 : 11);
            return { position: target.clone().add(offset), target };
        }
        if (beat?.kind === 'explore' || beat?.kind === 'choice') {
            const position = v(beat.camera.position);
            const target = v(beat.camera.target);
            if (portrait && beat.kind === 'choice' && beat.cast?.length) {
                fitCast(position, target, beat.cast, size.width / size.height, 63);
            }
            return { position, target };
        }
        if (field) {
            const [x, z] = deploymentCenter(field);
            const span = Math.hypot(lineX, lineZ);
            const scale = THREE.MathUtils.clamp(span / 88, 0.80, 1.22);
            const y = field.elevation?.(x, z) ?? 0;
            return {
                position: new THREE.Vector3(portrait ? 12 : 34, (portrait ? 101 : 81) * scale,
                    (portrait ? 91 : 96) * scale).applyAxisAngle(upright, battleTurn).add(new THREE.Vector3(x, y, z)),
                target: new THREE.Vector3(x, y + 2.3, z),
            };
        }
        return null;
    }, [battleTurn, beat, field, interior, lineX, lineZ, portrait, size.width, size.height]);
    const engagement = useMemo(() => overview && new THREE.Vector3(
        portrait ? 12 : 35, portrait ? 77 : 66, portrait ? 82 : 78,
    ).applyAxisAngle(upright, battleTurn).add(overview.target), [battleTurn, overview, portrait]);
    const orbitLimit = useMemo(() => {
        if (!overview || !(interior || siege)) return undefined;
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
    }, [interior, overview, siege]);

    // A small vertical lens shift keeps the subject above the controls without
    // pointing the orbit at a different location.
    useLayoutEffect(() => {
        if (!size.width || !size.height || directedEnding) return;
        if (phase === 'ending') {
            camera.setViewOffset(size.width, size.height, portrait ? 0 : size.width * 0.12, portrait ? size.height * 0.24 : 0, size.width, size.height);
            return;
        }
        const shift = phase === 'choice' ? 0.16 : phase === 'battle' ? (briefing ? 0.19 : 0.055) : phase === 'cinematic' ? 0.075 : 0.07;
        if (portrait) camera.setViewOffset(size.width, size.height, 0, size.height * shift, size.width, size.height);
        else if (phase === 'battle' && briefing) camera.setViewOffset(size.width, size.height, 0, size.height * 0.18, size.width, size.height);
        else camera.clearViewOffset();
    }, [briefing, camera, directedEnding, phase, portrait, size.height, size.width]);

    // Reset clocks on beat change; aim orbit camera for interactive beats.
    useLayoutEffect(() => {
        clockRef.current = 0;
        transition.current = null;
        manualOrbit.current = false;
        battleFraming.current = false;
        if (!beat) return;
        if (beat.kind === 'ending') {
            if (directedEnding) return;
            const shot = previous?.kind === 'cinematic' ? previous.shots[previous.shots.length - 1]
                : !framed.current && opening?.kind === 'cinematic' ? opening.shots[0] : undefined;
            const authored = beat.camera ?? (shot && {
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
            if (portrait && !beat.camera && previous && 'cast' in previous && previous.cast?.length) {
                fitCast(camera.position, lookRef.current, previous.cast, size.width / size.height, camera.fov);
            }
            controlsRef.current?.target.copy(lookRef.current);
            camera.lookAt(lookRef.current);
            camera.updateProjectionMatrix();
            return;
        }
        framed.current = true;
        if (overview) {
            camera.position.copy(overview.position);
            lookRef.current.copy(overview.target);
            controlsRef.current?.target.copy(overview.target);
        } else if (beat.kind === 'cinematic' && compiled.length) {
            camera.position.copy(compiled[0].pos.points[0]);
            lookRef.current.copy(compiled[0].look.points[0]);
        }
        camera.lookAt(lookRef.current);
        const baseFov = compiled[0]?.fov ?? 50;
        camera.fov = portrait ? Math.max(baseFov, beat.kind === 'battle' ? 64 : 63) : baseFov;
        camera.updateProjectionMatrix();
    }, [battleRunKey, beat, camera, compiled, directedEnding, opening, overview, portrait, previous, size.width, size.height]);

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

    // A selected option turns the camera part way to the adviser who argues for it.
    useEffect(() => {
        if (beat?.kind !== 'choice' || !overview) return;
        const actor = focusId ? beat.cast?.find((member) => member.id === focusId) : undefined;
        if (!actor) {
            if (manualOrbit.current) return;
            transition.current = overview;
            return;
        }
        const face = v(actor.position).add(new THREE.Vector3(0, 6.2, 0));
        const target = overview.target.clone().lerp(face, 0.34);
        const offset = overview.position.clone().sub(overview.target).multiplyScalar(0.92);
        transition.current = { position: target.clone().add(offset), target };
    }, [beat, focusId, overview]);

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

    useFrame((_, delta) => {
        const dt = Number.isFinite(delta) ? THREE.MathUtils.clamp(delta, 0, 0.25) : 0;

        if (cinematic && compiled.length > 0) {
            if (!ready) return;
            const lineCount = Math.max(1, beat.narration.length);
            const shotCount = compiled.length;
            const moreShots = shotCount > lineCount;
            const index = moreShots
                ? Math.round(narrationIndex * (shotCount - 1) / Math.max(1, lineCount - 1))
                : Math.floor(narrationIndex * shotCount / lineCount);
            const shot = compiled[index];
            const firstLine = moreShots ? narrationIndex : Math.ceil(index * lineCount / shotCount);
            const linesInShot = moreShots ? 1 : Math.ceil((index + 1) * lineCount / shotCount) - firstLine;
            const duration = Math.max(0.01, shot.duration) / linesInShot;
            clockRef.current = Math.min(duration, clockRef.current + dt);
            const progress = ease((narrationIndex - firstLine + clockRef.current / duration) / linesInShot);
            shot.pos.getPoint(progress, shotPosition.current);
            shot.look.getPoint(progress, shotTarget.current);
            const alpha = 1 - Math.exp(-dt * 4);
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
        if (controls && beat?.kind === 'battle' && overview && engagement && !manualOrbit.current) {
            const time = simRef.state?.time ?? 0;
            if (time > 0 && !battleFraming.current && !aiming) {
                const progress = ease(THREE.MathUtils.clamp(time / 9, 0, 1));
                camera.position.lerpVectors(overview.position, engagement, progress);
                controls.target.copy(overview.target);
                controls.update();
                battleFraming.current = progress >= 1;
            }
        }
        if (controls && walking && walker.active && beat?.kind === 'explore') {
            // follow the player: move camera and orbit centre by the same step, so a manual orbit is kept
            const wanted = followTarget.current.copy(walker.position);
            wanted.y += 5.5;
            const open = activeHotspotId && beat.hotspots.find((item) => item.id === activeHotspotId);
            if (open) wanted.lerp(v(open.position).setY(open.position[1] + 4), 0.5);
            const step = wanted.sub(controls.target).multiplyScalar(1 - Math.exp(-dt * 6));
            controls.target.add(step);
            camera.position.add(step);
            controls.update();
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

    const interactive = !cinematic && phase !== 'loading' && phase !== 'ending';
    /** Outdoors the player may orbit all the way round; indoors the room's limits apply. */
    const freeWalk = walking && !interior;

    return (
        <OrbitControls
            ref={controlsRef}
            enabled={interactive && !aiming}
            onStart={() => { transition.current = null; manualOrbit.current = true; }}
            touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
            rotateSpeed={portrait ? 0.65 : 1}
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            minDistance={freeWalk ? 16 : orbitLimit?.minDistance ?? (phase === 'battle' ? 59 : 8)}
            maxDistance={freeWalk ? 70 : orbitLimit?.maxDistance ?? (phase === 'battle' ? 190 : Math.max(120, overview ? overview.position.distanceTo(overview.target) + 20 : 0))}
            minAzimuthAngle={freeWalk ? -Infinity : orbitLimit?.minAzimuth ?? -Infinity}
            maxAzimuthAngle={freeWalk ? Infinity : orbitLimit?.maxAzimuth ?? Infinity}
            maxPolarAngle={orbitLimit?.maxPolar ?? Math.PI * (phase === 'battle' ? 0.36 : 0.48)}
            minPolarAngle={orbitLimit?.minPolar ?? 0.15}
        />
    );
}
