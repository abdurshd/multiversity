/* Fort Sumter as it stood in April 1861: five brick faces with two tiers of arched casemates, guns on the open
   top tier, the officers' quarters and barracks inside, and the wharf before the gorge. Scene units. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, Path, Shape, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import type { Member } from '../../people/Crowd';
import { mason, type Built } from '../mason';
import { mulberry32 } from '../parts';

const R = 22, HIGH = 12.4, THICK = 3.4, SIDES = 5;
/** The faces: middle, length and the direction they look in. The gorge with the gate is the one with the smallest `|turn|`. */
const FACES = Array.from({ length: SIDES }, (_, i) => {
    const a = (i + .5) / SIDES * Math.PI * 2 + Math.PI / 10, d = R * Math.cos(Math.PI / SIDES);
    return { x: Math.cos(a) * d, z: Math.sin(a) * d, turn: Math.PI / 2 - a, long: 2 * R * Math.sin(Math.PI / SIDES) };
});
const BRICK = '#8d5140', STONE = '#a3947f', PALE = '#b9a88e', DARK = '#1c1817', IRON = '#26282a';

export function buildSumter(): Built {
    const m = mason(1861);
    FACES.forEach(({ x, z, turn, long }, side) => {
        const f = m.face([x, 0, z], turn), n = 7, gap = long / n, wall = new Shape([new Vector2(-long / 2, 0), new Vector2(long / 2, 0), new Vector2(long / 2, HIGH), new Vector2(-long / 2, HIGH)]);
        const gate = side === 0;
        for (let i = 0; i < n; i++) for (const [sill, spring] of [[2.5, 3.7], [6.7, 7.9]]) {
            const u = (i - (n - 1) / 2) * gap; if (gate && i === 3 && sill < 3) continue;
            const hole = new Path(); hole.moveTo(u - .62, sill); hole.lineTo(u - .62, spring); hole.absarc(u, spring, .62, Math.PI, 0, true); hole.lineTo(u + .62, sill); hole.lineTo(u - .62, sill); wall.holes.push(hole);
        }
        if (gate) { const hole = new Path(); hole.moveTo(-1.35, .9); hole.lineTo(-1.35, 3.2); hole.absarc(0, 3.2, 1.35, Math.PI, 0, true); hole.lineTo(1.35, .9); hole.lineTo(-1.35, .9); wall.holes.push(hole); }
        m.walls(new ExtrudeGeometry(wall, { depth: THICK, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -THICK / 2), BRICK, [x, 0, z], [0, turn, 0]);
        // the dark of the casemates behind, with the muzzles run out below
        f.bar(long - 1, HIGH - 2, .2, 0, HIGH / 2, .3, DARK);
        for (let i = 0; i < n; i++) for (const [tier, sill, spring] of [[0, 2.5, 3.7], [1, 6.7, 7.9]]) {
            const u = (i - (n - 1) / 2) * gap; if (gate && i === 3 && !tier) continue;
            f.put(new TorusGeometry(.78, .15, 5, 16, Math.PI), PALE, u, spring, THICK / 2 + .02); f.bar(1.9, .24, .4, u, sill - .12, THICK / 2 + .08, PALE); f.bar(.3, .44, .3, u, spring + .86, THICK / 2 + .08, PALE);
            for (const s of [-1, 1]) f.bar(.26, spring - sill, .22, u + s * .77, (spring + sill) / 2, THICK / 2 + .02, STONE);
            if (!tier && i % 2 === 1) f.put(new CylinderGeometry(.2, .27, 2, 12).rotateX(Math.PI / 2), IRON, u, sill + .62, THICK / 2 + .25);
        }
        // plinth, string courses, coping, and the pilasters between the bays
        for (const [y, h, out, c] of [[.95, .9, .5, STONE], [5.6, .3, .24, PALE], [9.75, .3, .24, PALE], [HIGH - .1, .42, .6, PALE], [HIGH - .5, .3, .3, STONE]] as const) f.bar(long + out, h, .3 + out, 0, y, THICK / 2 - .02, c);
        for (let i = 0; i <= n; i++) f.bar(.5, HIGH - 1.6, .24, (i - n / 2) * gap * .985, (HIGH + .6) / 2, THICK / 2 + .04, '#7d4738');
        for (let i = 0; i < 26; i++) f.bar(.3, .3, .34, (i - 12.5) * long / 26, HIGH - .84, THICK / 2 + .14, PALE);
        // dressed stone on the angles
        for (let k = 0; k < 14; k++) f.bar(k % 2 ? 1.5 : 1, .62, .5, long / 2 - .35, 1.5 + k * .78, THICK / 2 + .06, k % 3 ? STONE : PALE);
        // the walk behind the parapet and its low inner wall
        m.box([long + 1, .3, 3.4], [x - Math.sin(turn) * 3, HIGH - 1.3, z - Math.cos(turn) * 3], '#8d8371', [0, turn, 0]);
        m.wall([long - 3, HIGH - 1.4, .7], [x - Math.sin(turn) * 4.4, (HIGH - 1.4) / 2, z - Math.cos(turn) * 4.4], '#7b4739', [0, turn, 0]);
        // guns on the open tier, on their sliding carriages
        for (let i = 0; i < 4; i++) {
            if (gate) continue;
            const u = (i - 1.5) * long / 4.4;
            f.bar(.9, .3, 3.2, u, HIGH - .7, -2.4, '#5b4632'); f.bar(.22, .9, 1.7, u - .36, HIGH - .2, -2.1, '#6b5540'); f.bar(.22, .9, 1.7, u + .36, HIGH - .2, -2.1, '#6b5540');
            f.put(new CylinderGeometry(.2, .4, 3.5, 14).rotateX(Math.PI / 2 - .05), IRON, u, HIGH + .5, -1.5); f.put(new SphereGeometry(.41, 12, 9), IRON, u, HIGH + .42, -3.2);
            for (let k = 0; k < 6; k++) f.put(new SphereGeometry(.17, 7, 6), IRON, u + 1.2 + (k % 3) * .32, HIGH - .95 + Math.floor(k / 3) * .26, -2.6);
        }
        // sandbags on the crest
        const random = mulberry32(side + 4);
        for (let i = 0; i < 30; i++) f.put(new SphereGeometry(.42, 7, 5).scale(1.2, .5, .72), i % 2 ? '#a08c68' : '#8f7c5b', (random() - .5) * (long - 2), HIGH + .25 + (i % 3 ? 0 : .36), THICK / 2 - .7 + random() * .3);
    });
    // three ranges of quarters, taller than the walls, with slate roofs and chimneys
    for (const i of [1, 2, 0]) {
        const { x, z, turn } = FACES[i], back = 8, at: Triple = [x - Math.sin(turn) * back, 0, z - Math.cos(turn) * back], f = m.face([at[0] + Math.sin(turn) * 2.1, 0, at[2] + Math.cos(turn) * 2.1], turn), high = i ? 13 : 14.4;
        m.wall([14.5, high, 4.2], [at[0], high / 2, at[2]], '#94604c', [0, turn, 0]);
        const roof = new ExtrudeGeometry(new Shape([new Vector2(-2.7, 0), new Vector2(2.7, 0), new Vector2(0, 2.5)]), { depth: 15.3, bevelEnabled: false }).translate(0, 0, -7.65).rotateY(Math.PI / 2);
        m.add(roof, '#4b4f57', [at[0], high, at[2]], [0, turn, 0]); f.bar(15.2, .3, .4, 0, high - .1, .1, PALE);
        for (let k = 0; k < 6; k++) f.sash((k - 2.5) * 2.3, high - 1.5, .9, 1.4, { cols: 2, rows: 4, head: 'flat' });
        for (const u of [-6, -2, 2, 6]) { f.bar(.9, 2.6, .9, u, high + 2.4, -2.1, '#83503f'); f.bar(1.1, .24, 1.1, u, high + 3.7, -2.1, STONE); }
    }
    return m.done();
}

/** The rock the fort stands on, the stone wharf before the gate, and stores landed on it. */
export function buildShoal() {
    const out: BufferGeometry[] = [], random = mulberry32(1829), gate = FACES[0];
    out.push(piece(new CylinderGeometry(24, 27.5, 1.3, 5).rotateY(Math.PI / 10), '#837a66', [0, .2, 0]));
    for (let i = 0; i < 260; i++) {
        const a = random() * Math.PI * 2, side = (a - Math.PI / 10 + Math.PI * 2) % (Math.PI * 2 / SIDES) - Math.PI / SIDES, edge = 21 * Math.cos(Math.PI / SIDES) / Math.cos(side) + 3.2, d = edge + random() * 4.4, s = .5 + random() * 1.1;
        out.push(piece(new IcosahedronGeometry(s, 0), ['#6c6a5e', '#8a8270', '#5b5f57', '#777262'][i % 4], [Math.cos(a) * d, .75 - (d - edge) * .24, Math.sin(a) * d], [random() * 3, random() * 3, random() * 3], [1.3, .7, 1]));
        if (i % 6 === 0) out.push(piece(new IcosahedronGeometry(s * .7, 0), '#3f5340', [Math.cos(a) * (edge + 4.2), .22, Math.sin(a) * (edge + 4.2)], [random(), random(), 0], [1.5, .5, 1.2]));
    }
    const put = (parts: BufferGeometry[]) => out.push(...parts.map(g => g.rotateY(gate.turn).translate(gate.x, 0, gate.z))), box = (w: number, h: number, d: number, c: string, at: Triple, spin?: Triple) => piece(new BoxGeometry(w, h, d), c, at, spin);
    put([box(25, 1.1, 5.4, '#948973', [0, .5, 4]), box(6.4, 1, 13, '#8d826d', [0, .5, 12])]);
    for (let i = 0; i < 15; i++) put([box(6.6, .1, .76, i % 2 ? '#7d6549' : '#8d7456', [0, 1.06, 6.6 + i * .82])]);
    for (const x of [-3.1, 3.1]) for (let i = 0; i < 5; i++) put([piece(pipe(.22, 3.2, .2, 9), '#594733', [x, .4, 6.8 + i * 2.8]), piece(new CylinderGeometry(.27, .27, .12, 9), '#a39a86', [x, 2, 6.8 + i * 2.8])]);
    // stores: barrels of pork and flour, crates, coal, shot
    const barrel = () => new LatheGeometry([[0, 0], [.36, 0], [.45, .3], [.47, .55], [.45, .8], [.36, 1.1], [0, 1.1]].map(([r, y]) => new Vector2(r, y)), 14);
    for (const [x, z] of [[-6, 4.6], [-7, 4.9], [-6.4, 5.7], [-7.5, 5.8], [-1.9, 10], [-2.2, 11.1], [2, 14.6]]) put([piece(barrel(), '#83633f', [x, 1.05, z]), ...[.2, .85].map(y => piece(new TorusGeometry(.44, .025, 5, 16).rotateX(Math.PI / 2), '#3d3a37', [x, 1.05 + y, z]))]);
    for (const [x, y, z, t] of [[6, 1.5, 4.8, .1], [7.2, 1.5, 5, -.2], [6.6, 2.35, 4.9, .3], [8.6, 1.5, 4.4, .5], [2.1, 1.55, 9.2, .2]]) put([box(1.1, .85, .85, '#95784f', [x, y, z], [0, t, 0]), box(1.16, .1, .9, '#6d5538', [x, y + .3, z], [0, t, 0])]);
    return join(out);
}

const at = (side: number, u: number, out: number): [number, number] => { const { x, z, turn } = FACES[side]; return [x + Math.cos(turn) * u + Math.sin(turn) * out, z - Math.sin(turn) * u + Math.cos(turn) * out]; };
/** Major Anderson's eighty-five men: gunners on the walls, a party on the wharf. */
export const GARRISON: Member[] = (() => {
    const out: Member[] = [], add = (side: number, u: number, off: number, y: number, facing: number, clip: Member['clip']) => { const [x, z] = at(side, u, off); out.push({ kind: 'civilwar', position: [x, y, z], facing: FACES[side].turn + facing, clip, phase: out.length * 1.3 % 9, tint: ['#33456f', '#3d5073', '#2f4066'][out.length % 3] }); };
    for (const side of [1, 2, 3, 4]) for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 25.8 / 4.4; add(side, u - 1.2, -2.2, HIGH - 1.15, .4, i % 2 ? 'look' : 'wait'); if (i % 2) add(side, u + 1.3, -2.9, HIGH - 1.15, -.5, 'talk'); }
    ([[-5, 5.4, 2.6, 'crouch'], [-3.8, 6.2, -1.4, 'talk'], [1, 4.6, 0, 'breathe'], [-1, 4.6, 0, 'breathe'], [.8, 12.4, .2, 'look'], [-.6, 14.4, .5, 'present'], [5.4, 6.2, 2.4, 'crouch']] as const).forEach(([u, off, f, clip]) => add(0, u, off, 1.1, f, clip));
    return out;
})();
