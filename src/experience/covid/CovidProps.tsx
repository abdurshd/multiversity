import { useEffect, useMemo, useRef, type Ref, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import { createProps, type PropBatch } from './architecture';
import { DESTINATION_STYLE, type Destination } from './model';

export function PropMeshes({ parts, shadow = false }: { parts: PropBatch; shadow?: boolean }) {
    useEffect(() => () => parts.forEach(part => { part.geometry.dispose(); part.material.bumpMap?.dispose(); part.material.dispose(); }), [parts]);
    return parts.map(p => <mesh key={p.id} geometry={p.geometry} material={p.material} castShadow={shadow} receiveShadow={shadow} dispose={null} />);
}

type Role = 'nurse' | 'planner' | 'radio' | 'loader' | 'press' | 'relief';
type Pose = 'walk' | 'check' | 'talk' | 'carry' | 'reach' | 'listen';
const people = {
    nurse: { coat: 'nurse', skin: 'darkSkin', scale: .98 },
    planner: { coat: 'enamel', skin: 'lightSkin', scale: 1.03 },
    radio: { coat: 'olive', skin: 'darkSkin', scale: .94 },
    loader: { coat: 'denim', skin: 'lightSkin', scale: 1.1 },
    press: { coat: 'blazer', skin: 'lightSkin', scale: 1 },
    relief: { coat: 'nurse', skin: 'darkSkin', scale: 1.035 },
} as const;

function figure(role: Role) {
    const { coat, skin, scale } = people[role];
    const p = createProps();
    const head = createProps();
    const arm = createProps();
    const leg = createProps();
    p.cylinder(coat, [0, 1.43, 0], .252 * scale, .7, [0, 0, 0], .327 * scale);
    p.oval(coat, [0, 1.69, 0], [.69 * scale, .37, .44]);
    p.cylinder(skin, [0, 1.84, 0], .108, .25);
    p.box('ink', [0, 1.085, .01], [.51, .18, .38]);
    if (role === 'loader') {
        for (const d of [-1, 1]) {
            p.box('vest', [d * .168, 1.45, .278], [.135, .61, .06], [0, d * .28, -d * .09]);
            p.box('ivory', [d * .166, 1.34, .319], [.13, .07, .02]);
            p.box('ivory', [d * .166, 1.24, .314], [.13, .04, .02]);
        }
        p.box('vest', [0, 1.41, -.27], [.48, .54, .08]);
        p.box('ivory', [0, 1.32, -.316], [.46, .1, .021]);
    } else {
        p.box(role === 'press' ? 'ivory' : 'ink', [0, 1.666, .291], [.24, .22, .032]);
        if (role === 'press') p.box('rust', [.01, 1.61, .316], [.055, .29, .03], [0, 0, -.11]);
        p.box(role === 'planner' ? 'nurse' : 'ivory', [.195, 1.547, .295], [.13, .18, .033]);
        p.box('steel', [.201, 1.585, .32], [.08, .021, .013]);
    }
    if (role === 'radio') {
        p.box('rust', [.22, 1.289, .28], [.21, .31, .095]);
        p.box('ink', [.21, 1.356, .334], [.135, .043, .026]);
    }
    head.oval(skin, [0, .167, 0], [.425, .53, .402]);
    head.oval('hair', [0, .269, -.038], [.444, .35, .409]);
    if (role === 'loader') {
        head.oval('steel', [0, .337, -.009], [.46, .263, .434]);
        head.box('steel', [0, .315, .16], [.419, .038, .23]);
    }
    if (role === 'nurse' || role === 'relief') head.oval('hair', [0, .21, -.215], [.24, .23, .195]);
    head.oval(role === 'planner' ? 'linen' : 'ivory', [0, .081, .165], [.365, .195, .119]);
    for (const d of [-1, 1]) {
        head.oval(skin, [d * .211, .18, -.017], [.075, .146, .076]);
        head.oval('ink', [d * .09, .218, .178], [.044, .034, .041]);
        head.beam('linen', [d * .132, .073, .203], [d * .218, .17, .006], .016);
    }
    head.box('linen', [0, .082, .226], [.235, .019, .017]);
    arm.cylinder(coat, [0, -.14, 0], .109, .29, [0, 0, 0], .141);
    arm.oval(coat, [0, -.27, .035], [.217, .19, .213]);
    arm.cylinder(coat, [0, -.379, .096], .085, .24, [-.42, 0, 0], .107);
    arm.oval(skin, [0, -.513, .161], [.153, .195, .145]);
    leg.cylinder('denim', [0, -.405, .009], .119, .78, [.025, 0, 0], .148);
    leg.oval('black', [0, -.788, .096], [.27, .16, .399]);
    leg.box('ink', [0, -.849, .086], [.243, .061, .36]);
    return { body: p.finish(), head: head.finish(), arm: arm.finish(), leg: leg.finish() };
}

// Two limbs share one GPU buffer set. Dispose them once with the rest of the cast.
function LimbMeshes({ parts }: { parts: PropBatch }) {
    return parts.map(p => <mesh key={p.id} geometry={p.geometry} material={p.material} receiveShadow dispose={null} />);
}
export function Actor({ role, position, facing = 0, pose = 'listen', reduced, outer, pace = 1, handoff }: {
    role: Role; position: Vec3; facing?: number; pose?: Pose; reduced: boolean; outer?: Ref<THREE.Group>; pace?: number;
    handoff?: { progress: RefObject<number>; receiving?: boolean };
}) {
    const model = useMemo(() => figure(role), [role]);
    const left = useRef<THREE.Group>(null), right = useRef<THREE.Group>(null), head = useRef<THREE.Group>(null);
    const legA = useRef<THREE.Group>(null), legB = useRef<THREE.Group>(null), trunk = useRef<THREE.Group>(null);
    useEffect(() => () => [...model.arm, ...model.leg].forEach(part => { part.geometry.dispose(); part.material.dispose(); }), [model]);
    useFrame(({ clock }) => {
        const t = reduced ? 0 : clock.elapsedTime;
        const wave = Math.sin(t * 2.2 + position[0]);
        const step = reduced ? 0 : Math.sin(t * 8.4 * pace) * .35;
        const walking = pose === 'walk' || pose === 'carry';
        const timeline = handoff?.progress.current ?? 0;
        const reach = handoff?.receiving
            ? THREE.MathUtils.smoothstep(timeline, .55, .9)
            : 1 - THREE.MathUtils.smoothstep(timeline, .3, .62);
        if (trunk.current) trunk.current.rotation.x = pose === 'reach' ? .065 * reach : 0;
        const reachRotation = -.28 - 1.08 * reach;
        if (head.current) head.current.rotation.set(pose === 'check' ? .12 + .04 * wave : .035 * wave, .085 * wave, 0);
        if (trunk.current) trunk.current.position.y = walking ? Math.abs(step) * .12 : wave * .016;
        if (legA.current) legA.current.rotation.x = walking ? step : -.03;
        if (legB.current) legB.current.rotation.x = walking ? -step : .04;
        if (left.current) left.current.rotation.x = pose === 'reach' ? reachRotation + .09 : pose === 'carry' ? -.96 : pose === 'check' ? -.48 : walking ? -step : -.11;
        if (right.current) right.current.rotation.x = pose === 'reach' ? reachRotation : pose === 'carry' ? -.96 : pose === 'talk' ? -.59 + wave * .23
            : pose === 'check' ? -.78 + .10 * wave : walking ? step : -.17;
    });
    return <group ref={outer} position={position} rotation-y={facing}>
        <group ref={trunk}>
            <PropMeshes parts={model.body} shadow />
            <group ref={head} position={[0, 1.82, 0]}><PropMeshes parts={model.head} /></group>
            <group ref={left} position={[-.348, 1.658, 0]} rotation-z={-.10}><LimbMeshes parts={model.arm} /></group>
            <group ref={right} position={[.348, 1.658, 0]} rotation-z={.13}><LimbMeshes parts={model.arm} /></group>
            <group ref={legA} position={[-.155, .928, 0]}><LimbMeshes parts={model.leg} /></group>
            <group ref={legB} position={[.155, .928, 0]}><LimbMeshes parts={model.leg} /></group>
        </group>
    </group>;
}

export function Cargo({ parts }: { parts: PropBatch }) {
    return <LimbMeshes parts={parts} />;
}

type BoardRow = { label: string; value?: string; color?: string };
function boardTexture(title: string, rows: BoardRow[], accent: string, paper: boolean) {
    const canvas = document.createElement('canvas');
    canvas.width = 640; canvas.height = 416;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        const bg = ctx.createLinearGradient(0, 0, 640, 416);
        bg.addColorStop(0, paper ? '#fff1cd' : '#152e3e');
        bg.addColorStop(1, paper ? '#dfc39d' : '#101d2a');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 416);
        ctx.fillStyle = accent; ctx.fillRect(0, 0, 640, 11);
        ctx.font = '700 48px system-ui, sans-serif';
        ctx.fillText(title, 30, 79, 580);
        const track = 294 / Math.max(rows.length, 1);
        rows.forEach(({ label, value, color }, i) => {
            const y = 113 + i * track;
            ctx.fillStyle = paper ? '#a48d72' : '#486374';
            ctx.fillRect(30, y, 580, 2);
            ctx.font = `600 ${rows.length === 1 ? 59 : 44}px system-ui, sans-serif`;
            ctx.fillStyle = color ?? (paper ? '#203039' : '#edf5f6');
            ctx.fillText(label, 30, y + (rows.length === 1 ? 105 : 58), value === undefined ? 580 : 428);
            if (value !== undefined) {
                ctx.textAlign = 'right';
                ctx.fillText(value, 610, y + 58, 142);
                ctx.textAlign = 'left';
            }
        });
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
}

