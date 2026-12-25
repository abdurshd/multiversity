/* A flag's cloth, held along its left edge. It streams with the wind of the place, whichever way the set round it is turned. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Euler, Matrix4, type Group, type Texture } from 'three';
import { downwind, flagCloth, flagSheet } from './cloth';

const bearing = new Matrix4(), turned = new Euler(0, 0, 0, 'YXZ');

export function Flying({ map, long, tall, seed = 0 }: { map: Texture; long: number; tall: number; seed?: number }) {
    const pole = useRef<Group>(null);
    const [sheet, paint] = useMemo(() => [flagSheet(long, tall), flagCloth(map, long, tall, seed)] as const, [map, long, tall, seed]);
    useEffect(() => () => { sheet.dispose(); paint.dispose(); }, [sheet, paint]);
    useFrame(() => {
        const held = pole.current?.parent;
        if (pole.current && held) pole.current.rotation.y = downwind() - turned.setFromRotationMatrix(bearing.extractRotation(held.matrixWorld)).y;
    });
    return <group ref={pole}><mesh geometry={sheet} material={paint} castShadow /></group>;
}
