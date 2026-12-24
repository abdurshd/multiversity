import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, InstancedMesh, Object3D } from 'three';
import { SNOWED, barkMaterial, growTree, leafMaterial, wind, type Species } from './foliage';

export interface Planted {
    at: readonly [number, number, number];
    /** Height in scene units. */
    tall: number;
    species: Species;
    /** Leaf colour. */
    leaf?: string;
    bark?: string;
    /** Width compared with a usual tree of its kind. */
    girth?: number;
}

/** Crowns are looked through when the ground is mapped from above. */
const AIRY = { airy: true, wood: true };
const LEAF: Record<Species, string> = {
    oak: '#66743f', linden: '#728046', poplar: '#6d7c42', cypress: '#3f5a38', pine: '#4d6640', spruce: '#3c5a44', palm: '#7d9446', bare: '#ffffff', bush: '#667a3c',
};
const VARIANTS = 3, FROST = new Color(1.75, 1.18, 2.3);

/** Woods, orchards and avenues. Every species and variant is one draw call for wood and one for leaves. */
export function Wood({ trees, far = false, shadow = !far }: { trees: Planted[]; far?: boolean; shadow?: boolean }) {
    const meshes = useMemo(() => {
        const groups = new Map<string, { species: Species; variant: number; members: { tree: Planted; n: number }[] }>();
        trees.forEach((tree, n) => {
            const variant = (n * 7 + Math.abs(Math.round(tree.at[0] * 3))) % VARIANTS, key = tree.species + variant;
            const group = groups.get(key) ?? { species: tree.species, variant, members: [] };
            group.members.push({ tree, n });
            groups.set(key, group);
        });
        const spot = new Object3D(), colour = new Color();
        return [...groups.values()].flatMap(({ species, variant, members }) => {
            const model = growTree(species, variant, far);
            const wood = new InstancedMesh(model.wood, barkMaterial(), members.length);
            const pair = model.leaves && leafMaterial(model.sheet);
            const leaves = pair && new InstancedMesh(model.leaves!, pair.leaf, members.length);
            if (leaves) leaves.customDepthMaterial = pair.depth;
            members.forEach(({ tree, n }, i) => {
                const h = Math.abs(Math.sin(n * 91.7 + tree.at[0])), k = Math.abs(Math.sin(n * 37.3 + tree.at[2]));
                spot.position.set(tree.at[0], tree.at[1], tree.at[2]);
                spot.rotation.set(0, h * 6.28, 0);
                const wide = tree.tall * (tree.girth ?? 1) * (.88 + k * .24);
                spot.scale.set(wide, tree.tall, wide);
                spot.updateMatrix();
                wood.setMatrixAt(i, spot.matrix);
                wood.setColorAt(i, colour.set(tree.bark ?? '#6a5746').offsetHSL(0, 0, (k - .5) * .06));
                leaves?.setMatrixAt(i, spot.matrix);
                colour.set(tree.leaf ?? LEAF[species]).multiplyScalar(1.15).offsetHSL((h - .5) * .035, (k - .5) * .1, (k - .5) * .07);
                // snow takes the green out of the sheet
                if (tree.leaf && SNOWED.includes(tree.leaf)) colour.multiply(FROST);
                leaves?.setColorAt(i, colour);
            });
            return [wood, leaves].flatMap(mesh => {
                if (!mesh) return [];
                mesh.castShadow = shadow;
                mesh.receiveShadow = true;
                mesh.computeBoundingSphere();
                return [mesh];
            });
        });
    }, [trees, far, shadow]);
    useEffect(() => () => meshes.forEach(m => m.dispose()), [meshes]);
    return <group userData={AIRY}>{meshes.map(m => <primitive key={m.uuid} object={m} />)}</group>;
}

/** Drives the breeze for every tree and blade of grass. Mounted once with the world. */
export function Breeze() {
    const still = useRef(false);
    useLayoutEffect(() => { still.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }, []);
    useFrame(({ clock }) => { if (!still.current) wind.value = clock.elapsedTime; });
    return null;
}
