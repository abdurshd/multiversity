/* A street in the west of Berlin after August 1961: the baker's shop, neighbours round a wireless, and the Wall where the
   street used to go on. It is seen on four days: the first week of the Cuban crisis, the Saturday when everybody bought bread, the
   evening after the first bomb, and in 1986. Laid out in metres; the witness stands at the origin and the street runs away to -z. */
import { useMemo } from 'react';
import { CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, slab, type Triple } from '../../battle/machines';
import { Mood } from '../../look/Mood';
import { Crowd, type Member } from '../../people/Crowd';
import { useExperience } from '../../store';
import { buildCase } from '../../walk/things';
import type { Vec3 } from '../../types';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { tarmac } from '../floors';
import { Surface, type Placement } from '../greatwar/scenery';
import { Sign } from '../helix';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, InstancedBoxes, Lamps } from '../modern/kit';
import { canvasTexture } from '../textures';
import { Graffiti } from './Graffiti';
import { buildWatchtower, buildWire } from './machines';

const M = 2.5, WALL = -30;
const AHEAD: Triple = [Math.PI / 2, 0, 0], ACROSS: Triple = [0, 0, Math.PI / 2];

/** The small round car of every German street. The bonnet points to +z. */
function buildBeetle(paint: string) {
    const out: BufferGeometry[] = [], glass = '#2b3438', chrome = '#c9cbc6';
    out.push(piece(slab([[1.62, .34], [1.78, .55], [1.7, .74], [1.3, .92], [.72, 1.0], [.4, 1.36], [-.1, 1.5], [-.7, 1.42], [-1.3, 1.1], [-1.72, .68], [-1.76, .4], [-1.5, .3]], 1.16, .16), paint));
    for (const s of [-1, 1]) {
        for (const z of [1.18, -1.2]) {
            const wing = new SphereGeometry(.42, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2); wing.scale(.62, 1, 1.24);
            out.push(piece(wing, paint, [s * .62, .36, z]), piece(new TorusGeometry(.24, .085, 10, 22), '#17181a', [s * .7, .32, z], [0, Math.PI / 2, 0]), piece(pipe(.16, .05, .16, 18), '#d8d6cc', [s * .72, .32, z], ACROSS));
        }
        out.push(piece(box(.2, .05, 1.5, .02), '#23262a', [s * .68, .32, 0]), piece(slab([[.62, 1.02], [.36, 1.33], [-.06, 1.38], [-.08, 1.02]], .02, .004), glass, [s * .665, 0, 0]), piece(slab([[-.16, 1.02], [-.14, 1.38], [-.62, 1.33], [-.86, 1.04]], .02, .004), glass, [s * .665, 0, 0]));
        out.push(piece(new SphereGeometry(.105, 14, 10), '#eef0ea', [s * .6, .66, 1.62]), piece(new TorusGeometry(.108, .014, 8, 20), chrome, [s * .6, .66, 1.64], [-.3, 0, 0]), piece(box(.02, .03, .14, .008), chrome, [s * .7, .92, -.02]));
    }
    out.push(piece(box(1.02, .3, .02), glass, [0, 1.2, .565], [-.72, 0, 0]), piece(box(.78, .2, .02), glass, [0, 1.26, -1.07], [.62, 0, 0]));
    for (const z of [1.88, -1.86]) out.push(piece(pipe(.032, 1.3, .032, 10), chrome, [0, .42, z], ACROSS));
    return join([...out, piece(box(.42, .11, .015), '#f0eee4', [0, .5, 1.8]), piece(box(.03, .02, .9, .008), chrome, [0, .99, 1.1], [.18, 0, 0])]);
}
const beetleGrey = () => buildBeetle('#8f9a94'), beetleRed = () => buildBeetle('#7d2f2a');

