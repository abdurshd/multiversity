import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useCurrentBeat, useExperience } from '../../store';
import type { CameraShot, Vec3 } from '../../types';

interface Framing {
    position: Vec3;
    target: Vec3;
    fov: number;
    travel?: Vec3;
    length?: number;
}

function frameShot(shot: CameraShot, closeUp = false): Framing {
    return {
        position: closeUp ? shot.path[shot.path.length - 1] : shot.path[0],
        target: shot.lookPath[0],
        fov: shot.fov ?? 46,
        travel: closeUp ? undefined : shot.path[shot.path.length - 1],
        length: shot.duration,
    };
}

const titleShot: Framing = { position: [8.3, 4.6, -13], target: [0, 5.54, -37], fov: 44 };
const endingShots: Record<string, Framing> = {
    coalition: { position: [4.48, 2.65, .42], target: [-.65, 1.53, -4.92], fov: 46, travel: [3.72, 2.64, -.11], length: 9 },
    assembly: { position: [3.98, 2.64, -.03], target: [1.76, 1.42, -4.65], fov: 42, travel: [3.62, 2.43, -.6], length: 9 },
    limited: { position: [5.85, 2.85, -4.26], target: [7.25, 1.86, -12.23], fov: 43, travel: [5.9, 2.7, -4.69], length: 9 },
    consolidation: { position: [-3.85, 3.1, -27.32], target: [0, 3.3, -36.73], fov: 42, travel: [-3.1, 2.96, -28.2], length: 9 },
    brittle: { position: [-4.12, 2.85, 14.97], target: [-10.05, 1.45, 8.36], fov: 46, travel: [-4.65, 2.64, 13.5], length: 9 },
};

export function LeninCamera({ animate }: { animate: boolean }) {
    const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
    const size = useThree((s) => s.size);
    const phase = useExperience((s) => s.phase);
    const line = useExperience((s) => s.narrationIndex);
    const active = useExperience((s) => s.activeHotspotId);
    const ending = useExperience((s) => s.ending?.id);
    const beat = useCurrentBeat();
    const controls = useRef<OrbitControlsImpl>(null);
    const time = useRef(0);
    const look = useMemo(() => new THREE.Vector3(), []);
    const destination = useMemo(() => new THREE.Vector3(), []);
    const first = useMemo(() => new THREE.Vector3(), []);
    const last = useMemo(() => new THREE.Vector3(), []);
    const previous = useRef('');
    const settling = useRef(false);
    const frame = useMemo((): Framing => {
        if (!beat || phase === 'loading') return titleShot;
        if (phase === 'ending') return endingShots[ending ?? 'brittle'] ?? endingShots.brittle;
        if (beat.kind === 'cinematic') return frameShot(beat.shots[line] ?? beat.shots[0]);
        if (beat.kind === 'choice') return { ...beat.camera, fov: beat.id === 'mandate' ? 38 : 44 };
        if (beat.kind === 'explore') {
            const report = beat.hotspots.find((item) => item.id === active)?.closeUp;
            if (report) return frameShot(report, true);
            return { ...beat.camera, fov: 53 };
        }
        return titleShot;
    }, [active, beat, ending, line, phase]);
    const orbit = phase === 'explore' && !active;

    useLayoutEffect(() => {
        time.current = 0;
        const id = beat?.id ?? phase;
        const aspect = size.width / Math.max(1, size.height);
        const portrait = aspect < 1;
        const district = phase === 'explore' && !active;
        first.set(...frame.position);
        destination.set(...frame.target);
        if (district && portrait) first.set(-.5, 14.4, 39);
        last.set(...(frame.travel ?? frame.position));
        settling.current = animate && phase === 'explore' && previous.current === id;
        previous.current = id;
        const base = frame.fov;
        camera.fov = portrait ? Math.min(district ? 72 : 64, base + (1 - aspect) * 26) : base;
        if (size.width > 0 && size.height > 0) {
            camera.setViewOffset(size.width, size.height, size.width * (portrait ? 0 : district ? .07 : .162),
                size.height * (portrait ? district ? .07 : phase === 'loading' ? .09 : .165 : .039), size.width, size.height);
        }
        if (!settling.current) {
            camera.position.copy(first);
            look.copy(destination);
            controls.current?.target.copy(look);
            camera.lookAt(look);
        }
        camera.updateProjectionMatrix();
    }, [active, animate, beat?.id, camera, destination, first, frame, last, look, phase, size]);

    useFrame((_, delta) => {
        const step = Math.min(delta, .085);
        if (settling.current) {
            const alpha = 1 - Math.exp(-step * 8);
            camera.position.lerp(first, alpha);
            look.lerp(destination, alpha);
            camera.lookAt(look);
            controls.current?.target.copy(look);
            if (camera.position.distanceToSquared(first) < .0009 && look.distanceToSquared(destination) < .0009) {
                settling.current = false;
                controls.current?.update();
            }
            return;
        }
        if (animate && frame.travel && frame.length) {
            time.current = Math.min(frame.length, time.current + step);
            const progress = THREE.MathUtils.smoothstep(time.current, 0, frame.length);
            camera.position.lerpVectors(first, last, progress);
            camera.lookAt(look);
        }
    }, 0);

    return <OrbitControls ref={controls} enabled={orbit} enablePan={false} enableDamping dampingFactor={.11}
        rotateSpeed={.42} zoomSpeed={.65} minDistance={30} maxDistance={63}
        minAzimuthAngle={-.55} maxAzimuthAngle={.6} minPolarAngle={.80} maxPolarAngle={1.53}
        onStart={() => { settling.current = false; }}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }} />;
}
