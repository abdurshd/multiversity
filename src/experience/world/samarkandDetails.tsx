import { LikenessHeadpiece } from './likeness/Headpiece';
import { LikenessHead } from './likeness/Head';
import { useLikeness } from './likeness/useLikeness';
/** Hand-built, chapter-local set dressing. Static props are merged by finish so
 * hundreds of architectural details cost only a handful of draw calls. */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mosaicTexture } from './textures';
import { mulberry32 } from './parts';

const FINISHES = {
    stone: '#c5af87', ivory: '#eee0be', tile: '#257f86', wood: '#513b29',
    brass: '#ba904b', terracotta: '#a9623c', leaves: '#3f6250',
    wine: '#903e44', linen: '#d2b480', glow: '#ffc578',
};
type Finish = keyof typeof FINISHES;
type V3 = [number, number, number];

function makeDetails() {
    const parts: Record<Finish, THREE.BufferGeometry[]> = {
        stone: [], ivory: [], tile: [], wood: [], brass: [], terracotta: [],
        leaves: [], wine: [], linen: [], glow: [],
    };
    const put = (finish: Finish, geometry: THREE.BufferGeometry, position: V3, rotation: V3 = [0, 0, 0]) => {
        const matrix = new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(1, 1, 1));
        const g = geometry.index ? geometry.toNonIndexed() : geometry;
        g.applyMatrix4(matrix);
        parts[finish].push(g);
        if (g !== geometry) geometry.dispose();
    };
    const box = (f: Finish, size: V3, p: V3, r?: V3) => put(f, new THREE.BoxGeometry(...size), p, r);
    const column = (f: Finish, radius: number, height: number, p: V3) => put(f, new THREE.CylinderGeometry(radius, radius * 1.1, height, 8), p);

    // Rills and pale stone coping establish a readable cross-axis in the square.
    for (const x of [-0.85, 0.85]) box('ivory', [0.3, 0.38, 17], [x, 0.24, -9]);
    box('tile', [1.4, 0.13, 17], [0, 0.15, -9]);
    for (const side of [-1, 1]) {
        for (const z of [1.15, 2.85]) box('ivory', [15, 0.38, 0.3], [side * 11, 0.24, z]);
        box('tile', [15, 0.13, 1.4], [side * 11, 0.15, 2]);
        // Narrow footbridges keep the promenade visually walkable.
        box('stone', [2, 0.22, 2.1], [side * 10, 0.43, 2]);
        for (const dz of [-0.91, 0.91]) box('ivory', [1.9, 0.29, 0.19], [side * 10, 0.35, 2 + dz]);
        for (const dx of [-0.79, 0.79]) box('brass', [0.1, 0.045, 2.05], [side * 10 + dx, 0.55, 2]);
        for (const z of [-1, 5]) {
            box('stone', [3.8, 0.5, 0.65], [side * 15, 0.75, z]);
            for (const dx of [-1.25, 1.25]) {
                box('stone', [0.45, 0.65, 0.6], [side * 15 + dx, 0.32, z]);
                box('ivory', [0.59, 0.13, 0.72], [side * 15 + dx, 0.12, z]);
            }
            box('ivory', [3.89, 0.16, 0.74], [side * 15, 0.91, z]);
        }
    }
    box('stone', [2.2, 0.22, 2], [0, 0.56, -10]);

    // Eight-point mosaic medallions: two layered diamonds, not printed decals.
    for (const [x, z] of [[-10, -10], [10, -10], [-10, 12], [10, 12]]) {
        box('ivory', [4.4, 0.06, 4.4], [x, 0.09, z], [0, Math.PI / 4, 0]);
        box('tile', [3.7, 0.06, 3.7], [x, 0.13, z]);
        box('tile', [3.7, 0.06, 3.7], [x, 0.14, z], [0, Math.PI / 4, 0]);
        box('ivory', [1.7, 0.06, 1.7], [x, 0.18, z], [0, Math.PI / 4, 0]);
        box('brass', [0.7, 0.06, 0.7], [x, 0.22, z]);
    }

    // Clipped cypress gardens frame, rather than conceal, the three monuments.
    for (const x of [-22, 22]) {
        for (const z of [-17, -6, 13]) {
            box('stone', [3.6, 0.5, 3.6], [x, 0.25, z]);
            box('tile', [3.25, 0.14, 3.25], [x, 0.54, z]);
            column('wood', 0.19, 2.1, [x, 1.3, z]);
            for (let i = 0; i < 5; i++) {
                const crown = new THREE.IcosahedronGeometry(1, 1).scale(1.31 - i * 0.18, 2.01 - i * 0.22, 1.14 - i * 0.14);
                put('leaves', crown, [x + Math.sin(z + i) * 0.19, 2.85 + i * 1.08, z + Math.cos(i + x) * 0.25], [0.05, i, 0.12]);
            }
            for (const dx of [-1, 1]) {
                put('leaves', new THREE.IcosahedronGeometry(0.6, 0), [x + dx, 0.9, z + 0.75]);
            }
        }
    }

    // Brass lanterns read as warm emissive points at dusk without extra lights.
    for (const [x, z] of [[-7, -21], [7, -21], [-19, 18], [19, 18], [-5, 43], [23, 43], [-3, 56], [25, 56]]) {
        column('stone', 0.4, 0.5, [x, 0.25, z]);
        column('wood', 0.12, 3.2, [x, 1.8, z]);
        column('brass', 0.35, 0.12, [x, 3.2, z]);
        column('glow', 0.22, 0.65, [x, 3.55, z]);
        put('brass', new THREE.ConeGeometry(0.42, 0.38, 6), [x, 4.05, z]);
        for (let i = 0; i < 4; i++) {
            const a = i * Math.PI / 2;
            column('brass', 0.035, 0.8, [x + Math.cos(a) * 0.25, 3.6, z + Math.sin(a) * 0.25]);
        }
    }

    // Merchant rest area just beyond the existing bazaar; drooping textile roofs,
    // patterned borders and pottery provide recognizable human-scale silhouettes.
    for (const [x, z, color] of [[-18, 39, 'wine'], [0, 40, 'linen']] as const) {
        const fabric = new THREE.PlaneGeometry(7, 5, 12, 6);
        fabric.rotateX(-Math.PI / 2);
        const p = fabric.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const sag = 0.48 * (1 - Math.pow(p.getX(i) / 3.5, 2));
            p.setY(i, -sag + 0.12 * Math.cos(p.getZ(i) * 2));
        }
        fabric.computeVertexNormals();
        put(color, fabric, [x, 4.4, z]);
        for (const dx of [-3.3, 3.3]) for (const dz of [-2.3, 2.3]) column('wood', 0.11, 4.6, [x + dx, 2.3, z + dz]);
        box('wine', [5.8, 0.07, 3.6], [x, 0.1, z]);
        for (const dz of [-1.55, 1.55]) box('linen', [5.4, 0.02, 0.12], [x, 0.15, z + dz]);
        box('wood', [2.8, 0.22, 1.5], [x, 0.7, z]);
        box(color, [1.02, 0.045, 1.6], [x - 0.58, 0.83, z]);
        box(color, [1.02, 0.41, 0.045], [x - 0.58, 0.63, z + 0.8]);
        for (const dx of [-1.01, -0.16]) box('brass', [0.048, 0.43, 0.048], [x + dx, 0.64, z + 0.823]);
        for (let i = 0; i < 4; i++) {
            const bowlX = x + 0.15 + 0.26 * i;
            put(i % 2 ? 'tile' : 'terracotta', new THREE.TorusGeometry(0.16, 0.05, 5, 10),
                [bowlX, 0.92, z - 0.25 + 0.13 * (i % 2)], [Math.PI / 2, 0, 0]);
        }
        for (const dx of [-1, 1]) box('wood', [0.18, 0.7, 1.1], [x + dx, 0.35, z]);
        for (let i = 0; i < 3; i++) {
            const px = x + 2.2 + (i % 2) * 0.75;
            const pz = z - 0.7 + Math.floor(i / 2) * 0.9;
            put('terracotta', new THREE.SphereGeometry(0.46, 10, 7), [px, 0.6, pz]);
            column('terracotta', 0.23 + i * 0.02, 0.37, [px, 1, pz]);
            column('wood', 0.2, 0.021, [px, 1.19, pz]);
            put('terracotta', new THREE.TorusGeometry(0.23 + i * 0.02, 0.045, 5, 13), [px, 1.21, pz], [Math.PI / 2, 0, 0]);
        }
    }
    return (Object.keys(parts) as Finish[]).map(finish => {
        const geometry = mergeGeometries(parts[finish]);
        parts[finish].forEach(g => g.dispose());
        return { finish, geometry: geometry! };
    });
}

