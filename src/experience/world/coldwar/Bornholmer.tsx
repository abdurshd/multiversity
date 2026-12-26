/* The Bösebrücke at Bornholmer Strasse on the night of 9 November 1989: a steel arch over the railway, the control post in front of it,
   and a street full of people who have watched the news. In the world where the West gave Berlin up, the same kind of bridge stands
   over the Elbe in 1961. In metres, the west at -z. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';
import { Sea } from '../../look/Sea';
import { Wood } from '../../look/Wood';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { buildTelephone } from '../deskware';
import { Surface, type Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign } from '../helix';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { Houses } from '../Houses';
import type { House } from '../houseKit';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { buildSaloon, buildWatchtower } from './machines';

const M = 4.5, HALF = Math.PI / 2, START = -10, LONG = 88, MID = START - LONG / 2, SIDE = 8.4;

/** How high the road runs over the meadows of the Elbe. */
export const BANK = 2.2;
const BANKS: Placement[] = [b(0, -1.3, 40, 60, 2.5, 100, '#6d7a4a'), b(0, -1.3, START - LONG - 50, 90, 2.5, 100, '#66724a'), b(0, -.9, START + .6, 24, 2.6, 1.6, '#8d8a80'), b(0, -.9, START - LONG - .6, 24, 2.6, 1.6, '#8d8a80'), ...[.33, .67].map(k => b(0, -1.4, START - LONG * k, 22, 2.6, 2.6, '#8d8a80'))];

/** Two riveted arches rise beside the roadway, tied together over it, with hangers down to the deck. */
function buildArches() {
    const out: BufferGeometry[] = [], steel = '#5f6b62', dark = '#4a554d', n = 26, rise = (u: number) => 1.2 + 10.6 * (1 - u * u);
    for (const s of [-1, 1]) {
        for (let i = 0; i < n; i++) {
            const u = i / n * 2 - 1, v = (i + 1) / n * 2 - 1, z0 = MID + u * LONG / 2, z1 = MID + v * LONG / 2;
            for (const [off, w, h] of [[0, .62, .5], [-1.7, .5, .36]] as const) { const y0 = rise(u) + off * (1 - u * u), y1 = rise(v) + off * (1 - v * v), len = Math.hypot(z1 - z0, y1 - y0); out.push(piece(box(w, h, len + .1), off ? dark : steel, [s * SIDE, (y0 + y1) / 2, (z0 + z1) / 2], [-Math.atan2(y1 - y0, z1 - z0), 0, 0])); }
            const y = rise(u), low = y - 1.7 * (1 - u * u); if (i) out.push(piece(box(.2, .14, y - low + .1), steel, [s * SIDE, (y + low) / 2, z0], [HALF, 0, 0]), piece(box(.24, low, .16), i % 2 ? steel : dark, [s * SIDE, low / 2, z0]));
            const y1 = rise(v) - 1.7 * (1 - v * v), d = Math.hypot(z1 - z0, y1 - y); if (i && i < n - 1) out.push(piece(box(.12, .1, d), dark, [s * SIDE, (y + y1) / 2, (z0 + z1) / 2], [-Math.atan2(y1 - y, z1 - z0), 0, 0]));
        }
        out.push(piece(box(.5, 1.0, LONG), dark, [s * SIDE, .1, MID])); for (let i = 0; i <= 60; i++) out.push(piece(box(.05, 1.05, .05), steel, [s * (SIDE + 2.4), .78, START - i * LONG / 60])); for (const y of [.5, .85, 1.28]) out.push(piece(box(.06, .06, LONG), steel, [s * (SIDE + 2.4), y, MID]));
    }
    for (let i = 7; i < n - 6; i++) { const u = i / n * 2 - 1, y = rise(u), z = MID + u * LONG / 2; if (i % 2) out.push(piece(box(SIDE * 2, .34, .3), steel, [0, y, z])); else for (const s of [-1, 1]) out.push(piece(box(.12, .12, Math.hypot(SIDE, LONG / n * 2)), dark, [s * SIDE / 2, y, z], [0, s * Math.atan2(SIDE, LONG / n * 2), 0])); }
    return join(out);
}
/** Deck, kerbs, rails of the tram that no longer runs, and the road before the bridge. */
const ROAD: Placement[] = [b(0, -.5, MID, (SIDE + 2.6) * 2, 1, LONG, '#4c4d4a'), ...[-1, 1].flatMap(s => [b(s * (SIDE - .9), .1, -10, .3, .22, 150, '#8d8a80'), b(s * (SIDE + .9), .08, -10, 3.2, .18, 150, '#6f6d66')]), ...[-2.3, -.9, .9, 2.3].map(x => b(x, .045, -10, .07, .03, 150, '#8f9290'))];
const LINES: Placement[] = [...Array.from({ length: 14 }, (_, i) => b(-4.4, .05, 34 - i * 7, .14, .02, 2.6, '#c9c6b8')), ...Array.from({ length: 14 }, (_, i) => b(4.4, .05, 34 - i * 7, .14, .02, 2.6, '#c9c6b8')), b(0, .055, 1.4, 13.6, .02, .3, '#dad7ca')];

