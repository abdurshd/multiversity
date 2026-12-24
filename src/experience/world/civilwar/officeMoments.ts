/* Who is in Lincoln's office from one moment of the story to the next, and what they are doing. */
import type { ClipName } from '../../people/clips';
import type { Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';

export interface Player { at: Vec3; facing: number; clip: ClipName; talking?: boolean }
export interface Moment { night?: boolean; rain?: boolean; lincoln?: Player; douglass?: Player; people: Member[]; hat?: boolean }

const BLACK = '#2c2b30', BROWN = '#4a3a30', GREY = '#4d4f55', NAVY = '#2b3346', OLIVE = '#4b4a38';
const who = (kind: string, x: number, z: number, facing: number, clip: ClipName, tint = BLACK, size = 1): Member => ({ kind, position: [x, 0, z], facing, clip, tint, size, phase: Math.abs(x * 2.3 + z * 3.1) % 9 });

/** Secretaries round the table, some seated, some at the window. */
const CABINET: Member[] = [
    who('victorian-elder', 2.7, -3.3, -.1, 'sit', BROWN), who('victorian-gent', 6.5, .2, -1.6, 'sit', GREY), who('victorian-clerk', -6.4, .4, 1.4, 'sit', OLIVE),
    who('victorian-gent', 5.5, -4.6, -.7, 'argue', NAVY), who('victorian-elder', 7.7, -5.6, -.9, 'listen', BLACK), who('victorian-gent', -5.6, -4.8, .8, 'think', BROWN), who('civilwar', -7.6, -5.9, .7, 'wait', '#2f4166'),
];
const CLERK = (x: number, z: number, facing: number): Member => who('victorian-clerk', x, z, facing, 'present', '#3b3a42');
/** Men who have come to enlist, in a line from the door. */
const PETITIONERS: Member[] = [
    who('victorian-free', -7.6, 4.1, 1.2, 'talk', BROWN), who('victorian-free', -9.4, 5.1, 1.2, 'listen', GREY), who('victorian-free', -10.7, 4.1, 1.3, 'look', OLIVE, .97), who('isaac-lady', -11.6, 5.9, 1.2, 'wait', '#6d4d5c', .95),
    who('victorian-free', -13.1, 5.0, 1.3, 'wait', NAVY, 1.03), who('civilwar', -7.4, .3, .1, 'breathe', '#2f4166'), who('victorian-clerk', -4.9, .2 + 2.4, -1.1, 'nod', '#3b3a42'),
].map(m => m.kind === 'isaac-lady' ? { ...m, kind: 'victorian-woman' } : m);
/** News at night: a clerk from the War Department's telegraph, and an officer at the map. */
const NEWS: Moment = {
    night: true, rain: true, hat: true, lincoln: { at: [10.6, 0, -2.6], facing: 1.25, clip: 'think' },
    people: [CLERK(7.2, -4.6, 1.1), who('civilwar', 13.4, 1.6, 2.6, 'talk', '#2f4166'), who('victorian-elder', 4.7, -6.6, 1, 'listen', BLACK), who('victorian-gent', -2.8, -3.3, .3, 'sit', BROWN)],
};
const STANDING: Player = { at: [-2.45, 0, -1.9], facing: .29, clip: 'listen' }, SEATED: Player = { at: [-2.8, 0, -3.25], facing: 0, clip: 'desk' };
const ANSWERS: Player = { at: [2.5, 0, -1.85], facing: -.6, clip: 'talk', talking: true };

export function momentOf(id: string, line: number): Moment {
    switch (id) {
        case 'emancipation-choice': return { lincoln: STANDING, people: CABINET, hat: true };
        case 'proclamation': return ([
            { lincoln: SEATED, hat: true, people: [who('victorian-elder', -5.3, -4.3, .9, 'listen', BLACK), who('victorian-gent', -.1, -4.1, -.7, 'nod', BROWN), who('victorian-gent', 2.6, -3.3, -.1, 'sit', GREY), who('victorian-clerk', 5.1, -2.7, -1, 'wait', '#3b3a42'), who('civilwar', 7.6, -5.4, -.7, 'breathe', '#2f4166')] },
            { night: true, douglass: { at: [1.6, 0, -2.2], facing: -.05, clip: 'talk2', talking: true }, people: [CLERK(-1.4, -2.5, .9), who('victorian-free', 4.4, -3, -.6, 'clap', BROWN), who('victorian-free', 6.2, -2.1, -.9, 'cheer', NAVY), who('victorian-woman-2', 5.6, -4.8, -.6, 'clap', '#6d4d5c', .95), who('victorian-elder', -4.4, -3.6, .8, 'clap', BLACK), who('victorian-woman', -6.1, -4.8, .9, 'listen', '#4f6a78', .95), who('victorian-free', 7.9, -4.6, -.9, 'clap', OLIVE)] },
            { lincoln: { at: [-5.6, 0, 4.4], facing: -1.35, clip: 'present', talking: true }, people: PETITIONERS, hat: true },
            NEWS,
        ] as Moment[])[Math.min(3, Math.max(0, line))];
        case 'delay-cinematic': return line === 0 ? { lincoln: SEATED, douglass: ANSWERS, people: [], hat: true }
            : line === 1 ? { lincoln: { ...STANDING, clip: 'think' }, people: CABINET, hat: true } : NEWS;
        case 'stayed-home': return line === 0
            ? { night: true, hat: true, lincoln: { ...SEATED, clip: 'sit' }, people: [who('victorian-woman-2', 2.6, -3.3, -.15, 'sit', '#6d4d5c', .94)] }
            : { lincoln: SEATED, hat: true, people: [who('victorian-clerk', -6.2, -2.2, 1, 'wait', '#3b3a42')] };
        case 'lincoln-survives': return { lincoln: SEATED, hat: true, people: [who('victorian-elder', 6.5, .2, -1.6, 'sit', BROWN), who('victorian-gent', 4.9, -4.2, -.8, 'talk', NAVY)] };
        case 'buyout-refused': return { night: true, rain: true, hat: true, lincoln: line > 0 ? { ...STANDING, clip: 'think' } : SEATED, people: [CLERK(1.3, -2.4, -1), who('victorian-elder', 6.5, .2, -1.6, 'sit', BROWN), who('victorian-gent', 5.4, -4.7, -.7, 'argue', NAVY)] };
        case 'buyout-success': return line === 0
            ? { lincoln: STANDING, hat: true, people: [who('victorian-gent', -.2, -2.6, 0, 'desk', BROWN), who('victorian-elder', 2.7, -3.3, -.1, 'sit', GREY), who('victorian-gent', 5, -2.7, -.9, 'nod', NAVY), who('victorian-elder', 6.9, -4.9, -.8, 'wait', BLACK), who('victorian-clerk', -6, -4.4, .8, 'listen', '#3b3a42')].filter(m => m.position[0] !== -.2) }
            : line === 1 ? { lincoln: { at: [-5.6, 0, 4.4], facing: -1.35, clip: 'present', talking: true }, hat: true, people: PETITIONERS.map((m, i) => i % 2 && m.kind === 'victorian-free' ? { ...m, kind: 'victorian-gent' } : m) }
                : { lincoln: { ...STANDING, clip: 'listen' }, douglass: ANSWERS, hat: true, people: [] };
        default: // the offer to the border states
            return { lincoln: STANDING, douglass: { ...ANSWERS, at: [.2, 0, -2.3], facing: -.2, clip: 'listen', talking: false }, hat: true, people: [who('victorian-elder', 2.7, -3.3, -.1, 'sit', GREY), who('victorian-gent', 6.5, .2, -1.6, 'sit', BROWN), who('victorian-gent', 5.3, -4.6, -.7, 'argue', NAVY), who('victorian-elder', 7.6, -5.4, -.8, 'listen', BLACK), who('victorian-clerk', -6, -4.4, .8, 'wait', '#3b3a42')] };
    }
}
