/* The quay below the Yeongdo bridge in Busan. Everybody who fled south knew one place to meet, this bridge, and the wall beside it was
   covered with names. In metres: the water at -z, the bridge on the +x side with its lifting span. The quay lies QUAY above the water. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab } from '../../battle/machines';
import { Mood } from '../../look/Mood';
import { Sea } from '../../look/Sea';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { buildBundle, buildMailbag } from '../../walk/things';
import { Building } from '../Building';
import { Fire, SmokeColumn } from '../Flames';
import { buildTram } from '../greatwar/motors';
import { Surface, type Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign } from '../helix';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { mason } from '../mason';
import type { Courses } from '../masonry';
import { Model } from '../Model';
import { b, InstancedBoxes, Lamps, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { buildFreighter } from '../ships';
import { buildHandcart } from '../traffic/carts';
import { MountainChain } from './scenery';
import { shop, warehouse } from './port';

const M = 4.5, HALF = Math.PI / 2, QUAY = 1.8, FRONT = -12, WALL = 9.4, UP = 5.4, MID = 17, WIDE = 14;
/** Bundles of every colour, tinted one by one. */
const plain = () => buildBundle('#efe9de', '#ffffff', '#c4bdb0');
const KOREAN = 'bold 150px "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
const GRANITE: Courses = { mortar: '#6a655a', course: .46, long: 1.3, flemish: false, vary: .5, joint: .04 };

/** The ramp of the bridge on its granite wall, and the piers out in the channel. */
function buildRamp() {
    const m = mason(1934), stone = '#9d978a';
    m.wall([WIDE, UP, 62], [MID, UP / 2, 19], stone); m.box([WIDE + .5, .3, 62.4], [MID, UP + .1, 19], '#7b776c');
    m.wall([WIDE + 1.6, UP + 3.4, 5], [MID, UP / 2 - 1.2, FRONT - 2.6], stone); m.box([WIDE + 2, .4, 5.4], [MID, UP + .3, FRONT - 2.6], '#b3ada0');
    for (const s of [-1, 1]) { m.box([.34, 1, 62], [MID + s * (WIDE / 2 - .1), UP + .7, 19], '#a8a294'); m.box([.5, .16, 62], [MID + s * (WIDE / 2 - .1), UP + 1.26, 19], '#bbb5a6'); m.wall([2.2, 4.6, 2.2], [MID + s * (WIDE / 2 + .1), UP + 2.2, FRONT - 3], '#a8a294'); m.box([2.6, .3, 2.6], [MID + s * (WIDE / 2 + .1), UP + 4.6, FRONT - 3], '#c3bdae'); m.box([1.6, .8, 1.6], [MID + s * (WIDE / 2 + .1), UP + 5.1, FRONT - 3], '#8f8a7d'); }
    for (let i = 0; i < 3; i++) { m.wall([WIDE + 1, 9.4, 4.4], [MID, 1.4, FRONT - 38 - i * 32], stone); m.box([WIDE + 1.6, .5, 5], [MID, 6.2, FRONT - 38 - i * 32], '#b3ada0'); }
    return m.done();
}
/** Steel spans that stay where they are, each on two shallow arches. */
function buildSpans() {
    const out: BufferGeometry[] = [], steel = '#5d6a68', dark = '#414b4a';
    for (let i = 0; i < 2; i++) {
        const z = FRONT - 54 - i * 32;
        out.push(piece(box(WIDE, .6, 32), '#6c6a62', [MID, UP + 1.5 - 1.3, z]));
        for (const s of [-1, 1]) { const x = MID + s * (WIDE / 2 - .4); for (let k = 0; k < 16; k++) { const u = (k + .5) / 16 * 2 - 1, h = .5 + u * u * 2.4; out.push(piece(box(.3, h, 2.02), k % 2 ? steel : dark, [x, UP - .1 - h / 2, z + u * 15])); } for (let k = 0; k <= 16; k++) out.push(piece(box(.08, 1.05, .08), steel, [x, UP + 1, z - 16 + k * 2])); for (const y of [1.1, 1.5]) out.push(piece(box(.08, .08, 32), steel, [x, UP + y - .02, z])); }
    }
    return join(out);
}
/** The span that is lifted for the ships, from its hinge at the shore. */
function buildLeaf() {
    const out: BufferGeometry[] = [], steel = '#5d6a68', dark = '#454f4e', long = 31;
    out.push(piece(box(WIDE - .4, .4, long), '#6c6a62', [0, 0, -long / 2])); for (const s of [-1, 1]) for (const g of [.8, .75 + .72]) out.push(piece(box(.07, .06, long), '#8d8a80', [s * g * 1.5, .23, -long / 2]));
    for (const x of [-6.2, -2.1, 2.1, 6.2]) { out.push(piece(slab([[0, -.2], [-long, -.2], [-long, -.9], [-long * .6, -1.3], [0, -2.5]], .34, .02), Math.abs(x) > 3 ? steel : dark, [x, 0, 0])); }
    for (let i = 0; i < 12; i++) { out.push(piece(box(WIDE - 1.4, .5, .22), dark, [0, -.55, -1.6 - i * 2.6])); if (i < 11) for (const s of [-1, 1]) out.push(piece(box(.14, .14, 4.9), steel, [s * 4.1, -.8, -2.9 - i * 2.6], [0, s * (i % 2 ? 1 : -1) * 1.0, 0])); }
    for (const s of [-1, 1]) { for (let i = 0; i <= 15; i++) out.push(piece(box(.08, 1.1, .08), steel, [s * 6.6, .7, -.6 - i * 2])); for (const y of [.8, 1.24]) out.push(piece(box(.08, .08, long), steel, [s * 6.6, y, -long / 2])); }
    out.push(piece(box(WIDE - 1, 2.2, 3.4), dark, [0, -1.2, 1.4])); return join(out);
}
/** Twice a day the bridge opened and half the city stopped to look. */
function Leaf({ still }: { still: boolean }) {
    const leaf = useRef<Group>(null);
    useFrame(({ clock }) => { if (!leaf.current) return; const t = clock.elapsedTime % 80, k = still ? 0 : t < 26 ? Math.min(1, t / 26) : t < 52 ? 1 : Math.max(0, 1 - (t - 52) / 24); leaf.current.rotation.x = .12 * (still ? 0 : 1) + (k * k * (3 - 2 * k)) * 1.12; });
    return <group ref={leaf} position={[MID, UP + .28, FRONT - 5]}><Model build={buildLeaf} roughness={.6} metalness={.3} /></group>;
}

