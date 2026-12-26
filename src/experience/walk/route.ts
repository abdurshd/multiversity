import type { FieldPoint, WalkZone } from '../types';

const gap = (a: FieldPoint, b: FieldPoint) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** On a tap, find a short walk around the authored obstacles. The destination
 * can be inside a building, so stop on its accessible side. No per-frame search. */
export function walkRoute(zone: WalkZone, start: FieldPoint, goal: FieldPoint, reach: number): FieldPoint[] {
    const [left, right, top, bottom] = zone.bounds;
    const blocks = zone.blocks ?? [];
    const inside = ([x, z]: FieldPoint) => x >= left && x <= right && z >= top && z <= bottom;
    const clear = ([x, z]: FieldPoint, [u, v]: FieldPoint) => {
        const dx = u - x, dz = v - z;
        const span = dx * dx + dz * dz || 1;
        return blocks.every(([cx, cz, r]) => {
            const t = Math.max(0, Math.min(1, ((cx - x) * dx + (cz - z) * dz) / span));
            return (x + dx * t - cx) ** 2 + (z + dz * t - cz) ** 2 >= r * r - .001;
        });
    };
    const approach = (at: FieldPoint): FieldPoint => {
        const t = Math.max(0, 1 - reach / Math.max(.001, gap(at, goal)));
        return [at[0] + (goal[0] - at[0]) * t, at[1] + (goal[1] - at[1]) * t];
    };
    const direct = approach(start);
    if (inside(direct) && clear(start, direct)) return [direct];

    const nodes = [start];
    function ring(x: number, z: number, radius: number) {
        for (let i = 0; i < 16; i++) {
            const angle = Math.PI * i / 8;
            const p: FieldPoint = [x + radius * Math.cos(angle), z + radius * Math.sin(angle)];
            if (inside(p) && clear(p, p)) nodes.push(p);
        }
    }
    for (const [x, z, r] of blocks) ring(x, z, r * 1.03 + .2);
    ring(goal[0], goal[1], reach);
    const cost = nodes.map(() => Infinity);
    const distance = nodes.map(p => gap(p, goal));
    const previous = nodes.map(() => -1);
    const done = new Set<number>();
    cost[0] = 0;
    let best = 0;
    while (done.size < nodes.length) {
        let index = -1, shortest = Infinity;
        for (let i = 0; i < nodes.length; i++) {
            const estimate = cost[i] + distance[i];
            if (!done.has(i) && estimate < shortest) {
                shortest = estimate;
                index = i;
            }
        }
        if (index < 0) break;
        done.add(index);
        if (distance[index] < distance[best]) best = index;
        const end = approach(nodes[index]);
        if (inside(end) && clear(nodes[index], end)) {
            const path = [end];
            for (let i = index; i > 0; i = previous[i]) path.unshift(nodes[i]);
            return path;
        }
        for (let i = 0; i < nodes.length; i++) {
            if (done.has(i)) continue;
            const through = cost[index] + gap(nodes[index], nodes[i]);
            if (through < cost[i] && clear(nodes[index], nodes[i])) {
                previous[i] = index;
                cost[i] = through;
            }
        }
    }
    // A ground tap can be outside the zone or on a solid prop.
    const path = [nodes[best]];
    for (let i = previous[best]; i > 0; i = previous[i]) path.unshift(nodes[i]);
    return path;
}

/** Somebody walks straight at an obstacle: 1 or -1 for the side with an open way past it within two steps, 0 for a long wall. */
export function roundCorner(shut: (x: number, z: number) => boolean, x: number, z: number, dx: number, dz: number, metre: number): number {
    for (let out = metre * .3; out < metre * 1.5; out += metre * .3) for (const side of [1, -1]) {
        const u = x - dz * side * out, v = z + dx * side * out;
        if (!shut(u, v) && !shut(u + dx * metre * .5, v + dz * metre * .5) && !shut(u + dx * metre, v + dz * metre)) return side;
    }
    return 0;
}

const TILE = 1.2;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;

/** A way around whatever `shut` says is solid, over a grid of small tiles. Null when the goal cannot be reached. */
export function walkAround(zone: WalkZone, start: FieldPoint, goal: FieldPoint, reach: number, shut: (x: number, z: number) => boolean): FieldPoint[] | null {
    const [left, right, top, bottom] = zone.bounds, blocks = zone.blocks ?? [];
    const wide = Math.floor((right - left) / TILE) + 1, deep = Math.floor((bottom - top) / TILE) + 1;
    const free = (x: number, z: number) => x >= left && x <= right && z >= top && z <= bottom && !shut(x, z)
        && blocks.every(([cx, cz, r]) => (x - cx) ** 2 + (z - cz) ** 2 >= r * r - .001);
    const sees = (a: FieldPoint, b: FieldPoint) => {
        const n = Math.ceil(gap(a, b) / (TILE * .4));
        for (let i = 1; i <= n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false;
        return true;
    };
    const near = (from: FieldPoint): FieldPoint => {
        const t = Math.max(0, 1 - reach / Math.max(.001, gap(from, goal)));
        return [from[0] + (goal[0] - from[0]) * t, from[1] + (goal[1] - from[1]) * t];
    };
    if (sees(start, near(start))) return [near(start)];
    const at = (k: number): FieldPoint => [left + (k % wide) * TILE, top + Math.floor(k / wide) * TILE];
    const first = Math.max(0, Math.min(deep - 1, Math.round((start[1] - top) / TILE))) * wide + Math.max(0, Math.min(wide - 1, Math.round((start[0] - left) / TILE)));
    const cost = new Float32Array(wide * deep).fill(Infinity), from = new Int32Array(wide * deep).fill(-1), done = new Uint8Array(wide * deep);
    const open = new Set([first]);
    cost[first] = 0;
    while (open.size) {
        let k = -1, least = Infinity;
        for (const n of open) { const c = cost[n] + gap(at(n), goal); if (c < least) { least = c; k = n; } }
        open.delete(k); done[k] = 1;
        const here = at(k);
        if (gap(here, goal) <= reach || sees(here, near(here))) {
            const path = [gap(here, goal) <= reach ? here : near(here)];
            for (let n = k; n !== first && n >= 0; n = from[n]) path.unshift(at(n));
            path.unshift(start);
            // pull the string tight
            const tight: FieldPoint[] = [];
            for (let i = 0; i < path.length - 1;) {
                let j = path.length - 1;
                while (j > i + 1 && !sees(path[i], path[j])) j--;
                tight.push(path[j]);
                i = j;
            }
            return tight;
        }
        const u = k % wide, v = Math.floor(k / wide);
        for (const [du, dv] of SIDES) {
            const a = u + du, b = v + dv, n = b * wide + a;
            if (a < 0 || b < 0 || a >= wide || b >= deep || done[n] || !free(...at(n))) continue;
            // no squeezing through between two corners
            if (du && dv && (!free(...at(v * wide + a)) || !free(...at(b * wide + u)))) continue;
            const c = cost[k] + (du && dv ? 1.414 : 1) * TILE;
            if (c < cost[n]) { cost[n] = c; from[n] = k; open.add(n); }
        }
    }
    return null;
}