/** The round advertising column, with its little green crown. */
function buildColumn() {
    const out = [piece(new CylinderGeometry(.62, .66, .34, 32), '#8b877c', [0, .17, 0]), piece(new CylinderGeometry(.58, .58, 2.7, 40, 1, true), '#cfc6b0', [0, 1.68, 0]), piece(new CylinderGeometry(.68, .6, .2, 32), '#3e5a4c', [0, 3.1, 0]), piece(new CylinderGeometry(.1, .66, .42, 32), '#4b6b5b', [0, 3.4, 0]), piece(new SphereGeometry(.09, 12, 8), '#3e5a4c', [0, 3.66, 0])];
    const tones = ['#b8432f', '#e3d8b4', '#33556a', '#d6a13c', '#efe9d8', '#6a3a44', '#7c9a86', '#e9dfc6'];
    for (let i = 0; i < 11; i++) for (let r = 0; r < 3; r++) {
        const a = i / 11 * Math.PI * 2 + r * .2;
        out.push(piece(box(.31, .78 - (i + r) % 3 * .1, .012), tones[(i * 3 + r * 5) % 8], [Math.sin(a) * .586, .82 + r * .85, Math.cos(a) * .586], [0, a, 0]), piece(box(.22, .06, .012), tones[(i + r * 3 + 4) % 8], [Math.sin(a) * .592, 1.0 + r * .85, Math.cos(a) * .592], [0, a, 0]));
    }
    return join(out);
}

/** The wireless from the parlour, carried out onto a folding table. */
function buildWireless() {
    const wood = '#6d4128', out = [piece(box(.92, .035, .56, .01), '#8a6a48', [0, .75, 0])];
    for (const x of [-.4, .4]) for (const z of [-.22, .22]) out.push(piece(box(.035, .74, .035), '#6b5138', [x, .37, z], [0, 0, x > 0 ? .06 : -.06]));
    out.push(piece(box(.66, .42, .27, .05), wood, [0, .985, 0]), piece(box(.6, .25, .012), '#c8b48c', [0, 1.04, .137]), piece(box(.6, .07, .014), '#20190f', [0, .87, .138]));
    for (let i = 0; i < 15; i++) out.push(piece(box(.008, .23, .016), '#a8946c', [-.28 + i * .04, 1.04, .14]));
    for (const x of [-.25, .25]) out.push(piece(pipe(.03, .03, .034, 18), '#efe6cf', [x, .812, .15], AHEAD));
    for (let i = 0; i < 6; i++) out.push(piece(box(.036, .02, .02), '#f1ead6', [-.11 + i * .044, .808, .146]));
    return join([...out, piece(pipe(.006, .62, .004, 6), '#c9cbc6', [.26, 1.48, -.08], [0, 0, -.25])]);
}

/** A small square car of the seventies and eighties. */
function buildHatchback(paint: string) {
    const out: BufferGeometry[] = [], glass = '#1f282c', dark = '#1c1e20';
    out.push(piece(slab([[1.86, .34], [1.9, .62], [1.78, .8], [.82, .92], [.3, 1.38], [-1.28, 1.42], [-1.82, .86], [-1.86, .36]], 1.44, .07), paint));
    for (const s of [-1, 1]) {
        for (const z of [1.18, -1.22]) out.push(piece(new TorusGeometry(.225, .09, 10, 22), '#151617', [s * .69, .31, z], [0, Math.PI / 2, 0]), piece(pipe(.15, .05, .15, 14), '#a9adab', [s * .73, .31, z], ACROSS));
        out.push(piece(slab([[.7, .93], [.27, 1.3], [-.36, 1.33], [-.36, .93]], .02, .004), glass, [s * .79, 0, 0]), piece(slab([[-.42, .93], [-.42, 1.33], [-1.2, 1.34], [-1.4, .93]], .02, .004), glass, [s * .79, 0, 0]));
        out.push(piece(box(.03, .1, 2.6, .01), dark, [s * .8, .5, 0]), piece(pipe(.11, .04, .11, 18), '#f0f1ea', [s * .52, .66, 1.93], AHEAD), piece(box(.2, .22, .03), '#a3261f', [s * .56, .72, -1.92]), piece(box(.06, .1, .16, .02), dark, [s * .86, .96, .62]));
    }
    out.push(piece(box(1.2, .5, .02), glass, [0, 1.13, .62], [-.72, 0, 0]), piece(box(1.14, .46, .02), glass, [0, 1.15, -1.62], [.72, 0, 0]), piece(box(1.1, .16, .03), dark, [0, .66, 1.92]));
    for (const z of [1.95, -1.93]) out.push(piece(box(1.5, .14, .1, .03), dark, [0, .42, z]));
    return join([...out, piece(box(.5, .11, .015), '#f0eee4', [0, .43, 2.01])]);
}
const hatchGreen = () => buildHatchback('#54705a'), hatchYellow = () => buildHatchback('#c99b2e');
/** A mattress, two cases and a cot, tied to a roof. */
const buildLuggage = () => join([piece(box(1.1, .16, 1.75, .06), '#cfc4a8', [0, 1.6, -.35], [.02, 0, 0]), piece(box(.62, .22, .42, .03), '#6b4a30', [-.2, 1.79, -.1], [0, .1, 0]), piece(box(.5, .2, .38, .03), '#4a5a50', [.2, 1.78, -.72], [0, -.2, 0]), ...[-.75, .1].map(z => piece(box(1.16, .02, .03), '#2a2520', [0, 1.7, z]))]);