function buildTown() {
    const m = mason(1951); [-44, -35.5, -27, -18, -9.4, -.8].forEach((x, i) => i % 3 === 1 ? warehouse(m, x, -2, 7.8, 10, i) : shop(m, x, 0, 7.6, 8, i)); return m.done();
}
/** How high the ground lies on each terrace: of the island, and of the hill behind the market. */
const ISLE = (x: number, row: number) => 1.4 + row * 2.7 * (1 - Math.min(.75, ((x - 6) / 110) ** 2)) + Math.sin(x * .09) * 1.2, HILL = (z: number, row: number) => 1.8 + row * 2.6 * (1 - Math.min(.7, ((z - 4) / 74) ** 2)) + Math.sin(z * .13) * .8;
/** Houses of boards, flattened tins and tarred paper, up every slope of the city. */
const SHACKS: Placement[] = (() => {
    const out: Placement[] = [], r = mulberry32(51), walls = ['#8a745a', '#9c8a6c', '#6f6250', '#7d7a70', '#a08c70', '#5f594e'], roofs = ['#4a4742', '#5d564c', '#76695a', '#6b4a3c', '#8d9091'];
    const put = (x: number, y: number, z: number, s: number) => { const w = (3 + r() * 2.4) * s, h = (2.1 + r() * .7) * s, d = (2.8 + r() * 1.4) * s, turn = (r() - .5) * .5, i = out.length; out.push(b(x, y + h / 2 - 1, z, w, h + 2, d, walls[i % 6], [0, turn, 0]), b(x, y + h + .1, z, w + .5, .16, d + .6, roofs[(i * 3) % 5], [(r() - .5) * .2, turn, (r() - .5) * .16]), b(x + Math.sin(turn) * d / 2, y + h * .45, z + Math.cos(turn) * d / 2 + .02, .9 * s, 1.6 * s, .08, '#2b2620', [0, turn, 0])); };
    for (let row = 0; row < 15; row++) for (let i = 0; i < 27; i++) if (r() < .93) { const x = -84 + i * 6.4 + r() * 2.6 + row % 2 * 3; put(x, ISLE(x, row) , -103.4 - row * 5 - r() * .8, 1.2); }
    for (let row = 0; row < 11; row++) for (let i = 0; i < 17; i++) if (r() < .93) { const z = -40 + i * 5.2 + r() * 1.6; put(-62.6 - row * 4.6 - r() * .8, HILL(z, row), z, 1.1); }
    return out;
})();
/** The ground they stand on. */
const SLOPES: Placement[] = [...Array.from({ length: 15 * 16 }, (_, n) => { const row = Math.floor(n / 16), x = -92 + n % 16 * 12, y = ISLE(x, row); return b(x, y - 20, -106 - row * 5, 12.4, 40, 9, ['#6f6a49', '#7a6e50', '#676446'][(n * 7) % 3]); }), ...Array.from({ length: 11 * 10 }, (_, n) => { const row = Math.floor(n / 10), z = -44 + n % 10 * 10, y = HILL(z, row); return b(-65 - row * 4.6, y - 20, z, 8.6, 40, 10.4, ['#6f6a49', '#7a6c50', '#69664a'][(n * 7) % 3]); })];
const QUAYSIDE: Placement[] = [b(-43, QUAY / 2 - .35, 38, 186, QUAY + .66, 100, '#8b8474'), ...Array.from({ length: 40 }, (_, i) => b(-68 + i * 2.02, QUAY - .05, FRONT + .35, 1.96, .32, 1, ['#a19a88', '#928b7a', '#aca491'][i % 3])), ...Array.from({ length: 7 }, (_, i) => b(5.6 - i * 7, QUAY / 2 - .1, FRONT - .14, .32, QUAY + .2, .3, '#4a3a2c'))];

