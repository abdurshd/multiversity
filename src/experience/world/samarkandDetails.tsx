import { TimurFigure } from './TimurFigure';
import { SetPieces, TimurSet } from './TimurSet';
export { SetPieces, TimurSet, TimurFigure };
/** Hand-built, chapter-local set dressing. Static props are merged by finish so
 * hundreds of architectural details cost only a handful of draw calls. */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Extra } from '../people/Figures';
import { mosaicTexture, rosette } from './textures';

const FINISHES = {
    stone: '#c5af87', ivory: '#eee0be', tile: '#257f86', wood: '#513b29',
    brass: '#ba904b', terracotta: '#a9623c', leaves: '#3f6250',
    wine: '#903e44', soil: '#6d5136', linen: '#d2b480', glow: '#ffc578',
};
type Finish = keyof typeof FINISHES;
type V3 = [number, number, number];

function makeDetails() {
    const parts: Record<Finish, THREE.BufferGeometry[]> = {
        stone: [], ivory: [], tile: [], wood: [], brass: [], terracotta: [],
        leaves: [], soil: [], wine: [], linen: [], glow: [],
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

    // Raised beds for the shade trees.
    for (const x of [-22, 22]) {
        for (const z of x < 0 ? [-15, -3] : [-10, 3]) {
            const at = x < 0 ? x + 1 + (z + 15) / 24 : x - 1 - (z + 10) / 26;
            box('stone', [3, 0.5, 3], [at, 0.25, z]);
            box('soil', [2.6, 0.14, 2.6], [at, 0.46, z]);
        }
    }

    // Brass lanterns read as warm emissive points at dusk without extra lights.
    for (const [x, z] of [[-7, -21], [7, -21], [-19, 18], [19, 18], [-5, 43], [23, 43], [-3, 56], [25, 56]]) {
        column('stone', 0.4, 0.5, [x, 0.25, z]);
        column('wood', 0.12, 3.2, [x, 1.8, z]);
        put('brass', new THREE.CylinderGeometry(0.42, 0.16, 0.34, 10, 1, true), [x, 3.5, z]);
        put('glow', new THREE.ConeGeometry(0.24, 0.62, 9), [x, 3.86, z]);
        for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3;
            box('brass', [0.05, 0.4, 0.05], [x + Math.cos(a) * 0.38, 3.66, z + Math.sin(a) * 0.38]);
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
    return (Object.keys(parts) as Finish[]).filter(finish => parts[finish].length).map(finish => {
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
                vec2 p = vPosition.xz;
                float ring = length(p - vec2(0.0, 2.0));
                float ripple = sin(ring * 9.0 - time * 2.2) * exp(-ring * 0.55);
                float a = sin(p.x * 5.1 + p.y * 1.7 + time * 0.9 + sin(p.y * 2.3 - time * 0.4) * 1.7);
                float b = sin(p.y * 6.3 - p.x * 2.9 - time * 0.7 + sin(p.x * 3.1 + time * 0.5) * 1.9);
                float sheen = 0.09 * a * b + 0.16 * ripple + 0.22 * smoothstep(0.82, 1.0, a * b);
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
                side={finish === 'wine' || finish === 'linen' || finish === 'brass' ? THREE.DoubleSide : THREE.FrontSide}
                emissive={finish === 'glow' ? '#ffb354' : '#000000'} emissiveIntensity={finish === 'glow' ? (dusk ? 2 : 0.2) : 0} />
        </mesh>)}
        <RillWater dusk={dusk} />
    </group>;
}

const limestone = '#d2bb91';
const lapis = '#224a71';
const jade = '#2d807e';
const gold = '#c68f4b';
const walnut = '#50332a';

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
        set.cylinder('#e6dcc6', 0.95, 0.3, 0.3, [0, 1.12, 2], 20);
        set.cylinder('#5b9ba0', 0.86, 0.86, 0.04, [0, 1.26, 2], 20);
        set.cylinder('#e6dcc6', 0.12, 0.17, 0.5, [0, 1.45, 2], 10);
        set.orb('#e6dcc6', [0.2, 0.16, 0.2], [0, 1.74, 2]);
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

function makeOtrarShelter() {
    const set = new SetPieces();
    const stakes = [-5.7, 5.7];
    const felt = '#655041';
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
    set.box('#6b5a4a', [11.7, .06, 10.9], [0, .03, -1.5]);
    set.box('#7e4646', [7.8, 0.11, 7.1], [0, 0.06, -1.6]);
    set.box('#d1a17b', [7.5, 0.023, 6.8], [0, 0.127, -1.6]);
    set.box('#6b3c48', [7.24, 0.025, 6.5], [0, 0.143, -1.6]);
    for(const side of [-1,1]){
        for(const z of [-5.5,-2.2,3.98]){
            const x=side*3.93;
            set.cylinder(walnut,.069,.096,1.81,[x,.905,z],10);
            set.cylinder(gold,.112,.116,.21,[x,1.62,z],10);
            set.rod(gold,[x,1.73,z],[side*2.85,2.77,z],.027);
            set.rod(gold,[side*2.85,2.77,z],[side*2.85,2.24,z],.02);
            set.cylinder('#d89543',.184,.176,.39,[side*2.85,2.05,z],8);
            set.cylinder(gold,.055,.214,.16,[side*2.85,2.32,z],8);
            set.cylinder('#694528',.215,.074,.15,[side*2.85,1.79,z],8);
        }
        for(let i=0;i<5;i++){
            const z=-5.66+i*.62;
            set.orb(i%2?'#9b5535':'#3e5a56',[.54,.224,.343],[side*3.13,.345,z]);
            set.rod(gold,[side*3.16,.52,z-.21],[side*3.16,.52,z+.21],.022);
        }
    }
    set.box(walnut, [2.42, 0.35, 4.2], [0, 0.53, -0.4]);
    for (const x of [-1, 1]) for (const z of [-2.22, 1.38]) set.box(walnut, [0.16, 0.6, 0.17], [x, 0.32, z]);
    set.box(walnut, [1.14, 0.6, 1], [-2.16, 0.31, -0.87]);
    set.cylinder(gold, 0.26, 0.15, 0.15, [-2.16, 0.69, -0.95]);
    set.cylinder('#4f756d', 0.21, 0.2, 0.02, [-2.16, 0.776, -0.95]);
    set.cylinder('#9c6c44', 0.13, 0.18, 0.38, [-2.47, 0.8, -0.53]);
    return set.finish();
}

const soft = (from: number, to: number, v: number) => THREE.MathUtils.smoothstep(v, from, to);

/** A quilt laid over the sleeper: it lies on chest, legs and feet and falls over the sides of the bed. */
function quilt(from: number, to: number, lift: number) {
    const g = new THREE.PlaneGeometry(1, 1, 72, 90), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) * 3.5, z = from + (.5 - p.getY(i)) * (to - from), side = Math.abs(u), edge = 1.2;
        // the body rises towards the head, the toes stand up at the foot
        const body = (.4 - .2 * soft(-.3, .6, z) + .2 * soft(.28, .56, z) * (1 - soft(.7, 1.02, z))) + Math.max(0, .62 - z) * .156;
        const over = (1 - soft(.6, 1.08, side)) * (1 - soft(.8, 1.22, z)), legs = .1 * soft(-.3, .2, z) * Math.exp(-(u * u) / .012);
        const crease = Math.sin(u * 7 + z * 3.1) * .014 + Math.sin(z * 9 - u * 5 + Math.sin(u * 4) * 1.6) * .013 + Math.sin(u * 17 + z * 6) * .006;
        const lying = .985 + lift + over * (body - legs) + crease * (1 + (1 - over));
        const x = Math.sign(u) * Math.min(side, edge + soft(edge, 1.75, side) * .09), hang = Math.max(0, side - edge), foot = Math.max(0, z - 1.62);
        p.setXYZ(i, x + (hang ? Math.sign(u) * Math.sin(z * 11) * .025 : 0), Math.max(.2, lying - hang * 1.05 - foot * 1.1), Math.min(z, 1.62 + soft(1.62, 2.2, z) * .08));
        uv.setXY(i, u * .52, z * .52);
    }
    g.computeVertexNormals();
    return g;
}

