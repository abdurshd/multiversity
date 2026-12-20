import { Quay } from '../places/Quay';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { Minaret, mulberry32 } from '../parts';
import { gableGeometry } from '../colonial';
import { Batch, Box, Grove, Surface, type Placement } from './scenery';
import { PeriodFigure } from './people';

const carLocation: Vec3 = [-14, 0.15, -17];
const stone = '#c8b89d';
const brass = '#c9aa67';
const leather = '#813d31';

export function MotorWheel({ at, radius = 0.5, railway = false }: { at: Vec3; radius?: number; railway?: boolean }) {
    const spokes: Placement[] = Array.from({ length: 10 }, (_, i) => {
        const angle = i * Math.PI / 5;
        return { at: [0, Math.cos(angle) * radius * 0.53, Math.sin(angle) * radius * 0.53],
            size: [0.045, radius * 0.82, 0.031], rotation: [angle, 0, 0], color: railway ? '#514c45' : '#b48b58' };
    });
    return (
        <group position={at}>
            <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
                <torusGeometry args={[radius * 0.86, radius * (railway ? 0.13 : 0.16), 8, 23]} />
                <meshStandardMaterial color={railway ? '#403d38' : '#282926'} roughness={0.92} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[radius * 0.72, radius * 0.045, 5, 23]} />
                <meshStandardMaterial color={railway ? '#777166' : '#9c744c'} roughness={0.75} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[radius * 0.19, radius * 0.19, 0.19, 9]} />
                <meshStandardMaterial color={railway ? '#47463f' : brass} roughness={0.54} metalness={0.35} />
            </mesh>
            <Batch items={spokes} />
        </group>
    );
}

