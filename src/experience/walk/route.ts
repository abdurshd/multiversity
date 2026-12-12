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
