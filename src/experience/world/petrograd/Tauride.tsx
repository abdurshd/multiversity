/* The hall of the Tauride Palace in the night of 18 January 1918: half-round benches, a tribune, sailors in the gallery. In metres. */
import { useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, PlaneGeometry, RingGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { useCurrentBeat, useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Taker, Thing } from '../../walk/DeedScene';
import { useDone, useSettled } from '../../walk/deeds';
import { planks } from '../floors';
import { Many } from '../helix/Many';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { Room, type RoomLook } from '../Rooms';

const M = 1.75;
/** The middle of the half circle, the first and last row of benches, and the way in between them. */
const EYE = -9, FIRST = 6.2, ROWS = 9, STEP = 1.28, WAY = 1.7;
const rise = (row: number) => .12 + row * .19;
const spot = (r: number, a: number, y = 0): Vec3 => [Math.sin(a) * r, y, EYE + Math.cos(a) * r];
/** Every place on the benches, with the angle it looks along. */
const SEATS = Array.from({ length: ROWS }, (_, row) => {
    const r = FIRST + .55 + row * STEP, n = Math.floor(r * 1.42 / .74), out: { at: Vec3; turn: number; row: number }[] = [];
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = (WAY + .55) / r + i * .74 / r; if (a > 1.4 || Math.abs(a - .74) < .55 / r) continue; out.push({ at: spot(r, s * a, rise(row)), turn: s * a + Math.PI, row }); }
    return out;
}).flat();

function buildBench() {
    const wood = '#6d4a30', out: BufferGeometry[] = [piece(new BoxGeometry(.66, .07, .46), '#7d2f2b', [0, .44, 0]), piece(new BoxGeometry(.66, .5, .06), '#7d2f2b', [0, .74, -.25], [-.14, 0, 0]), piece(new BoxGeometry(.7, .05, .08), wood, [0, 1, -.29]), piece(new BoxGeometry(.7, .04, .3), '#855c3c', [0, .78, .62], [.1, 0, 0]), piece(new BoxGeometry(.7, .74, .04), wood, [0, .38, .75])];
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.05, .6, .46), wood, [s * .34, .3, 0]));
    return join(out);
}

/** The Emperor's portrait was cut out in the spring of 1917; the great gilt frame still hangs behind the chair with a few rags of canvas in it. */
function emptyFrame(y: number, z: number): BufferGeometry[] {
    const out: BufferGeometry[] = [], w = 6.9, h = 5.7;
    for (const [wide, deep, off, tone] of [[.5, .14, .12, '#8a6428'], [.2, .24, .3, '#c79a45'], [.12, .18, -.02, '#d9b566']] as const) {
        for (const s of [-1, 1]) {
            out.push(piece(new BoxGeometry(w + off * 2 + wide, wide, deep), tone, [0, y + s * (h / 2 + off), z + deep / 2]));
            out.push(piece(new BoxGeometry(wide, h + off * 2 + wide, deep), tone, [s * (w / 2 + off), y, z + deep / 2]));
        }
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) out.push(piece(new SphereGeometry(.3, 16, 10), '#c79a45', [sx * (w / 2 + .2), y + sy * (h / 2 + .2), z + .14], [0, 0, 0], [1, 1, .55]));
    out.push(piece(new SphereGeometry(.42, 18, 12), '#c79a45', [0, y + h / 2 + .42, z + .12], [0, 0, 0], [1.5, .8, .5]));
    // what the knife left under the upper edge
    const rags = new PlaneGeometry(w - .1, 1, 90, 1), p = rags.attributes.position, hang = mulberry32(1917);
    let low = .3;
    for (let i = 0; i <= 90; i++) {
        low = Math.min(1.5, Math.max(.05, low + (hang() - .5) * .34));
        p.setXYZ(91 + i, p.getX(91 + i) + (hang() - .5) * .05, .5 - low, .03 + low * .12);
    }
    out.push(piece(rags, '#a8977a', [0, y + h / 2 - .5, z + .04]));
    return out;
}