export function Motorcar({ at, angle = 0, scale = 1, taxi = false, incident = false, moving = false }: {
    at: Vec3; angle?: number; scale?: number; taxi?: boolean; incident?: boolean; moving?: boolean;
}) {
    const body = useRef<THREE.Group>(null);
    const clock = useRef(0);
    const wheels = useRef<THREE.Group>(null);
    const paint = taxi ? '#923e32' : '#294d46';
    const chassis: Placement[] = [
        { at: [0, 0.66, -0.3], size: [1.53, 0.22, 4.38], color: '#272b28' },
        { at: [0, 0.91, -0.63], size: [1.8, 0.37, 3.4], color: paint },
        { at: [0, 1.19, 1.72], size: [1.15, 0.64, 1.52], color: paint },
        { at: [0, 1.49, 1.71], size: [0.98, 0.13, 1.46], color: paint },
        { at: [0, 1.18, 2.51], size: [1, 0.69, 0.10], color: brass },
        { at: [0, 1.18, 2.57], size: [0.82, 0.53, 0.04], color: '#32312b' },
        { at: [0, 0.67, -2.45], size: [1.43, 0.12, 0.17], color: '#746954' },
    ];
    const cabin: Placement[] = [];
    for (const x of [-1, 1]) {
        chassis.push(
            { at: [x * 0.96, 0.64, -0.15], size: [0.43, 0.09, 2.48], color: '#38332b' },
            { at: [x * 0.94, 0.68, -0.15], size: [0.2, 0.05, 2.1], color: '#8d745a' },
            { at: [x * 0.87, 1.18, -1.13], size: [0.15, 0.52, 2.19], color: paint },
            { at: [x * 0.95, 1.41, -1.15], size: [0.045, 0.031, 2.05], color: brass },
            { at: [x * 0.97, 1.29, -0.88], size: [0.045, 0.062, 0.27], color: brass },
        );
        if (!taxi) cabin.push({ at: [x * 0.76, 1.64, 0.95], size: [0.045, 0.61, 0.05], color: brass });
        if (taxi) cabin.push(
            { at: [x * 0.73, 1.62, -1.24], size: [0.12, 1.2, 1.82], color: paint },
            { at: [x * 0.80, 1.93, -1.25], size: [0.06, 0.63, 1.45], color: '#332e28' },
            { at: [x * 0.84, 1.94, -1.24], size: [0.035, 0.53, 0.057], color: brass },
        );
    }
    if (taxi) {
        cabin.push(
            { at: [0, 2.26, -1.19], size: [1.69, 0.2, 2.13], color: '#332d28' },
            { at: [0, 1.71, -2.22], size: [1.57, 1.08, 0.16], color: paint },
            { at: [0, 2.27, 0.26], size: [1.52, 0.1, 0.98], color: '#33302a' },
            { at: [-0.68, 1.73, 0.66], size: [0.07, 1.04, 0.06], color: '#534633' },
            { at: [0.68, 1.73, 0.66], size: [0.07, 1.04, 0.06], color: '#534633' },
        );
    } else {
        cabin.push(
            { at: [0, 1.93, 0.94], size: [1.57, 0.045, 0.05], color: brass },
            { at: [0, 1.37, 0.94], size: [1.57, 0.045, 0.05], color: brass },
            { at: [0, 1.24, -1.45], size: [1.64, 0.23, 0.7], color: leather },
            { at: [0, 1.52, -1.8], size: [1.66, 0.52, 0.18], color: leather, rotation: [-0.12, 0, 0] },
            { at: [0, 1.26, 0.06], size: [1.5, 0.25, 0.58], color: leather },
            { at: [0, 1.48, -0.23], size: [1.52, 0.42, 0.15], color: leather },
            { at: [0, 1.45, -2.13], size: [1.68, 0.39, 0.36], color: '#413834' },
            ...[-0.59, -0.39, -0.19, 0, 0.19, 0.39, 0.59].map((x): Placement => ({ at: [x, 1.54, -1.69], size: [0.023, 0.36, 0.025], color: '#a35946' })),
        );
    }
    useLayoutEffect(() => {
        clock.current = 0;
        body.current?.position.set(...at);
        body.current?.rotation.set(0, angle, 0);
        wheels.current?.children.forEach((wheel) => { wheel.rotation.x = 0; });
    }, [at, moving, incident, angle]);
    useFrame((_, delta) => {
        if ((!moving && !incident) || !body.current) return;
        clock.current += Math.min(delta, 0.25);
        const t = clock.current;
        const progress = Math.min(1, t / 8);
        const distance = moving ? 40 * progress * progress * (3 - 2 * progress) : -0.85 * (1 - Math.exp(-Math.max(0, t - 0.6) * 2));
        body.current.position.set(at[0] + Math.sin(angle) * distance, at[1] + Math.sin(t * 9) * (moving ? 0.045 : 0.014), at[2] + Math.cos(angle) * distance);
        body.current.rotation.z = Math.sin(t * 6) * 0.015 * (1 - progress);
        wheels.current?.children.forEach((wheel) => { wheel.rotation.x = distance / 0.5; });
    });
    return (
        <group ref={body} position={at} rotation={[0, angle, 0]} scale={scale}>
            <Batch items={chassis} shadow />
            <Batch items={cabin} shadow />
            {!taxi && (
                <mesh position={[0, 1.65, 0.95]}>
                    <planeGeometry args={[1.46, 0.51]} />
                    <meshStandardMaterial color="#b7d3cd" transparent opacity={0.25} depthWrite={false} side={THREE.DoubleSide} />
                </mesh>
            )}
            {[-1, 1].map((side) => (
                <group key={side}>
                    <mesh position={[side * 0.76, 1.22, 2.31]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.18, 0.20, 0.22, 13]} />
                        <meshStandardMaterial color={brass} roughness={0.36} metalness={0.52} />
                    </mesh>
                    <mesh position={[side * 0.76, 1.22, 2.43]}>
                        <circleGeometry args={[0.147, 14]} />
                        <meshStandardMaterial color="#fff0c4" emissive="#f0bb76" emissiveIntensity={0.19} />
                    </mesh>
                    {[-1.68, 1.75].map((z) => (
                        <mesh key={z} position={[side * 0.96, 0.51, z]} rotation={[0, Math.PI / 2, 0]}>
                            <torusGeometry args={[0.56, 0.052, 6, 14, Math.PI * 0.91]} />
                            <meshStandardMaterial color={paint} roughness={0.5} metalness={0.25} />
                        </mesh>
                    ))}
                </group>
            ))}
            <group ref={wheels}>
                {[-1, 1].flatMap((x) => [-1.68, 1.75].map((z) => (
                    <group key={`${x}:${z}`} position={[x * 0.94, 0.51, z]}><MotorWheel at={[0, 0, 0]} /></group>
                )))}
            </group>
            {!taxi && (
                <>
                    <mesh position={[-0.35, 1.7, 0.63]} rotation={[-0.65, 0, 0]}>
                        <torusGeometry args={[0.24, 0.027, 7, 16]} />
                        <meshStandardMaterial color="#352c25" roughness={0.7} />
                    </mesh>
                    <PeriodFigure at={[-0.35, 1.14, 0.11]} wardrobe="driver" coat="#434d4c" scale={0.83} />
                    <PeriodFigure at={[-0.38, 1.13, -1.25]} wardrobe="archduke" pose={incident ? 'recoil' : 'lean'} gesture={incident ? -0.41 : 0.07} scale={0.96} />
                    <PeriodFigure at={[0.43, 1.15, -1.26]} wardrobe="sophie" pose={incident ? 'recoil' : 'seated'} gesture={incident ? -0.33 : 0} scale={0.87} />
                    <Flag position={[0.68, 1.18, 2.32]} kind="habsburg" height={0.78} size={0.25} />
                </>
            )}
        </group>
    );
}

