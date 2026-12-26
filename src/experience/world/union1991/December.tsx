/* Moscow in December 1991, in metres: dusk and falling snow, the Kremlin over the roofs, and the flag that comes down. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, PlaneGeometry, type Group, type Points } from 'three';
import { Mood } from '../../look/Mood';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd } from '../../people/Crowd';
import { Building } from '../Building';
import { gather } from '../gather';
import { mulberry32 } from '../parts';
import { groundNoise, softSprite } from '../textures';
import { buildDrifts, buildKremlin, MAST, STARS, starShape } from './kremlin';
import { refold } from '../../look/refold';

const WINTER = ['winter-man', 'winter-woman', 'winter-man-2', 'winter-woman', 'coat-man', 'winter-man', 'headscarf-woman'];
const COATS = ['#3d4654', '#5b4538', '#4a5548', '#6b5a48', '#3a3a40', '#6a3f3d', '#565b66'];
const QUEUE = gather([
    ...Array.from({ length: 15 }, (_, i) => ({ at: [8.6 + i * .78, 6.5 + Math.sin(i * .8) * .4] as [number, number], count: 1, wide: .16, deep: .16, facing: -Math.PI / 2 })),
    { at: [11.4, -4.6], count: 6, wide: 4, deep: 3, facing: -.9 }, { at: [-12, 4.6], count: 5, wide: 4, deep: 3, facing: 1 }, { at: [-6.4, 1.4], count: 4, wide: 3.4, deep: 1.4, facing: Math.PI },
], 25, WINTER, COATS);
/** On the evening of the 25th a few people stop and look up. */
const WATCHING = gather([{ at: [-6.5, 17.6], count: 9, wide: 7, deep: 2.6, facing: .1, clip: 'breathe' }, { at: [2.6, 18.6], count: 5, wide: 4, deep: 2, facing: -.2, clip: 'look' }], 61, WINTER, COATS);
const FIR: Planted[] = [{ at: [-6.6, .4, -1.2], tall: 6.4, species: 'spruce' }];
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Snowfall() {
    const cloud = useRef<Points>(null), calm = useMemo(still, []);
    const flakes = useMemo(() => { const r = mulberry32(5); return Array.from({ length: 1400 }, () => [r() * 74 - 37, r() * 17, r() * 62 - 20, r() * 6.3]); }, []);
    const shape = useMemo(() => new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(flakes.length * 3), 3)), [flakes]);
    useEffect(() => () => shape.dispose(), [shape]);
    useFrame(({ clock }) => {
        const p = shape.attributes.position, t = calm ? 4 : clock.elapsedTime;
        flakes.forEach(([x, y, z, k], i) => p.setXYZ(i, x + Math.sin(t * .8 + k) * .5, 17 - (17 - y + t * (.9 + k * .08)) % 17, z + Math.cos(t * .6 + k) * .4));
        p.needsUpdate = true;
    });
    return <points ref={cloud} geometry={shape} frustumCulled={false}><pointsMaterial size={.1} map={softSprite()} color="#eef4fa" transparent opacity={.85} depthWrite={false} /></points>;
}

/** The red flag of the Union on the dome of the Senate. On the last evening it is lowered and the white, blue and red one goes up. */
function StateFlag({ falling }: { falling: boolean }) {
    const red = useRef<Group>(null), next = useRef<Group>(null), start = useRef<number | null>(null), calm = useMemo(still, []);
    const [union, russia] = useMemo(() => [['#a81220', '#a81220', '#a81220'], ['#eceae6', '#3a63a8', '#b52b33']].map(bands => {
        const g = new PlaneGeometry(7, 4.2, 18, 9).toNonIndexed(), p = g.attributes.position, paint = new Float32Array(p.count * 3), c = new Color();
        for (let i = 0; i < p.count; i += 6) { let y = 0; for (let k = 0; k < 6; k++) y += p.getY(i + k) / 6; c.set(bands[y > .7 ? 0 : y > -.7 ? 1 : 2]); for (let k = 0; k < 6; k++) c.toArray(paint, (i + k) * 3); }
        g.setAttribute('color', new BufferAttribute(paint, 3));
        return g.translate(3.5, 0, 0);
    }), []);
    useEffect(() => () => { union.dispose(); russia.dispose(); }, [union, russia]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime; if (falling) start.current ??= t + 1;
        for (const g of [union, russia]) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, calm ? 0 : Math.sin(x * 1.25 - t * 3) * .42 * x / 7 + Math.sin(p.getY(i) + t) * .1); } p.needsUpdate = true; refold(g); }
        const k = falling && start.current !== null ? calm ? 1 : Math.min(1, Math.max(0, t - start.current) / 7) : 0;
        if (red.current) { red.current.position.y = 10.4 - Math.min(1, k / .55) * 9.4; red.current.visible = k < .56; }
        if (next.current) { next.current.position.y = 1 + Math.max(0, (k - .6) / .4) * 9.4; next.current.visible = k > .6; }
    });
    return <group position={MAST}>
        <mesh position-y={6.4}><cylinderGeometry args={[.09, .16, 13, 8]} /><meshStandardMaterial color="#b9bcbd" metalness={.4} roughness={.4} /></mesh>
        {[[red, union], [next, russia]].map(([ref, shape], i) => <group key={i} ref={ref as typeof red}><mesh geometry={shape as BufferGeometry}><meshStandardMaterial vertexColors side={DoubleSide} roughness={.8} emissive="#ffffff" emissiveIntensity={.01} /></mesh></group>)}
        {falling && <pointLight position={[2, 6, 16]} color="#fff0d8" intensity={900} distance={70} decay={2} />}
    </group>;
}

