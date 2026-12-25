/* A palace roof above Samarkand on a clear winter night, with the true northern sky of that hour. North is -z. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, SphereGeometry, TorusGeometry, type LineBasicMaterial } from 'three';
import { join, piece } from '../../battle/machines';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { useCurrentBeat, useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Model } from '../Model';
import { softSprite } from '../textures';
import { Fire, mulberry32 } from '../parts';
import { carpet } from './glaze';
import { HUE, minaret, pishtaq, ribbedDome, site } from './site';
import { skins } from './skins';

const M = 1.8, FLOOR = 10, DEEP = FLOOR / M;
const RAD = Math.PI / 180;

/** Right ascension in hours, declination in degrees, brightness: the Great Bear, then the Pole Star with its neighbours. */
const STARS: [number, number, number][] = [
    [11.06, 61.75, 1], [11.03, 56.38, .8], [11.9, 53.69, .78], [12.26, 57.03, .6], [12.9, 55.96, 1], [13.4, 54.93, .92], [13.79, 49.31, 1],
    [2.53, 89.26, 1.05], [14.85, 74.16, .9], [15.35, 71.83, .66], [17.54, 86.59, .5], [16.77, 82.04, .5], [15.73, 77.79, .5], [16.29, 75.76, .5],
];
const BEAR: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]], POINTER: [number, number][] = [[1, 0], [0, 7]];
/** Two hours after midnight at midwinter, at the latitude of Samarkand. */
const HOUR = 7.4, NORTH = 39.65 * RAD, FAR = 1500;
const SKY = STARS.map(([ra, dec]): Vec3 => {
    const h = (HOUR - ra) * 15 * RAD, d = dec * RAD;
    const up = Math.sin(NORTH) * Math.sin(d) + Math.cos(NORTH) * Math.cos(d) * Math.cos(h);
    const north = Math.cos(NORTH) * Math.sin(d) - Math.sin(NORTH) * Math.cos(d) * Math.cos(h), east = -Math.cos(d) * Math.sin(h);
    return [east * FAR, up * FAR, -north * FAR];
});

function Heaven() {
    const active = useExperience(s => s.activeHotspotId), bear = useRef<LineBasicMaterial>(null), pointer = useRef<LineBasicMaterial>(null);
    const [dots, seven, way] = useMemo(() => {
        const points = new BufferGeometry(), line = (pairs: [number, number][]) => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(pairs.flatMap(([a, b]) => [...SKY[a], ...SKY[b]]), 3));
        points.setAttribute('position', new Float32BufferAttribute(SKY.flat(), 3));
        points.setAttribute('color', new Float32BufferAttribute(STARS.flatMap(([, , k], i) => i === 0 ? [k, k * .84, k * .62] : i === 7 ? [k, k * .97, k * .86] : [k * .84, k * .92, k]), 3));
        return [points, line(BEAR), line(POINTER)] as const;
    }, []);
    useEffect(() => () => { dots.dispose(); seven.dispose(); way.dispose(); }, [dots, seven, way]);
    useFrame((_, dt) => {
        const ease = (m: LineBasicMaterial | null, to: number) => { if (m) m.opacity += (to - m.opacity) * Math.min(1, dt * 2.4); };
        ease(bear.current, active === 'seven-stars' ? .62 : active === 'iron-stake' ? .4 : .1); ease(pointer.current, active === 'iron-stake' ? .7 : 0);
    });
    return <>
        <points geometry={dots} frustumCulled={false} renderOrder={3}><pointsMaterial size={17} sizeAttenuation={false} map={softSprite()} vertexColors transparent depthWrite={false} blending={AdditiveBlending} fog={false} toneMapped={false} /></points>
        <lineSegments geometry={seven} frustumCulled={false} renderOrder={2}><lineBasicMaterial ref={bear} color="#a9c8ff" transparent opacity={.1} depthWrite={false} fog={false} /></lineSegments>
        <lineSegments geometry={way} frustumCulled={false} renderOrder={2}><lineBasicMaterial ref={pointer} color="#ffd98f" transparent opacity={0} depthWrite={false} fog={false} /></lineSegments>
    </>;
}

