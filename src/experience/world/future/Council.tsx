/* The Galactic Council in the year 3000: a hall of seven tiers hung among the stars, where four hundred peoples look down on one lit floor. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, LatheGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, type Group } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Flag } from '../civilwar';
import { buildDais } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { Cosmos, Giant } from './Cosmos';
import { buildBalcony, buildBell, buildCrystal, buildEngine, buildGrove, buildLip, buildPlated, buildTall } from './peoples';

const MIDDLE = -10, HALF = 2.05, TIERS = 7;
const reach = (i: number) => 45 + i * 11, rise = (i: number) => 6 + i * 7.4 + i * i * .35;
const CLOTH = ['#4f8f86', '#a85a7a', '#b89a4a', '#6f64b4', '#4a82b4', '#b8703e', '#7a9a58', '#c9c2b4', '#8a4a42'];

/** One balcony for every delegation, then the delegates themselves, sorted by their people. */
const { SEATS, FOLK } = (() => {
    const random = mulberry32(3000), SEATS: Spot[] = [], FOLK: Spot[][] = [[], [], [], [], [], []];
    for (let i = 0; i < TIERS; i++) {
        const r = reach(i), n = Math.floor(HALF * 2 * r / 9.4);
        for (let k = 0; k < n; k++) {
            const a = ((k + .5) / n - .5) * 2 * (HALF - .06) , at: [number, number, number] = [Math.sin(a) * r, rise(i), MIDDLE - Math.cos(a) * r];
            SEATS.push({ at, turn: -a, size: 2.5 });
            const kind = Math.floor(random() * 6), two = random() > .45 && i < 5, metre = 3 + random() * .9;
            for (const s of two ? [-1, 1] : [0]) {
                const u = s * 1.7, back = -.4 - random();
                FOLK[kind].push({ at: [at[0] + Math.cos(a) * u + Math.sin(a) * -back, at[1] + .2 + (kind === 1 ? 1 : 0), at[2] + Math.sin(a) * u - Math.cos(a) * -back], turn: -a + (random() - .5) * .5, size: metre * (.92 + random() * .16), tint: CLOTH[Math.floor(random() * 9)] });
            }
        }
    }
    return { SEATS, FOLK };
})();
const BODIES = [buildTall, buildBell, buildCrystal, buildPlated, buildGrove, buildEngine];

/** The shell that carries the tiers, its ribs and the ring they meet in. */
function buildHall() {
    const profile: Vector2[] = [new Vector2(33, -3), new Vector2(38, 1)];
    for (let i = 0; i < TIERS; i++) { const r = reach(i), y = rise(i); profile.push(new Vector2(r - 4.2, y - 5.2), new Vector2(r - 1.4, y - 2.6), new Vector2(r + 3.4, y - .4), new Vector2(r + 4.2, y - .2), new Vector2(r + 5.2, y + 3.4)); }
    const top = reach(TIERS - 1) + 12, high = rise(TIERS - 1) + 10;
    profile.push(new Vector2(top, high), new Vector2(top + 5, high + 1), new Vector2(top + 6, high - 4), new Vector2(top - 4, high - 24), new Vector2(60, -12), new Vector2(33, -8), new Vector2(33, -3));
    const out: BufferGeometry[] = [piece(new LatheGeometry(profile, 96, Math.PI - HALF, HALF * 2), '#232845', [0, 0, MIDDLE])];
    for (let i = 0; i <= 12; i++) {
        const a = -HALF + i / 12 * HALF * 2, s = Math.sin(a), c = -Math.cos(a), at = (r: number, y: number) => new Vector3(s * r, y, MIDDLE + c * r);
        const curve = new CatmullRomCurve3([at(top + 2, high - 14), at(top + 7, high + 14), at(top - 4, high + 52), at(top * .66, high + 84), at(36, high + 98)]);
        out.push(piece(new TubeGeometry(curve, 40, 1.5, 6), '#3a4068'), piece(new TubeGeometry(new CatmullRomCurve3(curve.points.map(p => p.clone().multiplyScalar(.985))), 40, .42, 5), '#c9a24f'));
        // aisles between the blocks of seats
        for (let k = 0; k < TIERS; k++) if (i && i < 12 && i % 2) out.push(piece(new BoxGeometry(1.4, 9.4, 1.2), '#2f3560', [s * (reach(k) + 4.6), rise(k) + 2.4, MIDDLE + c * (reach(k) + 4.6)], [0, -a, 0]));
    }
    for (const [r, t, y] of [[36, 2.2, high + 98], [29, .8, high + 99]]) out.push(piece(new TorusGeometry(r, t, 10, 90), '#3a4068', [0, y, MIDDLE], [Math.PI / 2, 0, 0]));
    // the keel of the lit floor and three bridges to the seats
    out.push(piece(new LatheGeometry([[0, -34], [1.2, -30], [3, -20], [10, -11], [24, -4.6], [32.4, -2], [33, -.5], [32.4, -.12], [0, -.12]].map(([r, y]) => new Vector2(r, y)), 80), '#262c4c', [0, 0, MIDDLE]));
    for (const a of [-1.25, 0, 1.25]) for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.28, .4, 9), '#c9a24f', [Math.sin(a) * 37 + Math.cos(a) * s * 2.8, -.1, MIDDLE - Math.cos(a) * 37 + Math.sin(a) * s * 2.8], [0, -a, 0]), piece(new BoxGeometry(6, .5, 12), '#2f3560', [Math.sin(a) * 37, -.5, MIDDLE - Math.cos(a) * 37], [0, -a, 0]));
    return join(out);
}
/** Lines of light under every tier, along the ribs' ring and round the floor. */
function buildLight() {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < TIERS; i++) out.push(piece(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 60 }, (_, k) => { const a = (k / 59 - .5) * 2 * HALF, r = reach(i) + 5.1; return new Vector3(Math.sin(a) * r, rise(i) + 3.2, MIDDLE - Math.cos(a) * r); })), 120, .16, 5), i % 2 ? '#8f7bff' : '#ffcf8a'));
    out.push(piece(new TorusGeometry(32.6, .2, 6, 128), '#c8b0ff', [0, .05, MIDDLE], [Math.PI / 2, 0, 0]), piece(new TorusGeometry(33.4, .35, 8, 90), '#e8dcff', [0, rise(TIERS - 1) + 107, MIDDLE], [Math.PI / 2, 0, 0]));
    return join(out);
}

