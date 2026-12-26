/* Trees come in many small woods, avenues and gardens, each with its own few of every kind. Here all trees of one kind that stand near
   each other are drawn together. Like the parts in Batch.tsx they are given back as soon as one of the woods changes. */
import { Color, InstancedMesh, Matrix4, Vector3, type BufferGeometry, type Object3D } from 'three';

/** Points of a group that are too few to ask whether they are in sight, and how far a larger group may spread in scene units. */
const FEW = 24000, SPREAD = 180;

interface Source { mesh: InstancedMesh; layers: number; place: Matrix4; version: number; count: number }
interface Grove { sources: Source[]; meshes: InstancedMesh[] }
interface Tree { place: Matrix4; colour: Color; at: Vector3 }

/** Whether it and everything it belongs to can be seen. */
export function standing(o: Object3D, scene: Object3D) {
    for (let up: Object3D | null = o; up; up = up.parent) {
        if (!up.visible) return false;
        if (up === scene) return true;
    }
    return false;
}

export const isWood = (o: Object3D): o is InstancedMesh => 'isInstancedMesh' in o && !!o.parent?.userData.wood && o.layers.mask === 1 && (o as InstancedMesh).count > 0;

function clusters(trees: Tree[], points: number): Tree[][] {
    if (trees.length * points <= FEW) return [trees];
    const range = (axis: 'x' | 'z') => { let low = Infinity, high = -Infinity; for (const { at } of trees) { low = Math.min(low, at[axis]); high = Math.max(high, at[axis]); } return high - low; };
    const x = range('x'), z = range('z'), axis = x > z ? 'x' : 'z';
    if (Math.max(x, z) <= SPREAD) return [trees];
    trees.sort((a, b) => a.at[axis] - b.at[axis]);
    const half = trees.length >> 1;
    return [...clusters(trees.slice(0, half), points), ...clusters(trees.slice(half), points)];
}

export class Groves {
    private groves: Grove[] = [];

    constructor(private readonly home: Object3D) {}

    /** Gives back what has changed or gone. */
    check(scene: Object3D) {
        this.groves = this.groves.filter(grove => {
            if (grove.sources.every(({ mesh, place, version, count }) => mesh.count === count && mesh.instanceMatrix.version === version && place.equals(mesh.matrixWorld) && standing(mesh, scene))) return true;
            this.dissolve(grove);
            return false;
        });
    }

    gather(woods: InstancedMesh[]) {
        const kinds = new Map<string, InstancedMesh[]>();
        for (const mesh of woods) {
            const key = [mesh.geometry.uuid, (mesh.material as { uuid: string }).uuid, mesh.castShadow, mesh.receiveShadow].join('|'), kind = kinds.get(key);
            if (kind) kind.push(mesh); else kinds.set(key, [mesh]);
        }
        for (const meshes of kinds.values()) {
            if (meshes.length < 2) continue;
            const trees = meshes.flatMap(mesh => Array.from({ length: mesh.count }, (_, i): Tree => {
                const place = new Matrix4(), colour = new Color('#ffffff');
                mesh.getMatrixAt(i, place);
                if (mesh.instanceColor) mesh.getColorAt(i, colour);
                place.premultiply(mesh.matrixWorld);
                return { place, colour, at: new Vector3().setFromMatrixPosition(place) };
            }));
            const [{ geometry, material, castShadow, receiveShadow, customDepthMaterial }] = meshes;
            const joined = clusters(trees, geometry.attributes.position.count).map(cluster => {
                const mesh = new InstancedMesh(geometry as BufferGeometry, material, cluster.length);
                cluster.forEach(({ place, colour }, i) => { mesh.setMatrixAt(i, place); mesh.setColorAt(i, colour); });
                Object.assign(mesh, { castShadow, receiveShadow, customDepthMaterial, matrixAutoUpdate: false, userData: { twin: true, airy: true } });
                mesh.computeBoundingSphere();
                this.home.add(mesh);
                return mesh;
            });
            this.groves.push({ meshes: joined, sources: meshes.map(mesh => ({ mesh, layers: mesh.layers.mask, place: mesh.matrixWorld.clone(), version: mesh.instanceMatrix.version, count: mesh.count })) });
            for (const mesh of meshes) mesh.layers.mask = 0;
        }
    }

    private dissolve({ sources, meshes }: Grove) {
        for (const { mesh, layers } of sources) mesh.layers.mask = layers;
        for (const mesh of meshes) { this.home.remove(mesh); mesh.dispose(); }
    }

    clear() {
        this.groves.forEach(grove => this.dissolve(grove));
        this.groves = [];
    }
}
