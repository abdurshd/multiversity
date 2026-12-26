/* Vasilkov, south of Kiev, on 31 December 1825: the Chernigov Regiment in a square before the cathedral, and the town that looks on. Built in metres, drawn at 1.74 units to the metre. */
import { useMemo } from 'react';
import { MeshBasicMaterial } from 'three';
import { join } from '../../battle/machines';
import { SNOWED } from '../../look/foliage';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { buildTroika, buildTroikaTack } from '../../ride/troikaKit';
import { Model } from '../Model';
import { SmokeColumn, useStage } from '../modern/kit';
import { Fire } from '../parts';
import { Breath } from './action';
import { seeded } from './geometry';
import { buildArms, buildBelfry, buildBreadSledge, buildCathedral, buildKhata, buildKhataGlow, buildLectern, buildSentryBox, buildSmallKhata, buildSweep, buildTollBar, buildTrodden, buildWattle } from './southKit';

const M = 1.74, F = .1, GREEN = '#3f5a4a', WOOL = ['#6b5846', '#4f5a66', '#74503f', '#5d5148', '#54604f', '#7a4038'];
const HOUSES: { at: [number, number]; turn: number; small?: boolean; smoke?: boolean }[] = [
    { at: [-19, -13], turn: .95, smoke: true }, { at: [-22, -2.5], turn: 1.35 }, { at: [-20.5, 8.5], turn: 1.7, smoke: true }, { at: [-31, 4], turn: 1.4, small: true }, { at: [-32, -10], turn: 1.1, smoke: true }, { at: [-15.5, -26], turn: .5, small: true, smoke: true },
    { at: [22, -9], turn: -1.05, smoke: true }, { at: [24, 1.5], turn: -1.5 }, { at: [33, -4], turn: -1.3, small: true, smoke: true }, { at: [32, 9], turn: -1.7, smoke: true }, { at: [21, 17.5], turn: -2.1 }, { at: [-14, 21], turn: 2.5, small: true, smoke: true }, { at: [2, 26], turn: 3.1, smoke: true }, { at: [27, -22], turn: -.7, small: true, smoke: true }, { at: [-30, -24], turn: .8 },
];
const trodden = buildTrodden(1826, 74, 62, [[3.6, 13.5, .4, -14], [12, 10, -13, 4], [15, 6, 4, 14], [-8, 7, -14, 14], [.4, -6, -11, -2.4]]);
/** Fences run between the yards. */
const FENCES: [number, number, number][] = [...[-6, -3.4, -.8].map((z): [number, number, number] => [-16.6, z - 2, 1.5]), ...[3.4, 6, 12.6].map((z): [number, number, number] => [-15.4, z, 1.62]), ...[-4.6, -2, 6.6, 9.2].map((z): [number, number, number] => [18.4, z, 1.5]), ...[-24, -21.4, 15, 17.6].map((x): [number, number, number] => [x, 22.4, .06])];

/** All houses and fences in one piece, and the lamplight in their panes in another. */
const town = () => join([...HOUSES.map(h => (h.small ? buildSmallKhata : buildKhata)().rotateY(h.turn).translate(h.at[0], 0, h.at[1])), ...FENCES.map(([x, z, turn]) => buildWattle().rotateY(turn).translate(x, 0, z))]);
const glowing = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const PANES = join(HOUSES.flatMap((h, i) => h.small || i % 2 ? [] : [buildKhataGlow().rotateY(h.turn).translate(h.at[0], 0, h.at[1])]));

