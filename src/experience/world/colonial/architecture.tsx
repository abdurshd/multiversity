import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { brickwork } from '../masonry';
import { beam, box, piece, Scenery } from './geometry';

const trim = '#e7dfc8';
const shade = '#a39e8b';
const iron = '#343940';
const brass = '#b48a4e';

export function YardDetails() {
    const model = useMemo(() => [
        ...[-1, 1].flatMap(s => Array.from({ length: 28 }, (_, i) =>
            box([s * 5.1, 0.15, -14 + i * 1.55], [0.39, 0.23, 1.49], i % 3 ? '#a7967e' : '#b8a68d')
        )),
        ...[-1, 1].flatMap(s => Array.from({ length: 40 }, (_, i) =>
            box([(-33 + i * 1.66), 0.11, 30 + s * 5.03], [1.59, 0.23, 0.35], i % 3 ? '#9a8c72' : '#a69a80')
        )),
        ...[-1, 1].flatMap(s => [-12, 18].flatMap(z => [
            box([s * 8.4, 0.53, z], [2.4, 0.17, 0.73], '#765e46'),
            ...[-0.93, 0.93].map(x => box([s * 8.4 + x, 0.24, z], [0.16, 0.47, 0.57], '#514b3d')),
            piece('post', [s * 7.81, 1.31, z - 3], [0.17, 2.66, 0.17], iron),
            box([s * 7.81, 2.67, z - 3], [0.45, 0.58, 0.45], '#976d47'),
            piece('cone', [s * 7.81, 3.05, z - 3], [0.63, 0.34, 0.63], iron),
        ])),
    ], []);
    return <Scenery pieces={model} />;
}

export function PrintShop({ at }: { at: Vec3 }) {
    const masonry = useMemo(() => brickwork({ colour: '#84493a' }), []);
    const model = useMemo(() => [
        piece('wedge', [0, 7.5, 0], [8.7, 3.0, 6.3], '#514640'),
        box([0, 6.77, 3.12], [8.9, 0.34, 0.36], '#ad8d68'),
        box([0, 4.92, 3.15], [8.4, 0.32, 0.37], '#bd9e73'),
        box([0, 0.2, 3.98], [3.25, 0.4, 1.78], '#a2927d'),
        box([0, 1.77, 3.19], [1.82, 3.43, 0.28], '#344b44'),
        box([0, 2.83, 3.39], [1.46, 0.81, 0.11], '#809993'),
        box([-2.9, 8.23, -0.11], [0.84, 2.6, 0.94], '#85553f'),
        box([-2.9, 9.51, -0.11], [1.01, 0.33, 1.14], '#bc9b81'),
        ...[-2.54, 2.54].flatMap(x => [2.42, 5.51].flatMap(y => [
            box([x, y, 3.16], [2.19, 1.76, 0.29], '#ccb891'),
            box([x, y, 3.33], [1.91, 1.46, 0.14], y < 4 ? '#ad8b5d' : '#597173'),
            box([x, y, 3.43], [1.87, 0.074, 0.10], '#dbc6a0'),
            ...[-0.61, 0, 0.61].map(dx => box([x + dx, y, 3.45], [0.072, 1.47, 0.1], '#d1bb91')),
            box([x, y - 0.92, 3.31], [2.28, 0.18, 0.52], '#b7a68b'),
        ])),
        beam([2.73, 4.7, 3.4], [2.73, 4.7, 4.84], 0.12, iron),
        beam([2.73, 4.7, 3.97], [2.73, 4.31, 3.97], 0.069, iron),
        box([2.73, 3.91, 4.04], [1.37, 0.83, 0.16], '#6f533a', [0, -0.2, 0]),
        box([2.73, 3.91, 4.16], [0.7, 0.48, 0.035], '#dbc099', [0, -0.2, 0]),
        ...Array.from({ length: 3 }, (_, i) => box([2.71, 3.79 + i * 0.105, 4.19], [0.4, 0.018, 0.02], '#6c5645', [0, -0.2, 0])),
    ], []);
    return (
        <group position={at}>
            <mesh position={[0, 3.45, 0]} material={masonry} castShadow receiveShadow>
                <boxGeometry args={[8.6, 6.9, 6.2]} />
            </mesh>
            <Scenery pieces={model} shadow />
        </group>
    );
}