/** The floor: dark glass inlaid with orbits and rays of gold. */
function floorMap() {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 2048;
    const c = canvas.getContext('2d')!, random = mulberry32(12), mid = 1024, ring = (r: number, w: number, tone: string) => { c.strokeStyle = tone; c.lineWidth = w; c.beginPath(); c.arc(mid, mid, r, 0, 7); c.stroke(); };
    const wash = c.createRadialGradient(mid, mid, 60, mid, mid, 1024); wash.addColorStop(0, '#39407a'); wash.addColorStop(.55, '#20264a'); wash.addColorStop(1, '#171b36');
    c.fillStyle = wash; c.fillRect(0, 0, 2048, 2048);
    for (let i = 0; i < 32; i++) { c.save(); c.translate(mid, mid); c.rotate(i / 32 * Math.PI * 2); c.fillStyle = i % 2 ? 'rgba(120,130,210,.12)' : 'rgba(10,12,30,.2)'; c.beginPath(); c.moveTo(0, 250); c.lineTo(92, 1000); c.lineTo(-92, 1000); c.fill(); c.fillStyle = '#b8924a'; c.fillRect(-1.5, 260, 3, 700); c.restore(); }
    for (const r of [250, 262, 430, 640, 648, 860, 960, 984]) ring(r, r % 4 ? 3 : 7, '#b8924a');
    for (const r of [430, 640, 860]) for (let i = 0; i < 9; i++) { const a = random() * 6.28, x = mid + Math.cos(a) * r, y = mid + Math.sin(a) * r, k = 10 + random() * 20; c.fillStyle = '#d8b45a'; c.beginPath(); c.arc(x, y, k, 0, 7); c.fill(); c.fillStyle = '#1a1f3c'; c.beginPath(); c.arc(x + k * .3, y - k * .2, k * .74, 0, 7); c.fill(); }
    for (let i = 0; i < 12; i++) { c.save(); c.translate(mid, mid); c.rotate(i / 12 * Math.PI * 2); c.fillStyle = i % 3 ? '#8a7fd0' : '#d8b45a'; c.beginPath(); c.moveTo(0, 30); c.lineTo(26, 130); c.lineTo(0, 240); c.lineTo(-26, 130); c.fill(); c.restore(); }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    return map;
}