/** A television set on the folding table; the picture is laid over it. */
function buildSet(late: boolean) {
    const wood = late ? '#2b2c2e' : '#6d4128', out = [piece(box(.92, .035, .56, .01), '#8a6a48', [0, .75, 0])];
    for (const x of [-.4, .4]) for (const z of [-.22, .22]) out.push(piece(box(.035, .74, .035), '#6b5138', [x, .37, z], [0, 0, x > 0 ? .06 : -.06]));
    out.push(piece(box(.78, .56, .4, .04), wood, [0, 1.05, 0]), piece(box(.6, .47, .02, .03), '#15181a', [-.06, 1.06, .2]), piece(box(.44, .34, .16, .05), '#2a2522', [0, 1.05, -.24]));
    for (let i = 0; i < 3; i++) out.push(piece(pipe(.022, .03, .026, 14), late ? '#8c9092' : '#e5d9b8', [.32, 1.2 - i * .09, .21], AHEAD));
    for (const x of [-.2, .2]) out.push(piece(pipe(.005, .58, .003, 6), '#c9cbc6', [x * .8, 1.58, -.06], [0, 0, -x * 2]));
    return join(out);
}
const setOld = () => buildSet(false), setLate = () => buildSet(true);
/** What is on: a warship and an aeroplane on Saturday, a warning in white letters after the bomb, and two men in front of a white house in 1986. */
const ON_AIR = (day: Day) => canvasTexture(`karl-tv-${day}`, 256, (c, s) => {
    const colour = day === 'late'; c.fillStyle = colour ? '#7f93a6' : '#aeb4b4'; c.fillRect(0, 0, s, s);
    if (day === 'bomb') { c.fillStyle = '#0c0e0f'; c.fillRect(0, 0, s, s); c.fillStyle = '#e9efee'; c.textAlign = 'center'; c.font = 'bold 34px Arial, sans-serif'; ['BLEIBEN SIE', 'IM KELLER', '1. PROGRAMM'].forEach((w, i) => c.fillText(w, s / 2, 92 + i * 48)); }
    else if (colour) {
        c.fillStyle = '#4e6a4a'; c.fillRect(0, 170, s, 90); c.fillStyle = '#f2f2ec'; c.fillRect(66, 84, 124, 92); c.fillStyle = '#5b6670'; c.beginPath(); c.moveTo(56, 86); c.lineTo(128, 48); c.lineTo(200, 86); c.fill(); c.fillStyle = '#39454f'; for (let i = 0; i < 4; i++) c.fillRect(80 + i * 27, 104, 14, 24);
        for (const [x, coat] of [[98, '#2a2f3a'], [156, '#53483c']] as const) { c.fillStyle = coat; c.fillRect(x - 20, 142, 40, 90); c.fillStyle = '#d9a987'; c.beginPath(); c.arc(x, 126, 15, 0, 7); c.fill(); } c.fillStyle = '#d9a987'; c.fillRect(116, 168, 24, 8);
    } else { c.fillStyle = '#5f6769'; c.fillRect(0, 158, s, 100); c.fillStyle = '#2a2e30'; c.beginPath(); c.moveTo(24, 146); c.lineTo(236, 138); c.lineTo(216, 172); c.lineTo(44, 172); c.fill(); c.fillRect(96, 110, 60, 34); c.fillRect(120, 70, 6, 44); c.beginPath(); c.moveTo(150, 44); c.lineTo(222, 34); c.lineTo(224, 40); c.lineTo(150, 52); c.fill(); c.fillRect(180, 26, 10, 34); }
    c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < s; y += 5) c.fillRect(0, y, s, 2);
});

