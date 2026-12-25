/* What stands around the people of a decision, in fine squares, so that the lens never looks into a wall or through a head.
   Measured from the scene itself while the player thinks, a few milliseconds in each picture. */
import { Matrix4, Sphere, Vector3, type InstancedMesh, type Material, type Mesh, type Object3D } from 'three';
import { faces, type Face } from '../people/face';

/** Most squares a plan may hold. */
const ROOM = 2.4e6;
const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3(), p = new Vector3(), q = new Vector3();
const at = new Vector3();
/** Head and shoulders as points in the picture plane, in metres from the eyes. */
const HEAD = [[0, 0], [.2, 0], [-.2, 0], [0, .17], [0, -.3], [.3, -.2], [-.3, -.2]] as const;
const BROW = [[0, 0], [.09, .02], [-.09, .02], [0, -.1]] as const;
const place = new Matrix4(), ball = new Sphere(), size = new Vector3();

interface Body { x: number; z: number; low: number; high: number; round: number; face?: Face }

export interface CloseUp { position: Vector3; target: Vector3; fov: number }

function solid(node: Object3D): node is Mesh {
    const mesh = node as Mesh & { isSkinnedMesh?: boolean };
    if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.userData.twin) return false;
    const { attributes } = mesh.geometry;
    if (!attributes.position || attributes.skinIndex || attributes.crowdClip) return false;
    return ([] as Material[]).concat(mesh.material).every(m => m.visible && !m.transparent && m.depthWrite);
}

export class Stage {
    private readonly low = new Vector3();
    private readonly wide: number;
    private readonly tall: number;
    private readonly deep: number;
    private readonly cell: number;
    private readonly full: Uint8Array;
    private bodies: Body[] = [];
    private readonly work: Generator<void, void>;
    /** Somebody who may stand in the way: the one over whose shoulder the lens looks. */
    aside: Face | null = null;
    /** In a tight place nobody out of a crowd counts as standing in the way: they leave the picture. */
    through = false;
    ready = false;

    constructor(private readonly scene: Object3D, low: Vector3, high: Vector3, readonly metre: number) {
        size.subVectors(high, low);
        this.cell = Math.max(metre * .13, Math.cbrt(size.x * size.y * size.z / ROOM));
        this.low.copy(low);
        this.wide = Math.max(1, Math.ceil(size.x / this.cell));
        this.tall = Math.max(1, Math.ceil(size.y / this.cell));
        this.deep = Math.max(1, Math.ceil(size.z / this.cell));
        this.full = new Uint8Array(this.wide * this.tall * this.deep);
        this.work = this.measure();
        this.meet();
    }

    /** Looks again who stands where. */
    meet() {
        this.bodies = faces().map(face => {
            const { x, y, z } = face.place, m = face.metre;
            return { x, z, low: y - 1.45 * m, high: y + .16 * m, round: .27 * m, face };
        });
        this.scene.traverseVisible(node => {
            const crowd = node as InstancedMesh;
            if (!crowd.isInstancedMesh || !crowd.geometry.attributes.crowdClip) return;
            for (let i = 0; i < crowd.count; i++) {
                crowd.getMatrixAt(i, place);
                place.premultiply(crowd.matrixWorld);
                p.setFromMatrixPosition(place);
                const m = q.setFromMatrixColumn(place, 1).length();
                this.bodies.push({ x: p.x, z: p.z, low: p.y + .2 * m, high: p.y + 1.78 * m, round: .27 * m });
            }
        });
    }

    /** Goes on measuring for that many milliseconds. */
    advance(ms: number) {
        const until = Date.now() + ms;
        while (!this.ready && Date.now() <= until) this.ready = !!this.work.next().done;
        return this.ready;
    }

    private mark(x: number, y: number, z: number) {
        const { cell, low, wide, tall, deep } = this;
        const u = Math.floor((x - low.x) / cell), v = Math.floor((y - low.y) / cell), w = Math.floor((z - low.z) / cell);
        if (u >= 0 && v >= 0 && w >= 0 && u < wide && v < tall && w < deep) this.full[(w * tall + v) * wide + u] = 1;
    }

