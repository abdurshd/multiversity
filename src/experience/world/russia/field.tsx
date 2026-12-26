/* The open country between Vasilkov and Kiev, 3 January 1826: the road, the column of the Chernigov Regiment, two guns and the hussars, and, for those who went north instead, the shut gate of Pechersk. 1.74 units to the metre. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { buildFieldGun, join } from '../../battle/machines';
import { SNOWED } from '../../look/foliage';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { SADDLE } from '../../people/casting';
import { buildMill, buildSails } from '../../ride/coachKit';
import { buildTroika, buildTroikaTack } from '../../ride/troikaKit';
import type { Vec3 } from '../../types';
import { Model } from '../Model';
import { SmokeColumn, useStage } from '../modern/kit';
import { seeded } from './geometry';
import { buildArms, buildKhata, buildKiev, buildSmallKhata, buildTrodden, buildVerst } from './southKit';

const M = 1.74, F = .1, GREEN = '#3f5a4a', SKY = '#4b6a80';
const road = buildTrodden(1803, 96, 90, [[-7.6, 15, -.6, -1.4], [-.6, -1.4, 2.2, -23], [2.2, -23, 4, -44]]);
const village = () => join(([[-46, -44, .5, 0], [-38, -50, .2, 1], [-54, -36, .9, 0], [-30, -56, .1, 0], [-60, -48, .7, 1], [-24, -60, -.2, 1]] as const).map(([x, z, turn, small]) => (small ? buildSmallKhata : buildKhata)().rotateY(turn).translate(x, 0, z)));
const gun = () => { const g = buildFieldGun('#4b6a52'); return g; };
/** Where the head of the column is on the last picture, and how it lies back along the road. */
const along = (row: number, file: number): [number, number] => { const z = .4 + row * 1.42; return [-1.1 - z * .34 + (file - 1.5) * 1.12, z]; };