/** Hollow blocks, laid in a hurry, with mortar squeezed out of the joints. */
function wall(open: boolean) {
    const out: Placement[] = [], tones = ['#a5a297', '#98958a', '#b0ada2', '#8d8a80', '#a29a8c'];
    for (let r = 0; r < 9; r++) for (let i = -17; i <= 9; i++) {
        const x = i + (r % 2) * .5, gap = 1.7 + (r * 7 + i * i) % 3 * .5;
        if (open && Math.abs(x + 3) < gap) continue;
        out.push(b(x, .2 + r * .375, WALL + ((i * 5 + r * 3) % 7 - 3) * .006, .985, .36, .3, tones[(i * 7 + r * 11 + 170) % 5]));
    }
    for (let i = -17; i <= 9; i++) if (!open || Math.abs(i + 3) > 3) out.push(b(i, 3.62, WALL, 1.02, .16, .42, i % 2 ? '#8a877d' : '#96938a'));
    return out;
}

/** The Wall of the later years: smooth slabs with a round pipe on top, so that no hand finds a hold. */
const SMOOTH: Placement[] = Array.from({ length: 22 }, (_, i) => b(-17 + i * 1.22, 1.8, WALL, 1.2, 3.6, .22, i % 3 ? '#c6c4ba' : '#bdbbb1'));
const PASTED: Placement[] = [b(5.24, 1.55, -9.4, .06, 2.3, 2.7, '#8a6a45'), ...[0, 1, 2, 3].map(i => b(5.19, .62 + i * .62, -9.4, .05, .5, 2.72, i % 2 ? '#9a7850' : '#83633f')), ...Array.from({ length: 42 }, (_, i) => b(4.75 + (Math.floor(i / 14) % 2) * .05, .15 + Math.floor(i / 14) * .24, -11.4 + (i % 14) * .36 + (Math.floor(i / 14) % 2) * .16, .42, .22, .4, ['#a08d66', '#93815c', '#ab976e'][i % 3], [0, i * .7 % .3, 0]))];

const KERBS: Placement[] = [b(-3.3, .06, -11, .24, .16, 50, '#8d8a80'), b(-10.7, .06, -11, .24, .16, 50, '#8d8a80'), ...Array.from({ length: 24 }, (_, i) => b(-7, .055, 12 - i * 2, .1, .01, .9, '#c9c5b6'))];

const RIGHT: House[] = [[7.5, '#c2b393', 14], [-6.8, '#a99a86', 14], [-20.6, '#b8ab96', 13]].map(([z, colour, wide], i) => ({ at: [10.7 * M, 0, Number(z) * M], turn: -Math.PI / 2, wide: Number(wide), deep: 10, floors: 3 + i % 2, wall: String(colour), roof: '#5c4a42', shop: i === 1 ? '#6a4a30' : ['#4a5a52', '', '#6b3a34'][i], awning: i === 1 ? '#a4553c' : undefined, seed: 21 + i }));
const LEFT: House[] = [[4, '#ab9d8c', 13], [-9.4, '#bfae8e', 13], [-22.6, '#9d9384', 12.6]].map(([z, colour, wide], i) => ({ at: [-19.4 * M, 0, Number(z) * M], turn: Math.PI / 2, wide: Number(wide), deep: 10, floors: 3 + (i + 1) % 2, wall: String(colour), roof: '#574840', shop: i === 1 ? undefined : ['#37434c', '', '#5b4a34'][i], pitched: i === 1, balconies: i === 2, seed: 31 + i }));
/** Beyond the Wall: the same kind of houses, without paint and with nobody in them. */
const EAST: House[] = [-22, -8.4, 5.2, 19].map((x, i) => ({ at: [x * M, 0, -49 * M], wide: 13, deep: 9, floors: 3 + (i + 1) % 2, wall: ['#857d70', '#8e8576', '#7b7468', '#88806f'][i], trim: '#8f8779', roof: '#4d4540', seed: 41 + i }));

const LAMP_SPOTS: Vec3[] = [[-2.9, 0, 5], [-2.9, 0, -9], [-2.9, 0, -23], [-11.1, 0, -2], [-11.1, 0, -16]].map(([x, y, z]) => [x * M, y, z * M]);
const WIRES: Spot[] = [[-11.6, 0], [3.8, 0]].map(([x]) => ({ at: [x, 3.55, WALL], size: .62 }));
const JAMBS: Placement[] = Array.from({ length: 4 }, (_, i) => b(-16.5 + i * 8.4, 1.6, WALL - 9, .16, 3.2, .16, '#5b5d58'));

