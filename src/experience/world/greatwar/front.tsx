import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { mulberry32 } from '../parts';
import { DispatchTable, PeriodFigure } from './people';
import { Batch, Box, Surface, type Placement } from './scenery';

function CraterField() {
    const geometry = useMemo(() => {
        const random = mulberry32(113);
        const vertices: number[] = [];
        const colors: number[] = [];
        const color = new THREE.Color();
        const indices: number[] = [];
        const palette = ['#6c5948', '#8a7056', '#74604d', '#4b4038', '#4e5148'];
        const sites = [[-10, 40], [6, 26], [-3, 13], [21, 19], [-27, 22], [4, -7], [-20, -8]];
        for (let i = 0; i < 71; i++) {
            const x = sites[i]?.[0] ?? (random() - 0.5) * 194;
            const z = sites[i]?.[1] ?? (random() - 0.5) * 143;
            const radius = 1.2 + random() * 3.3 + (i < 6 ? 1.8 : 0);
            if (Math.abs(Math.abs(z) - 51) < 7) continue;
            const origin = vertices.length / 3;
            const rings = [[1.14, 0.087], [0.84, radius * 0.28], [0.58, radius * 0.18], [0.39, 0.09], [0, 0.083]];
            const shape = Array.from({ length: 15 }, () => 0.7 + random() * 0.46);
            const skew = 0.65 + random() * 0.64;
            const tilt = random() * Math.PI;
            rings.forEach(([distance, height], ring) => {
                for (let j = 0; j < 15; j++) {
                    const angle = j * Math.PI * 2 / 15;
                    const tx = Math.cos(angle) * distance * radius * shape[j];
                    const tz = Math.sin(angle) * distance * radius * skew * shape[j];
                    const y = height * (ring === 1 || ring === 2 ? 0.55 + random() * 0.58 : 1);
                    vertices.push(x + tx * Math.cos(tilt) - tz * Math.sin(tilt), y, z + tx * Math.sin(tilt) + tz * Math.cos(tilt));
                    color.set(palette[ring]).multiplyScalar(0.84 + random() * 0.23);
                    colors.push(color.r, color.g, color.b);
                    if (ring < 4) {
                        const a = origin + ring * 15 + j;
                        const b = origin + ring * 15 + (j + 1) % 15;
                        indices.push(a, a + 15, b, b, a + 15, b + 15);
                    }
                }
            });
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        g.setIndex(indices);
        g.computeVertexNormals();
        return g;
    }, []);
    return <mesh geometry={geometry} receiveShadow><meshStandardMaterial vertexColors roughness={0.96} flatShading side={THREE.DoubleSide} /></mesh>;
}

const trenchPath = (x: number) => Math.sin(x * 0.13) * 2.6 + Math.sin(x * 0.31) * 1.12;

function Revetment({ z }: { z: number }) {
    const { earth, timbers, bags } = useMemo(() => {
        const random = mulberry32(z > 0 ? 41 : 38);
        const earth: Placement[] = [];
        const timbers: Placement[] = [];
        const bags: Placement[] = [];
        for (let x = -98; x < 98; x += 1.55) {
            const offset = z + trenchPath(x);
            const angle = -Math.atan((trenchPath(x + 0.1) - trenchPath(x)) * 10);
            earth.push({ at: [x, 0.074, offset], size: [1.87, 0.12, 3.1], rotation: [0, angle, 0], color: '#3c332e' });
            timbers.push({ at: [x, 0.146, offset], size: [0.17, 0.05, 1.92], rotation: [0, angle, 0], color: '#695744' });
            for (const side of [-1, 1]) {
                const wall = offset + side * 1.35;
                const y = 0.74 + random() * 0.39;
                earth.push({ at: [x, 0.45, offset + side * 2.37], size: [1.99, 0.89, 2.65], rotation: [side * -0.33, angle, 0], color: '#705845' });
                timbers.push({ at: [x, y / 2 + 0.1, wall], size: [0.13, y, 0.13], rotation: [side * 0.12, angle, 0.04], color: '#94775a' });
                for (let row = 0; row < 3; row++) {
                    timbers.push({ at: [x, 0.27 + row * 0.26, wall + side * 0.15], size: [1.86, 0.2, 0.15], rotation: [0, angle, 0], color: ['#6d563f', '#795d45', '#86684d'][row] });
                }
                bags.push({ at: [x, y + 0.12, wall + side * 0.57], size: [0.68, 1.0 + random() * 0.47, 0.67],
                    rotation: [0, angle, Math.PI / 2 + (random() - 0.5) * 0.24], color: ['#a88c67', '#957854', '#ad9771'][Math.floor(random() * 3)] });
                if (random() > 0.32) bags.push({ at: [x + 0.62, y + 0.43, wall + side * 0.83], size: [0.62, 1.11, 0.61],
                    rotation: [0, angle, Math.PI / 2 + (random() - 0.5) * 0.25], color: '#ac9471' });
            }
        }
        return { earth, timbers, bags };
    }, [z]);
    return <><Batch items={earth} shadow /><Batch items={timbers} shadow /><Batch items={bags} shape="bag" shadow /></>;
}

function Entanglements({ z }: { z: number }) {
    const { wire, stakes } = useMemo(() => {
        const positions: number[] = [];
        const stakes: Placement[] = [];
        for (let x = -95; x < 94; x += 3.65) {
            const zz = z + Math.sin(x * 0.2) * 0.45;
            for (const side of [-1, 1]) {
                stakes.push({ at: [x, 0.79, zz + side * 0.52], size: [0.15, 1.72, 0.15],
                    rotation: [side * 0.33, 0.1, Math.sin(x) * 0.17], color: '#61584a' });
                for (const height of [0.46, 0.79, 1.33]) {
                    positions.push(x, height, zz + side * 0.32, x + 1.83, height - 0.1, zz + side * 0.32);
                    positions.push(x + 1.83, height - 0.1, zz + side * 0.32, x + 3.65, height, zz + side * 0.32);
                }
                positions.push(x, 1.43, zz + side * 0.52, x + 3.65, 0.43, zz - side * 0.52);
            }
            for (let i = 1; i <= 3; i++) {
                const bx = x + i * 0.9;
                positions.push(bx - 0.12, 1.12, zz + 0.3, bx + 0.16, 1.47, zz + 0.33);
            }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        return { wire: geometry, stakes };
    }, [z]);
    return (
        <>
            <lineSegments geometry={wire}><lineBasicMaterial color="#746c5d" /></lineSegments>
            <Batch items={stakes} shadow />
        </>
    );
}

function SplinteredWood() {
    const trees = useMemo(() => {
        const random = mulberry32(287);
        const branches: Placement[] = [];
        const palette = ['#4d4137', '#605045', '#796354'];
        for (let i = 0; i < 34; i++) {
            const x = (random() - 0.5) * 219;
            const z = (random() - 0.5) * 145;
            if (Math.abs(x) < 13 || Math.abs(Math.abs(z) - 51) < 4) continue;
            const h = 1.3 + random() * 7;
            const lean = (random() - 0.5) * 0.46;
            branches.push({ at: [x, h / 2, z], size: [0.35 + h * 0.075, h, 0.52], color: palette[i % 3], rotation: [0.22, 0, lean] });
            for (let j = 0; j < 3 + i % 3; j++) {
                const side = j % 2 ? -1 : 1;
                branches.push({ at: [x + side * j * 0.37 - h * lean * 0.34, h * (0.60 + 0.08 * j), z], size: [0.16, h * (0.24 + random() * 0.25), 0.20],
                    color: palette[(i + j) % 3], rotation: [0.55 - random(), random() * 2, side * -0.83] });
            }
        }
        return branches;
    }, []);
    return <Batch items={trees} shape="trunk" shadow />;
}

const landshipProfile: [number, number][] = [[-4, 0.68], [-3.25, 0.15], [2.34, 0.15], [4.17, 1.21], [3.68, 2.92], [-3.34, 2.39]];

function Landship({ at, facing = 0, scale = 1, rolling = false }: { at: Vec3; facing?: number; scale?: number; rolling?: boolean }) {
    const root = useRef<THREE.Group>(null);
    const { geometry, shoes } = useMemo(() => {
        const shape = new THREE.Shape(landshipProfile.map(([x, y]) => new THREE.Vector2(x, y)));
        const detail: Placement[] = [];
        for (let i = 0; i < landshipProfile.length; i++) {
            const [x, y] = landshipProfile[i];
            const [nextX, nextY] = landshipProfile[(i + 1) % landshipProfile.length];
            const len = Math.hypot(nextX - x, nextY - y);
            const count = Math.ceil(len / 0.28);
            for (const side of [-1, 1]) {
                for (let j = 0; j < count; j++) {
                    detail.push({ at: [x + (nextX - x) * (j + 0.5) / count, y + (nextY - y) * (j + 0.5) / count, side * 1.5],
                        size: [len / count - 0.025, 0.14, 1.03], rotation: [0, 0, Math.atan2(nextY - y, nextX - x)], color: j % 4 ? '#4d4b40' : '#716454' });
                }
            }
        }
        const g = new THREE.ExtrudeGeometry(shape, { depth: 0.88, bevelEnabled: false });
        g.translate(0, 0, -0.44);
        return { geometry: g, shoes: detail };
    }, []);
    useFrame(({ clock }, delta) => {
        if (!rolling || !root.current) return;
        root.current.position.x += Math.sin(facing + Math.PI / 2) * Math.min(delta, 0.09) * 0.8;
        root.current.position.z += Math.cos(facing + Math.PI / 2) * Math.min(delta, 0.09) * 0.8;
        root.current.rotation.z = Math.sin(clock.elapsedTime * 3) * 0.025;
    });
    return (
        <group ref={root} position={at} rotation={[0, facing, 0]} scale={scale}>
            <Box at={[-0.25, 1.48, 0]} size={[6.5, 1.97, 2.2]} color="#7c7351" shadow />
            <Box at={[2.3, 2.37, 0]} size={[1.26, 0.72, 1.77]} color="#8a7c5b" shadow />
            <Box at={[2.97, 2.58, 0]} size={[0.09, 0.13, 1.24]} color="#302d28" />
            {[-1, 1].map((side) => (
                <group key={side}>
                    <mesh geometry={geometry} position={[0, 0, side * 1.5]} castShadow receiveShadow>
                        <meshStandardMaterial color="#827653" roughness={0.85} />
                    </mesh>
                    <Box at={[0.33, 1.36, side * 2.03]} size={[2.05, 1.11, 0.55]} color="#736b51" shadow />
                    <Box at={[1.48, 1.47, side * 2.17]} size={[1.16, 0.139, 0.17]} color="#514839" />
                </group>
            ))}
            <Batch items={shoes} shadow />
        </group>
    );
}

function ObservationBalloon() {
    const float = useRef<THREE.Group>(null);
    const tether = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (!float.current || !tether.current) return;
        const drift = Math.sin(clock.elapsedTime * 0.39) * 0.91;
        float.current.rotation.z = drift * 0.028;
        float.current.position.x = drift;
        tether.current.position.x = drift * 0.5;
        tether.current.rotation.z = -drift / 20;
    });
    return (
        <group position={[22, 0, -11]}>
            <mesh ref={tether} position={[0, 9.7, 0]}>
                <cylinderGeometry args={[0.043, 0.048, 19.4, 5]} />
                <meshStandardMaterial color="#777269" roughness={0.84} />
            </mesh>
            <group ref={float}>
                <mesh position={[0, 23.9, 0]} scale={[6.9, 2.95, 3.15]} rotation={[0, 0, 0.14]} castShadow>
                    <sphereGeometry args={[1, 24, 16]} />
                    <meshStandardMaterial color="#bca98b" roughness={0.87} />
                </mesh>
                {[-0.8, -0.42, 0, 0.42, 0.8].map((x) => (
                    <mesh key={x} position={[x * 6.8, 23.9 + x * 0.95, 0]} scale={[1, Math.sqrt(1 - x * x) * 0.95, Math.sqrt(1 - x * x)]} rotation={[0, Math.PI / 2, 0]}>
                        <torusGeometry args={[3.15, 0.037, 4, 18]} />
                        <meshStandardMaterial color="#94876e" roughness={0.88} />
                    </mesh>
                ))}
                <mesh position={[5.15, 22, 0.06]} scale={[1.75, 1.74, 1.0]} rotation={[0, 0, -0.28]}>
                    <sphereGeometry args={[1, 12, 8]} />
                    <meshStandardMaterial color="#a99577" roughness={0.87} />
                </mesh>
                <Box at={[-1, 18.92, 0]} size={[1.81, 0.7, 0.92]} color="#80664e" />
                <Box at={[-1, 19.31, 0]} size={[1.94, 0.1, 1.0]} color="#b09871" />
                <Batch items={[-1, 1].flatMap((side): Placement[] => [
                    { at: [-1 + side * 1.15, 20.72, 0.36], size: [0.04, 3.0, 0.04], rotation: [0, 0, -side * 0.32], color: '#6e6255' },
                    { at: [-1 + side * 1.15, 20.72, -0.36], size: [0.04, 3.0, 0.04], rotation: [0, 0, -side * 0.32], color: '#6e6255' },
                ])} />
            </group>
        </group>
    );
}