export function Ustymivka() {
    const { id, line } = useStage(), kiev = id.startsWith('kiev'), kept = id.endsWith('-kept'), beaten = !kept && (kiev ? line >= 2 : line >= 3), fire = !kiev && !kept && line === 2, stops = kiev ? line > 0 : kept ? line >= 2 : line > 0;
    const step = useRef({ t: 0, id: '' });
    useFrame((_, d) => { if (step.current.id !== id) step.current = { t: 0, id }; step.current.t += Math.min(d, .1); });
    const column = useMemo((): Member[] => {
        const random = seeded(103), out: Member[] = [];
        for (let row = 0; row < 24; row++) for (let file = 0; file < 4; file++) { const [x, z] = along(row, file); out.push({ kind: 'guard-1825', position: [x + (random() - .5) * .16, F, z + (random() - .5) * .16], facing: Math.PI - .33, clip: 'march', tint: random() < .3 ? '#455f50' : GREEN, phase: (file % 2) * .5 + random() * .1, size: .97 + random() * .06 }); }
        return out;
    }, []);
    // they come up the road for the first seconds and then stand
    const march = (live: Live[]) => { const t = stops ? 99 : step.current.t, left = Math.max(0, 11 - t * 1.5); live.forEach((l, i) => { const m = column[i]; l.x = m.position[0] - left * .34; l.z = m.position[2] + left; l.clip = left > 0 ? 'march' : i % 9 === 4 ? 'look' : 'breathe'; l.rate = left > 0 ? .8 : 1; }); };
    const beatenMen = useMemo((): Member[] => {
        const random = seeded(12);
        return Array.from({ length: 54 }, (_, i) => ({ kind: 'guard-1825', position: [-3 - (i % 9) * 1.7 + random() * .7, F, -8 + Math.floor(i / 9) * 2 + random() * .7], facing: 1.6 + random(), clip: (['sit', 'crouch', 'wait', 'sit', 'kneel'] as const)[i % 5], tint: GREEN, phase: random() * 9 }));
    }, []);
    const others = useMemo((): Member[] => {
        const at = (kind: string, x: number, z: number, facing: number, clip: Member['clip'], tint?: string, y = 0, size?: number): Member => ({ kind, position: [x, F + y, z], facing, clip, tint, phase: Math.abs(x * 1.3 + z) % 9, size }), out: Member[] = [];
        const rider = (x: number, z: number, facing: number, i: number) => out.push(at(['horse-dark', 'horse', 'horse-grey'][i % 3], x, z, facing, 'idle', undefined, 0, 1.03), at('hussar', x, z, facing, 'ride', SKY, SADDLE.horse * 1.03 * M));
        if (!kiev) {
            if (!beaten) for (let i = 0; i < 26; i++) rider(-17 + i * 1.95 + (i > 12 ? 1.6 : 0), -46 - i % 2 * 2.6 + Math.abs(i - 13) * .5, .05 * (13 - i) * .4, i);
            else for (const [x, z, f] of [[-17, 4, 1.2], [-20, -4, 1.5], [2.6, -9, -1.3], [3.4, -1.6, -1.6], [-8, -15, .3], [1.8, 5.4, -2]] as const) rider(x, z, f, out.length);
            for (const x of [-1.6, 5.4]) out.push(at('officer-1825', x - 2.7, -35.4, .2, fire ? 'urge' : 'wait', '#3a5040'), at('guard-1825', x - 1.6, -34.4, .9, 'crouch', '#3a5040'), at('guard-1825', x + 1.7, -34.2, -.7, kept && line >= 2 ? 'look' : 'wait', '#3a5040'), at('guard-1825', x + 1.4, -36.6, -.2, 'breathe', '#3a5040'));
        } else {
            for (const x of [-10, -5.6, -.6, 4.6, 9]) out.push(at('guard-1825', 3.4 + x, -44.4, 0, x === -.6 ? 'urge' : 'look', '#4b5a66', 9.95 * M));
            if (beaten) for (const [x, z, f] of [[-6, -9.4, .6], [4.6, -11, -.4], [8.4, -3.8, -1.4]] as const) rider(x, z, f, out.length);
            if (beaten) out.push(at('officer-1825', 1, -4.8, -.7, 'present', SKY));
        }
        if (!beaten) out.push(at('officer-1825-bare', -4.2, -2.2, 2.9, 'look', GREEN), at('ensign-1825', 1.6, -1.4, 3.2, 'wait', '#31415c'));
        if (kept && !kiev) out.push(at('horse', -2.8, -23.4, Math.PI, 'idle'), at('horse-grey', -.6, -23.8, Math.PI, 'idle'), at('horse-dark', 1.6, -23.4, Math.PI, 'idle'), at('yamshchik', -.6, -20.2, Math.PI, 'sit', '#6b3f30', .54 * M));
        return out;
    }, [kiev, beaten, fire, kept, line]);
    const trees = useMemo((): Planted[] => { const random = seeded(33); return [...([[-15, -14], [19, -21], [-19, 3], [23, 4], [15, 17], [-27, -30], [31, -34]] as const).map(([x, z], i): Planted => ({ species: 'bare', at: [x, 0, z], tall: 8 + i % 3 * 3 })), ...Array.from({ length: 150 }, (_, i): Planted => { const a = random() * 6.28, r = 95 + random() * 110; return { species: i % 4 ? 'bare' : 'spruce', leaf: SNOWED[i % 3], at: [Math.cos(a) * r, -.4, Math.sin(a) * r - 20], tall: 8 + random() * 9, girth: 1.1 }; }).filter(t => !kiev || t.at[2] > -44)]; }, [kiev]);
    const paper: Vec3 = [2.4, F, -20.6];
    return <>
        <Model build={road} position={[0, .06, 0]} scale={M} roughness={.96} metalness={0} grain="none" />
        <Model build={buildVerst} position={[-9.4, F, 3]} scale={M} roughness={.8} metalness={0} grain="none" />
        {!kiev && <Model build={village} position={[0, F, 0]} scale={M} roughness={.92} metalness={0} grain="none" />}
        {!kiev && [[-46, 5.8, -44], [-54, 5.8, -36], [-30, 5.8, -56]].map(([x, y, z]) => <SmokeColumn key={x} at={[x * M, y * M, z * M]} height={15} color="#c3c9cf" spread={.4} count={7} />)}
        {!kiev && <group position={[46, -.4, -74]} rotation-y={-.5} scale={M}><Model build={buildMill} roughness={.9} metalness={0} grain="none" /><group position={[0, 8.6, 2.95]} rotation-z={.5}><Model build={buildSails} roughness={.9} metalness={0} grain="none" /></group></group>}
        {kiev && <Model build={buildKiev} position={[3.4, -.2, -58]} scale={M} roughness={.7} metalness={.08} grain="none" />}
        {!kiev && [-1.6, 5.4].map(x => <Model key={x} build={gun} position={[x, F, -34]} scale={M} roughness={.7} metalness={.15} grain="none" />)}
        {fire && <><SmokeColumn at={[-1.6, 2.6, -30]} height={7} color="#dfe3e6" spread={2.6} count={16} /><SmokeColumn at={[5.4, 2.6, -30]} height={7} color="#e6e9ea" spread={2.8} count={16} /><pointLight position={[2, 3, -30]} color="#ffb060" intensity={160} distance={26} /></>}
        {beaten && <Model build={buildArms} position={[-1.6, F, 6]} rotation={[0, .4, 0]} scale={M} roughness={.6} metalness={.12} grain="none" />}
        {kept && !kiev && <group position={[-.6, F, -18.8]} rotation-y={Math.PI} scale={M}><Model build={buildTroika} roughness={.6} metalness={.05} grain="none" /><Model build={buildTroikaTack} position={[0, 0, 2.7]} roughness={.6} metalness={.1} grain="none" /></group>}
        {kept && !kiev && line >= 2 && <Notable model="courier-1825" at={paper} facing={Math.PI - .25} metre={M} clip="present" talking />}
        <Wood trees={trees} />
        {!(beaten && !kiev) && <Notable model="muravyov" at={[-.4, F, -3.4]} facing={beaten ? 1.9 : line === 1 && !kiev ? 2.5 : Math.PI - .2} metre={M * 1.03} clip={beaten ? 'wait' : fire ? 'kneel' : line === 1 && !kiev ? 'urge' : 'idle'} talking={line === 1 && !kiev} />}
        <Crowd key={beaten && !kiev ? 'beaten' : 'column'} metre={M} members={beaten && !kiev ? beatenMen : column} clips={beaten && !kiev ? undefined : ['march', 'breathe', 'look']} drive={beaten && !kiev ? undefined : march} />
        <Crowd key={`${id}-${line}`} metre={M} members={others} />
    </>;
}