const NOTICE = canvasTexture('sector-notice', 512, (c, s) => {
    c.fillStyle = '#eeece2'; c.fillRect(0, 0, s, s); c.strokeStyle = '#1c1c1a'; c.lineWidth = 8; c.strokeRect(10, 10, s - 20, s - 20);
    c.fillStyle = '#1c1c1a'; c.textAlign = 'center'; c.font = 'bold 43px Arial, sans-serif';
    ['YOU ARE LEAVING', 'THE AMERICAN SECTOR', 'ВЫ ВЫЕЗЖАЕТЕ ИЗ', 'АМЕРИКАНСКОГО СЕКТОРА', 'VOUS SORTEZ', 'DU SECTEUR AMÉRICAIN'].forEach((row, i) => { c.font = `bold ${i % 2 ? 36 : 42}px Arial, sans-serif`; c.fillText(row, s / 2, 80 + i * 62); });
    c.font = 'bold 25px Arial, sans-serif'; c.fillText('SIE VERLASSEN DEN AMERIKANISCHEN SEKTOR', s / 2, 470, s - 50);
});

/** The neighbours, who stand close and look at the set and not at one another. */
const LISTENERS: Member[] = [
    { kind: 'utility-woman', position: [-2.35, 0, -4.1], facing: 1.75, clip: 'listen', phase: 1, tint: '#7d6a58' }, { kind: 'suit-hat', position: [-2.25, 0, -5.4], facing: 1.1, clip: 'listen', phase: 3.4, tint: '#4c5058' },
    { kind: 'cap-man', position: [-1.1, 0, -6.3], facing: .2, clip: 'wait', phase: 5.1, tint: '#5a5a4e' }, { kind: 'scarf-woman', position: [.05, 0, -6], facing: -.6, clip: 'think', phase: 2.2, tint: '#6b5560' },
    { kind: 'elder-coat', position: [.5, 0, -4.7], facing: -1.45, clip: 'listen', phase: 6.3, tint: '#5b554c' }, { kind: 'boy', position: [-1.9, 0, -6.2], facing: .6, clip: 'look', phase: 4.4, size: .74 },
];
const PASSERS: Member[] = [
    { kind: 'coat-man', position: [-4.6, 0, -27.6], facing: Math.PI, clip: 'wait', phase: 2, tint: '#4a4e52' }, { kind: 'headscarf-woman', position: [-5.5, 0, -27.8], facing: Math.PI, clip: 'look', phase: 5, tint: '#6d5a52' }, { kind: 'cap-man', position: [-1.4, 0, -28], facing: 2.9, clip: 'breathe', phase: 1, tint: '#5c5648' },
    { kind: 'tailored-woman', position: [-11.7, 0, -7], facing: 0, clip: 'talk', phase: 3, tint: '#6a5a66' }, { kind: 'suit-man', position: [-11.7, 0, -5.8], facing: Math.PI, clip: 'listen', phase: 3, tint: '#50565c' },
];
/** The night the Wall was opened, and the years after it. */
const THROUGH: Member[] = Array.from({ length: 14 }, (_, i) => ({
    kind: ['modern-man-1', 'modern-woman-2', 'coat-man', 'modern-man-7', 'tailored-woman', 'modern-woman-6', 'elder-coat'][i % 7], position: [-3 + Math.sin(i * 2.4) * (1 + i * .22), 0, WALL + 1 + i * 1.15] as const, facing: Math.sin(i * 1.9) * .5,
    clip: (['cheer', 'clap', 'talk', 'look', 'cheer', 'talk2', 'clap'] as const)[i % 7], phase: i * 1.3 % 8, tint: ['#6a5a4a', '#8a4a44', '#4a5662', '#7c7458', '#5a4a62', '#7a6a5a'][i % 6],
}));

type Day = 'first' | 'saturday' | 'bomb' | 'late';
const DAYS: Partial<Record<string, Day>> = { 'black-saturday': 'saturday', 'luna-choice': 'bomb', 'reykjavik-choice': 'late' };

