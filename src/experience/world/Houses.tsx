import { useEffect, useMemo } from 'react';
import { MeshStandardMaterial } from 'three';
import { buildHouses, windowGlass, type House } from './houseKit';

/** A row of street houses. `metre` is the size of a metre in the scene, `lit` the share of rooms with a lamp on, `day` how brightly the panes mirror the sky, `goods` full shelves in the shop windows. */
export function Houses({ list, metre = 1, lit = .1, day = 0, goods = false }: { list: House[]; metre?: number; lit?: number; day?: number; goods?: boolean }) {
    const { stone, glass } = useMemo(() => buildHouses(list, metre), [list, metre]);
    const masonry = useMemo(() => new MeshStandardMaterial({ vertexColors: true, roughness: .86 }), []);
    const panes = useMemo(() => windowGlass(lit, day, goods), [lit, day, goods]);
    useEffect(() => () => { stone.dispose(); glass.dispose(); }, [stone, glass]);
    useEffect(() => () => masonry.dispose(), [masonry]);
    useEffect(() => () => panes.dispose(), [panes]);
    return <group>
        <mesh geometry={stone} material={masonry} castShadow receiveShadow />
        <mesh geometry={glass} material={panes} />
    </group>;
}