function Bedding() {
    const cover = useMemo(() => quilt(-.86, 2.1, 0), []), fold = useMemo(() => quilt(-.92, -.56, .024), []);
    const cloth = useMemo(() => {
        const map = rosette('#5d1f2e', '#23445a', '#c39a5c', [1, 1]);
        return { map, bed: new RoundedBoxGeometry(2.28, .22, 3.98, 4, .09), pillow: new RoundedBoxGeometry(1.36, .3, .66, 5, .14), roll: new THREE.CapsuleGeometry(.17, 1.5, 6, 18).rotateZ(Math.PI / 2) };
    }, []);
    useEffect(() => () => { [cover, fold, cloth.bed, cloth.pillow, cloth.roll].forEach(g => g.dispose()); }, [cover, fold, cloth]);
    return <>
        <mesh geometry={cloth.bed} position={[0, .82, -.4]} receiveShadow><meshStandardMaterial color="#d9cbb0" roughness={.95} userData={SMOOTH} /></mesh>
        <mesh geometry={cloth.roll} position={[0, 1.02, -2.16]} castShadow receiveShadow><meshStandardMaterial color="#274a5c" roughness={.8} userData={SMOOTH} /></mesh>
        <mesh geometry={cloth.pillow} position={[0, 1.06, -1.78]} rotation-x={.2} castShadow receiveShadow><meshStandardMaterial color="#e6dcc6" roughness={.9} userData={SMOOTH} /></mesh>
        <mesh geometry={cover} castShadow receiveShadow><meshStandardMaterial map={cloth.map} roughness={.86} side={THREE.DoubleSide} userData={SMOOTH} /></mesh>
        <mesh geometry={fold} castShadow receiveShadow><meshStandardMaterial color="#e2d3b2" roughness={.9} side={THREE.DoubleSide} userData={SMOOTH} /></mesh>
    </>;
}