function LatinBridge() {
    const arches = useMemo(() => {
        const shape = new THREE.Shape();
        shape.moveTo(-13.6, -0.24);
        for (const [center, radius] of [[-9.8, 2.4], [-3.65, 2.85], [3.1, 2.97], [9.65, 2.19]]) {
            shape.lineTo(center - radius, -0.24);
            shape.lineTo(center - radius, 0.65);
            for (let step = 12; step >= 0; step--) {
                const angle = Math.PI * step / 12;
                shape.lineTo(center + Math.cos(angle) * radius, 0.65 + Math.sin(angle) * radius);
            }
            shape.lineTo(center + radius, -0.24);
        }
        shape.lineTo(13.6, -0.24);
        shape.lineTo(13.6, 4.05);
        shape.lineTo(0, 4.72);
        shape.lineTo(-13.6, 4.05);
        shape.closePath();
        const geometry = new THREE.ExtrudeGeometry(shape, { depth: 5.2, bevelEnabled: false });
        geometry.translate(0, 0, -2.6);
        return geometry;
    }, []);
    const details: Placement[] = [];
    for (const side of [-1, 1]) {
        for (let index = 0; index < 19; index++) {
            const x = -13.05 + index * 1.45;
            const y = 4.68 - Math.abs(x) * 0.049;
            details.push(
                { at: [x, y, side * 2.32], size: [1.41, 0.72, 0.34], color: index % 4 ? stone : '#b5a48a' },
                { at: [x, y + 0.35, side * 2.32], size: [1.45, 0.14, 0.45], color: '#ded0af' },
            );
        }
        for (const [center, radius] of [[-9.8, 2.4], [-3.65, 2.85], [3.1, 2.97], [9.65, 2.19]]) {
            for (let step = 0; step <= 10; step++) {
                const angle = Math.PI * step / 10;
                details.push({ at: [center + Math.cos(angle) * (radius + 0.23), 0.65 + Math.sin(angle) * (radius + 0.23), side * 2.63],
                    size: [0.53, 0.38 + radius * 0.10, 0.18], rotation: [0, 0, angle], color: step % 3 ? '#bfab92' : '#d4c2a3' });
            }
        }
    }
    return (
        <group position={[-14, -1.4, -42]} rotation={[0, Math.PI / 2, 0]}>
            <mesh geometry={arches} castShadow receiveShadow><meshStandardMaterial color="#a19279" roughness={1} /></mesh>
            <Batch items={details} shadow />
        </group>
    );
}

