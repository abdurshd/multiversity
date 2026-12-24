/* Westminster on a raid night, September 1940: searchlights, a burning street front, the fire crews and people going below. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import type { Vec3 } from '../../types';
import { Model } from '../Model';
import { groundNoise, softSprite } from '../textures';
import { buildAckAck, buildFireEngine, buildRubble, buildShelter } from './blitzKit';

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
function Flames({ spots }: { spots: [Vec3, number][] }) {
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
function Jets({ lines }: { lines: [Vec3, Vec3][] }) {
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

const BEAMS: [number, number, number, number][] = [[-70, -96, .32, 0], [22, -118, -.26, 1.9], [96, -100, .2, 3.6], [-24, -150, -.12, 5], [58, -70, -.4, 2.7]];

/** Searchlight beams swinging slowly over the river. */
function Searchlights() {
    const group = useRef<THREE.Group>(null);
    const { shape, light } = useMemo(() => {
        const shape = new THREE.CylinderGeometry(9, .8, 210, 24, 12, true).translate(0, 105, 0), p = shape.attributes.position, tint = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) { const k = .3 * Math.max(0, 1 - p.getY(i) / 205) ** 1.4; tint.set([k * .82, k * .92, k], i * 3); }
        shape.setAttribute('color', new THREE.BufferAttribute(tint, 3));
        return { shape, light: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }) };
    }, []);
    useEffect(() => () => { shape.dispose(); light.dispose(); }, [shape, light]);
    useFrame(({ clock }) => group.current?.children.forEach((beam, i) => {
        const [, , lean, phase] = BEAMS[i];
        beam.rotation.set(.12 + Math.sin(clock.elapsedTime * .13 + phase) * .16, 0, lean + Math.sin(clock.elapsedTime * .17 + phase * 2) * .24);
    }));
    return <group ref={group}>{BEAMS.map(([x, z]) => <mesh key={x} geometry={shape} material={light} position={[x, 2, z]} />)}</group>;
}

const FIRES: [Vec3, number][] = [[[33, 5, -14.4], 4.6], [[38.5, 9.5, -14.6], 4.2], [[44, 5.4, -14.4], 4.8], [[36, 14, -15], 5.4], [[42, 14.6, -15], 5], [[29.6, 1.4, -8], 3], [[35, 1.6, -9], 3.4], [[-39, 1.2, -4], 3.2], [[-35, 1, -5.4], 2.4]];
const HOSES: [Vec3, Vec3][] = [[[17.4, 3.6, 4.6], [36, 10, -14]], [[24.6, 3.6, 6.8], [42, 7, -14]]];

/** Canvas hose snaking over the wet road from the pump to the two crews. */
function buildHoses() {
    const run = (points: [number, number][]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, .36, z))), 70, .13, 6);
    const a = run([[8, 9], [10, 5], [13, 8.6], [15, 5], [16.6, 5]]), b = run([[8, 9.6], [12, 11.6], [17, 8.2], [21, 10.4], [23.8, 7.2]]);
    const join = new THREE.BufferGeometry(), at = [...a.toNonIndexed().attributes.position.array, ...b.toNonIndexed().attributes.position.array], n = [...a.toNonIndexed().attributes.normal.array, ...b.toNonIndexed().attributes.normal.array];
    join.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    join.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    join.setAttribute('color', new THREE.Float32BufferAttribute(at.map((_, i) => [.56, .5, .4][i % 3]), 3));
    return join;
}