function buildHall() {
    const out: BufferGeometry[] = [], white = '#ece6d8', shade = '#d6cdb9', wood = '#6d4a30', red = '#7d2f2b';
    // steps of the half circle, open in the middle where one walks in
    for (let row = 0; row < ROWS; row++) for (const s of [-1, 1]) {
        const r0 = FIRST + row * STEP, r1 = r0 + STEP + .02, from = WAY / r0, reach = 1.46 - from, y = rise(row);
        const ring = (a0: number, long: number) => new RingGeometry(r0, r1, 40, 1, a0, long).rotateX(-Math.PI / 2);
        out.push(piece(ring(s > 0 ? -Math.PI / 2 + from : -Math.PI / 2 - from - reach, reach), row % 2 ? '#7a5a3e' : '#846346', [0, y, EYE]));
        const front = new CylinderGeometry(r0, r0, y - (row ? rise(row - 1) : 0), 40, 1, true, s > 0 ? from : -from - reach, reach);
        out.push(piece(front, wood, [0, (y + (row ? rise(row - 1) : 0)) / 2, EYE]));
        out.push(piece(new BoxGeometry(.07, y + .72, STEP), wood, [s * WAY, (y + .72) / 2, EYE + Math.sqrt((r0 + STEP / 2) ** 2 - WAY ** 2)]));
    }
    // white columns behind the last row carry the gallery
    const outer = FIRST + ROWS * STEP + .9;
    const column = ([x, y, z]: Triple, high: number, r: number) => { out.push(piece(new BoxGeometry(r * 2.8, .3, r * 2.8), shade, [x, y + .15, z]), piece(new CylinderGeometry(r * .86, r, high - .7, 24), white, [x, y + high / 2, z]), piece(new CylinderGeometry(r * 1.3, r * .9, .26, 24), white, [x, y + high - .3, z]), piece(new BoxGeometry(r * 2.9, .18, r * 2.9), white, [x, y + high - .09, z])); };
    for (let i = 0; i < 14; i++) { const a = -1.42 + i * 2.84 / 13; column(spot(outer, a), 4.3, .28); column(spot(outer, a, 4.9), 4, .24); }
    out.push(piece(new RingGeometry(outer - .5, outer + 3.4, 60, 1, -Math.PI / 2 - 1.5, 3).rotateX(-Math.PI / 2), '#8a6a4a', [0, 4.9, EYE]), piece(new RingGeometry(outer - .5, outer + 3.4, 60, 1, Math.PI / 2 - 1.5, 3).rotateX(Math.PI / 2), white, [0, 4.3, EYE]));
    for (const [y, h, tone] of [[4.6, .62, white], [5.86, .1, wood]] as const) out.push(piece(new CylinderGeometry(outer - .5, outer - .5, h, 60, 1, true, -1.5, 3).scale(-1, 1, 1), tone, [0, y, EYE]));
    for (let i = 0; i < 96; i++) { const a = -1.48 + i * 2.96 / 95; out.push(piece(new CylinderGeometry(.045, .055, .94, 8), white, spot(outer - .5, a, 5.38))); }
    // the end wall with its columns, and the tribune in three steps
    for (const x of [-8.6, -5.4, 5.4, 8.6]) column([x, 0, -14.1], 8.9, .44);
    out.push(piece(new BoxGeometry(22, .9, 1.3), white, [0, 9.3, -14.2]), piece(new BoxGeometry(22, .2, 1.5), shade, [0, 9.8, -14.2]), piece(new BoxGeometry(6.8, 5.6, .06), '#7d7263', [0, 5.2, -14.7]), ...emptyFrame(5.2, -14.6));
    out.push(piece(new BoxGeometry(8.6, .5, 4.4), wood, [0, .25, -12.2]), piece(new BoxGeometry(6, 1.05, 2.5), '#7a5338', [0, .525, -13]), piece(new BoxGeometry(6.2, .07, 2.6), '#8f6645', [0, 1.08, -13]));
    out.push(piece(new BoxGeometry(5.2, .84, .1), wood, [0, 1.5, -11.95]), piece(new BoxGeometry(5.4, .08, .7), '#8f6645', [0, 1.94, -12.15]), piece(new BoxGeometry(4.9, .62, .04), red, [0, 1.5, -11.89]));
    out.push(piece(new BoxGeometry(1.3, 1.22, .8), wood, [0, 1.06, -10.3]), piece(new BoxGeometry(1.5, .08, .94), '#8f6645', [0, 1.7, -10.3], [.08, 0, 0]), piece(new BoxGeometry(1.04, .8, .04), '#a07a52', [0, 1.02, -9.88]), piece(new BoxGeometry(2.4, .3, 1.7), '#7a5338', [0, .6, -10.9]));
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) out.push(piece(new BoxGeometry(1.1, .17 * (i + 1), .34), '#7a5338', [s * 4.9, .085 * (i + 1), -10.6 - i * .34])); out.push(piece(new BoxGeometry(2.3, .76, .8), wood, [s * 3, .38, -8.7]), piece(new BoxGeometry(2.4, .05, .9), '#8f6645', [s * 3, .78, -8.7])); }
    out.push(piece(new BoxGeometry(.8, 1.5, .12), '#5b3a26', [0, 1.86, -13.8]), piece(new BoxGeometry(.66, 1, .04), red, [0, 1.9, -13.72]), piece(new CylinderGeometry(.05, .09, .14, 14), '#c9a14c', [.9, 2.05, -12.2]), piece(new CylinderGeometry(.012, .012, .1, 8), '#4b2f1f', [.9, 2.16, -12.2]));
    return join(out);
}