function RillWater({ dusk }: { dusk: boolean }) {
    const material = useRef<THREE.ShaderMaterial>(null);
    const geometry = useMemo(() => {
        const pool = new THREE.CircleGeometry(3.08, 48).rotateX(-Math.PI / 2).translate(0, 0.445, 2);
        const shapes = [pool, new THREE.PlaneGeometry(1.4, 17).rotateX(-Math.PI / 2).translate(0, 0.32, -9), ...[-1, 1].map(side => new THREE.PlaneGeometry(15, 1.4).rotateX(-Math.PI / 2).translate(side * 11, 0.32, 2))];
        const merged = mergeGeometries(shapes);
        shapes.forEach(g => g.dispose());
        return merged!;
    }, []);
    const uniforms = useMemo(() => ({ time: { value: 0 }, deep: { value: new THREE.Color(dusk ? '#193f51' : '#246a76') }, sky: { value: new THREE.Color(dusk ? '#ae886d' : '#b6dbcf') } }), [dusk]);
    useFrame((_, dt) => { if (material.current) material.current.uniforms.time.value += Math.min(dt, 0.05); });
    return <mesh geometry={geometry}>
        <shaderMaterial ref={material} uniforms={uniforms} vertexShader={`
            varying vec3 vPosition;
            void main() { vPosition = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `} fragmentShader={`
            uniform float time;
            uniform vec3 deep;
            uniform vec3 sky;
            varying vec3 vPosition;
            void main() {
                float ripple = sin(length(vPosition.xz - vec2(0.0, 2.0)) * 11.0 - time * 1.6);
                float wave = sin(vPosition.x * 3.2 + vPosition.z * 4.1 + time * 0.7);
                float sheen = smoothstep(0.72, 1.0, ripple * wave) * 0.38;
                gl_FragColor = vec4(mix(deep, sky, 0.2 + sheen), 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `} />
    </mesh>;
}

