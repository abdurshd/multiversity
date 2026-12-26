/* What happens on the square from beat to beat: the general on his horse, the hours by the fires, the guns, the crowd. */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, MeshStandardMaterial, Points, ShaderMaterial, TorusGeometry } from 'three';
import { buildBarrel, buildCarriage, join, piece, pipe } from '../../battle/machines';
import { dots } from '../../look/pace';
import { softSprite } from '../textures';
import { SADDLE } from '../../people/casting';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { useStage } from '../modern/kit';
import { Model } from '../Model';
import { DECKS } from './civic';
import { FLOOR, GENERAL, GUN_TURN, GUNS, METRE, SITE, type Post } from './drill';

const GREEN = '#2f4d3d', DARK = '#26382f';
const wool = ['#6b5846', '#4b5868', '#74503f', '#54604f', '#5d5148', '#3f4650'];

// ─── Breath in the frost ───────────────────────────────────────────────────
/** Every few seconds each man breathes out, and the frost shows it. */
export function Breath({ from, tall = 1.62 }: { from: Post[]; tall?: number }) {
    const cloud = useMemo(() => {
        const g = new BufferGeometry(), at = new Float32Array(from.length * 6), way = new Float32Array(from.length * 6), when = new Float32Array(from.length * 2);
        from.forEach((p, i) => { for (const k of [0, 1]) {
            const n = i * 2 + k;
            at.set([p.x + Math.sin(p.facing) * .3, FLOOR + tall * METRE, p.z + Math.cos(p.facing) * .3], n * 3);
            way.set([Math.sin(p.facing), .35 + k * .2, Math.cos(p.facing)], n * 3);
            when[n] = (i * .618 % 1) + k * .07;
        } });
        g.setAttribute('position', new BufferAttribute(at, 3)); g.setAttribute('way', new BufferAttribute(way, 3)); g.setAttribute('phase', new BufferAttribute(when, 1));
        const material = new ShaderMaterial({
            transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, map: { value: softSprite() }, dots },
            vertexShader: `attribute vec3 way; attribute float phase; uniform float time, dots; varying float fade;
                void main() { float t = fract(time * .27 + phase) * 2.2; fade = t < 1. ? sin(t * 3.1416) * .5 : 0.;
                vec4 seen = modelViewMatrix * vec4(position + way * t * .85, 1.); gl_Position = projectionMatrix * seen; gl_PointSize = (26. + t * 90.) * 9. * dots / -seen.z; }`,
            fragmentShader: `uniform sampler2D map; varying float fade; void main() { float a = texture2D(map, gl_PointCoord).a * fade; if (a < .01) discard; gl_FragColor = vec4(.93, .95, .98, a * .62); }`,
        });
        const points = new Points(g, material);
        points.frustumCulled = false;
        return points;
    }, [from, tall]);
    useEffect(() => () => { cloud.geometry.dispose(); (cloud.material as ShaderMaterial).dispose(); }, [cloud]);
    useFrame(({ clock }) => { (cloud.material as ShaderMaterial).uniforms.time.value = clock.elapsedTime; });
    return <primitive object={cloud} />;
}

// ─── Horses and riders ─────────────────────────────────────────────────────
interface Mounted { at: readonly [number, number, number]; facing: number; horse?: string; kind?: string; tint?: string; clip?: Member['clip'] }
const mounted = ({ at: [x, y, z], facing, horse = 'horse-dark', kind = 'officer-1825', tint = GREEN }: Mounted, i: number): Member[] => [
    { kind: horse, position: [x, y, z], facing, clip: 'idle', phase: i * 1.7, size: 1.06 },
    { kind, position: [x, y + SADDLE.horse * METRE * 1.06, z], facing, clip: 'ride', phase: i * .9, tint },
];
const HORSE_GUARDS = Array.from({ length: 10 }, (_, i) => mounted({ at: [33 + Math.floor(i / 5) * 5, FLOOR, -8 + i % 5 * 2.3], facing: -Math.PI / 2 + (i % 3 - 1) * .05, horse: i % 3 ? 'horse-dark' : 'horse', kind: 'hussar', tint: '#c9c6ba' }, i)).flat();
const STAFF = [mounted({ at: [12.4, FLOOR, 21.8], facing: -2.1, horse: 'horse-grey' }, 3), mounted({ at: [15.6, FLOOR, 23.4], facing: -2, horse: 'horse-dark', tint: DARK }, 5), mounted({ at: [16.4, FLOOR, 20.2], facing: -1.9, tint: '#31415c' }, 8)].flat();