function Miljacka() {
    const water = useRef<THREE.ShaderMaterial>(null);
    useFrame(({ clock }) => { if (water.current) water.current.uniforms.time.value = clock.elapsedTime; });
    return (
        <mesh position={[0, 0.045, -42]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[360, 21]} />
            <shaderMaterial ref={water} uniforms={{ time: { value: 0 } }}
                vertexShader={`
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`}
                fragmentShader={`
uniform float time;
varying vec2 vUv;
void main() {
    float current = sin(vUv.x * 870.0 + sin(vUv.y * 40.0 - time * 0.8) * 3.0 - time * 1.1);
    float ripple = pow(max(0.0, sin(vUv.y * 155.0 + current * 0.45 - time * 0.55)), 10.0);
    float depth = smoothstep(0.02, 0.22, min(vUv.y, 1.0 - vUv.y));
    vec3 shallow = vec3(0.24, 0.33, 0.27);
    vec3 deep = vec3(0.17, 0.33, 0.36);
    gl_FragColor = vec4(mix(shallow, deep, depth) + ripple * (0.022 + 0.045 * depth), 1.0);
    #include <colorspace_fragment>
}`} />
        </mesh>
    );
}

function QuayHouse({ at, width, height, color, roof, shop = false }: {
    at: Vec3; width: number; height: number; color: string; roof: string; shop?: boolean;
}) {
    const gable = useMemo(() => gableGeometry(width + 1.0, 2.6, 11.7), [width]);
    const trim = '#dfcdb2';
    const front: Placement[] = [
        { at: [0, 0.47, -5.58], size: [width, 0.94, 0.25], color: '#9a856d' },
        { at: [0, 3.75, -5.64], size: [width, 0.26, 0.29], color: trim },
        { at: [0, height - 0.24, -5.67], size: [width + 0.2, 0.37, 0.42], color: trim },
    ];
    const cols = Math.round(width / 3);
    for (let level = shop ? 1 : 0; level < Math.round(height / 3); level++) {
        for (let col = 0; col < cols; col++) {
            const x = (col - (cols - 1) / 2) * width / cols;
            const y = 2.1 + level * 3.1;
            front.push(
                { at: [x, y, -5.66], size: [1.85, 2.18, 0.18], color: trim },
                { at: [x, y, -5.78], size: [1.38, 1.78, 0.11], color: ['#45575a', '#5f6660', '#536260'][(level + col) % 3] },
                { at: [x, y, -5.86], size: [0.068, 1.78, 0.084], color: '#9d9278' },
                { at: [x, y + 0.26, -5.86], size: [1.41, 0.07, 0.084], color: '#a79880' },
                { at: [x, y - 1.02, -5.87], size: [2.03, 0.17, 0.4], color: '#e8d8bf' },
            );
        }
    }
    if (shop) {
        front.push(
            { at: [0, 1.76, -5.68], size: [width - 0.6, 3.25, 0.22], color: '#456560' },
            { at: [0, 3.24, -5.89], size: [width - 0.9, 0.49, 0.09], color: '#304b46' },
        );
        for (let i = -3; i <= 3; i++) {
            front.push(
                { at: [i * 2.33, 1.63, -5.84], size: [1.96, 2.06, 0.12], color: i === 2 ? '#694d39' : '#92816b' },
                { at: [i * 2.33, 1.99, -5.92], size: [1.78, 0.88, 0.09], color: i % 2 ? '#4c5b56' : '#5d6f68' },
            );
        }
        for (let i = -13; i <= 13; i++) {
            front.push({ at: [i * 0.57, 3.02, -6.56], size: [0.575, 0.1, 1.61], rotation: [-0.27, 0, 0], color: i % 2 ? '#b56b52' : '#e3ccaa' });
            front.push({ at: [i * 0.57, 2.79, -7.33], size: [0.56, 0.31, 0.09], color: i % 2 ? '#ad674d' : '#dac09a' });
        }
    }
    return (
        <group position={at}>
            <Box at={[0, height / 2, 0]} size={[width, height, 11]} color={color} shadow />
            <mesh geometry={gable} position={[0, height, 0]} castShadow><meshStandardMaterial color={roof} roughness={0.92} /></mesh>
            <Box at={[width * 0.23, height + 1.76, 0.35]} size={[0.76, 2.55, 0.86]} color="#a8795e" shadow />
            <Batch items={front} shadow />
        </group>
    );
}