export function SamarkandDetails({ dusk }: { dusk: boolean }) {
    const batches = useMemo(makeDetails, []);
    const tile = useMemo(() => mosaicTexture([2, 2], 1404), []);
    return <group>
        {batches.map(({ finish, geometry }) => <mesh key={finish} geometry={geometry} castShadow receiveShadow>
            <meshStandardMaterial color={FINISHES[finish]} map={finish === 'tile' ? tile : null}
                roughness={finish === 'brass' ? 0.4 : 0.87} metalness={finish === 'brass' ? 0.55 : 0}
                side={finish === 'wine' || finish === 'linen' ? THREE.DoubleSide : THREE.FrontSide}
                emissive={finish === 'glow' ? '#ffb354' : '#000000'} emissiveIntensity={finish === 'glow' ? (dusk ? 2 : 0.2) : 0} />
        </mesh>)}
        <RillWater dusk={dusk} />
    </group>;
}

/** Bake the small, opaque pieces of a set into one vertex-colored mesh. */
class SetPieces {
    private pieces: THREE.BufferGeometry[] = [];

    add(color: string, source: THREE.BufferGeometry, position: V3, rotation: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
        const g = source.index ? source.toNonIndexed() : source;
        if (g !== source) source.dispose();
        const matrix = new THREE.Matrix4().compose(
            new THREE.Vector3(...position),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
            new THREE.Vector3(...scale),
        );
        g.applyMatrix4(matrix);
        const tint = new THREE.Color(color);
        const colors = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.pieces.push(g);
    }

    box(color: string, size: V3, p: V3, r?: V3) {
        this.add(color, new THREE.BoxGeometry(...size), p, r);
    }

    cylinder(color: string, top: number, base: number, height: number, p: V3, sides = 12) {
        this.add(color, new THREE.CylinderGeometry(top, base, height, sides), p);
    }

    orb(color: string, size: V3, p: V3, rotation?: V3) {
        this.add(color, new THREE.SphereGeometry(1, 12, 8), p, rotation, size);
    }

    rod(color: string, a: V3, b: V3, radius: number) {
        const start = new THREE.Vector3(...a);
        const end = new THREE.Vector3(...b);
        const axis = end.clone().sub(start);
        const center = start.lerp(end, 0.5);
        const rotation = new THREE.Euler().setFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize()),
        );
        this.add(color, new THREE.CylinderGeometry(radius, radius, axis.length(), 5), [center.x, center.y, center.z],
            [rotation.x, rotation.y, rotation.z]);
    }

    finish() {
        const geometry = mergeGeometries(this.pieces);
        this.pieces.forEach(piece => piece.dispose());
        if (!geometry) throw new Error('Unable to merge Timur set geometry');
        return geometry;
    }
}

export function TimurSet({ build, shadows = false }: { build: () => THREE.BufferGeometry; shadows?: boolean }) {
    const geometry = useMemo(build, [build]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    return <mesh geometry={geometry} castShadow={shadows} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.89} side={THREE.DoubleSide} />
    </mesh>;
}

export { SetPieces };

const brick = '#a28261';
const limestone = '#d2bb91';
const lapis = '#224a71';
const jade = '#2d807e';
const gold = '#c68f4b';
const walnut = '#50332a';