/** General Miloradovich between the lines, and his horse after the shot. */
function General({ beat }: { beat: string }) {
    const shot = beat === 'general-shot';
    const members = useMemo(() => shot ? [{ kind: 'horse-grey', position: GENERAL, facing: 1.75, clip: 'run' as const, size: 1.06 }] : mounted({ at: GENERAL, facing: -1.45, horse: 'horse-grey', tint: '#2b4434' }, 1), [shot]);
    const time = useRef(0);
    const bolt = useCallback((live: Live[], _now: number, delta: number) => {
        time.current += Math.min(delta, .1);
        live[0].x = GENERAL[0] + 1.6 + Math.min(time.current * 5.2, 60);
        live[0].z = GENERAL[2] - Math.min(time.current * 1.1, 14);
    }, []);
    return <>
        <Crowd key={beat} members={members} metre={METRE} drive={shot ? bolt : undefined} />
        {shot && <>
            <Model build={fallenHat} position={[-1.5, FLOOR + .02, 3.4]} rotation={[0, .7, 0]} scale={METRE * 1.5} roughness={.8} metalness={0} grain="none" />
            <Crowd metre={METRE} members={[{ kind: 'officer-1825', position: [-.4, FLOOR, 1.6], facing: -.6, clip: 'kneel', tint: GREEN }, { kind: 'victorian-gent', position: [-2.7, FLOOR, 1.8], facing: .5, clip: 'crouch', tint: '#6b5846' }]} />
        </>}
    </>;
}
/** A general's hat with its plume, lying in the snow. */
const fallenHat = () => join([
    piece(new TorusGeometry(.13, .055, 8, 22, Math.PI), '#17181a', [0, .03, 0], [-.3, 0, 0], [1.5, 1.2, 1]), piece(new BoxGeometry(.4, .05, .09), '#17181a', [0, .03, .01]),
    piece(new BoxGeometry(.05, .1, .02), '#c79a4a', [.05, .1, .05]), ...Array.from({ length: 9 }, (_, i) => piece(pipe(.012, .2, .004, 5), i % 3 ? '#e9e6dc' : '#2b2b2b', [.2 + i * .012, .05 + i * .004, -.02 + i % 3 * .02], [1.3, 0, -1.2 + i * .06])),
]);

// ─── The regiment's drum ───────────────────────────────────────────────────
const drum = () => join([
    piece(pipe(.19, .3, .19, 24), '#b98f3e'), piece(pipe(.2, .04, .2, 24), '#8a2c2a', [0, .15, 0]), piece(pipe(.2, .04, .2, 24), '#8a2c2a', [0, -.15, 0]), piece(pipe(.183, .012, .183, 24), '#ece2cb', [0, .172, 0]),
    ...Array.from({ length: 12 }, (_, i) => piece(pipe(.007, .32, .007, 5), '#e9e3d2', [Math.cos(i * .5236) * .196, 0, Math.sin(i * .5236) * .196], [0, 0, i % 2 ? .22 : -.22])),
    ...[-1, 1].map(s => piece(pipe(.01, .34, .007, 7), '#5d4028', [s * .05, .2, .04], [1.2, s * .3, s * .5])),
]);
const DRUMMER = { x: -7.7, z: 11.6, facing: .75 };

function Drummer() {
    const [x, z, f] = [DRUMMER.x, DRUMMER.z, DRUMMER.facing];
    return <>
        <Crowd metre={METRE} members={[{ kind: 'muzhik-boy', position: [x, FLOOR, z], facing: f, clip: 'wait', tint: '#3c5a49', size: 1.12 }]} />
        <Model build={drum} position={[x + Math.sin(f) * .5, FLOOR + 1.28, z + Math.cos(f) * .5]} rotation={[.34, f, 0]} scale={METRE * .92} roughness={.5} metalness={.15} grain="none" />
    </>;
}

