import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as Controls } from 'three-stdlib';
import * as THREE from 'three';
import { useCurrentBeat, useExperience } from '../store';
import type { Vec3 } from '../types';
import { useCovidShift } from './model';
import { useReducedCovidMotion } from './motion';

const reportViews: Record<string, { position: Vec3; target: Vec3 }> = {
    ward: { position: [-.4, 5.45, 6.1], target: [-6.65, 1.64, -4.23] },
    ledger: { position: [10.5, 6.75, 6.2], target: [6.45, 2.17, -3.01] },
    radio: { position: [.74, 4.43, 10.48], target: [-3.77, 1.86, 4.3] },
};
const endViews: Record<string, { position: Vec3; target: Vec3 }> = {
    shared: { position: [4.2, 4.85, 8.55], target: [1.37, 2.15, -.88] },
    gap: { position: [-3.2, 5.3, 8], target: [.84, 1.93, -.32] },
    trust: { position: [6.7, 4.1, 6.3], target: [1.08, 2.05, -.28] },
    partial: { position: [1.7, 5.55, 8.3], target: [1.33, 1.89, -.39] },
};

export function CovidCamera() {
    const camera = useThree(s => s.camera);
    const size = useThree(s => s.size);
    const invalidate = useThree(s => s.invalidate);
    const beat = useCurrentBeat();
    const phase = useExperience(s => s.phase);
    const narrationIndex = useExperience(s => s.narrationIndex);
    const report = useExperience(s => s.activeHotspotId);
    const ending = useExperience(s => s.ending?.id);
    const revision = useCovidShift(s => s.revision);
    const reduced = useReducedCovidMotion();
    const controls = useRef<Controls>(null);
    const clip = useRef({ elapsed: 0, ease: false, revision });
    const pv = useRef(new THREE.Vector3());
    const tv = useRef(new THREE.Vector3());
    const target = useRef(new THREE.Vector3());
    const shot = beat?.kind === 'cinematic' ? beat.shots[0] : null;
    const endingView = endViews[ending ?? 'partial'] ?? endViews.partial;
    const reportView = report ? reportViews[report] : null;
    const fixed = beat?.kind === 'ending' ? endingView
        : beat?.kind === 'explore' || beat?.kind === 'choice' ? reportView ?? beat.camera
            : null;
    // Framing is based on the canvas aspect, since the player panel sits outside it.
    const aspect = size.width / Math.max(size.height, 1);
    const framing = THREE.MathUtils.clamp(1 + (.99 - aspect) * .72, .82, 1.48);

    useLayoutEffect(() => {
        if (!beat) return;
        clip.current.elapsed = 0;
        clip.current.ease = beat.id === 'reports' && !reduced && revision === clip.current.revision;
        clip.current.revision = revision;
        if (clip.current.ease) return;
        const start = shot?.path[0] ?? fixed?.position;
        const look = shot?.lookPath[0] ?? fixed?.target;
        if (!start || !look) return;
        target.current.set(...look);
        camera.position.set(...start).sub(target.current).multiplyScalar(framing).add(target.current);
        controls.current?.target.copy(target.current);
        camera.lookAt(target.current); controls.current?.update();
        invalidate();
    }, [beat, fixed, shot, phase, framing, revision, reduced, camera, invalidate]);

    useFrame((_, delta) => {
        if (shot && phase === 'cinematic' && !reduced) {
            clip.current.elapsed += Math.min(delta, .06);
            const progress = clip.current.elapsed / shot.duration + (narrationIndex > 0 ? .22 : 0);
            const t = THREE.MathUtils.smoothstep(progress, 0, 1);
            pv.current.set(...shot.path[0]).lerp(tv.current.set(...shot.path[shot.path.length - 1]), t);
            target.current.set(...shot.lookPath[0]).lerp(tv.current.set(...shot.lookPath[shot.lookPath.length - 1]), t);
            camera.position.copy(pv.current).sub(target.current).multiplyScalar(framing).add(target.current);
            camera.lookAt(target.current);
        } else if (fixed && clip.current.ease && controls.current) {
            const amount = 1 - Math.exp(-Math.min(delta, .07) * 7);
            target.current.set(...fixed.target);
            pv.current.set(...fixed.position).sub(target.current).multiplyScalar(framing).add(target.current);
            camera.position.lerp(pv.current, amount);
            controls.current.target.lerp(target.current, amount);
            controls.current.update();
            if (camera.position.distanceToSquared(pv.current) < .012 && controls.current.target.distanceToSquared(target.current) < .004) clip.current.ease = false;
        }
    });
    const interactive = phase === 'explore' || phase === 'choice' || phase === 'ending';
    return <OrbitControls ref={controls} enabled={interactive} enablePan={false} enableDamping={!reduced} minDistance={4.5} maxDistance={58}
        minPolarAngle={.25} maxPolarAngle={1.43} rotateSpeed={.5} touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }} />;
}