function panel(set: SetPieces, x: number, y: number, z: number, color: string) {
    set.box(limestone, [1.52, 2.32, 0.28], [x, y, z]);
    set.box('#564633', [1.18, 1.68, 0.31], [x, y - 0.15, z]);
    set.box(color, [0.59, 0.59, 0.33], [x, y + 0.73, z], [0, 0, Math.PI / 4]);
    for (const dx of [-0.37, 0, 0.37]) set.box(gold, [0.075, 1.53, 0.34], [x + dx, y - 0.16, z]);
    set.box(limestone, [1.62, 0.17, 0.62], [x, y - 1.17, z + 0.14]);
}

function skylineDome(set: SetPieces, radius: number, origin: V3, tall: boolean, color: string) {
    const [x, y, z] = origin;
    const drum = radius * 0.66;
    set.cylinder(limestone, radius * 0.91, radius * 0.96, drum, [x, y + drum / 2, z], 24);
    for (let i = 0; i < 20; i++) {
        const a = i * Math.PI / 10;
        const p: V3 = [x + Math.sin(a) * radius * 0.95, y + drum / 2, z + Math.cos(a) * radius * 0.95];
        set.box(lapis, [radius * 0.16, drum * 0.58, radius * 0.06], p, [0, a, 0]);
        set.box(gold, [radius * 0.035, drum * 0.52, radius * 0.07], p, [0, a, 0]);
    }
    const profile = [[0.87, 0], [0.98, 0.16], [1, 0.36], [0.88, 0.62], [0.65, 0.82], [0.35, 0.99], [0.12, 1.17], [0, 1.34]];
    const h = radius * (tall ? 1.36 : 0.86);
    const surface = new THREE.LatheGeometry(profile.map(([r, v]) => new THREE.Vector2(r * radius, v * h)), 48);
    const vertices = surface.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
        const angle = Math.atan2(vertices.getX(i), vertices.getZ(i));
        const rib = 1 + Math.cos(angle * 24) * (tall ? 0.033 : 0.014);
        vertices.setX(i, vertices.getX(i) * rib);
        vertices.setZ(i, vertices.getZ(i) * rib);
    }
    surface.computeVertexNormals();
    set.add(color, surface, [x, y + drum, z]);
    set.cylinder(gold, radius * 0.86, radius * 0.86, 0.15, [x, y + drum - 0.12, z], 32);
    set.cylinder(gold, 0.045, 0.11, 0.92, [x, y + drum + h * 1.34 + 0.35, z], 8);
    set.orb('#e1b86b', [0.18, 0.22, 0.18], [x, y + drum + h * 1.34 + 0.66, z]);
}

function makeNeighborhood() {
    const set = new SetPieces();
    const rand = mulberry32(1404);
    for (const [cx, cz] of [[-58, -35], [-62, 6], [-29, -65], [8, -66], [45, -27], [64, 20], [43, 53], [-28, 63], [8, 72], [-70, 34]]) {
        for (let i = 0; i < 9; i++) {
            const x = cx + (i % 3 - 1) * 7.7 + (rand() - 0.5) * 1.4;
            const z = cz + (Math.floor(i / 3) - 1) * 7.4;
            const h = 2.5 + rand() * 3;
            const color = ['#b78e64', '#cbad83', '#ae8264', '#c4a175'][i % 4];
            set.box(color, [5.9, h, 5.2], [x, h * 0.5, z]);
            set.box('#8e6a50', [6, 0.2, 5.3], [x, h + 0.1, z]);
            set.box(color, [6.05, 0.52, 0.24], [x, h + 0.34, z + 2.54]);
            set.box(walnut, [0.64, 1.15, 0.1], [x - 0.7, 0.59, z + 2.61]);
            set.box('#614b3d', [1.2, 0.65, 0.13], [x + 1.2, h - 0.94, z + 2.62]);
            set.box('#e0c39a', [1.4, 0.16, 0.32], [x + 1.2, h - 1.31, z + 2.73]);
            if (i % 3 === 0) {
                set.box('#ae896a', [0.23, 1.45, 7.0], [x + 3.2, 0.72, z + 1.9]);
                set.cylinder(jade, 0.28, 0.48, 0.7, [x - 1.9, h + 0.48, z - 1.8], 8);
            }
        }
    }
    return set.finish();
}

