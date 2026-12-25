/* Water that feet can step into. */
import type { InstancedMesh } from 'three';

/** The pools on show: the mesh, and x, z and the width and depth of each pool. */
export const standing = new Set<{ mesh: InstancedMesh; pools: readonly (readonly [number, number, number, number])[]; height: number }>();