/** The galaxy in points of light over its table; `lit` adds one small yellow sun. */
function Galaxy({ lit }: { lit: boolean }) {
    const spin = useRef<Group>(null), sun = useRef<Group>(null);
    const stars = useMemo(() => {
        const random = mulberry32(53), n = 9000, at = new Float32Array(n * 3), tone = new Float32Array(n * 3), c = new Color(), gauss = () => (random() + random() + random() - 1.5) * .8;
        for (let i = 0; i < n; i++) {
            const core = i < 1900, t = Math.pow(random(), .62), r = core ? Math.pow(random(), 2) * 2.3 : 1.2 + t * 8.2, a = core ? random() * 6.28 : Math.floor(random() * 4) * Math.PI / 2 + Math.log(1 + r) * 2.6 + gauss() * .42 * (1.2 - t * .4);
            at.set([Math.cos(a) * r, gauss() * (core ? .9 * Math.exp(-r * .7) : .16), Math.sin(a) * r], i * 3);
            c.set(core ? '#ffdca6' : random() > .9 ? '#ff8fb4' : random() > .4 ? '#8fc4ff' : '#dfe8ff').multiplyScalar(.5 + random() * .8); tone.set([c.r, c.g, c.b], i * 3);
        }
        return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3)).setAttribute('color', new BufferAttribute(tone, 3));
    }, []);
    useEffect(() => () => stars.dispose(), [stars]);
    useFrame(({ clock }, dt) => { if (spin.current) spin.current.rotation.y += dt * .06; sun.current?.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.4) * .16); });
    return <group position={[28, 0, -26]}>
        <Model build={buildDais} scale={2.6} roughness={.34} metalness={.6} />
        <mesh position-y={7.4}><cylinderGeometry args={[8.4, 1.9, 12, 48, 1, true]} /><meshBasicMaterial color="#5b7cff" transparent opacity={.07} side={DoubleSide} depthWrite={false} blending={AdditiveBlending} /></mesh>
        <group position-y={12.6} rotation={[.5, 0, .22]}><group ref={spin}>
            <points geometry={stars}><pointsMaterial vertexColors size={.13} transparent opacity={.95} depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></points>
            <sprite scale={5.4}><spriteMaterial map={softSprite()} color="#ffc98a" opacity={.55} transparent depthWrite={false} blending={AdditiveBlending} /></sprite>
            {lit && <group ref={sun} position={[-5.4, .2, 3.6]}><mesh><sphereGeometry args={[.17, 16, 12]} /><meshBasicMaterial color="#fff2b0" toneMapped={false} /></mesh><sprite scale={3}><spriteMaterial map={softSprite()} color="#ffd24a" transparent depthWrite={false} blending={AdditiveBlending} /></sprite></group>}
        </group></group>
        <pointLight position={[0, 12, 4]} color="#a9c0ff" intensity={180} distance={34} decay={1.6} />
    </group>;
}

/** Weapons given up by every people, asleep behind a field. In scene units. */
function buildArms() {
    const out: BufferGeometry[] = [piece(pipe(5.2, .7, 5.6, 40), '#2f3560', [0, .35, 0]), piece(pipe(5.0, .16, 5.0, 40), '#b8924a', [0, .78, 0]), piece(pipe(4.6, .5, 5.0, 40), '#2f3560', [0, 9.3, 0])];
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; out.push(piece(new BoxGeometry(.5, 9, .7), '#59608c', [Math.sin(a) * 4.9, 4.8, Math.cos(a) * 4.9], [0, a, 0])); }
    for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 + .2, r = i % 3 ? 2.9 : 1.2, x = Math.sin(a) * r, z = Math.cos(a) * r, h = 3.4 + i % 4 * .8;
        if (i % 3 === 1) { out.push(piece(new SphereGeometry(.85, 18, 14), '#6a5a48', [x, 2, z]), piece(new TorusGeometry(.95, .1, 6, 24), '#b8924a', [x, 2, z], [1.2, a, 0])); continue; }
        out.push(piece(pipe(.42, h, .46, 18), i % 2 ? '#9aa4b4' : '#6f7a5e', [x, .9 + h / 2, z]), piece(pipe(.02, 1.1, .42, 18), '#a8443a', [x, 1.4 + h, z]));
        for (let k = 0; k < 4; k++) out.push(piece(new BoxGeometry(.05, .9, .6), '#59608c', [x + Math.sin(k * 1.57) * .55, 1.4, z + Math.cos(k * 1.57) * .55], [0, k * 1.57, 0]));
    }
    return join(out);
}
const WARDS: [number, number, number, number, number][] = [[0, 0, 60, 64, .08], [0, -30, 42, 34, .13]];