export function Cathedral({ at }: { at: Vec3 }) {
    const model = useMemo(() => {
        const stone = '#b8b2a0';
        const columns = '#cdc5ac';
        const copper = '#6d827c';
        return [
            box([0, 0.6, 0], [28, 5.6, 36], '#8c8574'),
            box([0, 7.2, 0], [25, 15.5, 32], stone),
            box([0, 14.84, 0], [25.6, 0.75, 34], columns),
            box([0, 3.5, 15], [16.9, 5, 7.3], shade),
            piece('wedge', [0, 16.9, 11.1], [17, 5.2, 4.6], columns),
            piece('post', [0, 17.55, -3.1], [20, 4.9, 20], stone),
            piece('post', [0, 21.5, -3.1], [16.5, 4.2, 16.5], stone),
            piece('oval', [0, 24.6, -3.1], [17.1, 15.7, 17.1], copper),
            piece('post', [0, 32.6, -3.1], [3.23, 4.12, 3.23], columns),
            piece('oval', [0, 35.15, -3.1], [2.22, 1.69, 2.22], copper),
            box([0, 36.41, -3.1], [0.36, 1.68, 0.36], brass),
            box([0, 36.65, -3.1], [1.18, 0.26, 0.28], brass),
            ...[-10.2, 10.2].flatMap(x => [
                box([x, 17.4, 10.0], [3.45, 4.9, 3.71], stone),
                piece('post', [x, 20.27, 10], [2.4, 2.24, 2.4], columns),
                piece('oval', [x, 21.91, 10], [1.92, 1.65, 1.92], copper),
            ]),
            ...Array.from({ length: 16 }, (_, i) => {
                const angle = i * Math.PI / 8;
                return piece('post', [Math.sin(angle) * 8.12, 20.51, -3.1 + Math.cos(angle) * 8.12], [0.71, 5.6, 0.71], columns);
            }),
            ...[-6.7, -3.9, -1.3, 1.3, 3.9, 6.7].map(x => piece('post', [x, 9.5, 18.34], [0.91, 9.75, 0.91], columns)),
        ];
    }, []);
    return <group position={at}><Scenery pieces={model} shadow /></group>;
}

export function FountainJets({ at }: { at: Vec3 }) {
    const points = useRef<THREE.Points>(null);
    const p = useMemo(() => new Float32Array(9 * 12 * 3), []);
    useFrame(({ clock }) => {
        for (let i = 0; i < p.length / 3; i++) {
            const angle = Math.floor(i / 12) * Math.PI * 2 / 9;
            const t = (clock.elapsedTime * 0.68 + (i % 12) / 12) % 1;
            const r = 1.6 + 4.5 * t;
            p[i * 3] = Math.sin(angle) * r;
            p[i * 3 + 1] = 1.05 + (4.3 * t * (1 - t)) + 0.73 * (1 - t);
            p[i * 3 + 2] = Math.cos(angle) * r;
        }
        if (points.current) points.current.geometry.attributes.position.needsUpdate = true;
    });
    return (
        <points ref={points} position={at} frustumCulled={false}>
            <bufferGeometry><bufferAttribute attach="attributes-position" args={[p, 3]} /></bufferGeometry>
            <pointsMaterial color="#dce9dc" size={0.125} transparent opacity={0.72} depthWrite={false} />
        </points>
    );
}

export function Gate({ at }: { at: Vec3 }) {
    const model = useMemo(() => {
        const bars = Array.from({ length: 91 }, (_, i) => {
            const x = (i - 45) * 0.85;
            const h = Math.abs(x) < 4.8 ? 4.8 + Math.cos(x / 5 * Math.PI / 2) * 2.7 : 3.8;
            return [
                box([x, h / 2, 0], [0.105, h, 0.14], '#343c3e'),
                piece('cone', [x, h + 0.19, 0], [0.26, 0.41, 0.22], brass),
                piece('ring', [x + 0.29, h - 0.6, 0], [0.5, 0.81, 0.4], brass),
            ];
        }).flat();
        return [
            ...bars,
            ...[1.46, 3.45].map(y => box([0, y, 0], [78, 0.17, 0.22], brass)),
            ...[-5.2, 5.2].flatMap(x => [
                box([x, 2.98, 0], [1.35, 5.96, 1.45], '#d4c6a9'),
                box([x, 0.36, 0], [1.72, 0.72, 1.78], shade),
                box([x, 6.21, 0], [1.68, 0.57, 1.73], trim),
                piece('oval', [x, 6.81, 0], [0.94, 0.88, 0.92], brass),
            ]),
            piece('arch', [0, 5.55, 0.04], [10.8, 5.06, 0.9], brass),
            piece('ring', [0, 7.67, 0.08], [1.49, 1.74, 0.7], brass),
            piece('oval', [0, 7.67, 0.02], [1.28, 1.45, 0.22], '#617d78'),
            piece('cone', [0, 7.77, 0.19], [0.42, 0.73, 0.2], brass),
        ];
    }, []);
    return <group position={at}><Scenery pieces={model} /></group>;
}