/** The barracks of the control post: flat roofs over the lanes, booths, and lamps that leave no shadow. */
function post(): Placement[] {
    const out: Placement[] = [], wall = '#b7b39f', trim = '#7d7c70', glass = '#2b383d';
    for (const [x, z, w, l] of [[-13.4, -2, 7, 18], [13.8, 1, 6.6, 12]]) {
        const s = Math.sign(x); out.push(b(x, 1.5, z, w, 3, l, wall), b(x, 3.1, z, w + .7, .26, l + .7, '#5a5c58'), b(x, .16, z, w + .08, .32, l + .08, trim));
        for (let i = 0; i < Math.floor(l / 2.4); i++) { const u = z - l / 2 + 1.5 + i * 2.4; out.push(b(x - s * (w / 2 + .03), 1.85, u, .05, 1.1, 1.5, glass), b(x - s * (w / 2 + .06), 1.24, u, .16, .08, 1.7, '#dedaca'), b(x - s * (w / 2 + .05), 1.85, u, .06, 1.1, .06, '#dedaca')); }
    }
    // the booths have windows all round: panel to the elbow, frames, a desk and a stool inside
    for (const x of [-4.6, 4.6]) {
        out.push(b(x, .54, -3.6, 1.7, 1.08, 2.6, '#a8ab9a'), b(x, 1.1, -3.6, 1.8, .06, 2.7, '#dedaca'), b(x, .09, -3.6, 1.76, .18, 2.66, trim), b(x, 2.2, -3.6, 1.72, .3, 2.62, '#a8ab9a'), b(x, 2.42, -3.6, 2.1, .14, 3, '#5a5c58'));
        for (const u of [-.81, .81]) for (const w of [-1.26, -.42, .42, 1.26]) out.push(b(x + u, 1.6, -3.6 + w, .08, .98, .08, '#dedaca'));
        for (const w of [-1.26, 1.26]) out.push(b(x, 1.6, -3.6 + w, .06, .98, .06, '#dedaca'));
        out.push(b(x - .3, 1.17, -3.5, .3, .08, .42, '#c9b48a'), b(x + .35, 1.15, -4.1, .5, .03, .36, '#e6e2d4'));
    }
    out.push(b(0, 4.7, -3.6, 18.4, .3, 6.4, '#63655f'), b(0, 4.46, -3.6, 18.2, .1, 6.2, '#cfcbb8')); for (const x of [-8.8, -2.2, 2.2, 8.8]) for (const z of [-6.2, -1]) out.push(b(x, 2.3, z, .2, 4.6, .2, '#7f827a'));
    // slabs of the wall on both sides, down to the railway
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) out.push(b(s * (18.4 + i * 1.22), 1.8, -8.6, 1.2, 3.6, .2, i % 3 ? '#b9b7ac' : '#aeaca1'));
    return out;
}
const TUBES: Placement[] = [-6, -2, 2, 6].flatMap(x => [-5.4, -2].map(z => b(x, 4.38, z, 2.3, .07, .16, '#f4f6ea')));
const PANES: Placement[] = [-9.2, -4.4, .4, 5].map(z => b(-9.86, 1.85, z, .02, 1.05, 1.42, '#ffe2a6')).concat([-1.9, 2.9].map(z => b(10.46, 1.85, z, .02, 1.05, 1.42, '#ffdf9e')));
const MASTS: [number, number][] = [[-9.4, 9], [9.4, 9], [-9.4, 27], [9.4, 27], [-9.4, 45], [9.4, 45], [-10.4, -22], [10.4, -40], [-10.4, -58], [10.4, -76]];
const buildMast = () => join([piece(pipe(.11, 8.6, .07, 10), '#8d918b', [0, 4.3, 0]), piece(pipe(.05, 1.7, .05, 8), '#8d918b', [.7, 8.55, 0], [0, 0, HALF - .14]), piece(box(.8, .12, .3, .03), '#6d716b', [1.5, 8.6, 0])]);
const HEADS: Placement[] = MASTS.map(([x, z]) => b(x - Math.sign(x) * 1.5, 8.52, z, .7, .05, .24, '#ffe9bd'));