export function Vasilkov() {
    const { id, line } = useStage(), home = id.startsWith('quarters'), aloud = id === 'aloud', square = !home && !aloud, news = !id.endsWith('-kept');
    const ranks = useMemo((): Member[] => {
        const out: Member[] = [], random = seeded(31), put = (x: number, z: number, facing: number) => out.push({ kind: 'guard-1825', position: [x + (random() - .5) * .14, F, z + (random() - .5) * .14], facing: facing + (random() - .5) * .08, clip: random() < .12 ? 'look' : 'breathe', tint: random() < .3 ? '#455f50' : GREEN, phase: random() * 9, size: .97 + random() * .06 });
        if (square) {
            for (let f = 0; f < 3; f++) for (let i = 0; i < 13; i++) { put(-17 - f * 1.5, -15.4 + i * 1.28, Math.PI / 2); put(17.4 + f * 1.5, -15.4 + i * 1.28, -Math.PI / 2); }
            for (let f = 0; f < 2; f++) for (let i = 0; i < 7; i++) put(-15 + i * 1.3, 3.8 + f * 1.5, Math.PI);
        } else if (home) {
            // they break up and walk off to the houses where they are quartered
            for (let i = 0; i < 46; i++) { const a = random() * 6.28, r = 8 + random() * 20, x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - 2; if (Math.hypot(x - 5, z + 8) < 4.4 || Math.hypot(x + 13, z - 24) < 6) continue; out.push({ kind: 'guard-1825', position: [x, F, z], facing: Math.atan2(x, z) + (random() - .5) * .9, clip: i % 5 === 0 ? 'talk' : i % 5 === 1 ? 'listen' : 'stroll', tint: GREEN, phase: random() * 9 }); }
        }
        return out;
    }, [square, home]);
    const folk = useMemo((): Member[] => {
        const at = (kind: string, x: number, z: number, facing: number, clip: Member['clip'], tint?: string, size?: number): Member => ({ kind, position: [x, F, z], facing, clip, tint, phase: Math.abs(x * 1.7 + z) % 9, size });
        const out = [
            at('headscarf-woman', -13.4, 11.2, .9, square ? 'wait' : 'talk', '#7a4038'), at('draught', -20.4, 11.4, -Math.PI / 2, 'idle'),
            at('guard-1825', 22.6, 14.2, -2.2, 'breathe', GREEN), at('guard-1825', 24.8, 16.8, -2, 'breathe', GREEN), at('horse', 3.7, 28.2, 0, 'idle'), at('horse-dark', 6, 28.6, 0, 'idle'), at('horse-grey', 8.3, 28.1, 0, 'idle'), at('yamshchik', 9, 24.2, -1.9, 'wait', '#6b3f30'),
        ];
        if (aloud) {
            const random = seeded(77), kinds = ['headscarf-woman', 'muzhik', 'winter-woman', 'muzhik-2', 'muzhik', 'headscarf-woman', 'muzhik-girl', 'muzhik-boy', 'guard-1825'];
            for (let i = 0; i < 62; i++) { const a = -1.35 + random() * 2.7, r = 6.4 + Math.sqrt(random()) * 13, x = 1 + Math.sin(a) * r, z = -12.4 + Math.cos(a) * r, kind = kinds[i % kinds.length]; out.push(at(kind, x, z, Math.atan2(1 - x, -12.4 - z), (['listen', 'look', 'wait', 'nod', 'listen'] as const)[i % 5], kind === 'guard-1825' ? GREEN : WOOL[i % 6])); }
            return out;
        }
        // behind the ranks: women with yokes, old men, boys on the fence
        for (const [kind, x, z, facing, clip, tint] of [['winter-woman', -24.6, -9, 1.5, 'look', 1], ['muzhik', -25, -6.6, 1.4, 'talk', 0], ['headscarf-woman', -24.4, -4.8, 1.8, 'listen', 5], ['muzhik-boy', -23.6, -1.6, 1.5, 'look', 2], ['muzhik-2', -23.2, 5.6, 2, 'wait', 3], ['muzhik', 24.6, -8, -1.5, 'look', 4], ['headscarf-woman', 25.2, -5.6, -1.4, 'talk', 2], ['muzhik-girl', 24.4, -3.4, -1.6, 'look', 5], ['muzhik', 24, 4.6, -2.3, 'listen', 3], ['muzhik-2', -8, 21, 2.8, 'talk', 0], ['muzhik', -9.8, 20, 2.4, 'listen', 1]] as const) out.push(at(kind, x, z, facing, clip, WOOL[tint]));
        // the officers round Muravyov, and the soldiers who hold the cross-banners
        if (square) out.push(at('officer-1825', 3.4, -9.4, 1.1, 'listen', GREEN), at('officer-1825-bare', 8, -9.8, -.9, 'talk', GREEN), at('ensign-1825', 11.9, 8.6, -.4, 'wait', '#31415c'), at('guard-1825', 14.3, -6.4, -1.5, 'wait', GREEN), at('guard-1825', -.8, -14.4, .2, 'breathe', GREEN), at('guard-1825', 2.8, -14.4, -.2, 'breathe', GREEN));
        else out.push(at('guard-1825', 3.4, -9.6, .9, line >= 1 ? 'wait' : 'talk', GREEN), at('guard-1825', 7.8, -8.6, -1.1, 'listen', GREEN), ...(line >= 2 ? [at('hussar', 2, -3.4, 2.5, 'wait', '#4b6a80'), at('hussar', 8.4, -3, -2.6, 'wait', '#4b6a80'), at('hussar', 4.8, -1.6, 3, 'urge', '#4b6a80')] : []));
        return out;
    }, [square, aloud, line]);
    const trees = useMemo((): Planted[] => {
        const random = seeded(9), near: Planted[] = ([[-27, 19], [28, -14], [-30, -22], [35, 20], [15.6, -30], [-20, -34], [40, 2], [-42, 14], [12, 44], [-6, 46]] as const).map(([x, z], i) => ({ species: 'bare', at: [x, 0, z], tall: 9 + i % 4 * 2, girth: 1.1 }));
        return [...near, ...Array.from({ length: 110 }, (_, i): Planted => { const a = random() * 6.28, r = 92 + random() * 90; return { species: i % 3 ? 'bare' : 'spruce', leaf: SNOWED[i % 3 + i % 2], at: [Math.cos(a) * r, 0, Math.sin(a) * r - 10], tall: 9 + random() * 9 }; })];
    }, []);
    const breath = useMemo(() => ranks.slice(0, 40).map(m => ({ x: m.position[0], z: m.position[2], facing: m.facing ?? 0, rank: 0, file: 0 })), [ranks]);
    const put = (x: number, z: number, y = 0): Vec3 => [x * M, F * .4 + y * M, z * M];
    return <>
        <Model build={buildCathedral} position={put(0, -26)} scale={M} roughness={.8} metalness={.04} grain="none" />
        <Model build={buildBelfry} position={put(15.4, -20)} scale={M} roughness={.8} metalness={.04} grain="none" />
        <Model build={town} position={put(0, 0)} scale={M} roughness={.92} metalness={0} grain="none" />
        <mesh geometry={PANES} material={glowing} position={put(0, 0)} scale={M} />
        {HOUSES.map((h, i) => h.smoke && <SmokeColumn key={i} at={put(h.at[0] + (h.small ? .8 : 1.3) * Math.cos(h.turn), h.at[1] - Math.sin(h.turn), 5.7)} height={13} color="#c3c9cf" spread={.62} count={22} strength={.34} />)}
        <Model build={trodden} position={[0, .07, 0]} scale={M} roughness={.96} metalness={0} grain="none" />
        <Model build={buildSweep} position={put(-9.4, 12.6)} rotation={[0, .5, 0]} scale={M} roughness={.95} metalness={0} grain="none" />
        <Model build={buildSentryBox} position={put(14.6, 9.2)} rotation={[0, -2.4, 0]} scale={M} roughness={.8} metalness={0} grain="none" />
        <Model build={buildTollBar} position={put(17.4, 13.2)} rotation={[0, .7, 0]} scale={M} roughness={.8} metalness={0} grain="none" />
        <Model build={buildLectern} position={[1, F, -10.4]} scale={M} roughness={.7} metalness={.1} grain="none" />
        <Model build={buildArms} position={[-5.4, F, -15]} scale={M} roughness={.6} metalness={.12} grain="none" />
        <Model build={buildBreadSledge} position={[-16.4, F, 11.4]} rotation={[0, -Math.PI / 2, 0]} scale={M} roughness={.9} metalness={0} grain="none" />
        {/* the troika that has come down from the capital */}
        <group position={[6, F, 23.2]} scale={M}><Model build={buildTroika} roughness={.6} metalness={.05} grain="none" /><Model build={buildTroikaTack} position={[0, 0, 3.02]} roughness={.6} metalness={.1} grain="none" /></group>
        <Fire position={[-9.6, F, 15.4]} scale={.62} />
        <Fire position={[19.4, F, 11.6]} scale={.55} />
        {home && <Fire position={[1.6, F, -5]} scale={.7} />}
        <Wood trees={trees} />
        <Notable model="priest-1825" at={[1, F, -11.9]} facing={.02} metre={M} clip="talk" talking={id.startsWith('vasilkov') && line === 1 && !id.includes('square')} />
        {!aloud && <Notable model="muravyov" at={[5.4, F, -7.8]} facing={home ? .9 : 1} metre={M * 1.03} clip={home && line >= 2 ? 'wait' : home && line === 1 ? 'talk' : 'idle'} talking={home && line === 1} />}
        <Crowd key={home ? 'home' : aloud ? 'aloud' : 'square'} metre={M} members={ranks} />
        <Crowd key={`folk-${id}-${line}-${news}`} metre={M} members={folk} />
        {square && <Breath from={breath} />}
    </>;
}
