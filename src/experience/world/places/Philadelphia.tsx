import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { Vec3 } from '../../types';
import { Crowd, type Member } from '../../people/Crowd';
import { Model } from '../Model';
import { buildChaise, buildFence, buildStall, buildWagon } from '../colonial/market';
import { Street, Inscription, Drift } from './Street';

const METRE = 2.47;
const STALLS: { at: Vec3; turn: number; build: () => ReturnType<typeof buildStall> }[] = [
    { at: [-11, 0, 7], turn: .42, build: () => buildStall(true, 3) },
    { at: [11.4, 0, 8.5], turn: -.42, build: () => buildStall(false, 8) },
    { at: [13, 0, 18.4], turn: -.8, build: () => buildStall(false, 21) },
];
const fence = () => buildFence(16.5);
const TEAM: Member[] = [[-.5, 2.5, 0], [.5, 2.5, 1]].map(([x, z, phase]) => ({ kind: 'draught', position: [x, 0, z] as const, clip: 'idle', phase }));
const HACK: Member[] = [{ kind: 'horse', position: [0, 0, 2.15], clip: 'walk' }];
const RIDER: Member[] = [{ kind: 'colonial-man', position: [0, .62, -.1], clip: 'sit', tint: '#44546a' }];

/** The chaise that trots up and down the High Street. */
function Chaise() {
    const group = useRef<Group>(null);
    useFrame(({ clock }) => { const t = (clock.elapsedTime * 2.4 + 34) % 124; group.current?.position.set(-62 + t, .06, 32.6); });
    return <group ref={group} rotation-y={Math.PI / 2} scale={METRE}><Model build={buildChaise} roughness={.7} metalness={.05} grain="none" /><Crowd members={HACK} metre={1} /><Crowd members={RIDER} metre={1} /></group>;
}

export function PrintYard({ visiting }: { visiting: boolean }) {
    const lanes = useMemo<Parameters<typeof Street>[0]['lanes']>(() => [
        [1.89, -14, 0, visiting ? 27 : 48, visiting ? 4 : 6, 2.93],
        [-2, visiting ? 13 : 34, Math.PI, visiting ? 26 : 47, visiting ? 4 : 6, 3.2],
        [-27, 28.6, 1.571, 51, visiting ? 0 : 9, 3.3],
        [27, 26.4, -1.571, 51, visiting ? 0 : 7, 2.8],
        [8, 11.8, 1.57, 6, 3],
        [8.4, 17.3, 1.2, 5, 2],
        [-12.6, 11, 1.7, 7, 4],
        [-14, -8, 0, 9, 4],
        [12, -9, 0, 15, 5],
    ], [visiting]);
    return (
        <>
            {STALLS.map(({ at, turn, build }) => <Model key={at.join()} build={build} position={at} rotation={[0, turn, 0]} scale={METRE} roughness={.92} metalness={0} grain="none" both />)}
            {[-1, 1].map(s => <Model key={s} build={fence} position={[s * 26, 0, 24.4]} scale={METRE * .8} roughness={.95} metalness={0} grain="none" />)}
            <group position={[34, 0, 36.6]} rotation={[0, -Math.PI / 2 - .12, 0]} scale={METRE}>
                <Model build={buildWagon} roughness={.9} metalness={0} grain="none" both />
                <group position={[0, 0, 1.2]}><Crowd members={TEAM} metre={1} /></group>
            </group>
            {!visiting && <Chaise />}
            <Inscription lines={['PENNSYLVANIA', 'GAZETTE']} at={[-9.76, 6.1, 9.75]} yaw={.42} size={[4.4, 1.3]} />
            <Street height={4.45} floor={0.075} dress="colonial" lanes={lanes} />
            <Drift at={[-34, 21, -24]} width={4.5} />
            <Drift at={[36, 18, -23]} width={5} />
        </>
    );
}