    private *measure(): Generator<void, void> {
        const { cell, low, wide, tall, deep } = this;
        const high = new Vector3(low.x + wide * cell, low.y + tall * cell, low.z + deep * cell);
        const outside = (s: Sphere) => s.center.x + s.radius < low.x || s.center.x - s.radius > high.x || s.center.y + s.radius < low.y || s.center.y - s.radius > high.y
            || s.center.z + s.radius < low.z || s.center.z - s.radius > high.z;
        const seen: Object3D[] = [this.scene];
        let steps = 0;
        for (let node = seen.pop(); node; node = seen.pop()) {
            if (!node.visible) continue;
            seen.push(...node.children);
            const mesh = node as InstancedMesh;
            if (!solid(node)) continue;
            const { geometry } = node, { position } = geometry.attributes, { index } = geometry;
            if (!geometry.boundingSphere) geometry.computeBoundingSphere();
            const corners = index ? index.count : position.count, copies = mesh.isInstancedMesh ? mesh.count : 1;
            const first = Math.max(0, geometry.drawRange.start), last = Math.min(corners, first + geometry.drawRange.count);
            for (let copy = 0; copy < copies; copy++) {
                if (mesh.isInstancedMesh) { mesh.getMatrixAt(copy, place); place.premultiply(mesh.matrixWorld); } else place.copy(node.matrixWorld);
                if (!(++steps & 255)) yield;
                if (outside(ball.copy(geometry.boundingSphere!).applyMatrix4(place))) continue;
                const here = place.clone();
                for (let i = first; i + 2 < last; i += 3) {
                    if (!(++steps & 2047)) yield;
                    a.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(here);
                    b.fromBufferAttribute(position, index ? index.getX(i + 1) : i + 1).applyMatrix4(here);
                    c.fromBufferAttribute(position, index ? index.getX(i + 2) : i + 2).applyMatrix4(here);
                    this.fill(high);
                }
            }
        }
    }

    /** Marks every square that the triangle a, b, c passes through. */
    private fill(high: Vector3) {
        const { cell, low } = this;
        const left = Math.max(low.x, Math.min(a.x, b.x, c.x)), right = Math.min(high.x, Math.max(a.x, b.x, c.x));
        if (left > right) return;
        const foot = Math.max(low.y, Math.min(a.y, b.y, c.y)), top = Math.min(high.y, Math.max(a.y, b.y, c.y));
        if (foot > top) return;
        const near = Math.max(low.z, Math.min(a.z, b.z, c.z)), far = Math.min(high.z, Math.max(a.z, b.z, c.z));
        if (near > far) return;
        if (right - left < cell && top - foot < cell && far - near < cell) { this.mark((left + right) / 2, (foot + top) / 2, (near + far) / 2); return; }
        n.subVectors(b, a).cross(p.subVectors(c, a));
        const x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
        if (x + y + z < 1e-9) return;
        const step = cell * .8;
        // over the plane it lies flattest in
        const run = (u0: number, u1: number, v0: number, v1: number, u: 'x' | 'y' | 'z', v: 'x' | 'y' | 'z', w: 'x' | 'y' | 'z') => {
            const area = (b[u] - a[u]) * (c[v] - a[v]) - (b[v] - a[v]) * (c[u] - a[u]);
            if (Math.abs(area) < 1e-9) return;
            for (let s = u0; s <= u1 + step; s += step) for (let t = v0; t <= v1 + step; t += step) {
                const su = Math.min(s, u1), tv = Math.min(t, v1);
                const k = ((su - a[u]) * (c[v] - a[v]) - (tv - a[v]) * (c[u] - a[u])) / area, l = ((b[u] - a[u]) * (tv - a[v]) - (b[v] - a[v]) * (su - a[u])) / area;
                if (k < -.02 || l < -.02 || k + l > 1.02) continue;
                q[u] = su; q[v] = tv; q[w] = a[w] + (b[w] - a[w]) * k + (c[w] - a[w]) * l;
                this.mark(q.x, q.y, q.z);
            }
        };
        if (y >= x && y >= z) run(left, right, near, far, 'x', 'z', 'y');
        else if (x >= z) run(foot, top, near, far, 'y', 'z', 'x');
        else run(left, right, foot, top, 'x', 'y', 'z');
    }

    private filled(x: number, y: number, z: number) {
        const { cell, low, wide, tall, deep } = this;
        const u = Math.floor((x - low.x) / cell), v = Math.floor((y - low.y) / cell), w = Math.floor((z - low.z) / cell);
        return u >= 0 && v >= 0 && w >= 0 && u < wide && v < tall && w < deep && this.full[(w * tall + v) * wide + u] === 1;
    }