function makeLandmarkFacing() {
    const set = new SetPieces();
    const color = lapis;
        for (const side of [-1, 1]) {
            for (const x of [7.3, 9.45, 11.6]) {
                for (const y of [2.38, 5.78]) panel(set, side * x, y, 3.27, color);
            }
            set.box(color, [5.9, 0.55, 0.4], [side * 9.3, 8.67, 3.15]);
        }
    for (const x of [-5.35, 5.35]) {
        set.box(lapis, [0.58, 11.6, 0.24], [x, 6.8, 2.68]);
        for (let i = 0; i < 12; i++) set.box(i % 2 ? gold : jade, [0.28, 0.28, 0.27], [x, 2 + i * 0.85, 2.69], [0, 0, Math.PI / 4]);
    }
    for (let i = 0; i < 3; i++) set.box(limestone, [10 + i * 0.8, 0.19, 0.62], [0, 0.13 + i * 0.18, 4.33 - i * 0.58]);
    for (let i = -4; i <= 4; i++) panel(set, i * 2.65, 3.4, -11.57, jade);
    return set.finish();
}

function makeMosqueRelief() {
    const set = new SetPieces();
    for (const x of [-15.05, 15.05]) {
        for (const z of [-4, -8, -12, -16]) {
            set.box(limestone, [0.5, 8.6, 0.76], [x, 4.5, z - 1.8]);
            set.box(lapis, [0.25, 3.8, 1.76], [x, 5.7, z]);
            set.box(gold, [0.3, 0.13, 1.77], [x, 3.67, z]);
        }
    }
    for (const x of [-6.9, 6.9]) {
        set.box(jade, [0.48, 16.5, 0.25], [x, 9, 3.2]);
        for (let i = 0; i < 18; i++) set.box(i % 2 ? gold : lapis, [0.25, 0.25, 0.29], [x, 1.6 + i * 0.88, 3.34], [0, 0, Math.PI / 4]);
    }
    for (let i = 0; i < 3; i++) set.box(limestone, [13.2 - i * 0.7, 0.19, 1.35], [0, 0.13 + i * 0.18, 5.28 - i * 0.55]);
    return set.finish();
}

function makeTombCladding() {
    const set = new SetPieces();
    for (let i = 0; i < 8; i++) {
        const a = (i + 0.5) * Math.PI / 4;
        const x = Math.sin(a) * 6.67;
        const z = Math.cos(a) * 6.67;
        set.box(lapis, [3.68, 4.42, 0.17], [x, 4.58, z], [0, a, 0]);
        set.box(limestone, [3.4, 4.14, 0.19], [x, 4.58, z], [0, a, 0]);
        set.box(jade, [2.75, 3.54, 0.24], [x, 4.58, z], [0, a, 0]);
        set.box(gold, [1.45, 1.45, 0.29], [x, 4.56, z], [0, a, Math.PI / 4]);
    }
    skylineDome(set, 4.92, [0, 8.48, 0], true, '#327f93');
    return set.finish();
}

function makeCityGate() {
    const set = new SetPieces();
    for (const x of [-5.8, 5.8]) {
        set.cylinder(brick, 2.25, 3.07, 10.8, [x, 5.4, 0], 10);
        set.cylinder(limestone, 2.62, 2.37, 0.75, [x, 10.6, 0], 10);
        set.add(jade, new THREE.ConeGeometry(2.4, 2.9, 10), [x, 12.3, 0]);
        set.box(lapis, [0.64, 2.3, 0.28], [x, 7.2, 2.5]);
    }
    for (const x of [-3.48, 3.48]) {
        set.box(limestone, [1.2, 6.2, 8.6], [x, 3.12, -0.15]);
        set.box(walnut, [0.4, 4.7, 4.6], [x * 0.85, 2.36, -2.02]);
    }
    set.box(brick, [8, 3.2, 8.65], [0, 7.3, -0.15]);
    set.box(jade, [8.5, 0.48, 0.5], [0, 8.8, 4.24]);
    set.box(gold, [1.5, 1.5, 0.4], [0, 7.42, 4.27], [0, 0, Math.PI / 4]);
    return set.finish();
}

export function SamarkandLandmarks() {
    return <>
        <TimurSet build={makeNeighborhood} />
        <group position={[0, 0, -32]}><TimurSet build={makeLandmarkFacing} /></group>
        <group position={[-34, 0, 6]} rotation={[0, Math.PI / 2.4, 0]}><TimurSet build={makeLandmarkFacing} /></group>
        <group position={[34, 0, 6]} rotation={[0, -Math.PI / 2.4, 0]}><TimurSet build={makeLandmarkFacing} /></group>
        <group position={[52, 0, -52]} rotation={[0, -Math.PI / 4, 0]}><TimurSet build={makeMosqueRelief} /></group>
        <group position={[-48, 0, 42]} rotation={[0, Math.PI / 5, 0]}><TimurSet build={makeTombCladding} /></group>
        <group position={[0, 0, 95]}><TimurSet build={makeCityGate} /></group>
    </>;
}