function Biplane({ radius, phase, color }: { radius: number; phase: number; color: string }) {
    const plane = useRef<THREE.Group>(null);
    const prop = useRef<THREE.Mesh>(null);
    useFrame(({ clock }, delta) => {
        if (!plane.current || !prop.current) return;
        const a = clock.elapsedTime * 0.27 + phase;
        plane.current.position.set(Math.sin(a) * radius, 17 + Math.sin(a * 2) * 3 + radius * 0.05, Math.cos(a) * radius - 7);
        plane.current.rotation.set(0.05, Math.PI / 2 + a, -0.32);
        prop.current.rotation.z += delta * 25;
    });
    return (
        <group ref={plane}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.87, 1, 0.8]}>
                <cylinderGeometry args={[0.19, 0.51, 5.2, 10]} />
                <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
            <Batch items={[
                { at: [0, 0.99, 0.24], size: [7.75, 0.14, 1.48], color },
                { at: [0, -0.38, 0.18], size: [7.2, 0.14, 1.39], color },
                { at: [0, 0.10, -2.36], size: [2.1, 0.12, 0.8], color },
                { at: [0, 0.39, -2.39], size: [0.13, 0.84, 0.77], color },
                { at: [0, 0.41, 0.24], size: [0.52, 0.12, 0.79], color: '#38302c' },
                ...[-2.7, -1.4, 1.4, 2.7].flatMap((x): Placement[] => [
                    { at: [x, 0.31, 0.68], size: [0.08, 1.42, 0.08], color: '#a29071' },
                    { at: [x, 0.31, -0.28], size: [0.08, 1.42, 0.08], color: '#a29071' },
                ]),
            ]} />
            <mesh ref={prop} position={[0, 0, 2.68]}>
                <boxGeometry args={[2.05, 0.16, 0.08]} />
                <meshStandardMaterial color="#5b4536" roughness={0.73} />
            </mesh>
        </group>
    );
}

