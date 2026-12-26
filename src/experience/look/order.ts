/* The order in which solid things are drawn. Whatever stands before something else should come first: then the card need not paint what will be covered. */
import type { BufferGeometry, Material, Mesh, Object3D } from 'three';

interface Item { id: number; object: Object3D; geometry: BufferGeometry; material: Material; groupOrder: number; renderOrder: number; z: number }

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

export function nearFirst(a: Item, b: Item) {
    if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
    if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
    const ra = ranks(a), rb = ranks(b);
    if (ra !== rb) return ra - rb;
    if (a.z !== b.z) return a.z - b.z;
    return a.id - b.id;
}
