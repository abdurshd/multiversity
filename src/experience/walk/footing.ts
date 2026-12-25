import { Matrix4, Vector3, type InstancedMesh, type Mesh, type Object3D } from 'three';
import { solid } from './clearance';

/* How high the ground is under the feet: kerbs, steps and slopes, read once from the set itself. Each small square keeps
   the few heights at which something flat lies there, so that a floor under a table or a bridge is not lost. */
const TILE = .5, LAYERS = 4;
const stands = new Matrix4(), a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3(), ab = new Vector3();

export interface Footing { left: number; top: number; wide: number; deep: number; heights: Float32Array; metre: number }

export function surveyGround(scene: Object3D, [x0, x1, z0, z1]: readonly [number, number, number, number], floor: number, metre: number): Footing {
    const margin = 2, left = x0 - margin, top = z0 - margin, wide = Math.ceil((x1 - x0 + margin * 2) / TILE), deep = Math.ceil((z1 - z0 + margin * 2) / TILE);
    const heights = new Float32Array(wide * deep * LAYERS).fill(NaN), low = floor - metre * 1.5, high = floor + metre * 3;
    const right = left + wide * TILE, bottom = top + deep * TILE;
    let budget = 500000;
    const lay = (k: number, y: number) => {
        for (let i = k * LAYERS; i < (k + 1) * LAYERS; i++) {
            if (Number.isNaN(heights[i])) { heights[i] = y; return; }
            if (Math.abs(heights[i] - y) < metre * .09) { if (y > heights[i]) heights[i] = y; return; }
        }
    };
    const read = (node: Mesh) => {
        const { attributes: { position }, index } = node.geometry, copies = (node as unknown as InstancedMesh).isInstancedMesh ? node as unknown as InstancedMesh : null;
        if (!node.geometry.boundingSphere) node.geometry.computeBoundingSphere();
        const ball = node.geometry.boundingSphere!, each = (index ? index.count : position.count) / 3;
        for (let copy = 0; copy < (copies ? copies.count : 1); copy++) {
            if (copies) { copies.getMatrixAt(copy, stands); stands.premultiply(node.matrixWorld); } else stands.copy(node.matrixWorld);
            const reach = ball.radius * stands.getMaxScaleOnAxis();
            a.copy(ball.center).applyMatrix4(stands);
            if (a.x + reach < left || a.x - reach > right || a.z + reach < top || a.z - reach > bottom || a.y + reach < low || a.y - reach > high) continue;
            for (let t = 0; t < each && budget > 0; t++) {
                budget--;
                const i = t * 3;
                a.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(stands);
                b.fromBufferAttribute(position, index ? index.getX(i + 1) : i + 1).applyMatrix4(stands);
                c.fromBufferAttribute(position, index ? index.getX(i + 2) : i + 2).applyMatrix4(stands);
                if (Math.min(a.y, b.y, c.y) > high || Math.max(a.y, b.y, c.y) < low) continue;
                n.subVectors(c, a).cross(ab.subVectors(b, a));
                const steep = n.length();
                // something to stand on: level enough, and wider than a rail or a book
                if (steep < metre * metre * .012 || Math.abs(n.y) < steep * .72) continue;
                const u0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - left) / TILE)), u1 = Math.min(wide - 1, Math.floor((Math.max(a.x, b.x, c.x) - left) / TILE));
                const v0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) - top) / TILE)), v1 = Math.min(deep - 1, Math.floor((Math.max(a.z, b.z, c.z) - top) / TILE));
                const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z);
                if (!area) continue;
                for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) {
                    const x = left + (u + .5) * TILE, z = top + (v + .5) * TILE;
                    const s = ((x - a.x) * (c.z - a.z) - (c.x - a.x) * (z - a.z)) / area, r = ((b.x - a.x) * (z - a.z) - (x - a.x) * (b.z - a.z)) / area;
                    if (s < -.001 || r < -.001 || s + r > 1.001) continue;
                    const y = a.y + (b.y - a.y) * s + (c.y - a.y) * r;
                    if (y > low && y < high) lay(v * wide + u, y);
                }
            }
        }
    };
    const visit = (node: Object3D) => {
        if (!node.visible || node.userData.passable) return;
        if (solid(node)) read(node);
        for (const child of node.children) visit(child);
    };
    visit(scene);
    return { left, top, wide, deep, heights, metre };
}

/** The ground at this place for somebody whose feet are at `y`: at most one step higher, or as far down as a man would jump. */
export function groundAt({ left, top, wide, deep, heights, metre }: Footing, x: number, z: number, y: number): number | null {
    const u = Math.floor((x - left) / TILE), v = Math.floor((z - top) / TILE);
    if (u < 0 || v < 0 || u >= wide || v >= deep) return null;
    let best: number | null = null;
    for (let i = (v * wide + u) * LAYERS, end = i + LAYERS; i < end; i++) {
        const h = heights[i];
        if (h <= y + metre * .4 && h > y - metre * .9 && (best === null || h > best)) best = h;
    }
    return best;
}
