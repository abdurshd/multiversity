import { InstancedMesh, Matrix4, Mesh, Vector3, type Material, type Object3D } from 'three';
import type { Mover } from './walkState';

/* A coarse plan of everything solid around a street: for each square of ground, from what height to what height it is
   filled. Made once when the walk begins, so that keeping the camera out of the walls costs nothing while walking. */
const CELL = 1.2;
const place = new Matrix4(), stands = new Matrix4();
const a = new Vector3(), b = new Vector3(), c = new Vector3(), ab = new Vector3(), ac = new Vector3();

export interface Clearance {
    left: number; top: number; wide: number; deep: number; low: Float32Array; high: Float32Array;
    /** Squares where something stands between a walker's knees and shoulders. */
    wall: Uint8Array;
}

export function solid(node: Object3D): node is Mesh {
    const mesh = node as Mesh & { isInstancedMesh?: boolean; isSkinnedMesh?: boolean };
    if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.userData.twin || (mesh as Mesh & { isBatchedMesh?: boolean }).isBatchedMesh || !mesh.geometry.attributes.position || mesh.geometry.attributes.skinIndex) return false;
    // stalls, awnings and wagons are often drawn as many copies of one box
    if (mesh.isInstancedMesh && (mesh.geometry.attributes.position.count > 220 || (node as InstancedMesh).count > 1600 || node.parent?.userData.wood)) return false;
    const skins = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[];
    return skins.every(m => m.visible && !m.transparent && m.depthWrite);
}

/** Stalls, booths and tables: a finely made model in a few places. People, trees and gravel come in far greater numbers. */
function furniture(node: Object3D): node is Mesh {
    const { isInstancedMesh, count, geometry, material } = node as InstancedMesh;
    if (!isInstancedMesh || !geometry.attributes.position || geometry.attributes.skinIndex) return false;
    if ((geometry.index ?? geometry.attributes.position).count / 3 * count > 60000) return false;
    return ([] as Material[]).concat(material).every(m => m.visible && !m.transparent && m.depthWrite);
}

/** With trees the crowns count as well, for a lens that hangs high over a field instead of walking under them;
    a number says at what part of a tree's height its crown begins.
    With a metre the plan also says where a walker of that scale cannot pass, and `close` looks at the furniture of the street as well. */
export function surveyStreet(scene: Object3D, bounds: readonly [number, number, number, number], floor: number, trees: boolean | number = false, metre = 0, close = false): Clearance {
    const margin = 42, left = bounds[0] - margin, top = bounds[2] - margin;
    const wide = Math.ceil((bounds[1] - bounds[0] + margin * 2) / CELL), deep = Math.ceil((bounds[3] - bounds[2] + margin * 2) / CELL);
    const low = new Float32Array(wide * deep).fill(Infinity), high = new Float32Array(wide * deep).fill(-Infinity), wall = new Uint8Array(wide * deep);
    const knee = floor + metre * .55, chest = floor + metre * 1.5;
    const right = left + wide * CELL, bottom = top + deep * CELL;
    let budget = 900000;
    const visit = (node: Object3D, airy = false) => {
        if (!node.visible || close && node.userData.passable) return;
        airy ||= !!node.userData.airy;
        if (solid(node) || close && !airy && furniture(node)) {
            const { attributes: { position }, index } = node.geometry;
            const each = (index ? index.count : position.count) / 3, copies = (node as unknown as InstancedMesh).isInstancedMesh ? node as unknown as InstancedMesh : null;
            const count = each * (copies ? copies.count : 1);
            budget -= count;
            for (let t = 0; budget > 0 && t < count; t++) {
                const i = t % each * 3;
                if (!copies) stands.copy(node.matrixWorld);
                else if (!i) { copies.getMatrixAt(Math.floor(t / each), stands); stands.premultiply(node.matrixWorld); }
                a.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(stands);
                b.fromBufferAttribute(position, index ? index.getX(i + 1) : i + 1).applyMatrix4(stands);
                c.fromBufferAttribute(position, index ? index.getX(i + 2) : i + 2).applyMatrix4(stands);
                const max = Math.max(a.y, b.y, c.y), min = Math.min(a.y, b.y, c.y);
                if (max < floor + 1.4 || Math.max(a.x, b.x, c.x) < left || Math.min(a.x, b.x, c.x) > right || Math.max(a.z, b.z, c.z) < top || Math.min(a.z, b.z, c.z) > bottom) continue;
                ab.subVectors(b, a); ac.subVectors(c, a);
                const long = Math.max(ab.length(), ac.length(), b.distanceTo(c));
                // posts, wires and trim do not stand in anyone's way
                if (long < .3 || long > 160 || ab.cross(ac).length() / long < .4) continue;
                ab.subVectors(b, a);
                const n = Math.min(60, Math.ceil(long / CELL * 1.4));
                for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) {
                    const s = u / n, r = v / n;
                    const x = Math.floor((a.x + ab.x * s + ac.x * r - left) / CELL), z = Math.floor((a.z + ab.z * s + ac.z * r - top) / CELL);
                    if (x < 0 || z < 0 || x >= wide || z >= deep) continue;
                    const k = z * wide + x;
                    if (min < low[k]) low[k] = min;
                    if (max > high[k]) high[k] = max;
                    const y = a.y + ab.y * s + ac.y * r;
                    if (metre && (close || !copies) && y > knee && y < chest) wall[k] = 1;
                }
            }
        }
        if (trees && node.parent?.userData.wood && (node as InstancedMesh).isInstancedMesh) {
            const stand = node as InstancedMesh;
            for (let i = 0; i < stand.count; i++) {
                stand.getMatrixAt(i, place);
                place.premultiply(stand.matrixWorld);
                a.setFromMatrixPosition(place);
                const tall = b.setFromMatrixColumn(place, 1).length(), reach = tall * .32;
                for (let x = Math.floor((a.x - reach - left) / CELL); x <= (a.x + reach - left) / CELL; x++) for (let z = Math.floor((a.z - reach - top) / CELL); z <= (a.z + reach - top) / CELL; z++) {
                    if (x < 0 || z < 0 || x >= wide || z >= deep) continue;
                    const k = z * wide + x;
                    low[k] = Math.min(low[k], a.y + tall * (trees === true ? .3 : trees));
                    high[k] = Math.max(high[k], a.y + tall * .95);
                }
            }
        }
        for (const child of node.children) visit(child, airy);
    };
    visit(scene);
    return { left, top, wide, deep, low, high, wall };
}