/** Arm of the barrier on its counterweight. */
function buildArm() {
    const out: BufferGeometry[] = []; for (let i = 0; i < 12; i++) out.push(piece(pipe(.075 - i * .002, .56, .075 - i * .002, 12), i % 2 ? '#c2342a' : '#f0ede2', [.28 + i * .56, 0, 0], [0, 0, HALF]));
    for (let i = 1; i < 12; i++) out.push(piece(pipe(.01, .78, .01, 5), '#d9d6ca', [i * .56, -.42, 0])); out.push(piece(pipe(.014, 6.3, .014, 6), '#c2342a', [3.4, -.8, 0], [0, 0, HALF]), piece(box(.9, .4, .3, .04), '#4c514b', [-.7, 0, 0])); return join(out);
}
const buildFoot = () => join([piece(box(.5, 1.15, .5, .03), '#d9d5c8', [0, .57, 0]), piece(box(.7, .12, .7), '#8e8b80', [0, .06, 0]), piece(pipe(.09, .6, .09, 12), '#3c4038', [0, 1.15, 0], [HALF, 0, 0])]);
function Barrier({ up }: { up: boolean }) {
    const left = useRef<Group>(null), right = useRef<Group>(null), k = useRef(up ? 1 : 0);
    useFrame((_, dt) => { k.current += ((up ? 1 : 0) - k.current) * (1 - Math.exp(-Math.min(dt, .1) * 1.5)); if (left.current) left.current.rotation.z = k.current * 1.36; if (right.current) right.current.rotation.z = k.current * -1.36; });
    return <>{[-1, 1].map(s => <group key={s} position={[s * 7.1, 0, 1]}><Model build={buildFoot} roughness={.6} metalness={.1} grain="none" /><group ref={s < 0 ? left : right} position={[0, 1.18, 0]}><group rotation-y={s < 0 ? 0 : Math.PI}><Model build={buildArm} roughness={.5} metalness={.1} grain="none" /></group></group></group>)}</>;
}