function buildCity() {
    const s = site(), f = s.front([0, 0, 0]), rand = mulberry32(39), mud = ['#a98f68', '#b59a72', '#9c835e', '#bda47c'];
    // the roof itself, its parapet and the way down
    f.box('brick', [15, DEEP, 12], [0, -DEEP / 2, 0], HUE.brick);
    for (const s of [-1, 1]) { f.box('brick', [.34, .74, 12], [s * 7.33, .37, 0], HUE.pale); f.box('plain', [.46, .07, 12.1], [s * 7.33, .77, 0], HUE.bone); f.box('brick', [15, .74, .34], [0, .37, s * 5.83], HUE.pale); f.box('plain', [15.1, .07, .46], [0, .77, s * 5.83], HUE.bone); }
    f.box('brick', [3, 2.7, 2.6], [-5.6, 1.35, 4.4], HUE.brick); f.box('plain', [.08, 1.9, 1.1], [-4.08, .95, 4.4], '#2c1d14'); f.box('band', [.08, .3, 2.6], [-4.08, 2.45, 4.4], '#ffffff', undefined, 1.4, .6);
    // houses below, a few of them still awake
    for (let i = 0; i < 190; i++) {
        const a = rand() * Math.PI * 2, r = 13 + rand() ** .7 * 62, x = Math.sin(a) * r * 1.2, z = -Math.cos(a) * r, high = 2.6 + rand() * 2.6, w = 4 + rand() * 4.5, d = 4 + rand() * 4.5;
        if (Math.abs(x) < 7.5 + w / 2 + .6 && Math.abs(z) < 6 + d / 2 + .6 || Math.hypot(x - 33, z + 60) < 26 || Math.hypot(x + 42, z + 24) < 12) continue;
        f.box('plain', [w, high, d], [x, -DEEP + high / 2, z], mud[i % 4]); f.box('plain', [w + .16, .18, d + .16], [x, -DEEP + high, z], '#8f7855');
        if (i % 3 === 0) f.box('glow', [.42, .62, .08], [x + (rand() - .5) * w * .6, -DEEP + high * .56, z + d / 2 + .03], '#ffb060');
        if (i % 4 === 1) f.box('glow', [.08, .55, .4], [x - Math.sign(x) * (w / 2 + .03), -DEEP + high * .55, z], '#ff9c48');
    }
    // the great mosque under its scaffolds, and a shrine nearer by
    const great = s.front([33, -DEEP, -58], -.42);
    pishtaq(great, { wide: 20, high: 27, open: 11.4, spring: 11.4, deep: 6, z: 4, door: .5 }); minaret(great, [-12, 0, 3], 1.7, 31); minaret(great, [12, 0, 3], 1.7, 18, true);
    great.box('brick', [22, 20, 20], [0, 10, -13], HUE.brick); ribbedDome(great, [0, 20, -14], 9.6, { drum: .8, ribs: 40, rise: 1.16 });
    for (const x of [-5, 0, 6]) great.ball('glow', [.22, .3, .22], [x, 27.4, 4.2], '#ffae5e', 8);
    const tomb = s.front([-42, -DEEP, -24], .9); tomb.box('brick', [12, 8.4, 12], [0, 4.2, -6], HUE.brick); pishtaq(tomb, { wide: 9, high: 11, open: 5, spring: 5, deep: 2.6, z: 1.4, door: .5 }); ribbedDome(tomb, [0, 8.4, -6], 4.6, { drum: 1, ribs: 26 });
    return s.done();
}