/** What lay on the snow when the square was empty: shakos, a drum, muskets. Nothing else is shown. */
const leftBehind = () => {
    const out = [drum().rotateX(1.5).scale(1.6, 1.6, 1.6).translate(-9.4, .3, 7.4)], r = (i: number, k: number) => (i * k) % 1;
    for (let i = 0; i < 26; i++) {
        const x = -25 + r(i, .618) * 20, z = -2.6 + r(i, .381) * 17, turn = i * 2.1;
        if (i % 3 === 2) out.push(piece(pipe(.05, 2.3, .03, 6), '#4a3626', [x, .1, z], [Math.PI / 2, 0, turn]), piece(pipe(.022, 2.6, .018, 6), '#6f757a', [x + .05, .15, z], [Math.PI / 2, 0, turn]));
        else out.push(piece(pipe(.2, .42, .24, 14), '#17191c', [x, .2, z], [1.35, turn, 0]), piece(pipe(.255, .035, .255, 14), '#22262a', [x + Math.sin(turn) * .2, .24, z + Math.cos(turn) * .2], [1.35, turn, 0]), piece(new BoxGeometry(.13, .15, .03), '#c79a4a', [x, .41, z], [-.2, turn, 0]));
    }
    return join(out.map(g => g.index ? g.toNonIndexed() : g));
};

// ─── The guns ──────────────────────────────────────────────────────────────
function Guns({ fire }: { fire: boolean }) {
    const bronze = useMemo(() => { const m = new MeshStandardMaterial({ color: '#a98042', metalness: .68, roughness: .36 }); m.userData.grain = 'none'; return m; }, []);
    const barrel = useMemo(buildBarrel, []);
    useEffect(() => () => { bronze.dispose(); barrel.dispose(); }, [bronze, barrel]);
    const crew = useMemo((): Member[] => GUNS.flatMap(([x, y, z], g) => [
        { kind: 'guard-1825', position: [x + 1.5, y, z - 1.7], facing: -1.5, clip: 'wait', tint: '#3a4a44', phase: g },
        { kind: 'guard-1825', position: [x + 2.7, y, z + 1.5], facing: -1.9, clip: g === 1 ? 'listen' : 'breathe', tint: '#3a4a44', phase: g * 2.1 },
        { kind: 'officer-1825', position: [x + 4, y, z - .7], facing: -1.55, clip: g === 1 ? 'urge' : 'look', tint: GREEN, phase: g * 1.3 },
    ]), []);
    return <>
        {GUNS.map(([x, y, z], i) => <group key={i} position={[x, y, z]} rotation-y={GUN_TURN} scale={METRE}>
            <Model build={buildCarriage} roughness={.7} metalness={.1} />
            <mesh geometry={barrel} material={bronze} position={[0, 1.02, .12]} rotation-x={-.05} castShadow />
        </group>)}
        <Crowd metre={METRE} members={crew} />
        {/* the slow match, glowing on its stick */}
        <group position={[GUNS[1][0] + 2, FLOOR + 1.7, GUNS[1][2] + 1.2]}>
            <mesh rotation-z={.7}><cylinderGeometry args={[.03, .03, 1.5, 6]} /><meshStandardMaterial color="#6d5138" /></mesh>
            <mesh position={[-.5, .58, 0]}><sphereGeometry args={[.07, 8, 6]} /><meshBasicMaterial color="#ff7a2c" toneMapped={false} /></mesh>
            <pointLight position={[-.5, .7, .3]} color="#ff8a3c" intensity={7} distance={6} />
        </group>
        {fire && <Volley />}
    </>;
}

