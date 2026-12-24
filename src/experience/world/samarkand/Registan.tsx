import { useEffect, useMemo } from 'react';
import { DoubleSide, MeshStandardMaterial } from 'three';
import { Crowd, type Member } from '../../people/Crowd';
import { SmokeColumn } from '../modern/kit';
import { domeTexture } from '../textures';
import { brickwork } from '../masonry';
import { band, banna, carpet, cotton, girih, vine } from './glaze';
import { buildQuarter } from './quarter';
import type { Finish } from './site';

function skins(dusk: boolean): Record<Finish, MeshStandardMaterial> {
    const tile = (map: ReturnType<typeof girih>, roughness: number) => { const m = new MeshStandardMaterial({ map, vertexColors: true, roughness }); m.userData.grain = 'none'; return m; };
    const weave = (map: ReturnType<typeof girih>) => { const m = tile(map, .95); m.side = DoubleSide; return m; };
    const glow = new MeshStandardMaterial({ vertexColors: true, emissive: '#ff9c48', emissiveIntensity: dusk ? 3.2 : .7 });
    return {
        brick: brickwork({ mortar: '#a48b66', course: .2, long: 2.3, flemish: false, vary: .42, joint: .08 }),
        banna: tile(banna(), .7), girih: tile(girih(), .34), vine: tile(vine(), .34), band: tile(band(), .36),
        plain: new MeshStandardMaterial({ vertexColors: true, roughness: .86, side: DoubleSide }), glaze: tile(domeTexture('#1b8f9d', [1, 1]), .26),
        cloth: weave(cotton()), carpet: weave(carpet()), glow,
    };
}

const REST: Member[] = [[-17.6, 31, .5], [-13.6, 32.6, .9], [-9.6, 31.4, .2], [16.4, 33.4, -1.2]].map(([x, z, facing], i) => ({ kind: 'camel', position: [x, 0, z], facing, size: 1 + (i % 2) * .06, clip: 'idle', phase: i * 1.7 }));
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
        {busy && <><Crowd members={REST} metre={1.32} /><Crowd members={DONKEYS} metre={1.32} /></>}
        {busy && <SmokeColumn at={HEARTH} height={9} color="#cfc6b8" spread={.22} count={8} />}
    </>;
}
