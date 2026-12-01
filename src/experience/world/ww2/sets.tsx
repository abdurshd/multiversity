import { useMemo } from 'react';
import * as THREE from 'three';
import { DetailMesh, type Detail } from './terrain';
import { brickTexture, groundNoise } from '../textures';
import type { Vec3 } from '../../types';

export function PlanningRoom({ dark = false, naval = false, radar = false, subdued = false }: {
    dark?: boolean; naval?: boolean; radar?: boolean; subdued?: boolean;
}) {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [
            [[0, .1, 0], [42, .2, 34], '#44382f'],
            [[0, 6, -16], [42, 12, .8], naval ? '#363f43' : '#524941'],
            [[-20.8, 6, 0], [.8, 12, 34], '#413a34'],
            [[20.8, 6, 0], [.8, 12, 34], '#413a34'],
            [[0, 12, 0], [42, .5, 34], '#363131'],
            [[0, 2.38, 0], [11, .42, 5.8], '#3d2e28'],
            [[0, 2.63, 0], [10.4, .09, 5.3], '#736d52'],
            [[0, .08, 1], [21, .05, 15], naval ? '#4c5250' : '#534139'],
        ];
        for (const x of [-4.8, 4.8]) for (const z of [-2.2, 2.2]) result.push([[x, 1.32, z], [.38, 2.47, .42], '#382c26']);
        for (const x of [-14, -7, 0, 7, 14]) {
            result.push([[x, 4.9, -15.45], [5.75, 8.1, .3], '#6a5746']);
            result.push([[x, 5.7, -15.24], [4.85, 5.7, .2], dark ? '#263944' : '#58727b']);
            result.push([[x, 5.7, -15.09], [.19, 5.8, .2], '#342c27']);
            result.push([[x, 5.7, -15.09], [4.9, .19, .2], '#342c27']);
            result.push([[x, 3, -15.02], [5.02, .29, .55], '#76634c']);
            result.push([[x, 1.11, -15.19], [4.8, 1.55, .22], '#3b3029']);
        }
        for (const x of [-7.4, 7.4]) for (const z of [-3, 1.8]) {
            result.push([[x, 1.52, z], [1.44, .27, 1.8], '#47382c']);
            result.push([[x + Math.sign(x) * .69, 2.5, z], [.25, 1.94, 1.8], '#594238']);
            for (const side of [-1, 1]) {
                result.push([[x, .79, z + .74 * side], [1.24, 1.44, .16], '#3a302a']);
            }
        }
        if (radar) {
            result.push([[0, 5.36, -14.87], [17.7, 7.2, .36], '#25372c']);
            result.push([[0, 5.36, -14.62], [17, 6.5, .06], '#334b3a']);
            for (let i = -7; i <= 7; i++) result.push([[i, 5.36, -14.57], [.035, 6.4, .07], '#65795c']);
            for (let i = -3; i <= 3; i++) result.push([[0, 5.36 + i, -14.57], [16.4, .035, .07], '#65795c']);
            for (const [x, y] of [[-5, 6], [-3, 5.5], [2, 4.4], [4, 4.1], [6, 3.5]]) {
                result.push([[x, y, -14.49], [.52, .24, .08], '#e3b66c']);
            }
        } else if (naval) {
            result.push([[0, 5.4, -14.86], [15.9, 7.9, .42], '#4b4234']);
            result.push([[0, 5.4, -14.61], [15, 7.15, .12], '#617d84']);
            for (let i = 0; i < 12; i++) {
                const a = i < 7;
                result.push([[i * 1.1 - 6, a ? 7.8 + Math.sin(i * .9) * .48 : 3.76 + Math.sin(i * .56) * .51, -14.52], [2.7, .99, .04], '#a69a76', 0, 0]);
            }
        }
        return result;
    }, [dark, naval, radar]);
    return (
        <group>
            <DetailMesh parts={parts} shadows />
            <Chart position={[0, 2.7, 0]} subdued={subdued} naval={naval} />
            <DeskLamp position={[-4.05, 2.68, -1.6]} />
            <DeskLamp position={[4.1, 2.68, -1.65]} />
            <pointLight position={[0, 7, 3]} intensity={dark ? 32 : 75} color="#ffc67c" decay={2} />
            <pointLight position={[0, 5, -10]} intensity={90} color="#8ebbd7" decay={2} />
        </group>
    );
}