/** Paper by paper: names, villages, a date. Some are cloth, some the back of a label. */
const NOTES: Placement[] = (() => {
    const out: Placement[] = [], r = mulberry32(1951), papers = ['#efe8d2', '#e6dcc0', '#f3eede', '#dccfae', '#e9e2d4', '#d8d3c4'];
    for (let i = 0; i < 230; i++) {
        const z = -10.6 + r() * 27, y = QUAY + .55 + r() * 1.75, h = .26 + r() * .16, d = .19 + r() * .15, lean = (r() - .5) * .24, x = WALL + .56 - .02 - (i % 5) * .006;
        if (Math.abs(z - 4) < .42 && Math.abs(y - QUAY - 1.55) < .4) continue;
        out.push(b(x, y, z, .012, h, d, papers[i % 6], [lean, 0, 0])); const n = 3 + i % 3; for (let k = 0; k < n; k++) out.push(b(x - .008, y + (r() - .5) * .03, z - d * .34 + k * d * .68 / (n - 1), .004, h * (.55 + r() * .25), .013, i % 7 ? '#2c2a28' : '#8c2a22', [lean, 0, 0]));
    }
    return out;
})();
const HIS: Placement[] = [b(WALL + .5, QUAY + 1.55, 4, .014, .46, .36, '#f8f3e2', [.04, 0, 0]), ...[0, 1, 2, 3].map(k => b(WALL + .49, QUAY + 1.55, 3.88 + k * .08, .004, .32, .02, k ? '#26242a' : '#8c2a22', [.04, 0, 0]))];

