import type { Plate, Point } from './atlas';

type Box = { x: number; y: number; w: number; h: number };
export interface Label { key: string; point: Point; at: Point }

/** Army positions behind their arrows, and town names where they cover nothing else. */
export function arrange({ focus, towns, player, enemy, picture }: Plate, names: Record<string, string>) {
    const boxes: Box[] = [{ x: focus[0], y: focus[1], w: 52, h: 50 }];
    const gap = picture ? 12 : 26;
    const armies = [player, enemy].map((start): Point => {
        const away = Math.hypot(start[0] - focus[0], start[1] - focus[1]) || 1;
        const at: Point = [start[0] + (start[0] - focus[0]) / away * 34, start[1] + (start[1] - focus[1]) / away * 26];
        boxes.push({ x: at[0], y: at[1] - 12, w: 128, h: 100 }, { x: (start[0] + focus[0]) / 2, y: (start[1] + focus[1]) / 2, w: 34, h: 34 });
        return at;
    });
    for (const [x, y] of Object.values(towns)) boxes.push({ x, y, w: 14, h: 14 });
    const labels: Label[] = Object.entries(towns).map(([key, point]) => {
        const w = Array.from(names[key]).reduce((sum, c) => sum + (c.charCodeAt(0) > 0x1000 ? 17 : 9), 0), h = 22;
        const spots = [0, 14, 28, 44].flatMap((far): Point[] => [
            [w / 2 + gap + far, 0], [-w / 2 - gap - far, 0], [0, 8 + gap + far], [0, -8 - gap - far],
            [w / 2 + 8, 18 + far], [-w / 2 - 8, 18 + far], [w / 2 + 8, -18 - far], [-w / 2 - 8, -18 - far],
        ]);
        const free = spots.map(([dx, dy]): Point => [point[0] + dx, point[1] + dy]).find(([x, y]) =>
            !boxes.some(b => 2 * Math.abs(x - b.x) < w + b.w && 2 * Math.abs(y - b.y) < h + b.h)) ?? [point[0], point[1] + 20];
        boxes.push({ x: free[0], y: free[1], w, h });
        return { key, point, at: free };
    });
    return { armies, labels };
}

/** A broad arrow that bends a little and narrows towards its head. */
export function sweep([x, y]: Point, [tx, ty]: Point, side: number, width = 17) {
    const run = Math.hypot(tx - x, ty - y), dx = (tx - x) / run, dy = (ty - y) / run;
    const end = run - 26, bend = side * run * .16, head = Math.min(30, run * .3);
    const spine = (t: number): Point => {
        const out = 4 * t * (1 - t) * bend;
        return [x + dx * end * t - dy * out, y + dy * end * t + dx * out];
    };
    const left: string[] = [], right: string[] = [], middle: string[] = [];
    const neck = 1 - head / run;
    for (let i = 0; i <= 14; i++) {
        const t = i / 14 * neck, [px, py] = spine(t), [ax, ay] = spine(t - .01), [bx, by] = spine(t + .01);
        const l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l, w = width * (1 - .5 * t / neck) / 2 + 1;
        left.push(`${px + nx * w} ${py + ny * w}`); right.unshift(`${px - nx * w} ${py - ny * w}`); middle.push(`${px} ${py}`);
        if (i === 14) left.push(`${px + nx * width * .95} ${py + ny * width * .95}`, spine(1).join(' '), `${px - nx * width * .95} ${py - ny * width * .95}`);
    }
    return { shape: `M${left.join('L')}L${right.join('L')}Z`, spine: `M${middle.join('L')}` };
}
