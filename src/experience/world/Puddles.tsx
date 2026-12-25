/* Standing water: flat, dark and mirror-smooth, with a ragged shore that fades into the wet ground. */
import { useEffect, useMemo } from 'react';
import { InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry } from 'three';
import { canvasTexture } from './textures';
import { standing } from './traffic/water';

const TAU = Math.PI * 2;
/** One pool with bays and spits, white where the water stands. */
const shore = () => canvasTexture('puddle', 256, (c, s) => {
    const image = c.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const u = x / s * 2 - 1, v = y / s * 2 - 1, a = Math.atan2(v, u);
        const edge = .7 + .1 * Math.sin(a * 2 + 1.1) + .08 * Math.sin(a * 3 + 4) + .05 * Math.sin(a * 7 + 2) + .025 * Math.sin(a * 13);
        // stones and ruts that stand a little higher
        const ground = .07 * Math.sin(u * 9 + Math.sin(v * 6) * 1.6) * Math.sin(v * 11 + 1) + .035 * Math.sin(u * 27 + v * 9) * Math.sin(v * 31 - u * 7);
        const deep = edge - Math.hypot(u, v) + ground, wet = Math.min(1, Math.max(0, deep / .13));
        image.data.set([255, 255, 255, 255 * wet * wet * (3 - 2 * wet)], (y * s + x) * 4);
    }
    c.putImageData(image, 0, 0);
});

/** `pools` are x, z, width and depth. */
export function Puddles({ pools, height, color, opacity = .8, roughness = .04, metalness = 0 }: {
    pools: readonly (readonly [number, number, number, number])[]; height: number; color: string; opacity?: number; roughness?: number; metalness?: number;
}) {
    const mesh = useMemo(() => {
        const material = new MeshStandardMaterial({ map: shore(), color, transparent: true, opacity, roughness, metalness, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
        material.userData.grain = 'none';
        const out = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material, pools.length), spot = new Object3D();
        pools.forEach(([x, z, wide, deep], i) => {
            spot.position.set(x, height, z);
            spot.rotation.y = i * 2.4 % TAU * .16 - .5 + (i % 2) * Math.PI;
            spot.scale.set(wide * 1.45, 1, deep * 1.45);
            spot.updateMatrix();
            out.setMatrixAt(i, spot.matrix);
        });
        out.receiveShadow = true;
        out.computeBoundingSphere();
        return out;
    }, [pools, height, color, opacity, roughness, metalness]);
    useEffect(() => { const pool = { mesh, pools, height }; standing.add(pool); return () => { standing.delete(pool); }; }, [mesh, pools, height]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshStandardMaterial).dispose(); mesh.dispose(); }, [mesh]);
    return <primitive object={mesh} />;
}
