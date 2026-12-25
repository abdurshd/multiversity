/* The governor's waiting room in Irkutsk, winter 1827: a warm room that people are made to wait in. Three units to a metre. */
import { useMemo } from 'react';
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { Chairs, Table, type Place } from '../Furniture';
import { planks, rug } from '../floors';
import { buildDoors } from '../joinery';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { canvasTexture } from '../textures';
import { Candles } from './candles';
import { seeded } from './geometry';

const M = 3, F = .2, WOOD = '#5b3b28', BRASS = '#c7983f';
const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);
const lathe = (points: [number, number][], n = 20) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), n);
const LOOK = (): RoomLook => ({ wall: '#8fa596', ceiling: '#ded6c4', trim: '#e6dfcd', floor: planks('#8a6240'), polish: .6, panels: 'low', dado: '#d8d0bc' });
const PANES: Opening[] = [{ at: -3.4, y: 2.6, w: 2.8, h: 5.4 }, { at: 4.1, y: 2.6, w: 2.8, h: 5.4 }];
const TABLE: Vec3 = [2.6, F, -2.9], TOP = F + .78 * M;

/** The Empire east of the Urals as an engraver of the time drew it: coast, rivers, Baikal, and the post road in red. */
const siberia = () => canvasTexture('siberia-1827', 1024, (c, size) => {
    c.fillStyle = '#d9c89c'; c.fillRect(0, 0, size, size);
    const random = seeded(5); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${90 + random() * 60},${70 + random() * 40},30,${random() * .06})`; c.fillRect(random() * size, random() * size, 30 * random(), 30 * random()); }
    const at = (lon: number, lat: number): [number, number] => [60 + (lon - 28) / 152 * 904, 150 + (77 - lat) / 38 * 700];
    const line = (points: [number, number][], close = false) => { c.beginPath(); points.forEach((p, i) => { const [x, y] = at(...p); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); if (close) c.closePath(); };
    line([[28, 60], [30, 69.5], [40, 67], [44, 68], [55, 68.6], [60, 70], [68, 69], [73, 71.5], [80, 73], [88, 75.5], [104, 77.6], [113, 73.8], [128, 73], [140, 72.6], [152, 71], [161, 69.6], [171, 70], [180, 69], [180, 65], [175, 62.4], [164, 60], [162, 56], [157, 51], [155.6, 57], [163, 62], [155, 59.4], [143, 59.2], [135, 54.6], [141, 53], [140, 48], [132, 43], [131, 47.6], [121, 53], [117, 49.6], [108, 49.4], [98, 50.4], [88, 49.2], [80, 50.6], [70, 54.6], [60, 51], [50, 51.4], [48, 46], [38, 47], [31, 46.6], [24, 51]], true);
    c.fillStyle = '#c9ce9d'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#6f97a0aa'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#4b3a2a'; c.stroke();
    c.strokeStyle = '#4c7482'; c.lineWidth = 3.4; for (const r of [[[86, 50], [78, 56], [70, 60], [66, 65], [70, 69]], [[95, 52], [91, 58], [89, 65], [84, 71]], [[104, 54], [112, 60], [122, 62], [129, 66], [126, 72.4]], [[112, 51], [122, 53], [130, 48.4], [140, 53]], [[46, 57], [49, 55], [46, 49], [48, 46]]] as [number, number][][]) { line(r); c.stroke(); }
    c.strokeStyle = '#3f6a80'; c.lineWidth = 10; c.lineCap = 'round'; line([[104.4, 51.7], [107, 53.2], [109.4, 55.4]]); c.stroke();
    c.strokeStyle = '#a4322a'; c.lineWidth = 5; c.setLineDash([14, 8]); line([[30.3, 59.9], [37.6, 55.8], [49, 55.8], [60, 57], [68, 58.2], [75, 56.6], [85, 56.4], [93, 56], [104.3, 52.6], [107, 51.6], [113, 52], [116.6, 51.4]]); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#2f231a'; c.font = 'italic 22px Georgia, serif';
    for (const [name, lon, lat, dx, dy] of [['С.-Петербургъ', 30.3, 59.9, 8, -12], ['Москва', 37.6, 55.8, 6, 28], ['Тобольскъ', 68, 58.2, -40, -14], ['Томскъ', 85, 56.4, -20, -14], ['Иркутскъ', 104.3, 52.6, -96, 30], ['Нерчинскъ', 116.6, 51.4, -6, 34], ['Якутскъ', 129.6, 62, 10, 0]] as const) { const [x, y] = at(lon, lat); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.fillText(name, x + dx, y + dy); }
    c.strokeStyle = '#6b5638'; c.lineWidth = 5; c.strokeRect(26, 26, size - 52, size - 52); c.lineWidth = 2; c.strokeRect(38, 38, size - 76, size - 76);
    c.font = '700 44px Georgia, serif'; c.textAlign = 'center'; c.fillText('СИБИРЬ', size * .5, 104);
});

/** What stands along the walls: the stove, benches, the chest, coats on their pegs, firewood, the tea table. */
function buildFittings() {
    const out: ReturnType<typeof piece>[] = [], random = seeded(27);
    // the Dutch stove, white tiles with blue flowers
    out.push(box([1.1, .2, 1.1], [4.02, .1, 1.35], '#5a5148'), box([1, 2.5, 1], [4.05, 1.4, 1.35], '#d5dcdc'), box([1.12, .12, 1.12], [4.05, 2.66, 1.35], '#e9ecea'), box([.8, .4, .8], [4.05, 2.9, 1.35], '#d5dcdc'));
    for (let y = 0; y < 10; y++) for (let i = 0; i < 4; i++) out.push(box([.012, .225, .222], [3.545, .32 + y * .24, .985 + i * .243], '#f1f2ec'), box([.014, .1, .1], [3.54, .32 + y * .24, .985 + i * .243], (y + i) % 2 ? '#3d6690' : '#6f93b4', [Math.PI / 4, 0, 0]), box([.222, .225, .012], [3.685 + i * .243, .32 + y * .24, 1.855], '#f1f2ec'), box([.1, .1, .014], [3.685 + i * .243, .32 + y * .24, 1.86], (y + i) % 2 ? '#6f93b4' : '#3d6690', [0, 0, Math.PI / 4]));
    out.push(box([.03, .36, .4], [3.52, .56, 1.35], '#2c2a28'), box([.04, .2, .24], [3.51, .54, 1.35], '#ff9a3c'), piece(new SphereGeometry(.025, 8, 6), BRASS, [3.5, .6, 1.2]));
    for (let i = 0; i < 14; i++) out.push(piece(pipe(.055, .5, .05, 8), ['#8a6a48', '#6d5138', '#9c7a55'][i % 3], [3.2 + (i % 5) * .115 + (i > 9 ? .06 : 0), .07 + Math.floor(i / 5) * .105, 2.35], [Math.PI / 2, 0, 0]));
    // a long bench where petitioners sit, and a second one
    for (const [x, z, long, turn] of [[-1.62, -.36, 1.9, 0], [-4.05, -1.05, 1.5, Math.PI / 2]] as const) { const c = Math.cos(turn), s = Math.sin(turn); out.push(box([long, .055, .4], [x, .46, z], WOOD, [0, turn, 0]), box([long, .06, .05], [x - s * .19, .92, z - c * .19], WOOD, [0, turn, 0]), ...[-1, 1].flatMap(k => [box([.06, .46, .36], [x + c * k * long * .45, .23, z - s * k * long * .45], '#4a2f20', [0, turn, 0]), box([.06, .5, .05], [x + c * k * long * .45 - s * .19, .7, z - s * k * long * .45 - c * .19], '#4a2f20', [0, turn, 0])])); }
    // her travelling chest with the lid open, the fur coat over it, needle and thread
    out.push(box([.94, .42, .52], [-3.5, .23, .12], '#6b4630'), box([.98, .06, .56], [-3.5, .46, -.16], '#7a5238', [-1.1, 0, 0]), ...[-.34, .34].map(x => box([.05, .44, .54], [-3.5 + x, .235, .12], '#2f2a26')), piece(new CapsuleGeometry(.16, .5, 4, 12), '#4b3540', [-3.5, .48, .16], [0, .2, Math.PI / 2], [1, 1, 1.6]), piece(new CapsuleGeometry(.09, .5, 4, 10), '#8a6d55', [-3.44, .52, .36], [0, .15, Math.PI / 2]), piece(pipe(.045, .05, .045, 10), '#d8d2c0', [-3.2, .58, .2]));
    // the tea table: a samovar, a pot on its crown, glasses, sugar
    out.push(box([1.1, .05, .7], [-3.7, .74, 2.05], WOOD), ...[-.48, .48].flatMap(x => [-.28, .28].map(z => box([.05, .73, .05], [-3.7 + x, .37, 2.05 + z], '#4a2f20'))), box([1.2, .012, .5], [-3.7, .772, 2.05], '#eee7d6'));
    out.push(piece(lathe([[.1, 0], [.11, .03], [.06, .07], [.07, .1], [.15, .2], [.17, .36], [.15, .44], [.16, .46], [.06, .5], [.06, .56], [.075, .57], [0, .57]], 26), BRASS, [-3.82, .78, 1.98]), piece(pipe(.014, .12, .01, 8), BRASS, [-3.72, .95, 2.12], [Math.PI / 2, 0, .4]), ...[-1, 1].map(s => box([.03, .02, .12], [-3.82 + s * .19, 1.14, 1.98], '#3a2a20')), piece(new SphereGeometry(.06, 14, 10), '#f0eee6', [-3.82, 1.4, 1.98], [0, 0, 0], [1.1, .85, 1]), piece(pipe(.012, .08, .008, 7), '#f0eee6', [-3.74, 1.41, 1.98], [0, 0, -1]));
    for (let i = 0; i < 5; i++) out.push(piece(pipe(.026, .08, .032, 12), i % 2 ? '#b0683a' : '#dfe6e4', [-3.52 + (i % 3) * .1, .82, 1.92 + Math.floor(i / 3) * .15]), piece(pipe(.05, .01, .054, 14), '#e9e4d6', [-3.52 + (i % 3) * .1, .783, 1.92 + Math.floor(i / 3) * .15]));
    // pegs by the door, with the coats and caps of those who have been let in
    out.push(box([1.5, .1, .04], [4.42, 1.86, -.6], WOOD, [0, Math.PI / 2, 0])); for (let i = 0; i < 4; i++) out.push(piece(lathe([[.03, 1.2], [.13, 1.05], [.17, .5], [.22, 0], [.2, .02], [.12, .6]], 14), ['#4b4038', '#5b4634', '#2c3f4c', '#6b5846'][i], [4.3, .62, -1.15 + i * .37], [0, 0, 0], [.55, 1, 1]), piece(new SphereGeometry(.12, 12, 8), ['#3a2c22', '#2a2624', '#4a372a', '#33302c'][i], [4.3, 1.94, -1.15 + i * .37], [0, 0, 0], [1, .7, 1]));
    // galoshes and melted snow
    for (let i = 0; i < 6; i++) out.push(piece(new CapsuleGeometry(.05, .16, 3, 8), '#1f1b18', [4.1 + random() * .05, .06, -1.2 + i * .2], [Math.PI / 2, 0, Math.PI / 2 + (random() - .5) * .5]));
    // the icon corner, with a lamp that is never put out
    out.push(box([.44, .56, .05], [-4.05, 2.42, -2.02], '#8a6428', [0, .78, 0]), box([.34, .46, .06], [-4.045, 2.42, -2.01], '#c9973f', [0, .78, 0]), box([.2, .32, .064], [-4.04, 2.4, -2.005], '#5a2a22', [0, .78, 0]), piece(new SphereGeometry(.06, 12, 10), '#d8a86a', [-4.0, 2.5, -1.97]), piece(new CylinderGeometry(.09, .09, .012, 18), '#e3bb5c', [-4.01, 2.5, -1.985], [Math.PI / 2, 0, -.78]), box([.6, .04, .3], [-4.06, 2.1, -2.0], WOOD, [0, .78, 0]), piece(lathe([[.0, 0], [.05, .03], [.055, .08], [.05, .08], [0, .04]], 14), '#a4322a', [-3.86, 2.12, -1.8]));
    return join(out);
}
/** The frame of the Tsar's portrait and that of the map, a clock, the paper to be signed with pen and ink, the bell nobody answers. */
const buildDesk = () => join([
    box([.22, .006, .32], [0, .005, .02], '#f5efde'), ...Array.from({ length: 13 }, (_, i) => box([.17 - (i * 5 % 4) * .014, .002, .004], [-.004 * (i * 5 % 4), .009, -.1 + i * .017], '#3f3128')), box([.07, .004, .07], [.07, .009, .15], '#a4322a', [0, .3, 0]),
    ...Array.from({ length: 9 }, (_, i) => box([.24, .014, .33], [-.66 + i % 2 * .012, .008 + i * .015, -.04], i % 2 ? '#e4d8bb' : '#efe6cf', [0, (i % 3 - 1) * .06, 0])), ...[0, 1, 2].map(i => box([.27, .045, .2], [.72, .024 + i * .046, -.1], ['#5c2a22', '#2c4135', '#33304a'][i], [0, i * .2, 0])),
    piece(lathe([[.03, 0], [.034, .05], [.02, .06], [.014, .02], [0, .02]], 12), '#23262c', [.24, 0, -.08]), piece(pipe(.004, .3, .015, 5), '#f4efe2', [.27, .17, -.08], [.12, 0, -.35]), piece(lathe([[.045, 0], [.045, .02], [.012, .04], [.03, .1], [.008, .14], [0, .14]], 14), BRASS, [.42, 0, .1]),
]);
const seats: Place[] = [{ at: [2.6, F, -5], turn: 0 }, { at: [-8.2, F, -3.2], turn: 1.1 }];
const leaves = () => buildDoors('#e6dfcd', BRASS);
const STICKS: Vec3[] = [[TABLE[0] - 1.2, TOP, TABLE[2] - .3], [-11.6, F + .78 * M, 5.7]], FLAMES = STICKS.map(([x, y, z]): Vec3 => [x, y + .98, z]);
const buildSticks = () => join(STICKS.flatMap(([x, y, z]) => [piece(lathe([[.2, 0], [.2, .05], [.06, .12], [.05, .46], [.1, .52], [0, .52]], 16), BRASS, [x, y, z]), piece(pipe(.055, .4, .05, 10), '#efe6cf', [x, y + .7, z])]));

export function IrkutskRoom() {
    const { id, line } = useStage(), refuses = (id === 'irkutsk' && line >= 2) || id === 'irkutsk-choice', signs = id === 'signs', moved = signs && line >= 1, thaw = id === 'thaw', walk = id === 'irkutsk-room';
    const look = useMemo(LOOK, []), carpet = useMemo(() => rug('#5c3530', '#2c3a40', '#c49a62'), []), map = useMemo(siberia, []);
    const speaks = (signs && line === 0) || (thaw && line === 1), stands = signs || thaw || refuses;
    const people = useMemo((): Member[] => {
        const at = (kind: string, x: number, z: number, facing: number, clip: Member['clip'], tint?: string): Member => ({ kind, position: [x, F, z], facing, clip, tint, phase: Math.abs(x * 1.3 + z) % 9 });
        return [
            at('officer-1825-bare', 2.6, -4.9, 0, 'desk', '#3f5a4a'), at('guard-1825', 10.4, -5.2, -.6, 'breathe', '#59626a'), at('yamshchik', walk ? 7 : 9.4, 7.6, walk ? -1.9 : -2.4, walk ? 'talk' : 'wait', '#7a5a42'),
            at('muzhik-2', -12, -2.4, Math.PI / 2, 'sit', '#5d5148'), at('headscarf-woman', -12, -4, Math.PI / 2, 'sit', '#74503f'), ...(stands ? [at('victorian-gent', -2.2, -1.2, .8, 'listen', '#406a5b')] : []),
        ];
    }, [walk, stands]);
    return <>
        <Room width={27} depth={14} height={10.6} look={look} back={PANES} />
        {PANES.map(({ at, y, w, h }) => <group key={at}><Sash at={[at, y, -7]} w={w} h={h} cols={2} rows={4} frame="#e6dfcd" /><mesh position={[at, y + h / 2, -7.36]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={thaw ? '#c9dcc4' : '#a9c2de'} toneMapped={false} /></mesh><Drapes at={[at, y - .7, -6.8]} w={w} h={h + .6} cloth="#6d3a34" /></group>)}
        <Rug at={[-1.6, F, 1.6]} w={12} d={6.4} pattern={carpet} />
        <Model build={buildFittings} position={[0, F, 0]} scale={M} roughness={.62} metalness={.06} grain="none" />
        <mesh position={[-8.4, 6.1, -6.82]}><planeGeometry args={[5.6, 5.2]} /><meshStandardMaterial map={map} roughness={.85} userData={{ grain: 'none' }} /></mesh>
        <mesh position={[-8.4, 6.1, -6.9]} castShadow><boxGeometry args={[6, 5.6, .12]} /><meshStandardMaterial color="#5b3b28" roughness={.6} /></mesh>
        <Table at={TABLE} long={5.8} deep={2.6} high={.78 * M} legs="drawers" wood={WOOD} inset="#31493d" scale={M} />
        <Chairs style="georgian" cloth="#3c5a4c" frame="#4b2f1f" scale={M} places={seats} />
        <group position={[TABLE[0], TOP + .01, TABLE[2]]} scale={M}><Model build={buildDesk} roughness={.55} metalness={.1} grain="none" /></group>
        <Model build={buildSticks} roughness={.35} metalness={.45} grain="none" />
        <Candles at={FLAMES} light={[TABLE[0] - 1, TOP + 2.4, TABLE[2] + .8]} power={44} reach={18} />
        <Candles at={[[-11.5, F + 2.22 * M, -5.4]]} light={[-10.8, F + 2.3 * M, -4.6]} power={12} reach={8} size={.8} />
        <Model build={leaves} position={[8.8, F, -6.9]} scale={M * 1.08} roughness={.5} metalness={.05} grain="none" />
        <spotLight position={[-3.4, 9, -13]} target-position={[-1, 0, 3]} color={thaw ? '#fff0cf' : '#d9e8fb'} intensity={900} angle={.5} penumbra={.8} distance={44} decay={1.7} />
        <pointLight position={[10.2, 1.9, 4]} color="#ff9a4a" intensity={24} distance={11} decay={1.7} />
        <pointLight position={[-2, 8.4, 8.4]} color="#ffe2bd" intensity={74} distance={32} decay={1.8} />
        <pointLight position={[6.4, 7.6, 2]} color="#ffdcb0" intensity={34} distance={20} decay={1.8} />
        <hemisphereLight args={['#cdd6d2', '#4b3a2c', .5]} />
        {/* she sits where she has sat for five months, until she has something to say */}
        <Notable model="trubetskaya" at={stands ? [moved ? 1.6 : 2.2, F, moved ? -.6 : -.2] : [-4.6, F, -1.02]} facing={stands ? moved ? 1.1 : Math.PI - .35 : .1} metre={M} clip={stands ? speaks ? 'talk' : 'wait' : 'sit'} talking={speaks} />
        {!walk && !(id === 'irkutsk' && line < 2) && !(thaw && line === 0) && <Notable model="zeidler" at={[7.6, F, -4.2]} facing={-.75} metre={M * 1.02} clip={moved ? 'think' : refuses ? 'talk' : 'listen'} talking={refuses && id === 'irkutsk'} />}
        {walk && <Notable model="zeidler" at={[8.2, F, -4.6]} facing={-.4} metre={M * 1.02} clip="wait" />}
        <Crowd key={`${id}`} metre={M} members={people} />
    </>;
}
