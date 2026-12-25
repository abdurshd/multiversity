/* Loose groups of people for a set, placed so that nobody stands inside a neighbour. */
import type { ClipName } from '../people/clips';
import { resting } from '../people/casting';
import type { Member } from '../people/Crowd';
import { mulberry32 } from './parts';

const EAGER: ClipName[] = ['cheer', 'clap', 'cheer', 'talk', 'clap', 'urge', 'cheer', 'talk2'];

export interface Knot {
    /** Middle of the group on the ground, and its size. */
    at: [x: number, z: number]; count: number; wide: number; deep: number;
    facing: number;
    floor?: number;
    /** Quiet, cheering, or turned to the middle of the group. */
    mood?: 'still' | 'eager' | 'round';
    clip?: ClipName; kinds?: string[]; tints?: string[];
}

export function gather(knots: Knot[], seed: number, everyone: string[], clothes: string[], clear: [x: number, z: number, radius: number][] = []): Member[] {
    const rand = mulberry32(seed), all: Member[] = [];
    for (const { at: [x, z], count, wide, deep, facing, floor = .02, mood = 'still', clip, kinds = everyone, tints = clothes } of knots) for (let i = 0; i < count; i++) {
        let px = x, pz = z, room = -1;
        for (let k = 0; k < 8 && room < .72; k++) {
            const u = x + (rand() - .5) * wide, v = z + (rand() - .5) * deep, free = all.reduce((d, m) => Math.min(d, Math.hypot(m.position[0] - u, m.position[2] - v)), 9);
            if (free > room) { px = u; pz = v; room = free; }
        }
        const kind = kinds[Math.floor(rand() * kinds.length)], tint = tints[Math.floor(rand() * tints.length)], size = .95 + rand() * .1, phase = rand() * 9, off = rand() - .5;
        if (room < .4 || clear.some(([u, v, r]) => Math.hypot(px - u, pz - v) < r)) continue;
        all.push({
            kind, position: [px, floor, pz], size, phase, tint,
            facing: mood === 'round' ? Math.atan2(x - px, z - pz) + off * .3 : facing + off * .5,
            clip: clip ?? (mood === 'eager' ? EAGER[i % EAGER.length] : resting(i + seed, false)),
        });
    }
    return all;
}