/** The small car that half of them had waited twelve years for. */
const trabant = (paint: string, roof: string) => () => {
    const out: BufferGeometry[] = [], glass = '#26323a', dark = '#1c1e20';
    out.push(piece(slab([[1.72, .34], [1.76, .78], [1.62, .92], [.72, .98], [-1.72, .96], [-1.76, .4], [-1.7, .34]], 1.44, .06), paint), piece(slab([[.72, .96], [.3, 1.4], [-.92, 1.42], [-1.3, .96]], 1.28, .06), roof));
    for (const s of [-1, 1]) { for (const z of [1.05, -1.0]) out.push(piece(new TorusGeometry(.215, .075, 10, 22), '#151617', [s * .64, .29, z], [0, HALF, 0]), piece(pipe(.15, .05, .15, 14), '#b9bcb8', [s * .68, .29, z], [0, 0, HALF])); out.push(piece(slab([[.6, .98], [.28, 1.34], [-.3, 1.36], [-.3, .98]], .02, .004), glass, [s * .645, 0, 0]), piece(slab([[-.36, .98], [-.36, 1.36], [-.88, 1.36], [-1.14, .98]], .02, .004), glass, [s * .645, 0, 0]), piece(pipe(.1, .05, .1, 18), '#f4f0dc', [s * .5, .7, 1.76], [HALF, 0, 0]), piece(box(.12, .18, .03), '#a3261f', [s * .6, .74, -1.76]), piece(box(.02, .04, 3.2), '#d9d6ca', [s * .73, .72, 0])); }
    out.push(piece(box(1.1, .42, .02), glass, [0, 1.18, .52], [-.78, 0, 0]), piece(box(1.06, .4, .02), glass, [0, 1.2, -1.12], [.72, 0, 0]), piece(box(.7, .16, .03), dark, [0, .7, 1.77])); for (const z of [1.82, -1.8]) out.push(piece(box(1.42, .1, .07, .03), '#c9ccc8', [0, .42, z]));
    return join(out);
};
const blue = trabant('#8fb0b8', '#e6e2d2'), beige = trabant('#cfc3a0', '#cfc3a0'), grey = trabant('#8c948c', '#d8d4c4');
const BLUE: Spot[] = [{ at: [-3.4, 0, 12.4], turn: Math.PI }, { at: [3.6, 0, 30], turn: Math.PI + .04 }], BEIGE: Spot[] = [{ at: [3.4, 0, 15.6], turn: Math.PI - .03 }, { at: [-3.4, 0, 36], turn: Math.PI }], GREY: Spot[] = [{ at: [-3.6, 0, 22.5], turn: Math.PI + .05 }];
const HOUSES: House[] = [[-24, 24, HALF], [-24, 40, HALF], [-24, 56, HALF], [24, 22, -HALF], [24, 38, -HALF], [24, 54, -HALF]].map(([x, z, turn], i) => ({ at: [x * M, 0, z * M] as Vec3, turn, wide: 15.4, deep: 11, floors: 5, wall: ['#9a917f', '#8d8576', '#a39a86', '#877e70'][i % 4], trim: '#b9b09c', roof: '#5a4a42', pitched: true, seed: i * 7 + 3 }));