/** The skyline across the road, in every season. */
export function Kremlin({ dusk = false, falling = false }: { dusk?: boolean; falling?: boolean }) {
    const star = useMemo(starShape, []);
    useEffect(() => () => star.dispose(), [star]);
    return <group position={[0, 0, 62]} rotation-y={Math.PI}>
        <Building build={buildKremlin} lit={dusk ? .55 : .06} />
        {STARS.map(({ at, size }) => <group key={at[0]} position={at}>
            <mesh geometry={star} scale={size}><meshStandardMaterial color="#c0202a" emissive="#e02430" emissiveIntensity={dusk ? 2.2 : .2} side={DoubleSide} /></mesh>
            {dusk && <sprite scale={[size * 7, size * 7, 1]}><spriteMaterial map={softSprite()} color="#ff4a4a" transparent opacity={.22} depthWrite={false} blending={AdditiveBlending} /></sprite>}
        </group>)}
        <StateFlag falling={falling} />
        {dusk && [[-22, 4, 14], [30, 4, 16], [52, 4, 13]].map(at => <pointLight key={at[0]} position={at as [number, number, number]} color="#ffb070" intensity={620} distance={60} decay={2} />)}
    </group>;
}

export function December({ falling }: { falling: boolean }) {
    const lights = useMemo(() => { const r = mulberry32(8); return Array.from({ length: 46 }, (_, i) => { const y = .12 + r() * .78, a = i * 2.4; return { at: [-6.6 + Math.cos(a) * (1 - y) * 1.75, .6 + y * 5.9, -1.2 + Math.sin(a) * (1 - y) * 1.75] as [number, number, number], colour: ['#ffcf6a', '#ff6a5a', '#7fc4ff', '#9be08a'][i % 4] }; }); }, []);
    const bulbs = useMemo(() => { const g = new BufferGeometry(), at = new Float32Array(lights.flatMap(l => l.at)), c = new Color(), paint = new Float32Array(lights.length * 3); lights.forEach((l, i) => c.set(l.colour).toArray(paint, i * 3)); return g.setAttribute('position', new BufferAttribute(at, 3)).setAttribute('color', new BufferAttribute(paint, 3)); }, [lights]);
    useEffect(() => () => bulbs.dispose(), [bulbs]);
    return <>
        <Mood top="#131d33" horizon="#7a5f70" sun="#b98a86" cover={.62} night />
        <hemisphereLight args={['#8fa3c4', '#6f6a72', .75]} />
        <mesh position={[0, .02, 14]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[190, 92]} /><meshStandardMaterial map={groundNoise('#cfd7e0', [22, 11], 23, 'snow')} roughness={.92} /></mesh>
        <mesh position={[0, .032, 12.2]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[190, 5.6]} /><meshStandardMaterial map={groundNoise('#6d7278', [34, 1], 23, 'asphalt')} roughness={.5} /></mesh>
        <Building build={buildDrifts} clean />
        <Wood trees={FIR} />
        <points geometry={bulbs}><pointsMaterial size={.3} map={softSprite()} vertexColors transparent depthWrite={false} blending={AdditiveBlending} /></points>
        <pointLight position={[-6.6, 3, .8]} color="#ffc27a" intensity={20} distance={16} decay={2} />
        <Crowd metre={.96} members={QUEUE} />
        {falling && <Crowd metre={.96} members={WATCHING} />}
        <Snowfall />
    </>;
}
