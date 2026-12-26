/* The orbital lift, spring 2111: the last car hangs on its cable nine hundred kilometres over a grey Earth, full of people, quilts and seeds. Metres; the floor is at height nought. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, MeshBasicMaterial, ShaderMaterial, SphereGeometry, type Group, type Mesh } from 'three';
import { Crowd, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { Many } from '../helix/Many';
import type { Spot } from '../helix/poses';
import { Model } from '../Model';
import { useStage } from '../modern/kit';
import { Cosmos, NOISE } from './Cosmos';
import { buildBunk, buildCabin, buildCabinLamps, buildGalley, buildHull, buildHullLights, buildLockers, buildMotors, buildServiceCar, buildServiceLight, buildStrings } from './liftKit';

const M = 3.04, HERE: Spot[] = [{ at: [0, 0, 0] }], RADIUS = 2400, still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NIGHT: [string, string, string, string] = ['#0b1226', '#3a5f9c', '#8a6a86', '#e8d2a8'];
const full = () => buildLockers(false), emptied = () => buildLockers(true);

/** The Earth after eleven years of smoke: brown cloud from pole to pole, a thin blue rim that is still there. */
function GreyEarth() {
    const ball = useRef<Mesh>(null), [shape, paint] = useMemo(() => [new SphereGeometry(RADIUS, 96, 64), new ShaderMaterial({
        fog: false, uniforms: { light: { value: [.66, .38, .5] }, smoke: { value: new Color('#8a7a68') }, dark: { value: new Color('#41372f') }, pale: { value: new Color('#c9b8a2') } },
        vertexShader: 'varying vec3 vP, vN, vV; void main() { vP = normalize(position); vec4 w = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `${NOISE} uniform vec3 light, smoke, dark, pale; varying vec3 vP, vN, vV;
            void main() {
                vec3 p = vP * vec3(1., 1.7, 1.); vec3 curl = vec3(fbm(p * 5.), fbm(p * 5. + 7.1), fbm(p * 5. + 13.7)) - .5;
                float deck = fbm(p * 9. + curl * 5.), fine = fbm(p * 46. + curl * 14.), streak = fbm(vec3(p.x * 14., p.y * 70., p.z * 14.) + curl * 9.);
                vec3 tone = mix(dark, smoke, smoothstep(.25, .62, deck)); tone = mix(tone, pale, smoothstep(.5, .85, deck * .6 + fine * .3 + streak * .24) * .8); tone *= .74 + fine * .5;
                float sun = dot(vN, normalize(light)), day = smoothstep(-.12, .7, sun), look = max(0., dot(vN, vV)), rim = pow(1. - look, 4.);
                // storms that still flash under it on the night side
                vec3 c = tone * (day * 1.25 + .035) + vec3(.55, .7, .95) * rim * (day * 1.1 + .05) + vec3(1., .5, .22) * pow(1. - look, 2.5) * smoothstep(-.2, .05, sun) * (1. - smoothstep(.05, .4, sun)) * .8;
                gl_FragColor = vec4(c, 1.);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    })] as const, []);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame((_, dt) => { if (ball.current) ball.current.rotation.y += Math.min(dt, .1) * .0016; });
    return <mesh ref={ball} geometry={shape} material={paint} position={[0, -RADIUS * 1.04, 0]} rotation={[.3, 0, .2]} />;
}

/** The cable, with the lamps on it running past as the car climbs. */
function Cable() {
    const run = useRef<Group>(null), off = useMemo(still, []);
    const [rope, lamp] = useMemo(() => [new MeshBasicMaterial({ color: '#59636a' }), new MeshBasicMaterial({ color: new Color('#cfe6f6').multiplyScalar(2), toneMapped: false })], []);
    useEffect(() => () => { rope.dispose(); lamp.dispose(); }, [rope, lamp]);
    useFrame(({ clock }) => { if (run.current) run.current.position.y = off ? 0 : -((clock.elapsedTime * 5.5) % 9); });
    return <>
        <mesh material={rope}><cylinderGeometry args={[.09, .09, 700, 10]} /></mesh>
        <group ref={run}>{Array.from({ length: 40 }, (_, i) => <mesh key={i} material={lamp} position={[0, -170 + i * 9, 0]}><cylinderGeometry args={[.13, .13, .5, 10]} /></mesh>)}</group>
    </>;
}

function ServiceCar({ leaves }: { leaves: boolean }) {
    const car = useRef<Group>(null), from = useRef(-1);
    useFrame(({ clock }) => {
        if (!leaves) from.current = -1; else if (from.current < 0) from.current = clock.elapsedTime;
        const t = leaves ? clock.elapsedTime - from.current : 0;
        if (car.current) car.current.position.y = -7.4 - Math.max(0, t - .8) ** 1.7 * 1.1;
    });
    return <group ref={car} position={[0, -7.4, 0]}><Model build={buildServiceCar} roughness={.5} metalness={.3} /><Many build={buildServiceLight} spots={HERE} glow={2.4} shadow={false} /></group>;
}

const on = (deg: number, out: number, y = 0): Vec3 => [Math.sin(deg * Math.PI / 180) * out, y, Math.cos(deg * Math.PI / 180) * out];
const BUNKS: Spot[] = [158, 186, 214, 296, 88].map(deg => ({ at: on(deg, 7.85), turn: deg * Math.PI / 180 + Math.PI }));
const TINTS = ['#b4532f', '#e0a53a', '#2f6b86', '#d8cdb4', '#7a2f3a', '#5f7a4a'], KINDS = ['lagos-woman', 'modern-man-4', 'lagos-girl', 'winter-woman', 'lagos-man', 'modern-woman-5', 'modern-boy', 'seoul-woman', 'modern-man-7', 'lagos-boy', 'future-woman', 'modern-girl'];
const someone = (i: number, at: Vec3, facing: number, clip: Member['clip'], kind = KINDS[i % KINDS.length]): Member => ({ kind, position: at, facing, clip, phase: i * 1.37, tint: TINTS[i % 6] });
/** The passengers: on the beds, on the rugs, at the windows. */
const PEOPLE: Member[] = [
    someone(0, [-4.6, 0, 4.3], 1.1, 'talk'), someone(1, [-3.7, 0, 4.6], -2.2, 'listen'), someone(4, [-5.4, 0, -2.2], 2.4, 'listen'), someone(5, [-6.4, 0, -4.1], 1.4, 'think'),
    someone(2, [-7.4, 0, 2.7], -1.5, 'look'), someone(6, [-7.9, 0, -.9], -1.5, 'look'), someone(9, [-7.5, 0, -1.7], -1.4, 'wait'),
    someone(3, [6.9, 0, 4.1], -2, 'present'), someone(10, [5.2, 0, 4.6], 2.4, 'wait'), someone(8, [7.7, 0, -.6], 1.5, 'look'), someone(7, [7.4, 0, -1.6], 1.3, 'idle'),
    someone(11, [4.2, 0, -1.7], -.4, 'crouch'), someone(9, [3.5, 0, -1], 2.6, 'crouch'), someone(4, [-1.9, 0, -6], .4, 'talk2'), someone(3, [-1, 0, -6.2], -.8, 'nod'), someone(1, [.9, 0, -6.6], .3, 'wait'),
];
/** Everybody carries drawers to the hatch. */
const CARRIERS: Member[] = [[3.4, -3.3, -2.2], [2.4, -1.9, -2.6], [4.3, -2.6, 2.6], [1.8, .4, -2.4], [6.2, -3.6, 2.9]].map(([x, z, facing], i) => someone(i * 2 + 1, [x, 0, z], facing, i === 2 || i === 4 ? 'wait' : 'carry', ['modern-man-4', 'lagos-boy', 'modern-woman-5', 'lagos-girl', 'winter-woman'][i]));
const SLEEPERS: Member[] = BUNKS.flatMap(({ at: [x, , z], turn = 0 }, i) => i === 2 ? [] : [{ kind: ['modern-man-4', 'lagos-man', 'modern-man-7'][i % 3], position: [x, i % 2 ? .56 : 1.8, z] as Vec3, facing: turn + Math.PI / 2, clip: 'lie' as const, phase: i, tint: TINTS[i % 6] }]);

export function Lift2111() {
    const { id, line, ending } = useStage(), going = id === 'lift-farewell' && line >= 2, seeds = id === 'seeds-down';
    return <group>
        <Cosmos tones={NIGHT} thick={1.5} dim={2.2} turn={1.2} />
        <GreyEarth />
        <group scale={M}>
            <Cable /><ServiceCar leaves={going} />
            <Model build={buildCabin} roughness={.62} metalness={.08} grain="none" /><Model build={buildHull} roughness={.55} metalness={.2} both />
            <Many build={buildHullLights} spots={HERE} glow={1.7} shadow={false} /><Many build={buildCabinLamps} spots={HERE} glow={1.6} shadow={false} />
            <Model build={buildStrings} roughness={.95} metalness={0} grain="none" both />
            <Many build={buildBunk} spots={BUNKS} roughness={.85} metalness={0} grain="none" />
            <Model key={seeds ? 'emptied' : 'full'} build={seeds ? emptied : full} position={[5.5, 0, -5.7]} rotation={[0, -.77, 0]} roughness={.6} metalness={.1} grain="none" />
            <Model build={buildGalley} position={[5.65, 0, 2.7]} rotation={[0, -Math.PI / 2 - .25, 0]} roughness={.5} metalness={.2} grain="none" />
            <Model build={buildMotors} position={[.3, 0, -4.2]} roughness={.5} metalness={.35} />
            {!ending && <><Crowd key={seeds ? 'carry' : 'rest'} members={seeds ? [...PEOPLE.slice(0, 9), ...CARRIERS] : PEOPLE} detail={24} /><Crowd members={SLEEPERS} detail={24} /></>}
        </group>
        {LAMPS.map(([at, tone, power], i) => <pointLight key={i} position={at} color={tone} intensity={power} distance={40} decay={1.75} />)}
    </group>;
}
const LAMPS: [Vec3, string, number][] = [[[4 * M, 4 * M, 4.6 * M], '#ffcf98', 260], [[-4.6 * M, 4 * M, 3 * M], '#ffc78c', 240], [[-3.6 * M, 4 * M, -4.6 * M], '#ffc78c', 220], [[4.2 * M, 4 * M, -4 * M], '#ffd4a4', 220], [[0, 3.6 * M, 7 * M], '#fff0dc', 90]];
