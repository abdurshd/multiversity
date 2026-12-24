import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { photographed } from '../../look/photo';
import { palette, seeded } from './geometry';

function surfaceTexture(kind: 'snow' | 'ice' | 'plaster' | 'timber') {
    const photo = kind === 'snow' ? photographed('snow', '#dae4ec', [1, 1], { contrast: .8 }) : kind === 'timber' ? photographed('boards', '#6c4937') : null;
    if (photo) return photo;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    if (!ctx) return texture;

    const random = seeded(1825);
    const base = { snow: [218, 228, 236], ice: [130, 162, 181], plaster: [170, 145, 115], timber: [108, 73, 55] }[kind];
    const pixels = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const sample = (y * 256 + x) * 4;
        const wave = Math.sin(2 * Math.PI * (x / 256 + y / 128)) * 3;
        const noise = (random() - .5) * 16 + wave;
        for (let channel = 0; channel < 3; channel++) pixels.data[sample + channel] = base[channel] + noise;
        pixels.data[sample + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    if (kind === 'timber') {
        for (let i = 0; i < 210; i++) {
            const x = random() * 256, y = random() * 256;
            ctx.strokeStyle = i % 2 ? '#381f171f' : '#e2ac7130';
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.bezierCurveTo(x + 40, y + 4, x + 65, y - 5, x + 150, y + 3);
            ctx.stroke();
        }
    } else {
        for (let i = 0; i < 72; i++) {
            const x = random() * 256, y = random() * 256, radius = 4 + random() * 34;
            const haze = ctx.createRadialGradient(x, y, 0, x, y, radius);
            haze.addColorStop(0, kind === 'plaster' ? '#634b3325' : '#f5fcff45');
            haze.addColorStop(1, '#ffffff00');
            ctx.fillStyle = haze;
            ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
    }
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
}

export function Surface({ kind, width, depth, position, repeat = [1, 1], vertical = false }: {
    kind: Parameters<typeof surfaceTexture>[0]; width: number; depth: number;
    position: [number, number, number]; repeat?: [number, number]; vertical?: boolean;
}) {
    const [u, v] = repeat;
    const texture = useMemo(() => {
        const map = surfaceTexture(kind);
        map.repeat.set(u, v);
        return map;
    }, [kind, u, v]);
    useEffect(() => () => texture.dispose(), [texture]);
    return <mesh position={position} rotation={vertical ? undefined : [-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={texture} roughness={kind === 'ice' ? .44 : .9} color={kind === 'ice' ? palette.snow : '#ffffff'} />
    </mesh>;
}