/** Hoops of electric bulbs under the glass roof. */
const HOOPS: Vec3[] = [[-5.6, 8.1, -2], [5.6, 8.1, -2], [0, 8.4, 3.4]];
const buildHoops = () => join(HOOPS.flatMap(([x, y, z]) => [piece(new CylinderGeometry(1.25, 1.25, .1, 40, 1, true), '#a98645', [x, y, z]), piece(new CylinderGeometry(1.22, 1.22, .1, 40, 1, true).scale(-1, 1, 1), '#7e6330', [x, y, z]), ...[0, 2.1, 4.2].map(a => piece(new CylinderGeometry(.012, .012, 2.6, 6), '#7e6330', [x + Math.sin(a) * .62, y + 1.25, z + Math.cos(a) * .62], [Math.cos(a) * -.46, 0, Math.sin(a) * .46]))]));
const buildBulbs = () => join(HOOPS.flatMap(([x, y, z]) => Array.from({ length: 16 }, (_, i) => piece(new SphereGeometry(.07, 10, 8), '#ffffff', [x + Math.sin(i * Math.PI / 8) * 1.25, y - .1, z + Math.cos(i * Math.PI / 8) * 1.25]))));

const candle = () => join([piece(new CylinderGeometry(.035, .045, .02, 12), '#8d8268', [0, .01, 0]), piece(new CylinderGeometry(.014, .015, .13, 10), '#f1ead6', [0, .08, 0]), piece(new SphereGeometry(.013, 8, 6), '#ffd27a', [0, .165, 0], [0, 0, 0], [.8, 1.9, .8])]);
const LIT = SEATS.filter((_, i) => i % 6 === 2).map(({ at, turn, row }) => ({ at: [at[0] + Math.sin(turn) * .62, rise(row) + .82, at[2] + Math.cos(turn) * .62] as Vec3 }));

const KINDS = ['suit-man', 'coat-man', 'victorian-elder', 'cap-man', 'suit-man', 'worker', 'blouse-woman', 'headscarf-woman', 'coat-man', 'greatcoat-1917'], CLOTH = ['#4b4a48', '#5a4a3c', '#3f4650', '#57503f', '#6b5a48', '#454b45'];
/** After the walk-out the left side of the hall, seen from the chair, stands empty. */
function deputies(full: boolean): Member[] {
    const rand = mulberry32(18);
    return SEATS.filter(({ at }) => (full || at[0] > -1) && rand() < (full ? .6 : .62)).map(({ at, turn }, i): Member => ({ kind: KINDS[i % KINDS.length], position: [at[0] + Math.sin(turn) * .04, at[1] - .02, at[2] + Math.cos(turn) * .04], facing: turn + (rand() - .5) * .3, clip: 'sit', phase: rand() * 8, tint: CLOTH[i % 6], size: .97 + rand() * .06 }));
}
const outer = FIRST + ROWS * STEP + .05;
const GALLERY: Member[] = Array.from({ length: 34 }, (_, i): Member => { const a = -1.36 + i * 2.72 / 33 + Math.sin(i * 3.1) * .02; return { kind: ['sailor', 'greatcoat-1917', 'sailor', 'cap-worker', 'sailor'][i % 5], position: spot(outer + 1 + (i % 3) * .3, a, 4.92), facing: a + Math.PI, clip: (['look', 'talk', 'wait', 'argue', 'breathe', 'talk2'] as const)[i % 6], phase: i * 1.1, tint: i % 5 === 1 ? '#6d6656' : '#33404e' }; });
const POSTS: Member[] = [[-7.2, -11.6, .8], [7.2, -11.6, -.8], [-2.6, 9.9, 2.8], [2.6, 9.9, -2.8]].map(([x, z, facing], i) => ({ kind: i % 2 ? 'greatcoat-1917' : 'sailor', position: [x, 0, z], facing, clip: 'breathe', phase: i * 2, tint: i % 2 ? '#6d6656' : '#33404e' }));
const FEW: Member[] = [{ kind: 'victorian-elder', position: [-4.6, 0, -6.1], facing: 1.9, clip: 'look', tint: '#4b4a48' }, { kind: 'headscarf-woman', position: [5.2, 0, -6.6], facing: -2.2, clip: 'crouch', tint: '#6b5a48' }];

