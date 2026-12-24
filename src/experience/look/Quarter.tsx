/* A made-up stretch of town for places the street plan does not cover. */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { blockMesh, facade, SCALE, type Block } from './city';
import type { CityStyle } from './places';

export interface Plot { x: number; z: number; wide: number; deep: number; high?: number; turn?: number }

const flat = () => 0;

/** Houses on the given plots. Sizes are in scene units. */
export function Quarter({ plots, style, lamps = 0, soot = 0, height = flat, shadow = true }: {
    plots: Plot[]; style: CityStyle; lamps?: number;
    /** How far a fire has blackened the walls, from 0 to 1. */
    soot?: number; height?: (x: number, z: number) => number; shadow?: boolean;
}) {
    const mesh = useMemo(() => {
        const blocks = plots.map(({ x, z, wide, deep, high = 0, turn = 0 }): Block => {
            const cos = Math.cos(turn), sin = Math.sin(turn);
            return {
                height: high / SCALE,
                outline: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): [number, number] => {
                    const u = a * wide / 2, v = b * deep / 2;
                    return [(x + u * cos + v * sin) / SCALE, -(z - u * sin + v * cos) / SCALE];
                }),
            };
        });
        const town = new THREE.Mesh(blockMesh(blocks, { height }, style, 0, 0, blocks.length), facade(style, lamps));
        town.receiveShadow = true;
        town.material.color.setScalar(1 - soot * .82);
        return town;
    }, [plots, style, lamps, soot, height]);
    useEffect(() => { mesh.castShadow = shadow; }, [mesh, shadow]);
    useEffect(() => () => { mesh.geometry.dispose(); mesh.material.dispose(); }, [mesh]);
    return <primitive object={mesh} />;
}
