/* Models for the run in to Omaha Beach, in metres; the bow points to +z. */
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';
import { line } from '../world/ww2/army';
import { canvasTexture } from '../world/textures';
import { dice } from './track';

const box = (colour: string, size: Triple, at: Triple, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** An old battleship of 1912, 175 metres long: ten heavy guns in five turrets, two tripod masts, one funnel. */
export function buildBattleship() {
    const out: BufferGeometry[] = [], grey = '#77838a', light = '#87939a', dark = '#4b565c', deck = '#6c6a5f';
    const plan = (wide: number, grow: number) => {
        const s = new Shape(), half = 87 + grow;
        s.moveTo(0, half); s.quadraticCurveTo(wide * .9, half * .62, wide, half * .2); s.lineTo(wide, -half * .55); s.quadraticCurveTo(wide * .9, -half * .92, 0, -half); s.quadraticCurveTo(-wide * .9, -half * .92, -wide, -half * .55); s.lineTo(-wide, half * .2); s.quadraticCurveTo(-wide * .9, half * .62, 0, half);
        return s;
    };
    const slabbed = (wide: number, grow: number, tall: number, y: number, colour: string) => out.push(piece(new ExtrudeGeometry(plan(wide, grow), { depth: tall, bevelEnabled: false, curveSegments: 14 }).rotateX(Math.PI / 2), colour, [0, y + tall, 0]));
    slabbed(16, 0, 9, -3, grey); slabbed(15.4, .4, .3, 6, deck); slabbed(12, -50, 4, 6, grey);
    const turret = (y: number, z: number, face: number) => {
        out.push(piece(new CylinderGeometry(5.2, 5.4, 2.4, 22), dark, [0, y + 1, z]), box(light, [9.4, 3, 10], [0, y + 3.6, z - face * 1.2]), box(grey, [8.4, .5, 8.6], [0, y + 5.2, z - face * 1.2]));
        for (const x of [-1.8, 1.8]) out.push(piece(pipe(.62, 15, .42, 12), dark, [x, y + 5.1, z + face * 10.4], [face * (Math.PI / 2 - .16), 0, 0]));
    };
    turret(6, 58, 1); turret(10, 43, 1); turret(6, -24, -1); turret(10, -41, -1); turret(6, -58, -1);
    out.push(box(grey, [15, 7, 22], [0, 13, 20]), box(light, [11, 6, 12], [0, 19, 22]), box(dark, [12, .4, 13], [0, 22.2, 22]), piece(pipe(4.4, 19, 3.8, 20), light, [0, 20, 1]), piece(new CylinderGeometry(4.1, 4.1, 1, 20), dark, [0, 29.6, 1]));
    for (const z of [17, -12]) {
        for (const [x, d] of [[0, 0], [-5, -7], [5, -7]]) out.push(line([x, 10, z + d], [0, 41, z], .55, dark));
        out.push(box(light, [6, 3.4, 6], [0, 41, z]), box(dark, [6.6, .4, 6.6], [0, 43, z]), piece(pipe(.18, 13, .24, 6), dark, [0, 49, z]), box(dark, [9, .2, .2], [0, 47, z]));
    }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(piece(new CylinderGeometry(1.7, 1.7, 1.2, 12), light, [s * 11, 8.2 + (i % 2) * 3, 34 - i * 11]), piece(pipe(.12, 4, .16, 6), dark, [s * 12.4, 10 + (i % 2) * 3, 34 - i * 11], [0, 0, -s * .9]));
    return join(out);
}

/** Thirty men in a boat some way off: helmets, shoulders, packs, a few muzzles. */
export function buildAboard() {
    const random = dice(29), out: BufferGeometry[] = [];
    for (let i = 0; i < 27; i++) {
        const x = (i % 3 - 1) * .86 + (random() - .5) * .14, z = 3.7 - Math.floor(i / 3) * .68, y = 2.1 + (random() - .5) * .22;
        out.push(piece(new SphereGeometry(.17, 10, 6, 0, 6.3, 0, 1.75), ['#5a6040', '#666a48', '#50563a'][i % 3], [x, y + .1, z], [.15, 0, 0], [1, .95, 1.15]), piece(new SphereGeometry(.11, 7, 6), '#b48a70', [x, y + .03, z + .03]), piece(new CapsuleGeometry(.2, .5, 3, 9), ['#6a6a4a', '#74734f', '#5f6245'][i % 3], [x, y - .5, z], [0, 0, 0], [1.2, 1, .8]), box('#7b7554', [.3, .42, .18], [x, y - .32, z - .24]));
        if (i % 4 === 1) out.push(piece(pipe(.018, .9, .022, 5), '#33291f', [x + .22, y + .1, z], [.1, 0, .12]));
    }
    out.push(piece(new SphereGeometry(.18, 10, 6, 0, 6.3, 0, 1.75), '#56636b', [-.9, 3.36, -2.95]), piece(new SphereGeometry(.11, 7, 6), '#b48a70', [-.9, 3.28, -2.92]), piece(new CapsuleGeometry(.21, .5, 3, 9), '#4a5866', [-.9, 2.8, -2.95], [0, 0, 0], [1.2, 1, .8]));
    return join(out);
}

/** A shell or a tracer on its way, and a rocket with the smoke behind it. */
export const buildTracer = () => piece(new CapsuleGeometry(.16, 5, 3, 7), '#ffb46a', [0, 0, 0], [Math.PI / 2, 0, 0]);
export const buildRocket = () => join([piece(new CapsuleGeometry(.14, 1.6, 3, 6), '#ffe0a8', [0, 0, 0], [Math.PI / 2, 0, 0]), piece(new CylinderGeometry(.12, .55, 13, 7, 1, true), '#e9e7e1', [0, 0, -7.4], [Math.PI / 2, 0, 0])]);

/** White water churned up behind a boat: thick in the middle, a crest to both sides. */
export const foam = () => canvasTexture('ride-foam', 256, (ctx, s) => {
    const random = dice(12);
    ctx.clearRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) {
        const u = random(), edge = Math.min(Math.abs(u - .06), Math.abs(u - .94)) * 9, core = Math.abs(u - .5) * 4.4;
        if (random() > Math.max(1 - edge, 1 - core) + .07) continue;
        const r = 1 + random() ** 3 * 9, x = u * s, y = random() * s;
        ctx.strokeStyle = `rgba(255,255,255,${.12 + random() * .4})`; ctx.lineWidth = .8 + random() * 2;
        for (const dy of [-s, 0, s]) { ctx.beginPath(); ctx.ellipse(x, y + dy, r * .7, r, random() * 3, 0, 5); ctx.stroke(); }
    }
}, { repeat: [1, 1] });
