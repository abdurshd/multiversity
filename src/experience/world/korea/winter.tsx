/* The Chosin plateau in November 1950: drifts along the road, driving snow, and a column that has to get out. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildWedge } from '../shelters';
import { Building } from '../Building';
import { Model } from '../Model';
import { mason } from '../mason';
import { buildArmyTruck, buildSandbags } from '../coldwar/machines';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { DriftingSmoke, MountainChain, type Point } from './scenery';

const WHITE = '#e9eef1', BLUE = '#b9c8d4';

/** Two long banks of ploughed snow beside a road, lumpy and wind-cut. */
export function SnowBanks({ road, gap = 5.2, seed = 3 }: { road: Point[]; gap?: number; seed?: number }) {
    const shape = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3(road.map(p => new THREE.Vector3(...p))), random = mulberry32(seed), phase = random() * 9;
        const steps = 210, across = 9, position: number[] = [], colour: number[] = [], index: number[] = [], top = new THREE.Color(WHITE), low = new THREE.Color(BLUE), tint = new THREE.Color();
        for (const side of [-1, 1]) {
            const first = position.length / 3;
            for (let i = 0; i <= steps; i++) {
                const t = i / steps, p = curve.getPoint(t), way = curve.getTangent(t), nx = way.z * side, nz = -way.x * side;
                const lump = Math.sin(i * .41 + phase + side) * .3 + Math.sin(i * .93 + phase * 2) * .22 + Math.sin(i * 2.1 + side * 3) * .1, high = .95 + lump * .8, wide = 4.6 + lump * 2.2;
                for (let k = 0; k <= across; k++) {
                    const s = k / across, crest = Math.sin(Math.PI * s ** .62), out = gap + lump * .5 + s * wide, y = crest * high + Math.sin(i * 1.7 + k * 2.3) * .05 * crest - (s === 0 || s === 1 ? .12 : 0);
                    position.push(p.x + nx * out, .1 + y, p.z + nz * out);
                    tint.copy(low).lerp(top, Math.min(1, .25 + crest * .8)).toArray(colour, colour.length);
                    if (i < steps && k < across) { const a = first + i * (across + 1) + k, b = a + across + 1; if (side > 0) index.push(a, b, a + 1, b, b + 1, a + 1); else index.push(a, a + 1, b, b, a + 1, b + 1); }
                }
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3)); g.setIndex(index); g.computeVertexNormals();
        return g;
    }, [road, gap, seed]);
    useEffect(() => () => shape.dispose(), [shape]);
    return <mesh geometry={shape} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.92} side={THREE.DoubleSide} userData={{ grain: 'none' }} /></mesh>;
}

