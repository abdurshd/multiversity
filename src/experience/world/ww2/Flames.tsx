/* Fire, water and earth made of soft sprites that face the camera, each kind in one draw. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { softSprite } from '../textures';

/** Facing sprites moved every frame, all in one draw. */
function useSprites(count: number, colours: string[], additive: boolean, opacity: number) {
    const mesh = useMemo(() => {
        const out = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softSprite(), transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }), count), tint = new THREE.Color();
        for (let i = 0; i < count; i++) out.setColorAt(i, tint.set(colours[i % colours.length]));
        out.frustumCulled = false;
        return out;
    }, [count, colours, additive, opacity]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); mesh.dispose(); }, [mesh]);
    return mesh;
}

const FLAME = ['#ffb14a', '#ff7a22', '#e2481a', '#ffcf73', '#ff8a2c'], WATER = ['#a9b8c4', '#8d9dab', '#c3ced6'];
const TONGUES = 15, DROPS = 44;

/** Flames licking out of windows and over a heap: `size` is their height. */
export function Flames({ spots }: { spots: [Vec3, number][] }) {
    const camera = useThree(s => s.camera), mesh = useSprites(spots.length * TONGUES, FLAME, true, .55), spot = useRef(new THREE.Object3D());
    useFrame(({ clock }) => {
        const d = spot.current;
        spots.forEach(([at, size], s) => {
            for (let k = 0; k < TONGUES; k++) {
                const t = (clock.elapsedTime * (.75 + k % 4 * .13) + k * .37 + s * 1.7) % 1, w = size * .34;
                d.position.set(at[0] + Math.sin(k * 2.7 + s) * w * (1 - t * .55) + Math.sin(clock.elapsedTime * 5 + k * 1.9) * .1 * size, at[1] + t * size * (.7 + k % 3 * .28), at[2] + Math.cos(k * 1.9 + s) * w * .5);
                d.quaternion.copy(camera.quaternion);
                d.scale.set(size * .62 * (1 - t) + .02, size * .95 * (1 - t * .8) + .02, 1);
                d.updateMatrix();
                mesh.setMatrixAt(s * TONGUES + k, d.matrix);
            }
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}

/** Hose jets: from a branch pipe up and over into the fire. */
export function Jets({ lines }: { lines: [Vec3, Vec3][] }) {
    const camera = useThree(s => s.camera), mesh = useSprites(lines.length * DROPS, WATER, false, .34), spot = useRef(new THREE.Object3D());
    useFrame(({ clock }) => {
        const d = spot.current;
        lines.forEach(([from, to], s) => {
            for (let k = 0; k < DROPS; k++) {
                const t = (clock.elapsedTime * .95 + k / DROPS) % 1, wide = .08 + t * t * 1.5;
                d.position.set(from[0] + (to[0] - from[0]) * t + Math.sin(k * 5.1) * wide * .5, from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * 5.2 + Math.cos(k * 3.7) * wide * .5, from[2] + (to[2] - from[2]) * t);
                d.quaternion.copy(camera.quaternion);
                d.scale.setScalar(.42 + wide * 1.1);
                d.updateMatrix();
                mesh.setMatrixAt(s * DROPS + k, d.matrix);
            }
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}

const EARTH = ['#7a6b55', '#5e5447', '#8f8068', '#4b443c'], SPRAY = ['#dfe8ea', '#c4d3d8', '#eef3f3', '#b3c5cb'], PUFFS = 13;

/** Shells and bombs coming down: a jet thrown up, then smoke or spray that thins as it spreads. */
export function Bursts({ spots, water = false, size = 1 }: { spots: Vec3[]; water?: boolean; size?: number }) {
    const camera = useThree(s => s.camera), mesh = useSprites(spots.length * PUFFS, water ? SPRAY : EARTH, false, water ? .74 : .62), spot = useRef(new THREE.Object3D());
    useFrame(({ clock }) => {
        const d = spot.current;
        spots.forEach(([x, y, z], s) => {
            const t = (clock.elapsedTime * .8 + s * 2.37) % 6.5;
            for (let k = 0; k < PUFFS; k++) {
                const a = k * 2.4 + s, high = k / PUFFS, wide = .5 + t * (water ? .4 : .55 + k % 3 * .3);
                const rise = (1 - Math.exp(-t * 3.2)) * (2 + high * (water ? 17 : 12)) - t * t * (water ? .62 : .34) * high;
                d.position.set(x + (Math.cos(a) * wide * (1 - high * .5) + t * .7) * size, y + (.6 + Math.max(0, rise)) * size, z + Math.sin(a) * wide * .7 * size);
                d.quaternion.copy(camera.quaternion);
                d.scale.setScalar(t < .04 ? .001 : (1.6 + (1 - high) * 2 + t * (water ? .5 : .9)) * Math.max(.001, 1 - (t / (water ? 4.6 : 6.5)) ** 2) * size);
                d.updateMatrix();
                mesh.setMatrixAt(s * PUFFS + k, d.matrix);
            }
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}
