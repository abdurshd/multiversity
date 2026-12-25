/* What the guns do to the air and the ground: the flash and the white cloud before the muzzle, the faint trail of the ball, earth thrown up where it skips. */
import type { Color } from 'three';
import { jolt } from '../director/shake';
import { flatten } from '../look/tread';
import type { BattleState } from './battleSim';
import { CANISTER } from './gunnery';
import type { Pool } from './particles';

interface Air { smoke: Pool; glow: Pool; clods: Pool; rings: Pool }
interface Tones { dust: Color; earth: Color; clod: Color; white: Color; grey: Color; flash: Color; core: Color; ember: Color }

let roll = 11;
const r = () => { roll = (roll * 16807) % 2147483647; return roll / 2147483647; };
const spread = (n: number) => (r() - .5) * 2 * n;

export function gunSmoke(sim: BattleState, { smoke, glow, clods, rings }: Air, c: Tones, elevation: (x: number, z: number) => number, eye: { x: number; y: number; z: number }, flare: (x: number, y: number, z: number, power: number) => void) {
    for (const s of sim.strikes) {
        if (s.seen) continue;
        s.seen = true;
        const { x, y, z, dx, dz, force } = s, floor = elevation(x, z), away = Math.hypot(x - eye.x, y - eye.y, z - eye.z);
        if (s.kind === 'muzzle' || s.kind === 'canister') {
            if (s.piece === 'trebuchet') { jolt(Math.min(.3, 5 / (8 + away))); continue; }
            const old = s.piece === 'smoothbore', high = s.piece === 'mortar', own = force === 1;
            jolt(Math.min(own ? .72 : .4, (high ? 5 : 11) / (8 + away)));
            const up = high ? 9 : 0, on = high ? .4 : 1;
            glow.add({ x: x + dx * on, y, z: z + dz * on, vx: dx * 26 * on, vy: up, vz: dz * 26 * on, life: .13, from: high ? .8 : 2.2, to: high ? 2.4 : 6.4, opacity: 1, color: c.flash, streak: 2.1 });
            glow.add({ x, y, z, life: .08, from: high ? 1 : 2.2, to: high ? 2.4 : 6, opacity: 1, color: c.core });
            if (!high) flare(x + dx * 3, y + 1, z + dz * 3, own ? 260 : 420);
            // burning wads and powder grains
            for (let i = 0; i < (old ? 12 : 5); i++) glow.add({ x, y, z, vx: dx * (18 + r() * 26) + spread(6), vy: up + 1 + r() * 5, vz: dz * (18 + r() * 26) + spread(6), life: .3 + r() * .5, from: .16, to: .05, opacity: 1, color: c.ember, drag: 2, fall: 9, streak: 5 });
            // black powder makes a wall of white; later guns raise more dust than smoke
            const n = old ? 15 : high ? 4 : 7;
            for (let i = 0; i < n; i++) {
                const fast = 6 + i / n * (old ? 34 : 26);
                smoke.add({ x: x + dx * i * .22, y: y + spread(.2), z: z + dz * i * .22, vx: dx * fast * on + spread(2.6), vy: up * (.4 + r()) + r() * 1.3, vz: dz * fast * on + spread(2.6), life: old ? 3 + r() * 3.4 : 1.3 + r(), from: .7 + r() * .4, to: old ? 4.6 + r() * 3.4 : 2.6 + r() * 1.6, opacity: old ? .85 : .5, color: old ? c.white : c.grey, drag: 2.5, heat: i < n / 3 ? .3 : .06, floor });
            }
            for (let i = 0; i < (old ? 5 : high ? 0 : 2); i++) smoke.add({ x: x + dx * (5 + i * 2.6), y: y + .8 + r(), z: z + dz * (5 + i * 2.6), vx: dx * 1.6 + spread(.6), vy: .35 + r() * .4, vz: dz * 1.6 + spread(.6), life: 13 + r() * 9, from: 3, to: 11 + r() * 6, opacity: old ? .4 : .16, color: old ? c.white : c.grey, drag: .55, floor }, .15);
            if (old) smoke.add({ x: x - dx * 4, y: y + .5, z: z - dz * 4, vy: 5, life: .9, from: .2, to: 1.4, opacity: .8, color: c.white, drag: 3, heat: .3 });
            rings.add({ x: x + dx * 1.5, y: floor + .3, z: z + dz * 1.5, life: .6, from: 1.6, to: high ? 7 : 15, opacity: .42, color: c.dust });
            for (let i = 0; i < 7; i++) smoke.add({ x: x + dx * (1 + i) + spread(1.4), y: floor + .3, z: z + dz * (1 + i) + spread(1.4), vx: dx * 7 + spread(5), vy: .5 + r(), vz: dz * 7 + spread(5), life: 1.7 + r() * 1.4, from: .9, to: 4, opacity: .34, color: c.dust, drag: 2.4, floor });
            if (s.kind === 'canister') for (let i = 0; i < 46; i++) {
                // a hail of balls that whips up the ground in a fan
                const a = spread(CANISTER.wide) * (.6 + r() * .6), far = 9 + r() * CANISTER.reach * .95, sx = dx * Math.cos(a) + dz * Math.sin(a), sz = dz * Math.cos(a) - dx * Math.sin(a), px = x + sx * far, pz = z + sz * far, py = elevation(px, pz);
                smoke.add({ x: px, y: py + .15, z: pz, vx: sx * 5, vy: 3 + r() * 4, vz: sz * 5, life: .6 + r() * .6, from: .3, to: 1.7, opacity: .7, color: i % 2 ? c.dust : c.earth, drag: 2.5, fall: 5, floor: py }, far / 170);
                if (i % 3 === 0) clods.add({ x: px, y: py + .1, z: pz, vx: sx * 7 + spread(2), vy: 4 + r() * 5, vz: sz * 7 + spread(2), life: 5, from: .1 + r() * .12, to: .1 + r() * .1, opacity: 1, color: c.clod, drag: .3, fall: 22 }, far / 170);
            }
            continue;
        }
        const men = s.kind === 'file';
        jolt(Math.min(.3, (men ? 2 : 4) * force / (9 + away)));
        if (!men) { flatten(x, z, 2.2, .9); flatten(x + dx * 2, z + dz * 2, 1.6, .7); }
        // the earth flies the way the ball goes
        const n = men ? 7 : 24;
        for (let i = 0; i < n; i++) {
            const big = i < 4 ? .34 : .13, fast = (5 + r() * 15) * force;
            clods.add({ x: x + spread(.5), y: floor + (men ? 1 + r() * 1.5 : .1), z: z + spread(.5), vx: dx * fast + spread(4), vy: (men ? 2 : 5) + r() * 12 * force, vz: dz * fast + spread(4), life: 12 + r() * 9, from: big + r() * .25, to: big + r() * .2, opacity: 1, color: i % 3 ? c.clod : c.earth, drag: .3, fall: 23 });
        }
        if (men) { for (let i = 0; i < 3; i++) smoke.add({ x: x + spread(.8), y: floor + 1 + r(), z: z + spread(.8), vx: dx * 5, vy: 1 + r(), vz: dz * 5, life: 1 + r() * .7, from: .7, to: 2.8, opacity: .45, color: c.dust, drag: 2.6, floor }); continue; }
        for (let i = 0; i < 8; i++) smoke.add({ x: x + spread(.4), y: floor + .3, z: z + spread(.4), vx: dx * (3 + i * 1.9) * force + spread(1.8), vy: (12 - i * .7) * (.5 + force * .5), vz: dz * (3 + i * 1.9) * force + spread(1.8), life: 1.3 + r() * 1.1, from: .7, to: 2.6 + r() * 2, opacity: .95, color: i % 3 ? c.clod : c.earth, drag: 1.7, fall: 10, floor });
        for (let i = 0; i < 4; i++) smoke.add({ x: x + dx * i, y: floor + .7, z: z + dz * i, vx: dx * 3 + spread(1.4), vy: .9 + r(), vz: dz * 3 + spread(1.4), life: 3.4 + r() * 2.4, from: 1.3, to: 5 + r() * 2, opacity: .4, color: c.dust, drag: 1.5, floor });
    }
    for (const s of sim.shots) {
        if (s.age < 0) continue;
        const last = s.drawn ??= { x: s.x, y: s.y, z: s.z }, gap = Math.hypot(s.x - last.x, s.y - last.y, s.z - last.z), step = s.piece === 'trebuchet' ? 1.6 : 2.4;
        for (let d = step; d <= gap; d += step) {
            const f = d / gap;
            smoke.add({ x: last.x + (s.x - last.x) * f, y: last.y + (s.y - last.y) * f, z: last.z + (s.z - last.z) * f, vy: .3, life: s.piece === 'trebuchet' ? .6 : 1.3, from: .26, to: .95, opacity: .42, color: s.grazes ? c.dust : c.grey, drag: 1 });
        }
        if (gap >= step) s.drawn = { x: s.x, y: s.y, z: s.z };
    }
}
