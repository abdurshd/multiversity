import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as Orbit } from 'three-stdlib';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CameraShot, Vec3 } from '../types';
import { useCurrentBeat, useExperience } from '../store';
import { useUnionCamera } from '../ui/unionActions';

type View = { position: Vec3; target: Vec3; fov?: number };
const portraitDispatches: Record<string, View> = {
    square: { position: [10.6, 12.7, 24.5], target: [0, 2.65, -5.22], fov: 66 },
    winter: { position: [-5.65, 5.04, 10.05], target: [0.65, 2.95, -4.8], fov: 80 },
};

const endings: Record<string, View> = {
    record: { position: [3.16, 2.88, .31], target: [1.65, 1.14, -1.89], fov: 39 },
    authority: { position: [4.27, 2.57, -4.19], target: [4.88, 1.42, -8.14], fov: 45 },
    compact: { position: [-8.03, 3.83, -1.67], target: [-6.78, 2.01, -7], fov: 47 },
    protected: { position: [-10.1, 3.25, 6.99], target: [-5.95, 1.48, 10.96], fov: 47 },
    fragmented: { position: [11.1, 2.65, 11.22], target: [7.84, 1.51, 5.95], fov: 48 },
};

function curve(path: Vec3[]) {
    return new THREE.CatmullRomCurve3(path.map(point => new THREE.Vector3(...point)));
}

function finalView(shot: CameraShot): View {
    return {
        position: shot.path[shot.path.length - 1],
        target: shot.lookPath[shot.lookPath.length - 1],
        fov: shot.fov,
    };
}

export function UnionCamera() {
    const camera = useThree(s => s.camera) as THREE.PerspectiveCamera;
    const size = useThree(s => s.size);
    const beat = useCurrentBeat();
    const phase = useExperience(s => s.phase);
    const index = useExperience(s => s.narrationIndex);
    const active = useExperience(s => s.activeHotspotId);
    const ending = useExperience(s => s.ending?.id);
    const { command, revision } = useUnionCamera();
    const consumed = useRef(revision);
    const controls = useRef<Orbit>(null);
    const overview = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
    const sceneControls = (phase === 'choice' || phase === 'explore') && !active;
    const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const shot = beat?.kind === 'cinematic' ? beat.shots[index] ?? beat.shots[0] : undefined;
    const motion = useMemo(() => shot && {
        path: curve(shot.path),
        look: shot.lookPath.length > 1 ? curve(shot.lookPath) : null,
        focus: new THREE.Vector3(...shot.lookPath[0]),
        duration: shot.duration,
    }, [shot]);
    const target = useRef(new THREE.Vector3());
    const elapsed = useRef(0);
    const transition = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
    const previousBeat = useRef<string | undefined>(undefined);

    useLayoutEffect(() => {
        if (!beat) return;
        elapsed.current = 0;
        transition.current = null;
        const report = beat.kind === 'explore' ? beat.hotspots.find(h => h.id === active) : undefined;
        const portrait = size.height > size.width;
        const portraitOverview = portrait && beat.kind === 'explore' && !report ? portraitDispatches[beat.id] : undefined;
        let view: View;
        if (report?.closeUp) view = finalView(report.closeUp);
        else if (shot) view = reducedMotion ? finalView(shot) : { position: shot.path[0], target: shot.lookPath[0], fov: shot.fov };
        else if (beat.kind === 'choice' || beat.kind === 'explore') view = portraitOverview ?? beat.camera;
        else view = endings[ending ?? 'protected'] ?? endings.protected;

        const shiftY = phase === 'ending' ? (size.height < 710 || portrait ? .255 : .20)
            : portrait ? (phase === 'choice' ? .22 : portraitOverview ? .105 : .18) : .14;
        const shiftX = size.height < 531 && !portrait ? .185 : portraitOverview && beat.id === 'winter' ? -.022 : 0;
        camera.fov = (view.fov ?? 45) + (portrait && !portraitOverview ? 9 : 0);
        camera.setViewOffset(size.width, size.height, size.width * shiftX, size.height * shiftY, size.width, size.height);
        const destination = {
            position: new THREE.Vector3(...view.position),
            target: new THREE.Vector3(...view.target),
        };
        if (sceneControls) {
            overview.current = destination;
            const azimuth = Math.atan2(view.position[0] - view.target[0], view.position[2] - view.target[2]);
            if (controls.current) {
                controls.current.minAzimuthAngle = azimuth - .52;
                controls.current.maxAzimuthAngle = azimuth + .52;
            }
        }
        if (!reducedMotion && beat.kind === 'explore' && previousBeat.current === beat.id) {
            transition.current = destination;
        } else {
            camera.position.copy(destination.position);
            target.current.copy(destination.target);
            controls.current?.target.copy(target.current);
            camera.lookAt(target.current);
        }
        previousBeat.current = beat.id;
        return () => camera.clearViewOffset();
    }, [beat, active, shot, ending, phase, size.width, size.height, camera, reducedMotion, sceneControls]);

    useEffect(() => {
        if (consumed.current === revision) return;
        consumed.current = revision;
        if (!sceneControls || !overview.current || !controls.current) return;
        if (command === 'overview') {
            transition.current = overview.current;
            return;
        }
        const focus = controls.current.target.clone();
        target.current.copy(focus);
        const offset = camera.position.clone().sub(focus);
        if (command === 'in' || command === 'out') {
            offset.setLength(THREE.MathUtils.clamp(offset.length() * (command === 'in' ? .82 : 1.22), 2.35, 38));
        } else {
            const { minAzimuthAngle, maxAzimuthAngle } = controls.current;
            const yaw = controls.current.getAzimuthalAngle();
            const next = THREE.MathUtils.clamp(yaw + (command === 'left' ? -.19 : .19), minAzimuthAngle, maxAzimuthAngle);
            offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), next - yaw);
        }
        transition.current = { position: focus.clone().add(offset), target: focus };
    }, [camera, command, revision, sceneControls]);

    useFrame((_, dt) => {
        if (motion && !reducedMotion) {
            elapsed.current = Math.min(motion.duration, elapsed.current + dt);
            const fraction = THREE.MathUtils.smoothstep(elapsed.current / motion.duration, 0, 1);
            motion.path.getPoint(fraction, camera.position);
            if (motion.look) motion.look.getPoint(fraction, target.current);
            else target.current.copy(motion.focus);
            camera.lookAt(target.current);
        } else if (transition.current) {
            const destination = transition.current;
            const blend = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.5);
            camera.position.lerp(destination.position, blend);
            target.current.lerp(destination.target, blend);
            if (camera.position.distanceToSquared(destination.position) < .0004) {
                camera.position.copy(destination.position);
                target.current.copy(destination.target);
                transition.current = null;
            }
            controls.current?.target.copy(target.current);
            camera.lookAt(target.current);
        }
    });
    return <OrbitControls ref={controls} enabled={sceneControls} enablePan={false}
        enableDamping={!reducedMotion} dampingFactor={.12} minDistance={2.35} maxDistance={38}
        minPolarAngle={.25} maxPolarAngle={Math.PI * .475}
        onStart={() => { transition.current = null; }}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }} />;
}