export function BasinRim() {
    const build = useCallback(() => {
        const set = new SetPieces();
        set.cylinder(limestone, 3.61, 3.65, 0.31, [0, 0.17, 2], 16);
        set.add(jade, new THREE.CylinderGeometry(3.47, 3.47, 0.25, 16, 1, true), [0, 0.36, 2]);
        const rim = new THREE.RingGeometry(3.12, 3.62, 16);
        rim.rotateX(-Math.PI / 2);
        set.add('#e6cfaa', rim, [0, 0.56, 2]);
        for (let i = 0; i < 16; i++) {
            const a = i * Math.PI / 8;
            set.box(gold, [0.09, 0.07, 0.45], [Math.sin(a) * 3.38, 0.57, 2 + Math.cos(a) * 3.38], [0, a, 0]);
        }
        set.cylinder(limestone, 0.39, 0.71, 0.65, [0, 0.66, 2], 8);
        set.orb(jade, [0.5, 0.2, 0.5], [0, 1, 2]);
        return set.finish();
    }, []);
    return <TimurSet build={build} />;
}

function makeCourt() {
    const set = new SetPieces();
    set.box('#61504d', [12.8, 0.11, 10.1], [0, 0.06, 0]);
    set.box('#852f42', [12.1, 0.12, 9.4], [0, 0.09, 0]);
    for (const x of [-5.74, 5.74]) set.box(gold, [0.1, 0.022, 9], [x, 0.16, 0]);
    for (const z of [-4.45, 4.45]) {
        set.box(gold, [11.5, 0.022, 0.1], [0, 0.16, z]);
        for (let i = -5; i <= 5; i++) set.box('#dfb885', [0.36, 0.025, 0.36], [i, 0.168, z * 0.9], [0, Math.PI / 4, 0]);
    }
    set.box(walnut, [4.7, 0.2, 2.7], [0, 1.17, 0]);
    for (const x of [-1.9, 1.9]) for (const z of [-0.97, 0.97]) {
        set.box(walnut, [0.21, 1.08, 0.21], [x, 0.61, z]);
        set.box(gold, [0.235, 0.12, 0.235], [x, 0.94, z]);
    }
    for (const z of [-1.33, 1.33]) set.box(gold, [4.65, 0.06, 0.07], [0, 1.19, z]);
    set.box('#e4cc9c', [2.95, 0.03, 1.86], [-0.19, 1.3, 0.13]);
    set.rod(walnut, [-1.64, 1.34, -0.81], [-1.64, 1.34, 1.06], 0.085);
    set.rod(walnut, [1.28, 1.34, -0.81], [1.28, 1.34, 1.06], 0.085);
    const route: V3[] = [[-1.25, 1.322, 0.55], [-0.65, 1.322, 0.32], [-0.23, 1.322, 0.5], [0.2, 1.322, 0.02], [0.82, 1.322, -0.28]];
    route.slice(1).forEach((point, i) => set.rod('#ab5549', route[i], point, 0.022));
    for (const [x, , z] of route) set.cylinder(lapis, 0.065, 0.09, 0.04, [x, 1.34, z]);
    set.cylinder(gold, 0.24, 0.19, 0.16, [1.79, 1.35, -0.75]);
    set.cylinder(walnut, 0.17, 0.17, 0.035, [1.79, 1.446, -0.75]);
    set.rod('#d3b77d', [1.8, 1.32, 0.6], [1.46, 1.53, -0.1], 0.034);
    for (const x of [-5.5, 5.5]) {
        set.cylinder(walnut, 0.11, 0.16, 5.4, [x, 2.7, -3.9]);
        set.cylinder(gold, 0.23, 0.21, 0.13, [x, 5.38, -3.9]);
        set.orb(gold, [0.14, 0.31, 0.14], [x, 5.62, -3.9]);
        set.box('#652d3c', [1.38, 3.2, 0.04], [x, 3.43, -3.8]);
        set.box(gold, [0.77, 0.77, 0.055], [x, 3.69, -3.76], [0, 0, Math.PI / 4]);
        set.box('#652d3c', [0.54, 0.54, 0.058], [x, 3.69, -3.73], [0, 0, Math.PI / 4]);
    }
    return set.finish();
}

export function TimurCourt({ position }: { position: V3 }) {
    return <group position={position}>
        <TimurSet build={makeCourt} />
        <pointLight position={[0, 4.1, 4]} color="#ffd3a2" intensity={38} distance={22} decay={2} />
    </group>;
}