const COATS = ['#5f6f7a', '#7a6a58', '#8a5f55', '#4f5a4c', '#8f8570', '#6a5f78', '#a39a86', '#3f4a58'];
const people = (kinds: string[], count: number, seed: number, area: (r: () => number) => [number, number], facing: number, clips: ClipName[], gap = .72): Member[] => { const r = mulberry32(seed), out: Member[] = []; for (let i = 0, tries = 0; i < count && tries < count * 14; tries++) { const [x, z] = area(r); if (out.some(m => Math.hypot(m.position[0] - x, m.position[2] - z) < gap) || [...BLUE, ...BEIGE, ...GREY].some(c => Math.abs(c.at[0] - x) < 1.2 && Math.abs(c.at[2] - z) < 2.3)) continue; const kind = kinds[Math.floor(r() * kinds.length)]; out.push({ kind, position: [x, 0, z], facing: facing + (r() - .5) * .8, clip: clips[Math.floor(r() * clips.length)], phase: r() * 9, tint: COATS[Math.floor(r() * 8)], size: kind === 'boy' || kind === 'girl' || kind === 'modern-boy' ? .76 : .95 + r() * .09 }); i++; } return out; };
const NIGHT_KINDS = ['modern-man-1', 'modern-woman-1', 'modern-woman-6', 'modern-man-3', 'winter-man', 'modern-man-2', 'modern-woman-2', 'modern-woman-4', 'modern-man-5', 'coat-man'];
/** "Tor auf! Open the gate!" */
const CROWD = people(NIGHT_KINDS, 170, 1989, r => [(r() * 2 - 1) * 9.2, 5.2 + r() ** 1.3 * 42], Math.PI, ['cheer', 'urge', 'look', 'clap', 'talk', 'argue', 'wait', 'listen']);
const guard = (x: number, z: number, facing: number, clip: ClipName, phase: number): Member => ({ kind: 'police', position: [x, 0, z], facing, clip, phase, tint: '#77806c' });
const GUARDS: Member[] = [guard(-5.4, .1, 0, 'look', 1), guard(-2.2, -.2, .2, 'wait', 4), guard(3.4, 0, -.1, 'look', 6), guard(5.9, .2, -.3, 'wait', 2), guard(-6.1, -3.9, 1, 'talk', 3), guard(6.4, -4.4, -1.2, 'think', 5), guard(-9.2, -4.5, 1.4, 'argue', 2)];
/** Those who stand right at the arm of the barrier, for whoever comes up to talk to them. */
const FRONT: Member[] = [
    { kind: 'modern-man-5', position: [.66, 0, 1.95], facing: Math.PI, clip: 'argue', phase: 1, tint: '#5f6f7a' }, { kind: 'modern-woman-4', position: [1.5, 0, 2.2], facing: Math.PI + .3, clip: 'look', phase: 3, tint: '#8a5f55' },
    { kind: 'winter-man', position: [-.25, 0, 2.3], facing: Math.PI - .25, clip: 'nod', phase: 5, tint: '#4f5a4c' }, { kind: 'modern-woman-1', position: [-1.2, 0, 2.05], facing: Math.PI - .4, clip: 'wait', phase: 6, tint: '#a39a86' },
];
/** They walk out over the bridge, and some of them turn round once. */
const WALKERS = people(NIGHT_KINDS, 74, 928, r => [(r() * 2 - 1) * 6.4, 4 - r() * 88], Math.PI, ['stroll', 'walk', 'walk'], .9);
const ACROSS = people(['coat-man', 'utility-woman', 'scarf-woman', 'elder-coat', 'cap-man', 'dress-woman', 'winter-woman', 'girl'], 58, 813, r => [(r() * 2 - 1) * 6, 4 - r() * 88], Math.PI, ['stroll', 'walk', 'walk'], .9);
const stream = (live: Live[], _time: number, dt: number) => live.forEach((l, i) => { l.z -= Math.min(dt, .1) * (1.15 + i % 5 * .12); if (l.z < -92) l.z = 4 + i % 7; });
const FAMILIES = people(['coat-man', 'utility-woman', 'scarf-woman', 'elder-coat', 'boy', 'girl', 'cap-man', 'dress-woman'], 46, 1961, r => [(r() * 2 - 1) * 6.6, 5 + r() * 26], Math.PI, ['wait', 'look', 'breathe', 'talk', 'think', 'idle'], 1.1);
function buildCase() { return join([piece(box(.62, .42, .2, .03), '#6b4a30', [0, .22, 0]), piece(box(.63, .03, .21), '#3c2819', [0, .32, 0]), piece(new TorusGeometry(.06, .012, 7, 16, Math.PI), '#3c2819', [0, .43, 0])]); }
const CASES: Spot[] = FAMILIES.filter((_, i) => i % 2 === 0).map(({ position: [x, , z] }, i) => ({ at: [x + .5, 0, z + .1], turn: i * 1.3, size: .8 + i % 3 * .16, tint: ['#ffffff', '#c9b9a0', '#8f98a0'][i % 3] }));
const TREES = Array.from({ length: 22 }, (_, i) => ({ at: [(i % 2 ? 1 : -1) * (15 + i % 5 * 5) * M, 0, (18 + i * 3) * M] as Vec3, tall: (8 + i % 4) * M, species: i % 3 ? 'linden' as const : 'poplar' as const }));
/** Bottles, a cap, a paper cup: what lies about at half past eleven. */
const LITTER: Placement[] = Array.from({ length: 40 }, (_, i) => b(Math.sin(i * 9.1) * 7.6, .06, 3 + i * .9, i % 3 ? .07 : .22, .06, i % 3 ? .22 : .3, ['#3f6a4a', '#d9d4c4', '#8a6a42'][i % 3], [0, i * 1.7, 0]));
const buildSpark = () => piece(new SphereGeometry(.09, 8, 6), '#fff0c0');
/** Flash bulbs on the western side. */
function Flashes() {
    const all = useRef<Group>(null);
    useFrame(({ clock }) => all.current?.children.forEach((o, i) => { const t = (clock.elapsedTime * .9 + i * 1.37) % 5; o.visible = t < .1; }));
    return <group ref={all}>{Array.from({ length: 7 }, (_, i) => <group key={i} position={[-6 + i * 2, 1.9 + i % 2 * .5, -62 - i % 3 * 9]}><Model build={buildSpark} grain="none" /><sprite scale={[5, 5, 1]}><spriteMaterial map={softSprite()} color="#ffffff" transparent opacity={.85} depthWrite={false} fog={false} /></sprite></group>)}</group>;
}