/** The Saturday: a queue that begins at the baker's door and goes round behind the set. */
const QUEUE: Member[] = (() => {
    const kinds = ['headscarf-woman', 'coat-man', 'utility-woman', 'elder-coat', 'scarf-woman', 'cap-man', 'tailored-woman', 'suit-hat', 'utility-woman', 'headscarf-woman', 'cap-man', 'coat-man', 'elder-coat', 'tailored-woman'];
    const tints = ['#6d5a52', '#4a4e52', '#7d6a58', '#5b554c', '#6b5560', '#5c5648', '#6a5a66', '#4c5058'];
    return kinds.map((kind, i): Member => { const t = i / 13, x = 4.5 - 7.2 * t ** 1.25, z = -6.9 - 3.1 * Math.sin(t * 2.6); return { kind, position: [x, 0, z], facing: 1.75 + t * .5, clip: (['wait', 'look', 'breathe', 'wait', 'think', 'talk'] as const)[i % 6], phase: i * 1.7 % 9, tint: tints[i % 8] }; });
})();
/** After the bomb: the daughter with her case, and two people who are in a hurry. */
const LEAVING: Member[] = [
    { kind: 'utility-woman', position: [1.75, 0, -1.3], facing: -.5, clip: 'talk', phase: 2, tint: '#8a4f46' }, { kind: 'boy', position: [2.5, 0, -1.9], facing: -.4, clip: 'look', phase: 4, size: .7 },
    { kind: 'coat-man', position: [-3.3, 0, -10.2], facing: -1.6, clip: 'crouch', phase: 1, tint: '#4a4e52' }, { kind: 'headscarf-woman', position: [-5.7, 0, -8.6], facing: 1.2, clip: 'urge', phase: 5, tint: '#6d5a52' }, { kind: 'cap-man', position: [-8.2, 0, -19], facing: .2, clip: 'run', phase: 1, tint: '#5c5648' },
];
/** 1986: the daughter, grown grey herself, her girl at the Wall with a brush, and people in the clothes of the eighties. */
const LATE: Member[] = [
    { kind: 'modern-woman-2', position: [1.7, 0, -1.4], facing: -.6, clip: 'talk', phase: 2 }, { kind: 'modern-girl', position: [-1.7, 0, WALL + .75], facing: Math.PI, clip: 'present', phase: 1 }, { kind: 'modern-boy', position: [-4.2, 0, WALL + .8], facing: Math.PI, clip: 'present', phase: 4 },
    { kind: 'modern-man-7', position: [-2.3, 0, -5.2], facing: 1.2, clip: 'listen', phase: 3 }, { kind: 'modern-woman-6', position: [-1.2, 0, -6.4], facing: .2, clip: 'think', phase: 6 }, { kind: 'modern-man-2', position: [.2, 0, -6.1], facing: -.5, clip: 'listen', phase: 1 }, { kind: 'elder-coat', position: [.7, 0, -4.8], facing: -1.4, clip: 'nod', phase: 5, tint: '#6b6457' },
    { kind: 'modern-man-1', position: [-11.7, 0, -7], facing: 0, clip: 'talk', phase: 3 }, { kind: 'modern-woman-3', position: [-11.7, 0, -5.8], facing: Math.PI, clip: 'talk2', phase: 3 }, { kind: 'modern-man-3', position: [-5.4, 0, -26.8], facing: Math.PI, clip: 'look', phase: 2 },
];

/** Where the sun stands on the evening after the flash; one list for all, because the sky compares it by identity. */
const DUSK: [number, number, number] = [-70, 16, -60];

/** Which day it is, by the decision that is being made; the endings lie after 1986 or, if it never came to that, in 1962. */
function useDay(): Day {
    return useExperience(s => s.phase === 'ending' ? s.decisions.some(d => d.beatId === 'reykjavik-choice') ? 'late' : 'first' : DAYS[s.beatId ?? ''] ?? 'first');
}