function Chart({ position, subdued, naval }: { position: Vec3; subdued: boolean; naval: boolean }) {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [
            [[0, 0, 0], [8.6, .045, 4.6], '#758285', -.045],
        ];
        for (let i = 0; i < 12; i++) {
            const x = i * .71 - 4;
            result.push([[x, .027, -1.44 + .36 * Math.sin(i * .82)], [1.24, .018, 1.04], '#beb18e', i * .11]);
            result.push([[x, .03, 1.77 + .3 * Math.sin(i * .62)], [1.3, .019, .95], '#b7a781', i * .09]);
        }
        for (let i = 0; i < 9; i++) result.push([[i - 4, .034, 0], [.018, .013, 4.28], '#9b9e88']);
        for (let i = 0; i < 5; i++) result.push([[0, .034, i * .84 - 1.7], [8.3, .013, .018], '#9b9e88']);
        for (let i = 0; i < (subdued ? 3 : 7); i++) {
            const x = i * .87 - 2.2;
            result.push([[x, .11, Math.sin(i * 1.3) * .45], [.19, .16, naval ? .5 : .28], i % 3 ? '#cbb771' : '#864539', .34]);
        }
        result.push([[2.7, .07, -.42], [1.4, .035, 1.75], '#ded1a9', -.2]);
        return result;
    }, [naval, subdued]);
    return <group position={position}><DetailMesh parts={parts} /></group>;
}

function DeskLamp({ position }: { position: Vec3 }) {
    return (
        <group position={position}>
            <mesh position={[0, .79, 0]}><cylinderGeometry args={[.052, .08, 1.6, 8]} /><meshStandardMaterial color="#746543" metalness={.7} /></mesh>
            <mesh position={[0, .08, 0]}><cylinderGeometry args={[.33, .46, .13, 12]} /><meshStandardMaterial color="#655438" metalness={.55} /></mesh>
            <mesh position={[0, 1.6, 0]}><coneGeometry args={[.59, .45, 14, 1, true]} /><meshStandardMaterial color="#414a37" side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, 1.44, 0]}><sphereGeometry args={[.16, 8, 6]} /><meshBasicMaterial color="#ffd184" /></mesh>
            <pointLight position={[0, 1.36, 0]} intensity={28} color="#ffcd8b" distance={9} />
        </group>
    );
}

export function Dispatch({ position, cabinet = false, sealed = false }: { position: Vec3; cabinet?: boolean; sealed?: boolean }) {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [
            [[0, 1.5, 0], [7, .24, 4.7], '#4b3328'],
            [[0, 1.64, 0], [5.8, .09, 3.7], '#67513b'],
            [[-.85, 1.72, .2], [2.55, .065, 3.03], '#d6c6a4', -.12],
            [[1.17, 1.72, -.27], [1.48, .048, 2.12], '#b19d78', .29],
            [[.5, 1.78, 1.25], [1.7, .09, .065], '#3f3d36', -.25],
        ];
        for (let i = 0; i < 7; i++) result.push([[-.93 + (i % 2) * .12, 1.77, -.67 + i * .218], [1.52 - (i % 3) * .19, .018, .045], '#887e65', -.12]);
        for (const x of [-2.8, 2.8]) for (const z of [-1.8, 1.8]) result.push([[x, .78, z], [.3, 1.45, .25], '#40312b']);
        if (sealed) result.push([[1.6, 1.79, .2], [.35, .08, .33], '#793d30', .26]);
        if (cabinet) result.push([[-.79, 1.79, .85], [1.23, .02, .11], '#594c37', -.12]);
        return result;
    }, [cabinet, sealed]);
    return <group position={position}><DetailMesh parts={parts} shadows /><DeskLamp position={[-2.75, 1.64, -1.7]} /></group>;
}