    private inside(x: number, y: number, z: number, room: number, but?: Face) {
        for (const body of this.bodies) {
            if (body.face ? body.face === but || body.face === this.aside : this.through) continue;
            const reach = body.round + room;
            if (y > body.low - room && y < body.high + room && (body.x - x) ** 2 + (body.z - z) ** 2 < reach * reach) return true;
        }
        return false;
    }

    /** How much of the way is free, from 0 to 1. `room` is kept from walls and people, in metres; the first `skip` metres are not looked at. */
    way(from: Vector3, to: Vector3, room = 0, skip = 0, but?: Face) {
        const long = from.distanceTo(to), step = this.cell * .7, r = room * this.metre;
        for (let d = skip * this.metre; d <= long; d += step) {
            const t = d / Math.max(1e-6, long);
            const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t, z = from.z + (to.z - from.z) * t;
            if (this.taken(x, y, z, r, but)) return Math.max(0, (d - step) / long);
        }
        return 1;
    }

    /** Whether something stands at this place, within `r` scene units. */
    taken(x: number, y: number, z: number, r: number, but?: Face) {
        if (this.filled(x, y, z) || this.inside(x, y, z, r, but)) return true;
        return r > 0 && (this.filled(x + r, y, z) || this.filled(x - r, y, z) || this.filled(x, y, z + r) || this.filled(x, y, z - r) || this.filled(x, y + r, z) || this.filled(x, y - r, z));
    }

    /** Whether head and shoulders are seen from there; `eyes`: the eyes and brow will do. */
    sees(face: Face, from: Vector3, beside: Vector3, m = face.metre, skip = .08, eyes = false) {
        return (eyes ? BROW : HEAD).every(([x, y]) => this.way(at.copy(face.place).addScaledVector(beside, x * m).setY(face.place.y + y * m), from, 0, skip, face) >= 1);
    }

    /** A place for the lens from which this face fills the picture and nothing stands in between. */
    closeUp(face: Face, lens: Vector3, tight: boolean): CloseUp | null { return this.frame(face, lens, tight, .08) ?? this.frame(face, lens, tight, .34); }

    /** The same between curtains and seats: wherever the lens just fits and the eyes are seen. */
    squeezeIn(face: Face, lens: Vector3): CloseUp | null {
        this.through = true;
        const shot = this.frame(face, lens, true, .34, true);
        this.through = false;
        return shot;
    }

    /** `skip`: what stands nearer to the head than this, in metres, may cut into the picture. */
    private frame(face: Face, lens: Vector3, tight: boolean, skip: number, squeezed = false): CloseUp | null {
        const m = face.metre, eyes = face.place.clone(), front = Math.atan2(face.ahead.x, face.ahead.z);
        const turn = Math.atan2(lens.x - eyes.x, lens.z - eyes.z) - front;
        // rather from the side the player has been looking from
        const side = Math.sin(turn) < 0 ? -1 : 1;
        let best: CloseUp | null = null, least = Infinity;
        const fov = tight ? 37 : 29, spot = new Vector3(), beside = new Vector3();
        for (const away of squeezed ? [1.45, 1.2, 1] : [1.8, 2.3, 1.45]) for (const off of [.42, .2, .66, .9, 1.15, -.2, -.42, -.66, -.9]) for (const up of [.02, .16, -.1]) {
            const cost = Math.abs(off - .42) * (off < 0 ? 1.5 : 1) + Math.abs(away - 1.8) * .7 + Math.abs(up) * 1.6;
            if (cost >= least) continue;
            const yaw = front + off * side;
            spot.set(eyes.x + Math.sin(yaw) * away * m, eyes.y + up * m, eyes.z + Math.cos(yaw) * away * m);
            if (this.taken(spot.x, spot.y, spot.z, (squeezed ? .1 : .24) * m, face)) continue;
            beside.set(Math.cos(yaw), 0, -Math.sin(yaw));
            if (!this.sees(face, spot, beside, m, skip, squeezed)) continue;
            least = cost;
            // the eyes on the upper third, with room on the side they look to
            const target = eyes.clone().addScaledVector(face.ahead, .16 * m).setY(eyes.y - .11 * m);
            best = { position: spot.clone(), target, fov: squeezed ? 46 : fov };
        }
        return best;
    }
}