/** A brass astrolabe hanging from its stand, with its ring, plate, net and rule. */
function buildAstrolabe() {
    const brass = '#c49a4a', pale = '#e2c078', dark = '#8a6728', out: BufferGeometry[] = [
        piece(new CylinderGeometry(.24, .28, .05, 28), '#5b3d29', [0, .72, 0]), piece(new CylinderGeometry(.03, .045, .7, 12), '#5b3d29', [0, .36, 0]), piece(new CylinderGeometry(.2, .26, .05, 20), '#4a3020', [0, .025, 0]),
        piece(new CylinderGeometry(.014, .014, .66, 8), dark, [-.22, 1.07, 0]), piece(new CylinderGeometry(.014, .014, .46, 8), dark, [0, 1.4, 0], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(.014, .014, .66, 8), dark, [.22, 1.07, 0]),
        piece(new TorusGeometry(.028, .007, 7, 16), brass, [0, 1.36, 0]), piece(new CylinderGeometry(.175, .175, .022, 48), brass, [0, 1.13, 0], [Math.PI / 2, 0, 0]), piece(new TorusGeometry(.17, .012, 8, 48), pale, [0, 1.13, .012]),
        piece(new TorusGeometry(.075, .005, 6, 36), pale, [.02, 1.155, .017]), piece(new TorusGeometry(.12, .004, 6, 40), dark, [0, 1.13, .016]), piece(new BoxGeometry(.32, .017, .008), pale, [0, 1.13, .024], [0, 0, .7]), piece(new SphereGeometry(.014, 10, 8), pale, [0, 1.13, .03]),
    ];
    for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; out.push(piece(new BoxGeometry(.003, i % 3 ? .012 : .022, .004), dark, [Math.sin(a) * .155, 1.13 + Math.cos(a) * .155, .014], [0, 0, -a])); }
    return join(out);
}

/** The low bench with cushions, a table of books, a lamp and a tray of fruit. */
function buildComforts() {
    const out: BufferGeometry[] = [], wood = '#5b3d29';
    out.push(piece(new BoxGeometry(2.9, .1, 1.5), wood, [-4.9, .4, -.6])); for (const x of [-6.2, -3.6]) for (const z of [-1.2, 0]) out.push(piece(new CylinderGeometry(.06, .05, .4, 10), wood, [x, .2, z]));
    out.push(piece(new BoxGeometry(2.8, .1, 1.4), '#7c2e33', [-4.9, .49, -.6]));
    for (const [x, tone] of [[-6, '#1f6f7c'], [-5.2, '#b9803a'], [-4.3, '#37507e']] as const) out.push(piece(new SphereGeometry(.3, 18, 12), tone, [x, .72, -1.16], [-.3, 0, 0], [1.2, .85, .5]));
    out.push(piece(new BoxGeometry(1.5, .05, .8), wood, [1.9, .4, 1.1])); for (const x of [1.25, 2.55]) out.push(piece(new BoxGeometry(.06, .38, .7), wood, [x, .19, 1.1]));
    const book = (x: number, y: number, z: number, t: number, tone: string) => out.push(piece(new BoxGeometry(.3, .055, .4), tone, [x, y, z], [0, t, 0]), piece(new BoxGeometry(.285, .036, .41), '#e8dcc0', [x + .012, y, z], [0, t, 0]));
    book(1.5, .455, 1.05, .2, '#6d2b26'); book(1.51, .512, 1.06, -.1, '#1f4a5a'); book(1.5, .57, 1.04, .35, '#7a5a26');
    for (const s of [-1, 1]) { out.push(piece(new BoxGeometry(.27, .012, .38), '#efe5cc', [2.05 + s * .13, .447, 1.12], [0, 0, s * .06])); for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(.2, .003, .006), '#5a4636', [2.05 + s * .13, .458, .98 + i * .034], [0, 0, s * .06])); }
    out.push(piece(new CylinderGeometry(.05, .08, .03, 14), '#b48a42', [2.5, .44, .92]), piece(new SphereGeometry(.05, 12, 9), '#b48a42', [2.5, .5, .92], [0, 0, 0], [1.3, .7, 1]), piece(new SphereGeometry(.018, 8, 6), '#ffd28a', [2.57, .55, .92], [0, 0, 0], [.8, 1.7, .8]));
    out.push(piece(new CylinderGeometry(.26, .2, .05, 22), '#9a4a30', [-3.9, .57, -.3])); for (let i = 0; i < 7; i++) out.push(piece(new SphereGeometry(.05, 10, 8), i % 2 ? '#b23a2a' : '#c99a3c', [-3.9 + Math.sin(i * 2.4) * .12, .63 + (i > 4 ? .06 : 0), -.3 + Math.cos(i * 2.4) * .12]));
    // a brass bowl of coals
    out.push(piece(new CylinderGeometry(.32, .2, .2, 22, 1, true), '#a87f3a', [-2.6, .42, 1.2]), piece(new CylinderGeometry(.27, .27, .03, 20), '#d6552a', [-2.6, .44, 1.2])); for (let i = 0; i < 3; i++) out.push(piece(new CylinderGeometry(.02, .025, .42, 8), '#8a6728', [-2.6 + Math.sin(i * 2.1) * .2, .2, 1.2 + Math.cos(i * 2.1) * .2]));
    return join(out);
}