/** The market: boards on boxes under sailcloth and army blankets. */
const stall = (cloth: string, low: string, goods: 'fish' | 'tins' | 'cloth') => () => {
    const out: BufferGeometry[] = [piece(box(2.3, .06, 1.1), '#8d7354', [0, .66, 0])];
    for (const x of [-.95, .95]) out.push(piece(box(.5, .62, .8), low, [x, .32, 0])); for (const x of [-1.15, 1.15]) for (const z of [-.5, .55]) out.push(piece(pipe(.028, 2.15 + (z < 0 ? .25 : 0), .028, 7), '#6a563f', [x, 1.1, z]));
    out.push(piece(box(2.7, .03, 1.7, .01), cloth, [0, 2.24, .02], [.18, 0, .02])); for (let i = 0; i < 9; i++) out.push(piece(box(.3, .12 + i % 3 * .05, .015), cloth, [-1.2 + i * .3, 2.03, .86]));
    for (let i = 0; i < 24; i++) { const x = -.98 + i % 8 * .28, z = -.34 + Math.floor(i / 8) * .33; if (goods === 'fish') out.push(piece(new SphereGeometry(.07, 9, 6), ['#8fa0a6', '#a9b5b8', '#71848c'][i % 3], [x, .73, z], [0, .3 + i % 3 * .1, 0], [2.1, .5, .75])); else if (goods === 'tins') out.push(piece(pipe(.05, .13, .05, 12), ['#5b6442', '#b9a64a', '#9a3a30', '#8d9194'][i * 5 % 4], [x, .755 + (i % 5 === 2 ? .13 : 0), z])); else out.push(piece(box(.25, .07 + i % 3 * .05, .3), ['#8c6f7e', '#5d7488', '#cfc3a4', '#6a7350'][i * 3 % 4], [x, .74, z], [0, i % 3 * .1, 0])); }
    return join(out);
};
const fish = stall('#cfc6ae', '#7c6a52', 'fish'), tins = stall('#6a6f4c', '#7a7350', 'tins'), rags = stall('#b7a98a', '#83694c', 'cloth');
const FISH: Spot[] = [{ at: [-17.5, QUAY, -7.6], turn: HALF }, { at: [-9, QUAY, 19.8], turn: Math.PI - .1 }], TINS: Spot[] = [{ at: [-17.6, QUAY, -3.4], turn: HALF + .05 }, { at: [-17.6, QUAY, 10.4], turn: HALF }], RAGS: Spot[] = [{ at: [-17.4, QUAY, 1.2], turn: HALF - .05 }, { at: [-17.7, QUAY, 5.8], turn: HALF }, { at: [-4.6, QUAY, 20], turn: Math.PI }];
/** Two steps from the wall sit those who can say whether a son is alive, for a fee. */
function buildTeller() {
    return join([piece(box(1, .06, .6), '#7a5c3e', [0, .42, 0]), piece(box(.86, .38, .46), '#6a4f36', [0, .2, 0]), piece(box(.98, .015, .3), '#c9b98a', [0, .458, 0]), piece(box(.24, .06, .17), '#28406a', [-.28, .49, .05], [0, .3, 0]), piece(pipe(.055, .17, .06, 14), '#8a3a2c', [.27, .54, -.06]), ...[0, 1, 2, 3, 4].map(i => piece(pipe(.006, .3, .006, 5), '#d9c48a', [.25 + i * .012, .66, -.07 + i % 2 * .02], [.1 * (i - 2), 0, .1 * (i % 3 - 1)])), piece(box(.5, .04, .5), '#a03c34', [0, .03, -.75])]);
}
const TELLERS: Spot[] = [{ at: [WALL - .9, QUAY, 9.2], turn: -HALF }, { at: [WALL - .9, QUAY, 12.4], turn: -HALF }];
/** A fishing boat with an eye for the shallow harbour: broad, tarred, one mast. */
function buildBoat() {
    const out: BufferGeometry[] = [];
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) out.push(piece(slab([[-4.2, .1 + k * .22], [3.6, .02 + k * .22], [4.9, .46 + k * .26], [5, .7 + k * .26], [3.6, .24 + k * .22], [-4.2, .32 + k * .22]], .07, .01), ['#5f4632', '#6e5238', '#574030'][k % 3], [s * (.72 + k * .13), -.1, 0], [0, 0, s * -.42]));
    out.push(piece(box(1.8, .08, 7.6), '#8a6a48', [0, .52, -.3]), piece(box(2.5, 1.3, .12), '#5f4632', [0, .62, -4.2]), piece(box(1.5, .95, 1.8), '#7f6a50', [0, 1, -2.7]), piece(box(1.8, .08, 2.1), '#54483a', [0, 1.52, -2.7]), piece(pipe(.09, 6.4, .06, 9), '#8a7048', [0, 3.6, .7]), piece(pipe(.05, 4.4, .04, 7), '#8a7048', [0, 4.3, -.9], [1.42, 0, 0]), piece(pipe(.28, 3.8, .2, 10), '#b7a788', [0, 4.1, -.9], [1.42, 0, 0]));
    for (let i = 0; i < 5; i++) out.push(piece(new TorusGeometry(.2, .07, 7, 14), '#2d2b29', [(i % 2 ? 1 : -1) * 1.44, .72, -3 + i * 1.5], [0, HALF, 0])); return join(out);
}
const BOATS: Spot[] = [[-1.2, -15.6, 1.62], [-12, -15.4, 1.5], [-22.5, -15.8, 1.66], [-32, -15.6, 1.55], [-6, -22, 1.3], [-18, -23, 1.8], [-39, -24, 1.1]].map(([x, z, turn]) => ({ at: [x, .2, z], turn }));
const CARTS: Spot[] = [{ at: [-12.6, QUAY, 14.6], turn: .7 }, { at: [2.6, QUAY, 16.6], turn: -.6 }], BUNDLES: Spot[] = [[-13.2, 13], [-12.8, 12.5], [6.6, -8.4], [7.1, -8.9], [6.2, -9.2], [-2.6, -9.7], [-3.2, -9.5], [-11.2, -9.3]].map(([x, z], i) => ({ at: [x, QUAY, z], turn: i * 1.9, size: 1 + i % 3 * .2, tint: ['#a8553f', '#8c9a94', '#c9b98a'][i % 3] }));