export function Council3000() {
    const { id, ending } = useStage();
    const dim = id === 'pariahs' || ending === 'lonely-guardians', welcomed = ending === 'among-the-stars' || id === 'welcome';
    const floor = useMemo(floorMap, []), swim = useRef<Group>(null);
    useEffect(() => () => floor.dispose(), [floor]);
    useFrame(({ clock }) => { if (swim.current) swim.current.position.y = Math.sin(clock.elapsedTime * .7) * .7; });
    const glow = dim ? .16 : 1.5;
    return <group>
        <Cosmos tones={['#05040f', '#2a4fae', '#c24f9a', '#ffd9a8']} thick={1.35} turn={.6} dim={dim ? .55 : 1} />
        <Giant at={[-330, 210, -430]} size={92} tones={['#c98a5a', '#ecd2a4', '#8a4a52']} light={[1, .5, .7]} />
        <Giant at={[214, 176, -470]} size={17} tones={['#6f8fae', '#cfe0ea', '#3f5f8a']} light={[-.9, .5, .7]} rings={false} />
        <Model build={buildHall} roughness={.46} metalness={.55} grain="none" both />
        <mesh rotation-x={-Math.PI / 2} position={[0, .02, MIDDLE]} receiveShadow><circleGeometry args={[32.4, 96]} /><meshStandardMaterial map={floor} roughness={.36} metalness={.42} userData-grain="none" /></mesh>
        <Many key={`lines-${dim}`} build={buildLight} spots={HERE} glow={glow} shadow={false} />
        <Many build={buildBalcony} spots={SEATS} roughness={.42} metalness={.5} grain="none" shadow={false} both />
        <Many key={`lips-${dim}`} build={buildLip} spots={LIPS} glow={dim ? .1 : 1.15} shadow={false} />
        {!dim && BODIES.map((build, i) => i === 1
            ? <group key={i} ref={swim}><Many build={build} spots={FOLK[i]} roughness={.3} metalness={.05} grain="none" shadow={false} both /></group>
            : <Many key={i} build={build} spots={FOLK[i]} roughness={i === 2 ? .16 : .62} metalness={i === 2 ? .35 : .1} grain="none" shadow={false} both={!i} />)}
        <Galaxy lit={welcomed} />
        <group position={[-22, 0, 14]}>
            <Model build={buildArms} roughness={.4} metalness={.5} grain="none" />
            <mesh position-y={5}><cylinderGeometry args={[4.7, 4.7, 8.4, 6, 1, true]} /><meshBasicMaterial color={dim ? '#5a2a3a' : '#ff6a6a'} transparent opacity={.17} side={DoubleSide} depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></mesh>
            {[1.2, 8.8].map(y => <mesh key={y} position-y={y} rotation-x={Math.PI / 2}><torusGeometry args={[4.75, .09, 6, 6]} /><meshBasicMaterial color={dim ? '#5a2a3a' : '#ff8a7a'} toneMapped={false} /></mesh>)}
            <pointLight position={[0, 5, 0]} color="#ff7a6a" intensity={dim ? 20 : 90} distance={20} decay={1.7} />
        </group>
        {/* light falls through the ring onto the floor */}
        {!dim && WARDS.map(([x, z, r, h, o]) => <mesh key={r} position={[x, h, MIDDLE + z * .1]}><cylinderGeometry args={[r * .3, r * .52, h * 2, 48, 1, true]} /><meshBasicMaterial color="#b9a8ff" transparent opacity={o * .32} side={DoubleSide} depthWrite={false} blending={AdditiveBlending} /></mesh>)}
        {welcomed && <Flag position={[-8, 0, -22]} kind="earth" height={13} size={1.4} />}
        <pointLight position={[0, 40, 16]} intensity={dim ? 80 : 760} distance={110} decay={1.5} color="#e8dcff" />
        <pointLight position={[0, 26, -52]} intensity={dim ? 60 : 1500} distance={150} decay={1.4} color="#ffd3a0" />
        {[-1, 1].map(s => <pointLight key={s} position={[s * 58, 40, -26]} intensity={dim ? 40 : 1100} distance={130} decay={1.4} color={s < 0 ? '#9fb4ff' : '#d79aff'} />)}
        <hemisphereLight args={['#a79ae0', '#241c44', dim ? .25 : .8]} />
    </group>;
}
const HERE: Spot[] = [{ at: [0, 0, 0] }];
const LIPS: Spot[] = SEATS.map(({ at, turn, size }) => ({ at, turn, size, tint: at[1] % 3 > 1.5 ? '#ffcf8a' : '#a99aff' }));