export function Tauride1918() {
    const id = useCurrentBeat()?.id ?? '', line = useExperience(s => s.narrationIndex);
    const empty = id === 'tauride-empty', closing = id === 'tauride-closing' || id === 'hall-dark', full = id === 'tauride-open' || id === 'hall-open';
    const look = useMemo<RoomLook>(() => ({ wall: '#d8d0bb', ceiling: '#b9c2c4', trim: '#ece6d8', floor: planks('#7c5b3f'), polish: .42, panels: 'none' }), []);
    const people = useMemo(() => empty ? [] : deputies(full), [empty, full]), lit = useDone('candles-lit'), settled = useSettled('candles', 'candles-lit');
    const light = empty ? .16 : closing ? .4 : 1, candles = empty ? [] : closing || lit ? LIT : LIT.filter((_, i) => i % 3 === 0);
    return <>
        <group position={[0, -.19, 2]}><Room width={62} depth={56} height={20} look={look} /></group>
        <group scale={M}>
            <Model build={buildHall} roughness={.62} metalness={0} grain="none" both />
            <Many build={buildBench} spots={SEATS} roughness={.72} metalness={0} grain="none" />
            <Model build={buildHoops} roughness={.4} metalness={.3} grain="none" />
            <Model build={buildBulbs} roughness={.4} metalness={0} grain="none" paint={light > .9 ? '#fff2cf' : light > .3 ? '#b98a4e' : '#4d4034'} />
            {candles.length > 0 && <Many key={candles.length} build={candle} spots={candles} roughness={.6} metalness={0} grain="none" />}
            {people.length > 0 && <Crowd key={id} members={people} metre={1} />}
            <Crowd members={empty ? FEW : POSTS} metre={1} />
            {!empty && <Crowd members={GALLERY} metre={1} />}
            {/* no sitting, no electric light: what reaches the empty hall is a winter morning through the glass of the roof */}
            {HOOPS.map(at => <pointLight key={at[0]} position={[at[0], at[1] - 1, at[2]]} color={empty ? '#cfdeee' : '#ffdca4'} intensity={empty ? 120 : 190 * light} distance={30} decay={2} />)}
            {empty && <hemisphereLight args={['#c9d7e6', '#6b5744', .9]} />}
            <pointLight position={[0, 3.4, -10]} color="#ffc37e" intensity={empty ? 24 : 62} distance={16} decay={2} />
            {([[-7, 2.4, -1], [7, 2.4, -1], [0, 2.2, -5.4]] as Vec3[]).map(at => <pointLight key={at[0]} position={at} color="#ffa85a" intensity={closing || lit ? 26 : empty ? 10 : 8} distance={13} decay={2} />)}
        </group>
        {!empty && <Notable model="c-victorian-elder" tint="#4b4a48" at={[0, 1.1 * M, -13 * M]} facing={0} metre={M} clip={closing ? 'argue' : 'present'} talking={line === 0} />}
        {closing && <Notable model="c-sailor" tint="#33404e" at={[1.15 * M, 1.1 * M, -13.1 * M]} facing={-1.25} metre={M} clip="talk" talking />}
        {!empty && <Taker deed="candles" flag="candles-lit" thing="candles" model="c-coat-man" tint="#4b4a48" at={[-3.6 * M, .01, -4.6 * M]} facing={.9} metre={M} before="wait" after="listen" />}
        {settled && !empty && <group position={[-3 * M, .8 * M, -8.7 * M]} scale={M}><Thing id="candles" /></group>}
    </>;
}