const TINT = ['#e4dccb', '#b9ae98', '#8f8a7d', '#cfc4ac', '#7c7f7c', '#a2917a'], KINDS = ['hanbok-woman', 'korea-man', 'korea-woman', 'hanbok-man-b', 'hanbok-woman-b', 'korea-man-b', 'hanbok-elder'];
const folk = (x: number, z: number, facing: number, clip: ClipName, i: number, kind = KINDS[i % 7]): Member => ({ kind, position: [x, QUAY, z], facing, clip, phase: i * 1.7 % 9, tint: TINT[(i * 5) % 6], size: kind === 'korea-boy' ? .74 : 1 });
/** At the wall: they read, they write, they stand there. */
const READERS: Member[] = [[8.9, -9, 'look'], [8.7, -7.6, 'think'], [8.95, -5.2, 'look'], [8.6, -2.6, 'talk'], [8.9, -1.7, 'listen'], [8.8, 1.2, 'think'], [8.9, 6.4, 'look'], [8.8, 15, 'look'], [8.5, 16.2, 'wait']].map(([x, z, clip], i) => folk((x as number) - .15, z as number, HALF + (i % 3 - 1) * .3, clip as ClipName, i));
const TRADERS: Member[] = [folk(-18.7, -7.6, HALF, 'talk', 1, 'korea-woman'), folk(-18.8, -3.4, HALF, 'nod', 2, 'korea-man-b'), folk(-18.6, 1.2, HALF, 'talk2', 3, 'hanbok-woman'), folk(-18.8, 5.8, HALF, 'look', 4, 'korea-woman'), folk(-18.8, 10.4, HALF, 'talk', 5, 'korea-man'), folk(-9, 21, Math.PI, 'talk2', 6, 'korea-woman'), folk(-4.6, 21.2, Math.PI, 'nod', 0, 'hanbok-elder'),
    folk(-15.9, -7.1, -HALF, 'look', 8), folk(-15.8, -3, -HALF, 'think', 9), folk(-15.9, 1.6, -HALF - .3, 'talk', 10), folk(-15.8, .6, -HALF + .3, 'nod', 11), folk(-16, 10, -HALF, 'listen', 12), folk(-8.6, 18.2, 0, 'look', 13), folk(-4.2, 18.4, .2, 'talk', 14),
    folk(WALL - .05, 9.2, -HALF, 'sit', 6, 'hanbok-elder'), folk(WALL - .05, 12.4, -HALF, 'sit', 4, 'hanbok-woman-b'), folk(7.35, 9.1, HALF, 'crouch', 2, 'korea-woman'), folk(7.4, 12.6, HALF, 'crouch', 7, 'hanbok-woman')];
