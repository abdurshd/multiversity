import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { softSprite } from '../textures';
import type { Vec3 } from '../../types';

type Contact = { center: Vec3; width: number; length: number };

export function FloorContacts({ contacts, opacity = .45 }: { contacts: Contact[]; opacity?: number }) {
    const mesh = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        if (!mesh.current) return;
        const stamp = new THREE.Object3D();
        stamp.rotation.x = -Math.PI / 2;
        contacts.forEach(({ center, width, length }, index) => {
            stamp.position.set(...center);
            stamp.scale.set(width, length, 1);
            stamp.updateMatrix();
            mesh.current?.setMatrixAt(index, stamp.matrix);
        });
        mesh.current.instanceMatrix.needsUpdate = true;
        mesh.current.computeBoundingSphere();
    }, [contacts]);
    return <instancedMesh ref={mesh} args={[undefined, undefined, contacts.length]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={softSprite()} color="#232523" transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
    </instancedMesh>;
}