const beside = new Vector3();
/** The same for a lens that is not a point: also a little to its left and right, so that no wall or awning cuts into the picture. */
export function clearLens(plan: Clearance, from: Vector3, to: Vector3, wide: number) {
    const dx = to.x - from.x, dz = to.z - from.z, flat = Math.max(.001, Math.hypot(dx, dz));
    let free = clearWay(plan, from, to);
    for (const side of [-1, 1]) free = Math.min(free, clearWay(plan, from, beside.set(to.x - dz / flat * wide * side, to.y, to.z + dx / flat * wide * side)));
    return free;
}

/** How much of the way from the walker's head to the lens is free, from 0 to 1. */
export function clearWay(plan: Clearance, from: Vector3, to: Vector3) {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, length = Math.hypot(dx, dy, dz);
    const steps = Math.ceil(length / (CELL * .5));
    for (let i = 2; i <= steps; i++) {
        const t = i / steps, y = from.y + dy * t;
        const x = Math.floor((from.x + dx * t - plan.left) / CELL), z = Math.floor((from.z + dz * t - plan.top) / CELL);
        if (x < 0 || z < 0 || x >= plan.wide || z >= plan.deep) return 1;
        const k = z * plan.wide + x;
        if (y > plan.low[k] && y < plan.high[k]) return Math.max(0, t - 1.6 / length);
    }
    return 1;
}

/** The same for carts and cars that come between: the lens goes to the near side of them. */
export function clearTraffic(movers: readonly Mover[], from: Vector3, to: Vector3, wide: number) {
    const dx = to.x - from.x, dz = to.z - from.z, flat = dx * dx + dz * dz;
    let free = 1;
    if (flat > 1e-6) for (const { x, z, r, top } of movers) {
        if (top === undefined) continue;
        const ox = from.x - x, oz = from.z - z, room = r + wide, inside = ox * ox + oz * oz - room * room;
        const half = ox * dx + oz * dz, root = half * half - flat * inside;
        // it starts inside, goes the other way or passes by
        if (inside <= 0 || half >= 0 || root <= 0) continue;
        const t = (-half - Math.sqrt(root)) / flat;
        if (t < free && from.y + (to.y - from.y) * t < top) free = t;
    }
    return free;
}

export function walled(plan: Clearance, x: number, z: number) {
    const u = Math.floor((x - plan.left) / CELL), v = Math.floor((z - plan.top) / CELL);
    return u >= 0 && v >= 0 && u < plan.wide && v < plan.deep && plan.wall[v * plan.wide + u] === 1;
}

/** Opens the squares around a place that has to stay within reach, such as a thing to pick up. */
export function openUp(plan: Clearance, x: number, z: number, reach: number) {
    for (let v = 0; v < plan.deep; v++) for (let u = 0; u < plan.wide; u++) {
        if (Math.hypot(plan.left + (u + .5) * CELL - x, plan.top + (v + .5) * CELL - z) < reach) plan.wall[v * plan.wide + u] = 0;
    }
}