const SMOOTH = { grain: 'none' };

/** A brass stand with three candles, tall enough to light the bed. */
function Candles({ at }: { at: V3 }) {
    return <group position={at}>
        <TimurSet build={makeCandles} />
        {CANDLES.map(([x, y, z]) => <mesh key={x} position={[x, y + .33, z]} scale={[1, 2.1, 1]}>
            <sphereGeometry args={[.028, 10, 8]} />
            <meshStandardMaterial color="#ffd9a0" emissive="#ffab5c" emissiveIntensity={6} />
        </mesh>)}
    </group>;
}

const CANDLES: V3[] = [[-.24, 1.12, 0], [0, 1.27, 0], [.24, 1.12, 0]];
function makeCandles() {
    const set = new SetPieces();
    set.cylinder(gold, .05, .3, .12, [0, .06, 0], 24);
    set.cylinder(gold, .035, .045, 1.05, [0, .6, 0], 14);
    for (const y of [.3, .62, .94]) set.orb(gold, [.085, .06, .085], [0, y, 0]);
    set.rod(gold, [-.24, 1, 0], [.24, 1, 0], .02);
    for (const [x, y, z] of CANDLES) {
        set.cylinder(gold, .075, .03, .06, [x, y - .03, z], 16);
        set.cylinder('#efe4c8', .035, .038, .27, [x, y + .13, z], 14);
    }
    return set.finish();
}

export function OtrarShelter({ lastNight }: { lastNight: boolean }) {
    return <group>
        <TimurSet build={makeOtrarShelter} />
        <mesh position={[0,.163,-1.6]} rotation-x={-Math.PI/2}>
            <planeGeometry args={[7.12,6.45]}/>
            <meshStandardMaterial map={rosette('#7c2934','#214448','#c99565',[6,5])}/>
        </mesh>
        <mesh position={[0,1.97,-6.84]}>
            <planeGeometry args={[3.1,3.8]}/>
            <meshStandardMaterial map={rosette('#552134','#315967','#bd905a',[3,4])}/>
        </mesh>
        {[-1,1].map(side=><mesh key={side} position={[side*2.98,2.61,-1.47]} rotation={[-Math.PI/2,side*.73,0]}>
            <planeGeometry args={[7.92,10.82]}/>
            <meshStandardMaterial map={rosette('#523739','#583235','#ac8556',[6,9])} side={THREE.DoubleSide}/>
        </mesh>)}
        <TimurFigure outfit="emir" gesture="rest"  position={[0, lastNight ? 0.98 : 1.03, 0.62]} recline scale={1.42} />
        <Bedding />
        <TimurFigure outfit="rider" gesture={lastNight ? 'rest' : 'listen'} position={lastNight ? [1.85, .11, -2.9] : [2.3, .11, -.3]} facing={-.8} scale={1.23} />
        <Extra kind="timurid-elder" at={[-1.9, .15, -3.3]} facing={.55} metre={1.28} clip="listen" />
        <Candles at={[-2.7, .13, 1.05]} />
        <pointLight position={[-2.6, 2.2, 2]} color="#ffb178" intensity={44} distance={14} decay={2} />
        <pointLight position={[2, 3, 2.8]} color="#a0bedf" intensity={14} distance={10} decay={2} />
    </group>;
}
