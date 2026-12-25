import { DoubleSide, MeshStandardMaterial } from 'three';
import { brickwork } from '../masonry';
import { domeTexture } from '../textures';
import { band, banna, carpet, cotton, girih, vine } from './glaze';
import type { Finish } from './site';

/** The materials of Timurid building, one for each finish. */
export function skins(dusk: boolean): Record<Finish, MeshStandardMaterial> {
    const tile = (map: ReturnType<typeof girih>, roughness: number) => { const m = new MeshStandardMaterial({ map, vertexColors: true, roughness }); m.userData.grain = 'none'; return m; };
    const weave = (map: ReturnType<typeof girih>) => { const m = tile(map, .95); m.side = DoubleSide; return m; };
    const glow = new MeshStandardMaterial({ vertexColors: true, emissive: '#ff9c48', emissiveIntensity: dusk ? 3.2 : .7 });
    return {
        brick: brickwork({ mortar: '#a48b66', course: .2, long: 2.3, flemish: false, vary: .42, joint: .08 }),
        banna: tile(banna(), .7), girih: tile(girih(), .34), vine: tile(vine(), .34), band: tile(band(), .36),
        plain: new MeshStandardMaterial({ vertexColors: true, roughness: .86, side: DoubleSide }), glaze: tile(domeTexture('#1b8f9d', [1, 1]), .26),
        cloth: weave(cotton()), carpet: weave(carpet()), glow,
    };
}