const outfits = {
    emir: { cloth: '#584334', trim: '#e4aa51' },
    prince: { cloth: '#253f65', trim: '#d6a258' },
    scholar: { cloth: '#514375', trim: '#65a49b' },
    rider: { cloth: '#71454b', trim: '#b89565' },
};

const courtCast = { emir: 'timur', prince: 'shahrukh', scholar: 'ulugh-beg', rider: 'pir-muhammad' } as const;
type Outfit = keyof typeof outfits;
type Gesture = 'command' | 'listen' | 'read' | 'rest';

function figureGeometry(outfit: Outfit, gesture: Gesture, skin: string) {
    const set = new SetPieces();
    const { cloth, trim } = outfits[outfit];
    const shoulders = outfit === 'emir' ? 0.46 : 0.39;
    for (const x of [-0.13, 0.13]) {
        set.orb('#302623', [0.11, 0.1, 0.17], [x, 0.14, 0.065]);
        set.rod('#514038', [x, 0.15, 0], [x, 0.69, 0], 0.095);
    }
    set.cylinder(cloth, 0.23, shoulders * 0.88, 0.9, [0, 0.63, 0], 12);
    set.cylinder(trim, shoulders * 0.86, shoulders * 0.88, 0.05, [0, 0.23, 0], 12);
    set.cylinder(cloth, shoulders, 0.22, 0.48, [0, 1.18, 0], 12);
    set.cylinder('#453228', 0.25, 0.265, 0.095, [0, 0.99, 0], 12);
    set.box(trim, [0.115, 0.082, 0.037], [0, 0.99, 0.258]);
    set.rod(trim, [-0.22, 1.36, 0.245], [0.15, 1.01, 0.23], 0.024);
    set.rod(trim, [0.21, 1.36, 0.245], [0, 1.18, 0.301], 0.02);
    set.cylinder(skin, .073, .084, .177, [0, 1.48, -.008], 12);
    if (outfit === 'rider') set.box('#b2946d', [0.39, 0.48, 0.18], [0, 1.1, -0.325]);
    for (const sign of [-1, 1]) {
        const shoulder: V3 = [sign * shoulders * 0.8, 1.38, 0];
        const raised = gesture === 'command' && sign === -1;
        const relaxed = gesture === 'rest' || (gesture === 'command' && !raised);
        const elbow: V3 = [sign * (raised ? 0.58 : 0.41), raised ? 1.24 : 1.06, raised ? 0.16 : 0.12];
        const hand: V3 = [sign * (raised ? 0.55 : relaxed ? 0.39 : 0.19), raised ? 1.61 : relaxed ? 0.81 : 1.03, relaxed ? 0.14 : 0.38];
        set.rod(cloth, shoulder, elbow, 0.115);
        set.orb(cloth, [0.115, 0.12, 0.115], elbow);
        set.rod(cloth, elbow, hand, 0.091);
        set.cylinder(trim, 0.084, 0.09, 0.06, [hand[0], hand[1] - 0.04, hand[2]]);
        set.orb(skin, [0.057, 0.084, 0.052], hand, [0.3, 0, sign * -0.26]);
    }
    if (gesture === 'read') {
        set.add('#d7bf94', new THREE.CylinderGeometry(0.052, 0.052, 0.52, 10), [0, 1.055, 0.39], [0, 0, Math.PI / 2]);
        set.box('#dec7a4', [0.44, 0.035, 0.27], [0, 1.04, 0.43], [0.38, 0, 0]);
    }
    return set.finish();
}

export function TimurFigure({ outfit, gesture, position, facing = 0, scale = 1, recline = false, attendant = false }: {
    outfit: Outfit; gesture: Gesture; position: V3; facing?: number; scale?: number; recline?: boolean; attendant?: boolean;
}) {
    const body = useRef<THREE.Group>(null);
    const head = useRef<THREE.Group>(null);
    const eyeline = useMemo(() => new THREE.Vector3(), []);
    const profile = useLikeness(attendant ? 'shah-malik' : courtCast[outfit]);
    const { skin } = profile;
    const build = useCallback(() => figureGeometry(outfit, gesture, skin), [outfit, gesture, skin]);
    useFrame(({ clock, camera }, delta) => {
        if (!body.current || !head.current || recline) return;
        const time = clock.elapsedTime + position[0];
        body.current.rotation.z = Math.sin(time * 1.45) * .022;
        body.current.worldToLocal(eyeline.copy(camera.position));
        const yaw = THREE.MathUtils.clamp(Math.atan2(eyeline.x, eyeline.z), -.31, .31);
        head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, yaw, 4, delta);
        head.current.rotation.x = (gesture === 'read' ? .105 : -.03) + Math.sin(time * 1.04) * .031;
    });
    return <group position={position} rotation={[0, facing, 0]} scale={scale}>
        <group ref={body} rotation={[recline ? -Math.PI * 0.45 : 0, 0, 0]}>
            <TimurSet build={build} />
            <group ref={head} position={[0, 1.705, .028]} scale={.435} rotation={[recline ? .48 : gesture === 'read' ? .12 : 0, recline ? .19 : 0, 0]}>
                <LikenessHead profile={profile} />
                {profile.headwear && <LikenessHeadpiece style={profile.headwear} accent={outfits[outfit].trim} hat={profile.headwearColor} />}
            </group>
        </group>
    </group>;
}