export function StreetDetail() {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [];
        for (const z of [-12, 11]) {
            result.push([[0, .11, z], [172, .24, 2.2], '#a59d87']);
            result.push([[0, .13, z + .98], [172, .18, .16], '#68675d']);
            for (let x = -80; x < 85; x += 3) result.push([[x, .24, z], [.04, .03, 1.8], '#858073']);
        }
        for (let x = -80; x < 83; x += 8) result.push([[x, .082, 0], [3.3, .025, .13], '#a89e85']);
        for (const x of [-58, -30, 2, 38, 70]) {
            result.push([[x, 3.1, -11], [.17, 6.2, .18], '#333b39']);
            result.push([[x, 6.11, -11], [.57, .69, .53], '#837b62']);
            result.push([[x, 6.46, -11], [.75, .14, .72], '#363b37']);
        }
        return result;
    }, []);
    return <DetailMesh parts={parts} shadows />;
}

export function StoneFrontage() {
    const surface = useMemo(() => brickTexture('#817766', '#686052', [3, 2], 35), []);
    const dress = useMemo<Detail[]>(() => {
        const result: Detail[] = [];
        for (const z of [-15, -7, 1, 9, 17]) {
            for (const y of [4.3, 8.8, 13.25, 17.7]) {
                result.push([[64.13, y, z], [.14, 2.85, 1.62], '#665f52']);
                result.push([[63.99, y, z], [.17, 2.2, 1.23], '#263a3e']);
                result.push([[63.86, y - 1.27, z], [.55, .18, 1.94], '#afa18a']);
                result.push([[63.85, y, z], [.15, 2.22, .11], '#8e8676']);
            }
            result.push([[63.85, 10, z + 3.5], [.42, 20, .7], '#a99f87']);
        }
        for (const y of [1, 6.3, 11, 15.5, 20.1]) result.push([[63.75, y, 1], [.72, .32, 40], '#a09680']);
        return result;
    }, []);
    return <>
        <mesh position={[69.2, 10, 1]} castShadow receiveShadow><boxGeometry args={[10, 20, 40]} /><meshStandardMaterial map={surface} roughness={.87} /></mesh>
        <DetailMesh parts={dress} shadows />
    </>;
}

export function NightSquare() {
    const pavement = useMemo(() => groundNoise('#322f32', [32, 22], 143), []);
    return (
        <group>
            <mesh position={[0, .27, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[260, 92]} />
                <meshStandardMaterial map={pavement} roughness={.68} color="#54464b" />
            </mesh>
            <group position={[-12, 0, 18]}>
                <mesh position={[0, 1.08, 0]} castShadow>
                    <boxGeometry args={[6.6, 2.16, 4.8]} />
                    <meshStandardMaterial color="#303630" />
                </mesh>
                <mesh position={[0, 2.31, .1]}><boxGeometry args={[7.5, .24, 5.5]} /><meshStandardMaterial color="#41453c" /></mesh>
                <mesh position={[0, .87, 2.43]}><boxGeometry args={[2.25, 1.8, .14]} /><meshBasicMaterial color="#221b19" /></mesh>
                <mesh position={[0, 1.96, 2.59]}><boxGeometry args={[2.76, .15, .15]} /><meshBasicMaterial color="#edaa62" /></mesh>
                <pointLight position={[0, 2.3, 3.4]} color="#ff9b4d" intensity={50} distance={16} />
            </group>
            <pointLight position={[-35, 6, -6]} color="#e9754d" intensity={350} distance={39} />
        </group>
    );
}