/** Along the edge, with everybody's eyes on the bridge. */
const WATCHERS: Member[] = [[-3.6, -10.4], [-2.2, -10.7], [-.9, -10.3], [1.6, -10.8], [3.4, -10.5], [-9.6, -10.5], [-11, -10.7], [-13.4, -10.2]].map(([x, z], i) => folk(x, z, Math.PI - .7 - i * .03, (['look', 'cheer', 'wait', 'look', 'talk'] as ClipName[])[i % 5], i, i === 1 || i === 6 ? 'korea-boy' : undefined));
/** The boy who has stood beside the same post since January. */
const BOY: Vec3 = [6.9, QUAY, -4.1];
const LAST: Member[] = (() => { const r = mulberry32(50), out: Member[] = [{ kind: 'korea-man-b', position: [-1.2, QUAY, -11.1], facing: .2, clip: 'urge', phase: 2, tint: '#5f6a72' }]; for (let i = 0; i < 66; i++) { const x = -22 + r() * 26, z = -10.9 + r() * 5.4; if (x > -3.4 && x < 1.6) continue; out.push(folk(x, z, Math.PI + (r() - .5) * .9, (['wait', 'urge', 'look', 'talk', 'argue', 'breathe'] as ClipName[])[i % 6], i, i % 9 === 4 ? 'korea-boy' : undefined)); } for (let i = 0; i < 12; i++) out.push(folk(-13 + i * 1.7, 2 + i % 4 * 2.6, Math.PI + (r() - .5) * .3, i % 3 ? 'wait' : 'look', i)); return out.filter(m => !(m.position[2] > 1 && m.position[0] > -6 && m.position[0] < .5)); })();
const LAMP_SPOTS: Vec3[] = [[-13.6, -6], [-13.6, 9], [4.4, -6], [4.4, 14]].map(([x, z]) => [x * M, QUAY * M, z * M]);
const WINDOWS: Placement[] = SHACKS.filter((_, i) => i % 3 === 2 && i % 4 !== 1).map(({ at: [x, y, z] }) => b(x + .4, y + .4, z + .12, .5, .5, .1, '#ffcf7e'));