const smokeSources: Vec3[] = [[-35, 0, 32], [35, 0, 12], [-18, 0, -31], [39, 0, -41], [-53, 0, -46], [13, 0, -16]];

function Smoke({ quiet }: { quiet: boolean }) {
    const material = useRef<THREE.ShaderMaterial>(null);
    const geometry = useMemo(() => {
        const offsets = smokeSources.flatMap((source) => Array.from({ length: 8 }, () => source)).flat();
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(offsets, 3));
        g.setAttribute('phase', new THREE.Float32BufferAttribute(offsets.filter((_, i) => i % 3 === 0).map((_, i) => (i % 8) / 8 + Math.floor(i / 8) * 0.037), 1));
        return g;
    }, []);
    useFrame(({ clock }) => { if (material.current) material.current.uniforms.time.value = clock.elapsedTime; });
    return (
        <points geometry={geometry} frustumCulled={false}>
            <shaderMaterial ref={material} transparent depthWrite={false} uniforms={{ time: { value: 0 }, opacity: { value: quiet ? 0.085 : 0.19 } }}
                vertexShader={`
uniform float time;
attribute float phase;
varying float fade;
void main() {
    float life = fract(phase + time * 0.075);
    vec3 pos = position + vec3(life * 19.0, 1.0 + life * 15.0, sin(life * 7.0 + phase * 31.0) * 1.6);
    vec4 view = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp((285.0 + life * 390.0) / max(4.0, -view.z), 4.0, 116.0);
    fade = sin(life * 3.14159);
}`}
                fragmentShader={`
uniform float opacity;
varying float fade;
void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float edge = length(p) + sin(p.y * 9.0 + p.x * 7.0) * 0.11 + sin(p.y * 17.0 - p.x * 14.0) * 0.055;
    gl_FragColor = vec4(0.28, 0.275, 0.255, fade * opacity * (1.0 - smoothstep(0.22, 1.04, edge)));
    #include <colorspace_fragment>
}`} />
        </points>
    );
}