export function BlitzNight() {
    const pavement = useMemo(() => groundNoise('#3a373b', [32, 22], 143), []);
    const crews = useMemo<Member[]>(() => ([
        [16.8, 4.4, 2.2, 'aim', 'brodie', '#2e3645'], [15.7, 5, 2.2, 'present', 'brodie', '#2e3645'], [23.9, 6.6, 2.4, 'aim', 'brodie', '#2e3645'], [22.8, 7.4, 2.4, 'present', 'brodie', '#2e3645'], [9.4, 12.2, 1.4, 'urge', 'brodie', '#2e3645'], [2.6, 11.4, .6, 'crouch', 'brodie', '#2e3645'],
        [-17, 24.6, .6, 'urge', 'police', '#2c3242'], [-6.6, 23.6, -.7, 'present', 'brodie', '#38425a'], [-27.4, -2.4, -.6, 'crouch', 'brodie', '#38425a'], [-30.6, -.6, -1.4, 'look', 'brodie', '#38425a'],
        [-16.2, 28.6, -2.6, 'wait', 'coat-woman', '#6b5a52'], [-14.8, 29.6, -2.9, 'talk', 'cloche-woman', '#5b5566'], [-15.4, 28.3, 2.9, 'look', 'girl', '#8a5a4e'],
        [30, 13, -2.2, 'look', 'brodie', '#6b6748'], [33.6, 15.4, -2.6, 'aim', 'brodie', '#6b6748'], [36.4, 12.6, -1.8, 'present', 'brodie', '#6b6748'],
    ] as [number, number, number, ClipName, string, string][]).map(([x, z, facing, clip, kind, tint], i): Member => ({ kind, position: [x, .28, z], facing, clip, tint, phase: i * 1.7, size: kind === 'girl' ? .72 : .97 + i % 3 * .02 })), []);
    // families hurry across the square and down into the shelter
    const going = useMemo<Member[]>(() => ['coat-man', 'coat-woman', 'skirt-woman', 'cap-man', 'tailored-woman', 'boy', 'cap-worker', 'cloche-woman'].map((kind, i): Member => ({ kind, position: [0, 0, 0], clip: 'walk', tint: ['#5f5a52', '#6b4f48', '#4d5668', '#6a6048'][i % 4], phase: i * .43, size: kind === 'boy' ? .74 : 1 })), []);
    const drive = useMemo(() => {
        const path = new THREE.CatmullRomCurve3([[17, 42], [8, 36], [-1, 31.5], [-6.4, 28], [-8.6, 24.8], [-8.7, 21.6]].map(([x, z]) => new THREE.Vector3(x, 0, z))), p = new THREE.Vector3(), t = new THREE.Vector3();
        return (live: Live[], time: number) => live.forEach((m, i) => {
            const u = (time * .062 + i / 8) % 1;
            path.getPointAt(u, p); path.getTangentAt(u, t);
            Object.assign(m, { x: p.x + Math.sin(i * 4) * .7 * (1 - u), y: .28, z: p.z, facing: Math.atan2(t.x, t.z), rate: 1.35 });
        });
    }, []);
    return <group>
        <mesh position={[0, .27, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[260, 92]} />
            <meshStandardMaterial map={pavement} roughness={.34} metalness={.1} color="#6f666e" />
        </mesh>
        <Model build={buildShelter} position={[-12, .28, 18]} scale={2.35} roughness={.9} metalness={0} grain="none" />
        <pointLight position={[-8.5, 4.4, 23.4]} color="#ffb268" intensity={46} distance={15} />
        <pointLight position={[-8.5, 2.6, 20.8]} color="#ff9b4d" intensity={26} distance={8} />
        <Model build={buildFireEngine} position={[4.6, .28, 8]} rotation={[0, 1.18, 0]} scale={2.35} roughness={.4} metalness={.2} />
        <Model build={buildHoses} position={[0, 0, 0]} roughness={.8} metalness={0} grain="none" />
        <Model build={buildAckAck} position={[33.4, .28, 12.4]} rotation={[0, -2.5, 0]} scale={2.35} roughness={.6} metalness={.2} />
        <Model build={buildRubble} position={[33, .28, -8]} scale={1.7} roughness={1} metalness={0} grain="none" />
        <Model build={buildRubble} position={[-37, .28, -5]} rotation={[0, 2, 0]} scale={1.5} roughness={1} metalness={0} grain="none" />
        <Flames spots={FIRES} />
        <Jets lines={HOSES} />
        <Searchlights />
        <pointLight position={[37, 8, -8]} color="#ff8440" intensity={1500} distance={62} />
        <pointLight position={[-36, 5, -1]} color="#ff7f3c" intensity={420} distance={40} />
        <Crowd members={crews} metre={2.7} />
        <Crowd members={going} metre={2.7} drive={drive} />
    </group>;
}