export function Yeongdo() {
    const { id, ending } = useStage(), last = /last-boat|last-night|seat/.test(id) || !!ending, pinned = useDone('pinned-a-note'), brought = useDone('carried-letters');
    const people = useMemo(() => last ? LAST : [...READERS, ...TRADERS, ...WATCHERS, folk(BOY[0], BOY[2], -.9, 'wait', 3, 'korea-boy')], [last]);
    return <group>
        {last && <Mood top="#0e1526" horizon="#5b3a34" sun="#90a4cc" cover={.55} night />}
        <Sea x={-40} y={.4} z={-560} size={900 * M * .8} depth={1012} color={last ? '#22313f' : '#4d7480'} calm />
        <MountainChain centers={[[40, -1090, 420, 190, 190], [-460, -700, 230, 220, 120], [-560, 40, 130, 330, 170], [520, -760, 260, 180, 110], [120, 480, 360, 120, 90]]} />
        <group scale={M}>
            <InstancedBoxes items={QUAYSIDE} shadow /><InstancedBoxes items={SLOPES} /><InstancedBoxes items={SHACKS} shadow />
            {last && <GlowBoxes items={WINDOWS} boost={1.4} />}
            <Building build={buildRamp} courses={GRANITE} /><Model build={buildSpans} roughness={.6} metalness={.3} /><Leaf still={last} />
            <Building build={buildTown} at={[-27, QUAY, 2]} turn={HALF} lit={last ? .5 : .05} /><Building build={buildTown} at={[8, QUAY, 29]} turn={Math.PI} lit={last ? .5 : .05} />
            <InstancedBoxes items={NOTES} />{pinned && <InstancedBoxes items={HIS} glow={.25} />}
            <Many build={fish} spots={FISH} roughness={.75} metalness={0} grain="none" /><Many build={tins} spots={TINS} roughness={.6} metalness={.1} grain="none" /><Many build={rags} spots={RAGS} roughness={.9} metalness={0} grain="none" />
            <Many build={buildTeller} spots={TELLERS} roughness={.7} metalness={0} grain="none" /><Many build={buildBoat} spots={BOATS} roughness={.85} metalness={0} grain="none" />
            <Many build={handcart} spots={CARTS} roughness={.8} metalness={.05} grain="none" /><Many build={plain} spots={BUNDLES} roughness={.92} metalness={0} grain="none" />
            <Model build={buildTram} position={[MID - 3, UP + .3, 4]} rotation={[0, 0, 0]} roughness={.5} metalness={.15} grain="none" />
            {!last && <Model build={buildBox} position={[3.4, QUAY, 6.2]} rotation={[0, .3, 0]} roughness={.85} metalness={0} grain="none" />}
            {last && brought && <Many build={buildMailbag} spots={ABOARD} roughness={.95} metalness={0} grain="none" />}
            <Crowd key={last ? 'last' : 'wall'} members={people} />
            <group position={last ? [-60, 0, -120] : [-104, 0, -92]} rotation-y={last ? 1.1 : 1.9}><Model build={freighter} roughness={.7} metalness={.12} /></group>
        </group>
        <Surface at={[-18 * M, QUAY * M + .1, 7 * M]} size={[56 * M, 38 * M]} kind="gravel" tile={10} />
        <Lamps points={LAMP_SPOTS} height={22} lit={last} color="#3c3f3d" />
        <Sign text="사주 · 운명 감정" at={[(WALL + .42) * M, (QUAY + 2.6) * M, 10.8 * M]} rotation={[0, -HALF, 0]} width={2.6 * M} height={.52 * M} color="#7a1f1a" background="#e9dfc4" lit={false} font={KOREAN} />
        <Sign text="영도다리에서 만나자" at={[(WALL + .42) * M, (QUAY + 3) * M, -2 * M]} rotation={[0, -HALF, 0]} width={4.4 * M} height={.62 * M} color="#22242a" background="#efe7d0" lit={false} font={KOREAN} />
        {last && <><Fire position={[-11 * M, QUAY * M, -2 * M]} scale={2.2} /><Fire position={[-3 * M, QUAY * M, 12 * M]} scale={2} />{[[-330, 60], [-380, -60], [-250, 190], [90, 330]].map(([x, z], i) => <SmokeColumn key={i} at={[x, 40, z]} height={150} spread={2.6} color="#4a3a34" strength={.6} />)}<pointLight position={[-60 * M, 30 * M, 20 * M]} color="#ff7a3a" intensity={3600} distance={700} decay={1.5} /></>}
    </group>;
}
/** A crate for a desk, with a pencil on a string. */
const buildBox = () => join([piece(box(.8, .62, .56), '#8d7354', [0, .31, 0]), ...[-.22, 0, .22].map(y => piece(box(.82, .03, .58), '#6d573f', [0, .31 + y, 0])), piece(box(.3, .02, .22), '#efe8d2', [-.2, .63, .1], [0, .3, 0]), piece(pipe(.008, .18, .008, 6), '#a8432f', [.22, .64, .02], [Math.PI / 2, 0, .5])]);
const handcart = buildHandcart('boxes'), freighter = () => buildFreighter(false), ABOARD: Spot[] = [{ at: [-1.8, .82, -15.4], turn: .4 }];