const LADIES: Member[] = [
    { kind: 'timurid-woman-b', position: [-6.6, 0, 1.1], facing: 1.5, clip: 'listen', tint: '#46506e', phase: 2 },
    { kind: 'timurid-spear', position: [-3.4, 0, 5.2], facing: 2.6, clip: 'breathe', phase: 3 },
];
const poplars: Planted[] = (() => { const r = mulberry32(11); return Array.from({ length: 26 }, (_, i): Planted => { const a = i * 2.4, d = 26 + r() * 60; return { at: [Math.sin(a) * d * M, 0, -Math.cos(a) * d * M], tall: 13 + r() * 6, species: 'poplar', leaf: '#3c4a34' }; }); })();

export function PalaceRoof() {
    const id = useCurrentBeat()?.id ?? '', asked = id === 'boy-question';
    const parts = useMemo(buildCity, []), paints = useMemo(() => skins(true), []);
    useEffect(() => () => { parts.forEach(p => p.geometry.dispose()); Object.values(paints).forEach(m => m.dispose()); }, [parts, paints]);
    return <>
        <Heaven />
        <Wood trees={poplars} />
        <group position={[0, FLOOR, 0]} scale={M}>
            {parts.map(({ finish, geometry }) => <mesh key={finish} geometry={geometry} material={paints[finish]} castShadow={finish !== 'glow'} receiveShadow />)}
            <mesh position={[0, .02, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[14.4, 11.4]} /><meshStandardMaterial color="#a88d68" roughness={.95} /></mesh>
            {([[-4.7, .4, 4.2, 3], [1.7, 1.2, 3.6, 2.4], [.2, -3.7, 2.6, 1.8]] as const).map(([x, z, w, d]) => <mesh key={x} position={[x, .04, z]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial map={carpet()} roughness={.96} /></mesh>)}
            <Model build={buildComforts} roughness={.7} metalness={.05} grain="none" />
            <group position={[.2, 0, -4.1]} scale={1.15}><Model build={buildAstrolabe} roughness={.32} metalness={.55} grain="none" /></group>
            <Crowd members={LADIES} metre={1} />
            <Fire position={[-2.6, .42, 1.2]} scale={.16} />
            <pointLight position={[2.5, 1.1, 1]} color="#ffb869" intensity={13} distance={12} decay={2} />
            <pointLight position={[-2.6, 1.3, 1.2]} color="#ff9450" intensity={16} distance={14} decay={2} />
            <pointLight position={[.5, 2.6, -2]} color="#8fb0ff" intensity={9} distance={18} decay={2} />
        </group>
        <Notable model="c-timurid-woman" tint="#8c2f3a" at={[-4.9 * M, FLOOR + .1 * M, -.55 * M]} facing={.5} metre={M} clip="sit" />
        <Notable model="c-timurid-elder" tint="#3a5a80" at={[1.35 * M, FLOOR, -3.7 * M]} facing={asked ? .1 : -2.4} metre={M} clip={asked ? 'listen' : 'present'} />
        <Notable model="ulugh-boy" at={[-.75 * M, FLOOR, -3.5 * M]} facing={asked ? .2 : 2.6} metre={M * .78} clip={asked ? 'talk' : 'look'} />
    </>;
}
