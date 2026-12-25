import { useEffect, useMemo } from 'react';
import { Crowd, type Member } from '../../people/Crowd';
import { SmokeColumn } from '../modern/kit';
import { buildQuarter } from './quarter';
import { Watering } from './Watering';
import { skins } from './skins';

const REST: Member[] = [[16.4, 33.4, -1.2]].map(([x, z, facing], i) => ({ kind: 'camel', position: [x, 0, z], facing, size: 1 + (i % 2) * .06, clip: 'idle', phase: i * 1.7 }));
const DONKEYS: Member[] = [[-24.4, 14.6, 1.9], [-23.6, 1.6, 1.2], [23.8, -7.2, -1.4]].map(([x, z, facing], i) => ({ kind: 'donkey', position: [x, 0, z], facing, clip: 'idle', phase: i * 1.3 }));
const HEARTH: [number, number, number] = [-20.4, 1.4, 9];

/** The market square with everything built round it. */
export function Registan({ dusk, busy }: { dusk: boolean; busy: boolean }) {
    const parts = useMemo(buildQuarter, []);
    const paints = useMemo(() => skins(dusk), [dusk]);
    useEffect(() => () => parts.forEach(p => p.geometry.dispose()), [parts]);
    useEffect(() => () => Object.values(paints).forEach(m => m.dispose()), [paints]);
    return <>
        {parts.map(({ finish, geometry }) => <mesh key={finish} geometry={geometry} material={paints[finish]} castShadow={finish !== 'glow'} receiveShadow />)}
        {busy && <><Watering /><Crowd members={REST} metre={1.32} /><Crowd members={DONKEYS} metre={1.32} /></>}
        {busy && <SmokeColumn at={HEARTH} height={9} color="#cfc6b8" spread={.22} count={8} />}
    </>;
}