const crowd: { at: Vec3; coat: string; facing: number; scale: number }[] = [
    { at: [-20.8, 0.1, -17.2], coat: '#48585a', facing: 0.9, scale: 1.28 },
    { at: [-20, 0.1, -20], coat: '#83604c', facing: 1.1, scale: 1.36 },
    { at: [-10.3, 0.1, -18.1], coat: '#74564f', facing: -1.2, scale: 1.35 },
    { at: [-8.6, 0.1, -20], coat: '#49615b', facing: -1.15, scale: 1.19 },
    { at: [-8.5, 0.1, -14.3], coat: '#8c7054', facing: -1.1, scale: 1.3 },
    { at: [-5.2, 0.1, -22.9], coat: '#695253', facing: -1.3, scale: 1.26 },
    { at: [-23.9, 0.1, -23.1], coat: '#6c6858', facing: 1.1, scale: 1.22 },
    { at: [-29.4, 0.1, -18.2], coat: '#67564c', facing: 1.1, scale: 1.36 },
    { at: [-38, 0.1, -19.3], coat: '#7f7064', facing: 1.1, scale: 1.2 },
    { at: [4.1, 0.1, -18.4], coat: '#766758', facing: -1.1, scale: 1.23 },
    { at: [12.1, 0.1, -25.4], coat: '#445955', facing: -1.1, scale: 1.34 },
];

function StreetWitness({ person, index, incident, escape }: { person: typeof crowd[number]; index: number; incident: boolean; escape: boolean }) {
    const marker = useRef<THREE.Group>(null);
    const clock = useRef(0);
    useLayoutEffect(() => { clock.current = 0; }, [incident, escape]);
    useFrame((_, delta) => {
        if (!marker.current) return;
        clock.current += Math.min(delta, 0.08);
        const t = Math.max(0, clock.current - 0.5 - index * 0.04);
        const side = person.at[0] < -14 ? -1 : 1;
        const move = incident ? (index < 2 ? -side * 1.35 : side * 1.45) : escape ? side * 1.1 : 0;
        const offset = (1 - Math.exp(-t * 2.1)) * move;
        marker.current.position.x = person.at[0] + offset;
        marker.current.position.y = person.at[1] + Math.abs(Math.sin(t * 9)) * 0.14 * Math.exp(-t) * Math.abs(move);
        marker.current.rotation.y = (incident && index > 1 ? side * 0.45 : 0) * (1 - Math.exp(-t * 2));
    });
    return (
        <group ref={marker} position={person.at}>
            <PeriodFigure at={[0, 0, 0]} facing={person.facing} scale={person.scale} coat={person.coat}
                pose={incident ? index < 2 ? 'reach' : index < 6 ? 'recoil' : 'stand' : index === 1 ? 'lean' : 'stand'} />
        </group>
    );
}

function HillsideTown() {
    const rooftops = useMemo(() => {
        const random = mulberry32(429);
        const colors = ['#b3a590', '#bfaa91', '#b7b19d', '#b89988'];
        const tiles = ['#936456', '#8c5c4e', '#a47765'];
        const details: Placement[] = [];
        for (let row = 0; row < 3; row++) {
            for (let i = -7; i <= 8; i++) {
                const x = i * (row === 0 ? 11.4 : 12.4) + random() * 5;
                if (Math.abs(x + 14) < 13) continue;
                const z = 28 + row * 15 + random() * 7.1;
                const width = 4.2 + random() * 4.1;
                const depth = 5.15 + random() * 3.8;
                const height = 3.2 + random() * 4.6;
                const base = Math.max(0, Math.hypot(x, z) - 140) * 0.093;
                const roof = tiles[(i + row + tiles.length * 3) % tiles.length];
                details.push({ at: [x, base + height / 2, z], size: [width, height, depth], color: colors[(i + row + colors.length * 3) % colors.length] });
                for (const side of [-1, 1]) {
                    details.push({ at: [x + side * width * 0.245, base + height + width * 0.11, z], size: [width * 0.59, 0.32, depth + 0.46], color: roof, rotation: [0, 0, -side * 0.4] });
                }
                details.push(
                    { at: [x + width * 0.19, base + height + 1.61, z], size: [0.59, 1.55, 0.62], color: '#997563' },
                    { at: [x, base + height + width * 0.24, z], size: [0.25, 0.32, depth + 0.51], color: roof },
                );
                for (const offset of [-0.26, 0, 0.26]) {
                    details.push({ at: [x + offset * width, base + height * 0.70, z - depth * 0.51], size: [0.71, 0.98, 0.17], color: '#696b61' });
                }
            }
        }
        return details;
    }, []);
    return <Batch items={rooftops} shadow />;
}