function StandDown({ peace1918, visible }: { peace1918: boolean; visible: boolean }) {
    const flag = useRef<THREE.Group>(null);
    useFrame(({ clock }, delta) => {
        if (!flag.current) return;
        flag.current.scale.y = THREE.MathUtils.damp(flag.current.scale.y, visible ? 1 : 0.18, 2.6, delta);
        const flutter = Math.sin(clock.elapsedTime * 3) * 0.15;
        flag.current.rotation.y = flutter;
    });
    return (
        <group position={[0, 0.1, 47]}>
            <DispatchTable at={[0, 0, 0]} papers={5} width={4.5} />
            <PeriodFigure at={[-1.7, 0, -1.48]} wardrobe="soldier" coat="#74694e" scale={1.37} pose={visible ? 'reach' : 'stand'} facing={0.46} />
            <PeriodFigure at={[1.4, 0, -1.53]} wardrobe="soldier" coat={peace1918 ? '#687259' : '#576c74'} scale={1.42} pose="lean" facing={-0.38} />
            <group ref={flag} position={[3.05, 0, -0.2]} scale={[1, 0.18, 1]}>
                <Box at={[0, 2.6, 0]} size={[0.093, 5.2, 0.092]} color="#7a6850" />
                <mesh position={[0.74, 4.48, 0]} rotation={[0.07, 0.31, 0.12]} castShadow>
                    <planeGeometry args={[1.5, 0.89]} />
                    <meshStandardMaterial color="#e0d9c8" roughness={0.87} side={THREE.DoubleSide} />
                </mesh>
            </group>
        </group>
    );
}

