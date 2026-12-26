/* Snow that wind and shovels have heaped: one lumpy ridge instead of a row of separate mounds. */
import { PlaneGeometry, type BufferGeometry } from 'three';

const lattice = (x: number, z: number, seed: number) => { const n = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); };
const ease = (t: number) => t * t * (3 - 2 * t);

/** Smooth noise between 0 and 1. */
function waves(x: number, z: number, seed: number) {
    const ix = Math.floor(x), iz = Math.floor(z), u = ease(x - ix), v = ease(z - iz);
    const near = lattice(ix, iz, seed) * (1 - u) + lattice(ix + 1, iz, seed) * u, far = lattice(ix, iz + 1, seed) * (1 - u) + lattice(ix + 1, iz + 1, seed) * u;
    return near * (1 - v) + far * v;
}

/**
 * A ridge of snow along x, `long` by `wide`, up to `high` above y = 0. It sinks and swells along its
 * length, its crest wanders, and its foot runs out under the ground so that no edge is seen.
 */
export function snowbank(long: number, wide: number, high: number, seed = 1): BufferGeometry {
    const step = Math.min(.45, wide / 7), g = new PlaneGeometry(long, wide, Math.max(2, Math.round(long / step)), Math.max(6, Math.round(wide / step))).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), crest = (waves(x * .23, 3, seed) - .5) * wide * .36, away = Math.min(1, Math.abs((z - crest) / (wide * .5)));
        const ends = ease(Math.min(1, (long / 2 - Math.abs(x)) / (wide * .6))), swell = Math.max(0, waves(x * .19, 0, seed + 5) * 1.5 - .28);
        const lumps = (waves(x * 1.1, z * 1.3, seed + 9) - .5) * .3 + (waves(x * 2.9, z * 2.7, seed + 13) - .5) * .12;
        p.setY(i, high * (ease(1 - away) * ends * (swell + lumps) - .14));
    }
    g.computeVertexNormals();
    return g;
}
