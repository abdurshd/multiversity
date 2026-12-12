import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../store';
import { softSprite } from './textures';
import { b, InstancedBoxes } from './modern/kit';
import { mulberry32 } from './parts';

function useStill() {
    return useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
}

/** The trail from the petition desk to the meeting room remains in the snow. */
export function CourierTrack() {
    const active = useExperience(s => s.activeHotspotId);
    const prints = useMemo(() => Array.from({ length: 32 }, (_, i) => {
        const f = i / 31;
        return b(-.6 - 17 * f, .267, 19.3 + Math.sin(f * 2.4) * 3.2 + (i % 2 - .5) * .43,
            .48, .016, .22, i % 2 ? '#8294a0' : '#9daab3', [0, Math.cos(f * 2.4) * .42, 0]);
    }), []);
    return <>
        <InstancedBoxes items={prints} />
        {[-18,1].map((x,i)=><group key={x} position={[x,.27,i?20:24]}>
            <InstancedBoxes shadow items={[
                b(0,.15,0,.63,.32,.63,'#302f2c'), b(0,.61,0,.45,.69,.45,'#ffd891'),
                b(0,1.01,0,.72,.15,.72,'#594536'), b(0,1.17,0,.29,.23,.29,'#3d372f'),
                ...[-1,1].flatMap(s=>[-1,1].map(k=>b(s*.25,.62,k*.25,.054,.73,.054,'#48382e'))),
            ]} />
            <sprite position-y={.71} scale={[3.7,3.7,1]}>
                <spriteMaterial map={softSprite()} color="#ffac46" opacity={.64} depthWrite={false} />
            </sprite>
            <mesh position-y={.025} rotation-x={-Math.PI/2}>
                <planeGeometry args={[5,5]}/><meshBasicMaterial map={softSprite()} color="#fdb35f" transparent opacity={.46} depthWrite={false}/>
            </mesh>
        </group>)}
        {active === 'documents' && <pointLight position={[1, 4, 18]} color="#ffca82" intensity={12} distance={6} />}
    </>;
}

/** Broken bands of reflected window light between the cobbles. */
export function WetStreet({ animate }: { animate: boolean }) {
    const glow = useRef<THREE.Group>(null);
    const pools = useMemo(() => {
        const random = mulberry32(1917);
        return [-8.7, 12.1, -3, 3].flatMap((x, i) => Array.from({ length: 17 }, (_, j) =>
            b(x + random() * .7, i === 1 ? .067 : .119, [3.8, -5.3, -34, -34][i] + .42 * j,
                .45 + random() * 1.7, .01, .08 + random() * .22, '#e3b67d', [0, random() * .16, 0])));
    }, []);
    useFrame(({ clock }) => {
        if (glow.current && animate) glow.current.scale.x = 1 + .009 * Math.sin(clock.elapsedTime * 2.6);
    });
    return <group ref={glow}>
        <InstancedBoxes items={pools} metal={.25} glow={.12} />
        {[[-8.7, 3.1, 3.82], [12.1, 3.4, -5.3]].map(([x, y, z]) =>
            <sprite key={x} position={[x, y, z]} scale={[5.2, 5.2, 1]}>
                <spriteMaterial map={softSprite()} color="#ffb766" opacity={.35} transparent depthWrite={false} />
            </sprite>)}
    </group>;
}

export function WireService({ hall }: { hall: boolean }) {
    const paper = useRef<THREE.Group>(null);
    const dial = useRef<THREE.Mesh>(null);
    const still = useStill();
    const lines = useMemo(() => Array.from({ length: 9 }, (_, i) =>
        b(0, .09 + i * .093, .015, .52 + .08 * (i % 3), .018, .01, '#786e59')), []);
    useFrame(({ clock }) => {
        if (still) return;
        const t = clock.elapsedTime;
        if (paper.current) paper.current.scale.y = .16 + Math.min(1, Math.floor(t * 3) / 18) * .84;
        if (dial.current) dial.current.position.x = 5.22 + .095 * Math.sin(t * 1.4);
    });
    if (hall) return <group position={[7.53, 1.75, -7.91]} rotation-x={-.18} ref={paper}>
        <mesh position-y={.45}>
            <boxGeometry args={[.86, .9, .022]} />
            <meshStandardMaterial color="#f0e2bc" />
        </mesh>
        <InstancedBoxes items={lines} />
    </group>;
    return <>
        <mesh ref={dial} position={[5.22, 1.397, -7.89]}>
            <boxGeometry args={[.013, .063, .011]} />
            <meshBasicMaterial color="#ff9f45" toneMapped={false} />
        </mesh>
        <sprite position={[5.22, 1.397, -7.87]} scale={[.82, .35, 1]}>
            <spriteMaterial map={softSprite()} color="#ffb445" opacity={.52} transparent depthWrite={false} />
        </sprite>
        <pointLight position={[4.24, 2.36, -7.6]} color="#ffe0a2" intensity={2.8} distance={4} />
    </>;
}

export function LooseNotes() {
    const notes = useRef<THREE.InstancedMesh>(null);
    const still = useStill();
    const pose = useMemo(() => new THREE.Object3D(), []);
    useFrame(({ clock }) => {
        if (!notes.current) return;
        for (let i = 0; i < 22; i++) {
            const age = ((still ? 0 : clock.elapsedTime * .14) + i * .618) % 1;
            const fall = Math.min(1, age * 1.72);
            const wind = age * 17 + i;
            pose.position.set(.9 * Math.sin(i) + fall * (6 + i % 5), .21 + (1 - fall) * (3.3 + .82 * Math.sin(wind)),
                Math.sin(wind * .6) + age * (i % 7 - 3) * 2);
            pose.rotation.set(Math.PI / 2 + (1 - fall) * Math.sin(wind) * 2, i + fall * 4, (1 - fall) * wind);
            pose.scale.setScalar(Math.min(1, age * 14, (1 - age) * 12));
            pose.updateMatrix();
            notes.current.setMatrixAt(i, pose.matrix);
        }
        notes.current.instanceMatrix.needsUpdate = true;
    });
    return <instancedMesh ref={notes} args={[undefined, undefined, 22]} frustumCulled={false}>
        <planeGeometry args={[.89, .46]} />
        <meshStandardMaterial color="#c1b893" side={THREE.DoubleSide} />
    </instancedMesh>;
}
