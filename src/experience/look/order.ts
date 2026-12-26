/* The order in which solid things are drawn. Whatever stands before something else should come first: then the card need not paint what will be covered.
   Things about as far away as each other are sorted by how they are painted, because each change of paint costs the processor time, most of all by lamplight. */
import type { BufferGeometry, Material, Mesh, Object3D, WebGLProgram, WebGLRenderer } from 'three';

interface Item { id: number; object: Object3D; geometry: BufferGeometry; material: Material & { id: number }; groupOrder: number; renderOrder: number; z: number }

/** Scene units from which something counts as ground, town or landscape. */
const VAST = 55;
const reach = new WeakMap<BufferGeometry, number>();

/** 0 for people, 1 for single things, and more than that for what lies behind everything else, the largest last. */
function depth({ object, geometry }: Item) {
    if ((object as Mesh & { isSkinnedMesh?: boolean }).isSkinnedMesh || geometry.attributes.crowdClip) return 0;
    let r = reach.get(geometry);
    if (r === undefined) {
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        reach.set(geometry, r = geometry.boundingSphere?.radius || 1);
    }
    r *= object.matrixWorld.getMaxScaleOnAxis();
    return r > VAST ? 1 + r : 1;
}

const rank = new WeakMap<Object3D, number>();
const ranks = (item: Item) => {
    let r = rank.get(item.object);
    if (r === undefined) rank.set(item.object, r = depth(item));
    return r;
};

/** Steps of distance in which the paint decides: each reaches half as far again as the one before. */
const step = (z: number) => Math.floor(Math.log(Math.max(z, 1)) * 2.5);

export function nearFirst({ properties }: WebGLRenderer) {
    const paint = (material: Material) => (properties.get(material) as { currentProgram?: WebGLProgram & { id: number } }).currentProgram?.id ?? 0;
    return (a: Item, b: Item) => {
        if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
        if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
        const ra = ranks(a), rb = ranks(b);
        if (ra !== rb) return ra - rb;
        const near = step(a.z) - step(b.z);
        if (near) return near;
        if (a.material !== b.material) return paint(a.material) - paint(b.material) || a.material.id - b.material.id;
        return a.z - b.z || a.id - b.id;
    };
}