/** The flash and the hanging smoke of the three guns. */
function Volley() {
    const flash = useRef<ShaderMaterial>(null), smoke = useMemo(() => {
        const g = new BufferGeometry(), n = 120, at = new Float32Array(n * 3), seed = new Float32Array(n);
        for (let i = 0; i < n; i++) { const [x, , z] = GUNS[i % 3], t = (i * .618) % 1; at.set([x - 2.4 - t * 9, 1.7 + (i * .37 % 1) * 1.5 + t * .9, z + ((i * .77) % 1 - .5) * (1 + t * 3.4)], i * 3); seed[i] = (i * .31) % 1; }
        g.setAttribute('position', new BufferAttribute(at, 3)); g.setAttribute('seed', new BufferAttribute(seed, 1));
        return g;
    }, []);
    useEffect(() => () => smoke.dispose(), [smoke]);
    const uniforms = useMemo(() => ({ time: { value: 0 }, map: { value: softSprite() }, dots }), []);
    const light = useRef<import('three').PointLight>(null), start = useRef<number | null>(null);
    useFrame(({ clock }) => {
        start.current ??= clock.elapsedTime;
        const t = clock.elapsedTime - start.current;
        uniforms.time.value = t;
        if (light.current) light.current.intensity = t % 4.6 < .16 ? 520 : 0;
    });
    return <>
        <points geometry={smoke} frustumCulled={false}><shaderMaterial ref={flash} transparent depthWrite={false} uniforms={uniforms}
            vertexShader={`attribute float seed; uniform float time, dots; varying float a; void main() { vec3 p = position; p.x -= time * (.3 + seed * .3); p.y += time * .09 * seed; a = smoothstep(0., .4, time) * (.05 + seed * .09);
                vec4 seen = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * seen; gl_PointSize = (130. + seed * 170. + time * 10.) * 9. * dots / -seen.z; }`}
            fragmentShader={`uniform sampler2D map; varying float a; void main() { gl_FragColor = vec4(.6, .6, .64, texture2D(map, gl_PointCoord).a * a); }`} /></points>
        {GUNS.map(([x, , z], i) => <Flash key={i} at={[x - 2.2, 2.05, z]} late={i * .12} />)}
        <pointLight ref={light} position={[GUNS[1][0] - 3, 2.6, GUNS[1][2]]} color="#ffb05a" intensity={0} distance={34} />
    </>;
}
function Flash({ at, late }: { at: [number, number, number]; late: number }) {
    const ref = useRef<import('three').Sprite>(null), start = useRef<number | null>(null);
    useFrame(({ clock }) => {
        start.current ??= clock.elapsedTime + late;
        const t = (clock.elapsedTime - start.current + 9.2) % 4.6;
        if (ref.current) { ref.current.visible = t < .17; ref.current.scale.setScalar(2.4 + t * 16); }
    });
    return <sprite ref={ref} position={at}><spriteMaterial map={softSprite()} color="#ffc979" blending={AdditiveBlending} depthWrite={false} transparent toneMapped={false} /></sprite>;
}

// ─── The town looks on ─────────────────────────────────────────────────────
const onSite = (x: number, y: number, z: number): [number, number, number] => {
    const c = Math.cos(SITE.turn), s = Math.sin(SITE.turn);
    return [SITE.at[0] + (c * x + s * z) * METRE, y * METRE, SITE.at[2] + (-s * x + c * z) * METRE];
};
const TOWN: Member[] = [
    ...Array.from({ length: 22 }, (_, i): Member => ({
        kind: ['muzhik', 'muzhik-boy', 'muzhik-2', 'headscarf-woman', 'yamshchik'][i % 5], position: onSite(-10.6 + (i * 4.7) % 21.4, DECKS[i % 3] + .04, -.9 - (i % 2) * .5), facing: SITE.turn + ((i * 7) % 5 - 2) * .14,
        clip: (['urge', 'look', 'sit', 'talk', 'cheer', 'wait'] as const)[i % 6 === 2 ? 1 : i % 6], phase: i * 1.3, tint: wool[i % 6],
    })),
    ...Array.from({ length: 16 }, (_, i): Member => ({ kind: ['muzhik', 'winter-woman', 'muzhik-2', 'headscarf-woman'][i % 4], position: onSite(-12 + i * 1.6, 0, 10 + (i % 3) * .9), facing: SITE.turn + (i % 3 - 1) * .3, clip: i % 4 ? 'look' : 'talk', phase: i * 2.1, tint: wool[(i * 5) % 6] })),
    // three boys on the ridge of the hut
    ...[-1.1, .2, 1.3].map((d, i): Member => ({ kind: 'muzhik-boy', position: [-19 + d * .1, 5.86, 19.2 + d * 1.5], facing: .7 + i * .2, clip: 'sit', phase: i * 3, tint: wool[i] })),
];

