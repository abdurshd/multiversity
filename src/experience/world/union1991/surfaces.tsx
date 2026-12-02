import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { softSprite } from '../textures';
import type { Vec3 } from '../../types';

let cachedParquet: THREE.CanvasTexture | undefined;

function parquetTexture() {
    if (cachedParquet) return cachedParquet;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const tones = ['#896647', '#846044', '#9a7250', '#976e50', '#8b6549', '#9d7856'];
    ctx.fillStyle = '#624934';
    ctx.fillRect(0, 0, 256, 256);
    for (let tile = 0; tile < 4; tile++) {
        ctx.save();
        ctx.translate(tile % 2 * 128 + 64, Math.floor(tile / 2) * 128 + 64);
        ctx.rotate(tile === 1 || tile === 2 ? Math.PI / 2 : 0);
        for (let strip = 0; strip < 6; strip++) {
            const y = -64 + strip * 128 / 6;
            ctx.fillStyle = tones[(strip + tile * 5) % tones.length];
            ctx.fillRect(-64, y + 1, 127, 128 / 6 - 1.5);
            for (let fiber = 0; fiber < 13; fiber++) {
                const grainY = y + 2 + (fiber * 29 + strip * 13 + tile * 7) % 17;
                ctx.fillStyle = fiber % 2 ? '#503d3440' : '#e6bd913c';
                ctx.fillRect(-64 + (fiber * 17) % 56, grainY, 24 + (fiber * 17) % 44, .33 + fiber % 3 * .14);
            }
        }
        ctx.restore();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(20, 19);
    texture.anisotropy = 4;
    cachedParquet = texture;
    return texture;
}

export function ParquetFloor() {
    const texture = useMemo(parquetTexture, []);
    return <mesh position={[0, .015, -.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 22.9]} />
        <meshStandardMaterial map={texture} roughness={.74} />
    </mesh>;
}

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
