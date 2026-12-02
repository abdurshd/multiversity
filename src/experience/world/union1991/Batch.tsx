import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Piece, Set, Shape } from './kit';

export function Batch({ set }: { set: Set }) {
    const batches = useMemo(() => {
        const result = new Map<Shape, Piece[]>();
        for (const part of set) {
            const group = result.get(part.shape);
            if (group) group.push(part);
            else result.set(part.shape, [part]);
        }
        return [...result];
    }, [set]);
    return <>{batches.map(([shape, parts]) => <Instances key={shape} shape={shape} parts={parts} />)}</>;
}

function Instances({ shape, parts }: { shape: Shape; parts: Piece[] }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        if (!ref.current) return;
        const mesh = ref.current;
        const scratch = new THREE.Object3D();
        const color = new THREE.Color();
        parts.forEach((part, index) => {
            scratch.position.set(...part.center);
            scratch.rotation.set(...part.rotate);
            scratch.scale.set(...part.size);
            scratch.updateMatrix();
            mesh.setMatrixAt(index, scratch.matrix);
            mesh.setColorAt(index, color.set(part.color));
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [parts]);
    return <instancedMesh ref={ref} args={[undefined, undefined, parts.length]} castShadow receiveShadow>
        {shape === 'box' && <boxGeometry args={[1, 1, 1]} />}
        {shape === 'round' && <sphereGeometry args={[.5, 12, 8]} />}
        {shape === 'cylinder' && <cylinderGeometry args={[.5, .5, 1, 12]} />}
        {shape === 'wheel' && <torusGeometry args={[.5, .11, 8, 16]} />}
        <meshStandardMaterial roughness={shape === 'box' ? .76 : .6} />
    </instancedMesh>;
}