export function FrontSet() {
    const beat = useExperience((s) => s.beatId);
    const index = useExperience((s) => s.narrationIndex);
    const ending = useExperience((s) => s.ending?.id);
    const peace1918 = beat === 'peace-1918' || beat === 'ending' && ending === 'negotiated-peace-1918';
    const peace = peace1918 || beat === 'stalemate' || beat === 'ending' && ending === 'negotiated-peace';
    const attack = beat === 'hundred-days';
    const quiet = peace && (index > 0 || beat === 'ending');
    const race = beat === 'race-to-the-sea';
    return (
        <group>
            <Surface at={[0, 0.048, 0]} size={[272, 183]} kind="mud" tile={28} softEdge />
            <Surface at={[-51, 0.06, 14]} size={[5.8, 41]} kind="gravel" tile={10} softEdge />
            <Surface at={[20, 0.061, -67]} size={[56, 8.2]} kind="gravel" tile={10} softEdge />
            <Revetment z={52} />
            <Revetment z={-52} />
            <Entanglements z={36} />
            <Entanglements z={-36} />
            <CraterField />
            <SplinteredWood />
            {!race && <Landship at={[-17, 0.06, attack ? -50 : -62]} facing={attack ? -Math.PI / 2 : -0.37} scale={1.03} rolling={attack} />}
            {!race && <Landship at={[12.5, 0.06, -65]} facing={attack ? -Math.PI / 2 : -0.2} scale={0.91} rolling={attack} />}
            {attack && <Landship at={[-27, 0.06, -63]} facing={-Math.PI / 2} scale={0.89} rolling />}
            {!race && !quiet && <ObservationBalloon />}
            {!quiet && <Biplane radius={54} phase={-1.1} color="#8d5346" />}
            {!quiet && !race && <Biplane radius={75} phase={1.1} color="#a29571" />}
            {(!attack || index < 2) && <Flag position={[0, 0.1, 59.2]} kind="german-empire" height={6.8} size={0.62} />}
            {attack && index >= 2 && <Flag position={[-2, 0.1, 53]} kind="france" height={7.2} size={0.65} />}
            <Flag position={[-23, 0.1, -63]} kind="uk" height={7.1} size={0.67} />
            <Flag position={[25, 0.1, -56]} kind="france" height={7.2} size={0.61} />
            {peace && <StandDown peace1918={peace1918} visible={quiet} />}
            {beat === 'explore-front' && (
                <>
                    <DispatchTable at={[0, 0.11, 59]} papers={4} width={4.35} />
                    <PeriodFigure at={[1.1, 0.13, 57.1]} wardrobe="soldier" coat="#6d715a" scale={1.51} pose="reach" facing={0.33} />
                </>
            )}
            <Smoke quiet={quiet} />
            <hemisphereLight args={[quiet ? '#e0d2b3' : '#d4d9d7', '#6b5145', quiet ? 0.88 : 0.58]} />
        </group>
    );
}