/** Snow driven sideways across the picture; it stays around the camera wherever that goes. */
export function Blizzard({ count = 2600, reach = 46, high = 26, wind = 9 }: { count?: number; reach?: number; high?: number; wind?: number }) {
    const points = useRef<THREE.Points>(null);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const { shape, paint, clock } = useMemo(() => {
        const random = mulberry32(1950), at = new Float32Array(count * 3);
        for (let i = 0; i < at.length; i++) at[i] = random();
        const shape = new THREE.BufferGeometry(), clock = { value: 0 };
        shape.setAttribute('position', new THREE.BufferAttribute(at, 3));
        const paint = new THREE.PointsMaterial({ map: softSprite(), color: '#f4f8fb', size: .26, transparent: true, opacity: .85, depthWrite: false, sizeAttenuation: true });
        paint.onBeforeCompile = shader => {
            shader.uniforms.blow = clock;
            shader.uniforms.span = { value: new THREE.Vector3(reach * 2, high, reach * 2) };
            shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float blow; uniform vec3 span;').replace('#include <begin_vertex>', /* glsl */ `
                vec3 seed = position;
                vec3 drift = vec3(${wind.toFixed(1)} * (.7 + seed.y * .6), -2.6 - seed.x * 1.8, 1.4) * blow;
                drift.xz += vec2(sin(blow * 1.7 + seed.z * 40.), cos(blow * 1.3 + seed.x * 40.)) * .5;
                vec3 eye = vec3(cameraPosition.x, 0., cameraPosition.z);
                vec3 transformed = (fract((seed * span + drift - eye) / span) - vec3(.5, 0., .5)) * span + eye;`);
        };
        return { shape, paint, clock };
    }, [count, reach, high, wind]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame((_, dt) => { if (!still) clock.value += Math.min(dt, .1); });
    return <points ref={points} geometry={shape} material={paint} frustumCulled={false} />;
}

/** A Korean farmhouse under deep snow: mud walls, paper doors, thatch. */
const farmhouse = () => {
    const m = mason(50), mud = '#a48e6d', post = '#5d4632';
    m.box([8, .5, 4.6], [0, .25, 0], '#6f6a60'); m.box([7.4, 2.3, 3.8], [0, 1.6, 0], mud);
    for (const x of [-3.7, -1.4, 1.1, 3.7]) for (const z of [-1.9, 1.9]) m.box([.18, 2.5, .18], [x, 1.7, z], post);
    m.box([7.8, .2, 4.2], [0, 2.8, 0], post);
    const front = m.face([0, 0, 1.9]);
    for (const x of [-2.5, -.15, 2.4]) { front.bar(1.5, 1.8, .06, x, 1.5, .03, '#e2d9c0'); for (let i = -2; i <= 2; i++) front.bar(.04, 1.8, .05, x + i * .3, 1.5, .07, post); for (let i = 0; i < 6; i++) front.bar(1.5, .04, .05, x, .75 + i * .32, .07, post); }
    m.roof(8.2, 4.8, 1.7, [0, 2.85, 0], '#7d6b4b', 1.6, .5); m.roof(7.7, 4.3, 1.62, [0, 3.12, 0], WHITE, 1.6, .55);
    for (let i = 0; i < 9; i++) m.add(new THREE.CylinderGeometry(.1, .1, .8 + i % 3 * .25, 7), post, [4.5 + (i % 3) * .22, .1 + Math.floor(i / 3) * .2, .4], [Math.PI / 2, 0, 0]);
    m.add(new THREE.CylinderGeometry(.16, .2, 1.6, 9), '#5a4c40', [-3.4, 3.8, -1.2]);
    return m.done(1.9);
};
const snowTruck = () => buildArmyTruck('#4d5745', '#cdd5d6'), snowTent = () => buildWedge('#a9ac98');
const RANGE: [number, number, number, number, number][] = [[-150, -180, 92, 70, 46], [20, -262, 150, 58, 60], [172, -170, 84, 88, 52], [-186, -10, 74, 120, 44], [190, 20, 72, 110, 38]];
const COLUMN: [number, number, number][] = [[6.4, 68, -.04], [5.8, 86, -.02], [4.4, 104, .06]];

/** Hills round the frozen lake, a snowed-in hamlet and the trucks of the column, engines kept running. */
export function Plateau({ road, column, clear = false }: { road: Point[]; column: boolean; clear?: boolean }) {
    return <>
        <MountainChain centers={RANGE} snow seed={50} />
        <SnowBanks road={road} />
        {!clear && <Blizzard />}
        {[[-34, 0, 2, .7], [38, 0, -16, -.9], [-42, 0, -38, 1.1]].map(([x, y, z, turn]) => <Building key={x} build={farmhouse} at={[x, y, z]} turn={turn} lit={0} clean />)}
        <DriftingSmoke at={[-33, 5.4, 2]} height={12} phase={.4} color="#8b9298" />
        {column && <>
            {COLUMN.map(([x, z, turn]) => <group key={z}>
                <Model build={snowTruck} position={[x, .16, z]} rotation={[0, turn, 0]} scale={2} roughness={.85} metalness={.05} grain="none" />
                <DriftingSmoke at={[x + 1.4, .9, z - 8]} height={5} phase={z * .07} color="#c3cacd" />
            </group>)}
            {[[-16, 62, .4], [-24, 55, .2], [21, 60, -.5], [28, 52, -.3], [-30, 66, .8]].map(([x, z, turn]) => <Model key={x} build={snowTent} position={[x, .1, z]} rotation={[0, turn, 0]} scale={1.9} roughness={.95} metalness={0} grain="none" both />)}
            {[[-9, 33, 2.8], [10, 31, 3.4]].map(([x, z, turn]) => <Model key={x} build={buildSandbags} position={[x, .1, z]} rotation={[0, turn, 0]} scale={1.1} roughness={.95} metalness={0} grain="none" />)}
        </>}
    </>;
}
