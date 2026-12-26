/* Coat, collar, sash, hat, boots and buckles of a named figure are sewn together into two pieces, the cloth and the rest: a dozen garments
   would otherwise be a dozen orders to the card, for the figure and once more for its shadow. */
import { BufferAttribute, BufferGeometry, DoubleSide, MeshStandardMaterial, SkinnedMesh, type InterleavedBufferAttribute, type Skeleton } from 'three';
import { clothShine, garmentOf, trimShine } from './skin';

type Store = Int8Array | Uint8Array | Int16Array | Uint16Array | Float32Array;
type Attribute = BufferAttribute | InterleavedBufferAttribute;

/** The numbers of an attribute as they are stored, wherever that is. */
function stored(attribute: Attribute) {
    return 'data' in attribute ? { from: attribute.data.array as Store, step: attribute.data.stride, first: attribute.offset }
        : { from: attribute.array as Store, step: attribute.itemSize, first: 0 };
}

/** One attribute of all parts in a row, four numbers to a corner, as cards like it best. Null where the parts store it in different ways. */
function lineUp(parts: SkinnedMesh[], name: string, corners: number) {
    const all = parts.map(p => p.geometry.attributes[name] as Attribute | undefined), one = all[0];
    if (!one) return null;
    const Kind = stored(one).from.constructor as new (length: number) => Store, out = new Kind(corners * 4);
    let at = 0;
    for (const attribute of all) {
        if (!attribute || attribute.itemSize !== one.itemSize || attribute.normalized !== one.normalized) return null;
        const { from, step, first } = stored(attribute);
        if (from.constructor !== Kind) return null;
        for (let i = 0; i < attribute.count; i++, at += 4) for (let k = 0; k < one.itemSize; k++) out[at + k] = from[i * step + first + k];
    }
    return new BufferAttribute(out, 4, one.normalized);
}

/** Replaces the parts by a single one that looks the same. False where they do not fit together. */
function sewn(parts: SkinnedMesh[], cloth: boolean) {
    const [first] = parts, corners = parts.reduce((n, p) => n + p.geometry.attributes.position.count, 0), shape = new BufferGeometry();
    if (parts.some(p => p.skeleton !== first.skeleton || p.parent !== first.parent || !p.bindMatrix.equals(first.bindMatrix) || !p.matrix.equals(first.matrix) || !p.geometry.index)) return false;
    for (const name of ['position', 'normal', 'skinIndex', 'skinWeight']) {
        const attribute = lineUp(parts, name, corners);
        if (!attribute) return false;
        shape.setAttribute(name, attribute);
    }
    const tone = new Float32Array(corners * 3), garb = new Float32Array(corners * 4), length = parts.reduce((n, p) => n + p.geometry.index!.count, 0), order = corners > 65535 ? new Uint32Array(length) : new Uint16Array(length);
    let corner = 0, place = 0;
    for (const { geometry, material } of parts) {
        const { color } = material as MeshStandardMaterial, { lift, swings, rough, sheen } = garmentOf(material as MeshStandardMaterial, cloth), { index, attributes: { position } } = geometry;
        for (let i = 0; i < index!.count; i++) order[place++] = index!.getX(i) + corner;
        for (let i = 0; i < position.count; i++, corner++) {
            color.toArray(tone, corner * 3);
            garb.set([lift * .001, Number(swings), rough, sheen], corner * 4);
        }
    }
    shape.setIndex(new BufferAttribute(order, 1));
    shape.setAttribute('color', new BufferAttribute(tone, 3));
    shape.setAttribute('garb', new BufferAttribute(garb, 4));
    const material = new MeshStandardMaterial({ name: cloth ? 'cloth' : 'dark', vertexColors: true, side: DoubleSide, metalness: 0 });
    Object.assign(material.userData, (first.material as MeshStandardMaterial).userData);
    (cloth ? clothShine : trimShine)(material);
    const whole = new SkinnedMesh(shape, material);
    whole.name = first.name;
    whole.castShadow = whole.receiveShadow = true;
    whole.frustumCulled = false;
    first.matrix.decompose(whole.position, whole.quaternion, whole.scale);
    first.parent?.add(whole);
    whole.bind(first.skeleton, first.bindMatrix);
    for (const part of parts) part.removeFromParent();
    return true;
}

export function sew(cloths: SkinnedMesh[], rest: SkinnedMesh[]) {
    // what does not fit together is at least finished piece by piece
    for (const parts of [cloths, rest]) if (parts.length && !sewn(parts, parts === cloths)) for (const part of parts) sewn([part], parts === cloths);
}

/** After copying a figure each of its parts has the same bones, but counts them anew. This makes them share. */
export function shareBones(copy: SkinnedMesh[], of: SkinnedMesh[]) {
    const kept = new Map<Skeleton, Skeleton>();
    copy.forEach((mesh, i) => {
        const { skeleton } = of[i], known = kept.get(skeleton);
        if (known) mesh.skeleton = known;
        else kept.set(skeleton, mesh.skeleton);
    });
}
