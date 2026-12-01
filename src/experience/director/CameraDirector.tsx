import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useCurrentBeat, useExperience } from '../store';
import type { CameraShot, Vec3 } from '../types';
import { useTimurNavigation } from '../ui/timurNavigation';
import { simRef } from '../battle/BattleView';
import { useBattleHud } from '../battle/battleSim';

const v = (a: Vec3) => new THREE.Vector3(a[0], a[1], a[2]);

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

/**
 * Owns the camera. Cinematic beats fly the camera along splines; interactive
 * beats hand control to constrained OrbitControls; transitions are blended.
 */
export function CameraDirector() {
    const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
    const beat = useCurrentBeat();
    const phase = useExperience((s) => s.phase);
    const aiming = useBattleHud((s) => s.targeting === 'strike');
    const timur = useExperience((s) => s.script?.chapterId === 'timur-legacy');
    const opening = useExperience((s) => s.script?.beats[s.script.startBeat]);
    const narrationIndex = useExperience((s) => s.narrationIndex);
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

    const compiled = useMemo<CompiledShot[]>(() => {
        if (beat?.kind === 'cinematic') return compileShots(beat.shots, 50);
        return [];
    }, [beat]);

    const overview = useMemo(() => {
        if (beat?.kind === 'explore' || beat?.kind === 'choice') {
            const position = v(beat.camera.position);
            const target = v(beat.camera.target);
            if (portrait && beat.kind === 'choice' && beat.cast?.length) {
                const center = new THREE.Vector3();
                for (const actor of beat.cast) center.add(v(actor.position));
                center.divideScalar(beat.cast.length);
                center.y += 4.5;
                const offset = position.clone().sub(target);
                const distance = offset.length();
                if (center.distanceTo(target) < distance * 0.35) {
                    const right = new THREE.Vector3(offset.z, 0, -offset.x).normalize();
                    const halfWidth = beat.cast.reduce((width, actor) =>
                        Math.max(width, Math.abs(v(actor.position).sub(center).dot(right)) + 3.5), 0);
                    const viewWidth = Math.tan(THREE.MathUtils.degToRad(63) / 2) * size.width / size.height;
                    const fit = THREE.MathUtils.clamp(halfWidth / (viewWidth * distance), 1, 1.42);
                    target.lerp(center, 0.7);
                    position.copy(target).addScaledVector(offset, fit);
                }
            }
            return { position, target };
        }
        if (beat?.kind === 'battle') {
            return {
                position: new THREE.Vector3(portrait ? 11 : 37, portrait ? 107 : 84, portrait ? 94 : 109),
                target: new THREE.Vector3(0, 1.5, 0),
            };
        }
        return null;
    }, [beat, portrait, size.width, size.height]);
    const engagement = useMemo(() => new THREE.Vector3(portrait ? 27 : 43, portrait ? 71 : 62, portrait ? 81 : 81), [portrait]);

    // A small vertical lens shift keeps the subject above the controls without
    // pointing the orbit at a different location.
    useEffect(() => {
        if (!size.width || !size.height || (phase === 'ending' && timur)) return;
        if (phase === 'ending') {
            camera.setViewOffset(size.width, size.height, portrait ? 0 : size.width * 0.12, portrait ? size.height * 0.20 : 0, size.width, size.height);
            return;
        }
        const shift = phase === 'choice' ? 0.16 : phase === 'battle' ? 0.055 : phase === 'cinematic' ? 0.075 : 0.07;
        if (portrait) camera.setViewOffset(size.width, size.height, 0, size.height * shift, size.width, size.height);
        else camera.clearViewOffset();
    }, [camera, phase, portrait, size.height, size.width, timur]);

    // Reset clocks on beat change; aim orbit camera for interactive beats.
    useEffect(() => {
        clockRef.current = 0;
        transition.current = null;
        manualOrbit.current = false;
        battleFraming.current = false;
        if (!beat) return;
        if (beat.kind === 'ending') {
            if (!framed.current && opening?.kind === 'cinematic' && opening.shots.length) {
                const shot = opening.shots[0];
                camera.position.copy(v(shot.path[0]));
                lookRef.current.copy(v(shot.lookPath[0]));
                camera.lookAt(lookRef.current);
                camera.fov = portrait ? Math.max(shot.fov ?? 50, 63) : shot.fov ?? 50;
                camera.updateProjectionMatrix();
                controlsRef.current?.target.copy(lookRef.current);
            }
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
    }, [beat, camera, compiled, opening, overview, portrait]);

    useEffect(() => {
        clockRef.current = 0;
    }, [narrationIndex]);

    useEffect(() => {
        if (beat?.kind !== 'explore' || !overview) return;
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

    const totalDuration = compiled.reduce((sum, shot) => sum + shot.duration, 0);

    useFrame((_, delta) => {
        const dt = Number.isFinite(delta) ? THREE.MathUtils.clamp(delta, 0, 0.25) : 0;

        if (cinematic && compiled.length > 0) {
            const lineCount = Math.max(1, beat.narration.length);
            const segment = totalDuration / lineCount;
            const oneShotPerLine = compiled.length === lineCount;
            const segmentStart = oneShotPerLine
                ? compiled.slice(0, narrationIndex).reduce((sum, shot) => sum + shot.duration, 0)
                : segment * narrationIndex;
            const length = oneShotPerLine ? compiled[narrationIndex].duration : segment;
            clockRef.current = Math.min(length, clockRef.current + dt);
            let localTime = segmentStart + clockRef.current;
            let index = 0;
            while (index < compiled.length - 1 && localTime >= compiled[index].duration) {
                localTime -= compiled[index].duration;
                index++;
            }
            const shot = compiled[index];
            const progress = ease(Math.min(1, localTime / Math.max(0.01, shot.duration)));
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
        if (controls && beat?.kind === 'battle' && overview && !manualOrbit.current) {
            const time = simRef.state?.time ?? 0;
            if (time > 0 && !battleFraming.current && !aiming) {
                const progress = ease(THREE.MathUtils.clamp(time / 9, 0, 1));
                camera.position.lerpVectors(overview.position, engagement, progress);
                controls.target.copy(overview.target);
                controls.update();
                battleFraming.current = progress >= 1;
            }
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
            minDistance={phase === 'battle' ? 65 : 8}
            maxDistance={phase === 'battle' ? 190 : Math.max(120, overview ? overview.position.distanceTo(overview.target) + 20 : 0)}
            maxPolarAngle={Math.PI * (phase === 'battle' ? 0.35 : 0.48)}
            minPolarAngle={0.15}
        />
    );
}