export function BerlinStreet() {
    const day = useDay(), late = day === 'late';
    const open = useExperience(s => s.phase === 'ending' && ['wall-falls', 'coexistence'].includes(s.ending?.id ?? ''));
    const blocks = useMemo(() => late && !open ? SMOOTH : wall(open), [open, late]);
    const people = useMemo(() => day === 'bomb' ? LEAVING : late && !open ? LATE : [...(day === 'saturday' ? [...LISTENERS.slice(4), ...QUEUE] : LISTENERS), ...(open ? THROUGH : PASSERS)], [open, day, late]);
    const road = useMemo(() => { const { map, bump, span } = tarmac('#6d6c69'), m = map.clone(), n = bump.clone(); for (const t of [m, n]) t.repeat.set(7.4 * M / span, 60 * M / span); return { m, n }; }, []);
    return <group>
        {day === 'bomb' && <Mood top="#39415a" horizon="#b7785a" sun="#ffb07a" cover={.72} sunAt={DUSK} />}
        {day === 'saturday' && <Mood top="#7f8b97" horizon="#b4b9ba" sun="#ccd3da" cover={.92} />}
        <Surface at={[-3 * M, .02, -14 * M]} size={[44 * M, 74 * M]} kind="limestone" tile={7} />
        <mesh rotation-x={-Math.PI / 2} position={[-7 * M, .08, (WALL + 25) * M]} receiveShadow><planeGeometry args={[7.2 * M, 50 * M]} /><meshStandardMaterial map={road.m} bumpMap={road.n} bumpScale={1.2} roughness={.82} userData-grain="none" /></mesh>
        <Houses list={RIGHT} metre={M} lit={.3} /><Houses list={LEFT} metre={M} lit={.16} /><Houses list={EAST} metre={M} lit={0} />
        <Lamps points={LAMP_SPOTS} height={11} color="#39443d" />
        <Sign text="BÄCKEREI" at={[5.38 * M, 3.42 * M, -6.8 * M]} width={5 * M} height={.62 * M} rotation={[0, -Math.PI / 2, 0]} color="#f1dfb2" lit={false} />
        <group scale={M}>
            <InstancedBoxes items={KERBS} /><InstancedBoxes key={late ? 'smooth' : 'laid'} items={blocks} shadow />
            {late && !open && <><mesh position={[-4.2, 3.66, WALL]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[.2, .2, 26.8, 16]} /><meshStandardMaterial color="#b9b7ac" roughness={.9} /></mesh><group scale={1 / M}><Graffiti at={[-4.2 * M, 1.75 * M, (WALL + .125) * M]} long={26.4 * M} high={3.3 * M} /></group></>}
            {day === 'bomb' && <><InstancedBoxes items={PASTED} shadow /><Model build={buildLuggage} position={[-4.45, .03, -11.6]} roughness={.85} metalness={0} grain="none" /><Model build={buildCase} position={[1.25, 0, -.9]} rotation={[0, .4, 0]} scale={1.25} roughness={.7} metalness={0} grain="none" /></>}
            <Many build={wire} spots={WIRES} roughness={.6} metalness={.4} />
            <InstancedBoxes items={JAMBS} shadow />
            <Model build={buildWatchtower} position={[2.6, 0, WALL - 7]} rotation={[0, .3, 0]} roughness={.85} metalness={0} />
            <group position={[-8.9, 0, WALL + 1.7]} rotation-y={.12}>
                <mesh position-y={2} castShadow><boxGeometry args={[2.3, 1.72, .06]} /><meshStandardMaterial color="#dad7ca" userData-grain="none" /></mesh>
                <mesh position={[0, 2, .034]}><planeGeometry args={[2.24, 1.66]} /><meshStandardMaterial map={NOTICE} roughness={.75} userData-grain="none" /></mesh>
                {[-.95, .95].map(x => <mesh key={x} position={[x, .6, -.04]} castShadow><boxGeometry args={[.09, 1.3, .09]} /><meshStandardMaterial color="#6b6455" /></mesh>)}
            </group>
            <Model build={late ? hatchGreen : beetleGrey} position={[-4.45, .03, -11.6]} rotation={[0, .02, 0]} roughness={.28} metalness={.3} grain="none" />
            <Model build={late ? hatchYellow : beetleRed} position={[-9.6, .03, -5.4]} rotation={[0, Math.PI, 0]} roughness={.28} metalness={.3} grain="none" />
            <Model build={buildColumn} position={[-2.1, 0, -13.6]} roughness={.9} metalness={0} grain="none" />
            {day === 'first' ? <Model build={buildWireless} position={[-1, 0, -4.7]} rotation={[0, .2, 0]} roughness={.5} metalness={.05} grain="none" />
                : <group position={[-1, 0, -4.4]} rotation-y={.2}><Model build={late ? setLate : setOld} roughness={.45} metalness={.05} grain="none" /><mesh position={[-.06, 1.06, .213]}><planeGeometry args={[.52, .4]} /><meshBasicMaterial map={ON_AIR(day)} toneMapped={false} /></mesh></group>}
            <Crowd members={people} />
        </group>
        <pointLight position={[-1 * M, 1.1 * M, -4.3 * M]} intensity={6} distance={7} color="#ffce86" />
    </group>;
}
const wire = () => buildWire(24);
