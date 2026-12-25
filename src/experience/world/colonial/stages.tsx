import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import type { Vec3 } from '../../types';
import { beam, box, piece, Scenery } from './geometry';
import { Standard } from './field';

const ivory = '#e5d6b5';
const paper = '#e6d4a9';

function documents(x: number, z: number, y = 2.24) {
    return [
        box([x, y, z], [1.19, 0.038, 0.9], paper, [0, 0.18, 0]),
        ...Array.from({ length: 5 }, (_, i) => box([x - 0.08, y + 0.025, z - 0.25 + i * 0.087], [0.68 - i * 0.032, 0.01, 0.019], '#957e65', [0, 0.18, 0])),
        piece('post', [x + 0.33, y + 0.03, z + 0.25], [0.16, 0.045, 0.16], '#9e4038'),
        piece('post', [x + 1, y + 0.15, z - 0.25], [0.28, 0.24, 0.28], '#2f3539'),
        beam([x + 1, y + 0.22, z - 0.25], [x + 1.26, y + 0.91, z - 0.19], 0.055, ivory),
    ];
}

type OutcomeScene = 'parliament' | 'charter' | 'states' | 'solo' | 'french' | 'siege-loss' | 'prisoner';

const endingShots: Record<OutcomeScene, { from: Vec3; focal: Vec3 }> = {
    parliament: { from: [-3.9, 5.5, 13.3], focal: [0, 3.35, -0.7] },
    charter: { from: [3.7, 6.7, 12.3], focal: [0, 3.18, -0.45] },
    states: { from: [5.65, 7.4, 13.4], focal: [0, 3.1, -1.3] },
    solo: { from: [-3.3, 5.15, 11.2], focal: [0, 3.3, -1.3] },
    french: { from: [1.2, 5.8, 2.9], focal: [-0.3, 3.3, -15.1] },
    'siege-loss': { from: [-4.5, 6.2, 5.7], focal: [0, 3.25, -14] },
    prisoner: { from: [-5.1, 6.9, -27], focal: [0, 3.43, -48] },
};

export function EndingFrame({ scene }: { scene: OutcomeScene }) {
    const start = useRef<number | null>(null);
    useFrame(({ camera, size, clock }) => {
        if (!(camera instanceof PerspectiveCamera)) return;
        const { from, focal } = endingShots[scene];
        const portrait = size.width < size.height;
        const fov = portrait ? 61 : 47;
        if (camera.view?.enabled || camera.fov !== fov) {
            camera.clearViewOffset();
            camera.fov = fov;
            camera.updateProjectionMatrix();
        }
        const time = clock.elapsedTime;
        start.current ??= time;
        const drift = Math.sin(Math.min((time - start.current) * 0.23, Math.PI / 2));
        camera.position.set(from[0] - drift * 1.4, from[1] + drift * 0.35, from[2] + (portrait ? 3.2 : 0));
        camera.lookAt(focal[0] + (portrait ? 0 : 3.55), focal[1] - (portrait ? 2.75 : 0), focal[2]);
    });
    return null;
}

export function Charter({ variant }: { variant: 'charter' | 'states' | 'solo' }) {
    const records = variant === 'states' ? [-1.7, -0.55, 0.59, 1.72] : [-0.9, 0.28];
    return (
        <>
            <EndingFrame scene={variant} />
            <Scenery pieces={records.flatMap((x, i) => documents(x, 1.28 + i % 2 * 0.18, 2.365))} />
            {variant !== 'states' && <Standard side="continental" at={[-4.1, 0.14, -3.7]} height={7.8} />}
            {variant === 'charter' && <Standard side="continental" at={[3.1, 0.14, -3.7]} height={7.8} />}
        </>
    );
}
