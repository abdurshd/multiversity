import { Quay } from '../places/Quay';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { Minaret, mulberry32 } from '../parts';
import { Building } from '../Building';
import { buildHillside } from '../europe/houses';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Batch, Grove, Surface, type Placement } from './scenery';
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
                    <PeriodFigure at={[-0.38, 1.13, -1.25]} wardrobe="archduke" pose={incident ? 'recoil' : 'lean'} scale={0.96} />
                    <PeriodFigure at={[0.43, 1.15, -1.26]} wardrobe="sophie" pose={incident ? 'recoil' : 'seated'} scale={0.87} />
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

/** Houses along the quay and up the street from the bridge; the first one is Schiller's delicatessen. */
const QUAY: House[] = [
    { at: [-30, 0, -7], turn: Math.PI, wide: 14.6, deep: 8.46, floors: 2, wall: '#d0ac78', trim: '#e9dcc2', roof: '#95553f', shop: '#35564e', awning: '#a9553f', pitched: true, balconies: true, seed: 4 },
    { at: [1.5, 0, -7], turn: Math.PI, wide: 14.6, deep: 8.46, floors: 2, wall: '#d6bda2', trim: '#ece0cb', roof: '#9b5a44', shutters: '#5c6f60', pitched: true, seed: 7 },
    { at: [23, 0, -7], turn: Math.PI, wide: 15, deep: 8.46, floors: 2, wall: '#c9977c', trim: '#ead8c0', roof: '#854c3a', shop: '#5a3a2a', pitched: true, seed: 9 },
    { at: [-52, 0, -7], turn: Math.PI, wide: 15.8, deep: 8.46, floors: 2, wall: '#aeb396', trim: '#e4dfc9', roof: '#87523f', balconies: true, pitched: true, seed: 12 },
    { at: [-28, 0, 13], turn: Math.PI, wide: 10.8, deep: 8.46, floors: 2, wall: '#c8ab86', trim: '#e8dabf', roof: '#935846', shutters: '#6b5a45', pitched: true, seed: 15 },
    { at: [2, 0, 15], turn: Math.PI, wide: 10.8, deep: 8.46, floors: 1, wall: '#cbbd9e', trim: '#ece2cc', roof: '#8f5646', shutters: '#50685f', pitched: true, seed: 18 },
    { at: [44, 0, -7], turn: Math.PI, wide: 15, deep: 8.46, floors: 1, wall: '#d8c59c', trim: '#efe5cc', roof: '#8f523d', shutters: '#6d4c3d', pitched: true, seed: 21 },
    { at: [-74, 0, -7], turn: Math.PI, wide: 15, deep: 8.46, floors: 1, wall: '#cfa58a', trim: '#ecdcc6', roof: '#95553f', shop: '#40523f', pitched: true, seed: 24 },
];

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

/** The old town climbs both sides of the street from the bridge. */
const HILLSIDE = buildHillside((x) => Math.abs(x + 14) < 13);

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
            <Houses list={QUAY} metre={1.3} lit={.08} />
            <Building build={HILLSIDE} lit={.05} />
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