export function Bornholmer({ elbe }: { elbe: boolean }) {
    const { id, ending } = useStage(), raised = useDone('raised-the-barrier'), open = raised || /open|crossed/.test(id) || !!ending;
    const items = useMemo(() => [...ROAD, ...post()], []), moving = open && !/explore|choice/.test(id);
    return <group position-y={elbe ? BANK * M : 0}>
        <Surface at={[0, .06, 26 * M]} size={[17 * M, 72 * M]} kind="setts" tile={9} /><Surface at={[0, .1, MID * M]} size={[15 * M, LONG * M]} kind="setts" tile={9} />
        {elbe && <><Sea y={.45 - BANK * M} z={MID * M} size={620 * M} depth={64 * M} color="#5a7078" calm /><Wood trees={TREES} far /></>}
        {!elbe && <Houses list={HOUSES} metre={M} lit={.42} />}
        <group scale={M}>
            <group><InstancedBoxes items={items} shadow />{elbe && <InstancedBoxes items={BANKS} />}<InstancedBoxes items={LINES} /><Model build={buildArches} roughness={.55} metalness={.35} /></group>
            <Many build={buildMast} spots={LAMPPOSTS} roughness={.5} metalness={.3} grain="none" />
            {!elbe && <><GlowBoxes items={HEADS} boost={2.4} /><GlowBoxes items={PANES} boost={1.3} /></>}<GlowBoxes items={TUBES} boost={elbe ? 1 : 1.9} />
            {!elbe && HEADS.map(({ at }) => <sprite key={at.join()} position={at} scale={[2.1, 1.9, 1]}><spriteMaterial map={softSprite()} color="#ffd89a" transparent opacity={.34} depthWrite={false} /></sprite>)}
            <Barrier up={open} />
            <Many build={buildTelephone} spots={PHONES} roughness={.35} metalness={.1} grain="none" />
            <Crowd members={GUARDS} />
            {elbe ? <>{!/daughter/.test(id) && <Crowd members={FAMILIES} />}{id === 'explore-elbe' && <Notable model="karl-1962" at={[-.88, 0, 2]} facing={Math.PI} clip="wait" />}{moving && <Crowd key="across" members={ACROSS} drive={stream} />}<Many build={buildCase} spots={CASES} roughness={.7} metalness={0} grain="none" /><Model build={buildWatchtower} position={[-13, 0, 14]} roughness={.85} metalness={0} /><Model build={buildWatchtower} position={[13, 0, -104]} roughness={.85} metalness={0} /><Model build={saloon} position={[5.6, 0, -8]} rotation={[0, .3, 0]} roughness={.35} metalness={.3} grain="none" /></>
                : <><Crowd members={CROWD} />{id === 'explore-bornholmer' && <Crowd members={FRONT} />}{moving && <Crowd key="over" members={WALKERS} drive={stream} />}<Many build={blue} spots={BLUE} roughness={.35} metalness={.1} grain="none" /><Many build={beige} spots={BEIGE} roughness={.35} metalness={.1} grain="none" /><Many build={grey} spots={GREY} roughness={.35} metalness={.1} grain="none" /><InstancedBoxes items={LITTER} />{moving && <Flashes />}</>}
        </group>
        <Sign text={elbe ? 'ELBE' : 'BORNHOLMER STRASSE'} at={[0, 5.3 * M, -.3 * M]} width={(elbe ? 3 : 8.6) * M} height={.72 * M} color="#e9e6da" background="#33423c" lit={false} />
        {!elbe && <>
            {[[-6, 10], [6, 10], [-6, 28], [6, 28]].map(([x, z]) => <pointLight key={`${x}${z}`} position={[x * M, 7.6 * M, z * M]} color="#ffcf90" intensity={560} distance={110} decay={1.4} />)}
            <pointLight position={[0, 4 * M, -3.6 * M]} color="#e2f0dc" intensity={210} distance={80} decay={1.4} /><pointLight position={[0, 7 * M, -34 * M]} color="#ffcf90" intensity={620} distance={150} decay={1.4} />
        </>}
    </group>;
}
/** On the sill of each booth. */
const PHONES: Spot[] = [-4.6, 4.6].map(x => ({ at: [x, 1.13, -2.62], turn: 0 }));
const LAMPPOSTS: Spot[] = MASTS.map(([x, z]) => ({ at: [x, 0, z], turn: x > 0 ? Math.PI : 0 }));
const saloon = () => buildSaloon('#2a3038');