function makeOtrarShelter() {
    const set = new SetPieces();
    const stakes = [-5.7, 5.7];
    const felt = '#73685d';
    const edge = '#a28b71';
    const canvas = new THREE.BufferGeometry();
    canvas.setAttribute('position', new THREE.Float32BufferAttribute([
        -6, 0, 4, -6, 0, -7, 0, 5.4, -7, -6, 0, 4, 0, 5.4, -7, 0, 5.4, 4,
        6, 0, -7, 6, 0, 4, 0, 5.4, -7, 6, 0, 4, 0, 5.4, 4, 0, 5.4, -7,
        -6, 0, -7, 6, 0, -7, 0, 5.4, -7,
    ], 3));
    canvas.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(30), 2));
    canvas.computeVertexNormals();
    set.add(felt, canvas, [0, 0, 0]);
    set.rod(walnut, [0, 5.4, 4.13], [0, 5.4, -7], 0.13);
    for (const x of stakes) {
        for (const z of [4, 1.6, -1.1, -3.8, -6.7]) {
            set.rod(edge, [0, 5.42, z], [x * 1.056, 0.03, z], 0.058);
            set.rod('#777064', [x * 0.65, 1.8, z], [x * 1.36, 0.04, z + 1.3], 0.036);
        }
        set.rod('#665449', [x, 0.12, 4], [x, 0.12, -7], 0.115);
    }
    set.box('#7e4646', [7.8, 0.11, 7.1], [0, 0.06, -1.6]);
    set.box('#d1a17b', [7.5, 0.023, 6.8], [0, 0.127, -1.6]);
    set.box('#6b3c48', [7.24, 0.025, 6.5], [0, 0.143, -1.6]);
    set.box(walnut, [2.42, 0.35, 4.2], [0, 0.53, -0.4]);
    for (const x of [-1, 1]) for (const z of [-2.22, 1.38]) set.box(walnut, [0.16, 0.6, 0.17], [x, 0.32, z]);
    set.box('#c9b498', [2.22, 0.19, 3.96], [0, 0.79, -0.4]);
    set.orb('#ddd0bb', [0.88, 0.24, 0.47], [0, 0.99, -1.89]);
    set.orb('#7e4851', [1.07, 0.24, 1.23], [0, 0.96, 0.4]);
    set.box(gold, [1.86, 0.055, 0.11], [0, 1.178, 0.27]);
    set.box(walnut, [1.14, 0.6, 1], [-2.16, 0.31, -0.87]);
    set.cylinder(gold, 0.26, 0.15, 0.15, [-2.16, 0.69, -0.95]);
    set.cylinder('#4f756d', 0.21, 0.2, 0.02, [-2.16, 0.776, -0.95]);
    set.cylinder('#9c6c44', 0.13, 0.18, 0.38, [-2.47, 0.8, -0.53]);
    return set.finish();
}

export function OtrarShelter({ lastNight }: { lastNight: boolean }) {
    return <group>
        <TimurSet build={makeOtrarShelter} />
        <TimurFigure outfit="emir" gesture="rest" position={[0, lastNight ? 0.98 : 1.03, 0.62]} recline scale={1.42} />
        <TimurFigure outfit="rider" attendant gesture={lastNight ? 'rest' : 'listen'} position={[2.3, 0.11, -0.3]} facing={-0.8} scale={1.23} />
        <mesh position={[-2.76, 0.8, 1.18]}>
            <cylinderGeometry args={[0.11, 0.13, 0.28, 8]} />
            <meshStandardMaterial color="#d89a63" emissive="#ffab5c" emissiveIntensity={2} />
        </mesh>
        <pointLight position={[-2.6, 2.2, 2]} color="#ffb178" intensity={44} distance={14} decay={2} />
        <pointLight position={[2, 3, 2.8]} color="#a0bedf" intensity={14} distance={10} decay={2} />
    </group>;
}
