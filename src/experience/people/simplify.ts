/* The shape of somebody so far away that he is no taller than a finger's breadth on the screen: a third of the triangles, found when he is first loaded. */
import { BufferAttribute, BufferGeometry } from 'three';

type Simplifier = typeof import('meshoptimizer/simplifier').MeshoptSimplifier;
let tool: Simplifier | null = null, coming: Promise<void> | null = null;

/** Resolves in any case: without the tool the next finer shape is drawn. */
export const simplifier = () => coming ??= import('meshoptimizer/simplifier').then(async ({ MeshoptSimplifier }) => {
    if (!MeshoptSimplifier.supported) return;
    await MeshoptSimplifier.ready;
    tool = MeshoptSimplifier;
}).catch(() => undefined);

const made = new WeakMap<BufferGeometry, BufferGeometry>();

/** `part` of the triangles, on the very same points, so that skin and cloth fit as before. */
export function simpler(shape: BufferGeometry, part: number) {
    const known = made.get(shape);
    if (known) return known;
    const { index, attributes: { position } } = shape;
    if (!tool || !index) return shape;
    const at = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) { at[i * 3] = position.getX(i); at[i * 3 + 1] = position.getY(i); at[i * 3 + 2] = position.getZ(i); }
    const [corners] = tool.simplify(Uint32Array.from(index.array), at, 3, Math.floor(index.count / 3 * part) * 3, .08, ['Prune', 'Permissive']);
    const coarse = new BufferGeometry();
    for (const [name, attribute] of Object.entries(shape.attributes)) coarse.setAttribute(name, attribute);
    coarse.setIndex(new BufferAttribute(position.count > 65535 ? corners : Uint16Array.from(corners), 1));
    coarse.boundingBox = shape.boundingBox; coarse.boundingSphere = shape.boundingSphere;
    coarse.userData = shape.userData;
    made.set(shape, coarse);
    return coarse;
}