export function Board({ position, size, title, rows, accent = '#a1e0d4', rotation, paper = false }: {
    position: Vec3; size: [number, number]; title: string; rows: BoardRow[]; accent?: string; rotation?: Vec3; paper?: boolean;
}) {
    const texture = useMemo(() => boardTexture(title, rows, accent, paper), [title, rows, accent, paper]);
    useEffect(() => () => texture.dispose(), [texture]);
    return <mesh position={position} rotation={rotation}>
        <planeGeometry args={size} /><meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>;
}

export function BaySign({ destination, position, label }: { destination: Destination; position: Vec3; label: string }) {
    const { color, symbol } = DESTINATION_STYLE[destination];
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 128;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.fillStyle = '#162530'; ctx.fillRect(0, 0, 512, 128);
            ctx.fillStyle = color; ctx.fillRect(0, 0, 107, 128);
            ctx.fillStyle = '#152936'; ctx.font = 'bold 73px system-ui'; ctx.textAlign = 'center';
            ctx.fillText(symbol, 54, 88);
            ctx.fillStyle = '#e8f5f3'; ctx.textAlign = 'left'; ctx.font = 'bold 54px system-ui';
            ctx.fillText(label, 129, 83, 355);
        }
        const result = new THREE.CanvasTexture(canvas); result.colorSpace = THREE.SRGBColorSpace;
        result.anisotropy = 4;
        return result;
    }, [color, label, symbol]);
    useEffect(() => () => texture.dispose(), [texture]);
    return <mesh position={position} rotation-x={-.23}><planeGeometry args={[2.39, .595]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}