/** The people from the scaffolds among the soldiers, when the line opens. */
const CROWD: Member[] = Array.from({ length: 46 }, (_, i) => {
    const a = i * 2.399, r = 1.6 + Math.sqrt(i) * 1.26;
    return { kind: ['muzhik', 'yamshchik', 'headscarf-woman', 'guard-1825', 'muzhik-2', 'winter-woman', 'muzhik-boy'][i % 7], position: [-3.4 + Math.cos(a) * r * .8, FLOOR, 6.4 + Math.sin(a) * r], facing: Math.atan2(-Math.cos(a), -Math.sin(a)) + (i % 3 - 1) * .4,
        clip: (['talk', 'listen', 'wait', 'talk2', 'nod', 'urge'] as const)[i % 6], phase: i * 1.9, tint: i % 7 === 3 ? (i % 2 ? '#465a75' : '#4f7563') : wool[i % 6] };
});

const OFFICERS: Member[] = [
    { kind: 'officer-1825', position: [-10.6, FLOOR, 14.9], facing: 1.9, clip: 'talk', tint: GREEN, phase: 1 }, { kind: 'officer-1825', position: [-8.9, FLOOR, 15.4], facing: -2, clip: 'listen', tint: '#31415c', phase: 4 },
    { kind: 'victorian-gent', position: [-10, FLOOR, 16.4], facing: 2.6, clip: 'think', tint: '#54463c', phase: 2 },
];

export function SquareAction({ stage: id, dusk, deserted, leaving }: { stage: string; dusk: boolean; deserted: boolean; leaving: boolean }) {
    const { line } = useStage();
    const mounted = id === 'general' || id === 'pistol-choice' || id === 'general-shot' || id === 'general-lives';
    const guns = dusk && !deserted && !leaving;
    // one crowd for everybody who only watches, so that each kind of figure is drawn once
    const officers = dusk || mounted, staff = guns || id === 'square';
    const people = useMemo(() => [...TOWN, ...HORSE_GUARDS, ...(officers ? OFFICERS : []), ...(staff ? STAFF : [])], [officers, staff]);
    // Kakhovsky: a tall man in a long coat, at the corner of the regiment
    const kakhovsky = useMemo((): Member[] => [{ kind: 'victorian-gent', position: [-7.2, FLOOR, 8.2], facing: id === 'general-shot' ? 2.2 : 2.35, clip: id === 'general-shot' ? 'wait' : 'draw', tint: '#4a4038', phase: 1 }, { kind: 'victorian-man', position: [-8.7, FLOOR, 9.4], facing: 2.3, clip: 'listen', tint: '#3f4a55', phase: 3 }], [id]);
    const bishops = useMemo((): Member[] => [{ kind: 'timurid-elder', position: [-4.4, FLOOR, 3.4], facing: -1.4, clip: 'present', tint: '#c9a64c' }, { kind: 'timurid-elder', position: [-3.6, FLOOR, 5], facing: -1.5, clip: 'talk', tint: '#b58f3e', phase: 3 }], []);
    return <>
        {!deserted && <Crowd metre={METRE} members={people} />}
        {/* what the regiments dropped; swept away long before the walk home of `homeward` */}
        {deserted && id !== 'homeward' && <Model build={leftBehind} position={[0, FLOOR, 0]} scale={1} roughness={.85} metalness={.05} grain="none" />}
        {!deserted && <Drummer />}
        {mounted && <General beat={id} />}
        {mounted && <Crowd key={id} metre={METRE} members={kakhovsky} />}
        {id === 'general-shot' && line >= 2 && <Crowd metre={METRE} members={bishops} />}
        {guns && <Guns fire={id === 'guns' && line >= 2} />}
        {id === 'dark' && <Crowd metre={METRE} members={CROWD} />}
    </>;
}