const valleyTrees: Vec3[] = [[-68, 0, -29], [-76, 0, -25], [37, 0, -27], [44, 0, -24], [59, 0, -23], [-52, 0, 22], [-60, 0, 25], [39, 0, 19], [72, 0, 24]];

export function SarajevoStreet({visiting=false}:{visiting?:boolean}) {
    const beat = useExperience((s) => s.beatId);
    const narration = useExperience((s) => s.narrationIndex);
    const incident = beat === 'shots';
    const escape = beat === 'escape';
    const stonework = useMemo(() => {
        const random = mulberry32(114);
        const pavers: Placement[] = [];
        for (let index = -50; index < 51; index++) {
            const x = index * 2.22;
            for (const z of [-31.65, -52.4]) {
                pavers.push(
                    { at: [x, 0.022, z], size: [2.17, 1.52, 0.81], color: ['#999079', '#a09781', '#b0a28a'][Math.floor(random() * 3)] },
                    { at: [x, 0.83, z], size: [2.19, 0.18, 0.97], color: '#c8b99c' },
                );
            }
            pavers.push({ at: [x, 0.12, -24.75], size: [2.18, 0.24, 0.36], color: '#bcad94' });
        }
        for (let z = -18; z < 37; z += 1.3) for (const x of [-18.78, -9.26]) {
            pavers.push({ at: [x, 0.14, z], size: [0.35, 0.23, 1.26], color: '#c5b59b' });
        }
        return pavers;
    }, []);
    return (
        <group>
            <Surface at={[0, 0.06, -24]} size={[240, 15]} kind="setts" tile={9} />
            <Surface at={[-14, 0.085, 11]} size={[9.7, 56]} kind="setts" tile={9} />
            <Surface at={[0, 0.13, -16.6]} size={[230, 4.8]} kind="limestone" />
            <Surface at={[0, 0.09, -29]} size={[230, 5.2]} kind="limestone" />
            <Miljacka />
            <Batch items={stonework} shadow />
            <LatinBridge />
            <Quay quiet={visiting||incident||escape}/>
            <QuayHouse at={[-30, 0, -7]} width={19} height={10.5} color="#ccab7c" roof="#87503d" shop />
            <QuayHouse at={[1.5, 0, -7]} width={19} height={12.1} color="#d2baa0" roof="#92503f" />
            <QuayHouse at={[23, 0, -7]} width={19.5} height={10.1} color="#c69c85" roof="#7e4536" />
            <QuayHouse at={[-52, 0, -7]} width={20.5} height={11.7} color="#aeb29a" roof="#7b4e3e" />
            <QuayHouse at={[-28, 0, 13]} width={14} height={10.6} color="#bfa485" roof="#935846" />
            <QuayHouse at={[2, 0, 15]} width={14} height={9.5} color="#c2b396" roof="#8f5646" />
            <HillsideTown />
            <Minaret position={[-27, 0, 32]} height={26} />
            <Minaret position={[42, 0, 50]} height={21} />
            <Grove positions={valleyTrees} style="linden" seed={72} />
            <hemisphereLight args={['#e8ebda', '#7b5a43', 0.56]} />
            <pointLight position={[-18, 5, -22]} color="#ffe3bb" intensity={32} distance={15} decay={2} />
            <Motorcar at={carLocation} scale={1.68} incident={incident} moving={escape} />
            {[-42, -24, 4, 23].map((x) => <Flag key={x} position={[x, 8.2, -13]} kind="habsburg" height={3.1} size={0.71} />)}
            {crowd.filter(p=>!visiting||Math.abs(p.at[0]+24)>5).map((person, index) => <StreetWitness key={index} person={person} index={index} incident={incident} escape={escape} />)}
            {incident && narration >= 1 && <PeriodFigure at={[-12, 0.2, -21.1]} facing={-0.2} coat="#52635b" pose="reach" scale={1.33} />}
        </group>
    );
}
