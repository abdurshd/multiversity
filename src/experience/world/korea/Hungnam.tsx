/* The quay of Hungnam on 22 December 1950: the freighter Meredith Victory alongside, the whole town waiting in the snow, and the guns
   of the ships behind it. In metres, the ship on the +x side with her bow to +z. The quay lies Q above the water. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CylinderGeometry, type Group, type Mesh, type Sprite, SphereGeometry, TorusGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Sea } from '../../look/Sea';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { buildBundle } from '../../walk/things';
import { Building } from '../Building';
import { Explosion } from '../Explosion';
import { Fire, SmokeColumn } from '../Flames';
import type { Placement } from '../greatwar/scenery';
import { box } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { mason } from '../mason';
import type { Courses } from '../masonry';
import { Model } from '../Model';
import { b, InstancedBoxes, Lamps, useStage } from '../modern/kit';
import { mulberry32, Particles } from '../parts';
import { buildDestroyer, buildFreighter, buildLandingCraft } from '../ships';
import { groundNoise, softSprite } from '../textures';
import { buildLorry } from '../ww2/army';
import { RampBoat } from './harbor';
import { warehouse } from './port';
import { MountainChain } from './scenery';

const M = 4.5, HALF = Math.PI / 2, EDGE = 12;
/** Height of the quay over the water, in metres. */
export const QUAY = 1.8;
/** Bundles of every colour, tinted one by one. */
const plain = () => buildBundle('#efe9de', '#ffffff', '#c4bdb0'), red = () => buildBundle();
const BRICK: Courses = { mortar: '#8b8478', course: .09, long: 3, flemish: false, vary: .5, joint: .012 };

const freighter = () => buildFreighter(false);
/** Brick sheds behind the quay, and the tall stacks of the fertiliser works, where no smoke comes out any more. */
function buildSheds() {
    const m = mason(1950);
    [-46, -30, -13, 4, 21, 38, 55].forEach((x, i) => warehouse(m, x, i % 3 * -1.5, 12.5 + i % 2 * 2, 14, i));
    const r = mulberry32(22);
    for (let i = 0; i < 9; i++) { const x = -60 + i * 15 + r() * 5, z = -46 - r() * 26, h = 20 + r() * 16; m.walls(new CylinderGeometry(1, 1.7, h, 18), '#8a6152', [x, h / 2, z]); m.add(new CylinderGeometry(1.14, 1.14, .8, 18), '#c9c3b6', [x, h - .3, z]); if (i % 2) m.wall([16, 9 + r() * 6, 11], [x + 6, 5, z - 9], '#8b6a5a'); }
    return m.done();
}
/** Snow that nobody has cleared: on the roofs of the sheds. */
const ROOFSNOW: Placement[] = [-46, -30, -13, 4, 21, 38, 55].flatMap((x, i) => { const w = 12.5 + i % 2 * 2, lean = Math.atan2(2.7, w / 2), run = Math.hypot(2.7, w / 2) + .3; return [-1, 1].map(s => b(x + s * w / 4 + s * .1, 7.09, i % 3 * -1.5, run, .16, 14.4, '#e6eaee', [0, 0, -s * lean])); });

const QUAYSIDE: Placement[] = (() => {
    const out: Placement[] = [b(-54, QUAY / 2 - .35, -10, 131.6, QUAY + .66, 260, '#77797a')];
    for (let i = 0; i < 64; i++) out.push(b(EDGE - .35, QUAY - .06, -100 + i * 3.2, 1, .34, 3.12, ['#8d8f8c', '#7f827f', '#989a96'][i % 3]), b(EDGE - .12, QUAY - .12, -100 + i * 3.2, .26, .2, 1.3, '#4a3d31'));
    for (let i = 0; i < 9; i++) out.push(b(EDGE + .14, QUAY / 2 - .1, -30 + i * 7, .3, QUAY + .1, .34, '#4a3a2c'));
    return out;
})();
const buildBollard = () => join([piece(pipe(.2, .5, .16, 16), '#26282a', [0, .25, 0]), piece(pipe(.26, .12, .26, 16), '#2f3234', [0, .53, 0]), piece(new TorusGeometry(.2, .05, 8, 22), '#8f8060', [0, .16, 0], [HALF, 0, 0]), piece(new TorusGeometry(.22, .05, 8, 22), '#9a8a68', [0, .26, 0], [HALF + .12, 0, 0])]);
const BOLLARDS: Spot[] = [-26, -14, 2, 14, 26].map(z => ({ at: [EDGE - .8, QUAY, z] }));
/** The lines that still hold her. */
const HAWSERS: Placement[] = [[2, 12], [26, 34], [-14, -30]].map(([z, to]) => { const dz = to - z, dx = 3.2, dy = 3.6, long = Math.hypot(dx, dy, dz); return b(EDGE - .8 + dx / 2, QUAY + .4 + dy / 2, z + dz / 2, .07, .07, long, '#a39472', [-Math.asin(dy / long), Math.atan2(dx, dz), 0]); });

const buildDrum = () => join([piece(pipe(.29, .88, .29, 20), '#5b5f3f', [0, .44, 0]), ...[.05, .3, .58, .84].map(y => piece(new TorusGeometry(.292, .014, 6, 24), '#4b4f35', [0, y, 0], [HALF, 0, 0])), piece(new CylinderGeometry(.27, .27, .02, 20), '#6a6d49', [0, .88, 0])]);
const FIRES: Vec3[] = [[-6.6, QUAY, 15], [2.4, QUAY, 8.6], [-8.8, QUAY, -1.6]];
const DRUMS: Spot[] = [...FIRES.map(at => ({ at })), ...Array.from({ length: 26 }, (_, i) => ({ at: [-17.4 + i % 7 * .66, QUAY + (i > 13 ? .9 : 0), 19.4 + Math.floor(i % 14 / 7) * .68] as Vec3, turn: i * .7, tint: i % 5 ? '#ffffff' : '#c9b9a0' }))];
const CRATES: Placement[] = Array.from({ length: 46 }, (_, i) => { const p = i % 23, x = -16.8 + p % 6 * 1.36 + Math.sin(i * 7) * .05, y = QUAY + .36 + Math.floor(p / 12) * .72, z = (i < 23 ? -11.4 : -14.2) - Math.floor(p % 12 / 6) * 1.1; return b(x, y, z, 1.22, .66, .94, ['#7c704f', '#6b6245', '#857857', '#5f5a40'][(i * 5) % 4], [0, Math.sin(i * 3) * .05, 0]); });
const CRATESNOW: Placement[] = CRATES.filter((_, i) => i % 23 > 11 || i % 23 % 6 === 5).map(({ at: [x, y, z] }) => b(x, y + .36, z, 1.2, .07, .92, '#e8ecef'));
const lorry = () => buildLorry('#4d5439', '#5c6043');
const LORRIES: Spot[] = [{ at: [-13.8, QUAY, 9.4], turn: 1.9 }, { at: [-15.6, QUAY, -4.6], turn: 1.4 }, { at: [-15, QUAY, 30], turn: 2.6 }];

/** The way up her side, ropes for a rail. */
function buildGangway() {
    const out = [piece(box(1.1, .1, 11.4), '#8a7350', [0, 0, 0])]; for (let i = 0; i < 26; i++) out.push(piece(box(1, .05, .07), '#5d4a34', [0, .07, -5.4 + i * .43]));
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) out.push(piece(pipe(.022, 1, .022, 6), '#c9c6ba', [s * .52, .5, -5.2 + i * 1.73])); for (const y of [.55, 1]) out.push(piece(pipe(.014, 11, .014, 5), '#b8ab88', [s * .52, y, 0], [HALF, 0, 0])); }
    return join(out);
}
/** One of the two booms that work the hatch, swung out over the quay. */
function buildBoom() {
    return join([piece(pipe(.2, 17, .13, 10), '#b89a62', [0, 8.5, 0]), piece(new SphereGeometry(.24, 12, 9), '#3b3a37', [0, 17, 0]), piece(pipe(.09, .5, .09, 8), '#3b3a37', [0, 16.6, .2])]);
}
/** Four wires, a hook and a floor of planks: a cargo pallet with the people on it standing close. */
function buildPallet() {
    const out = [piece(box(3.2, .14, 2.4), '#8b7350', [0, .07, 0])]; for (let i = 0; i < 9; i++) out.push(piece(box(.3, .05, 2.42), i % 2 ? '#9a8058' : '#7d6646', [-1.4 + i * .35, .16, 0]));
    for (const x of [-1.55, 1.55]) for (const z of [-1.15, 1.15]) { const long = Math.hypot(x, 3.1, z); out.push(piece(pipe(.022, long, .022, 5), '#3b3a37', [x / 2, .12 + 1.55, z / 2], [-Math.atan2(z, 3.1) * 1, 0, Math.atan2(x, 3.1)])); }
    out.push(piece(new TorusGeometry(.13, .035, 8, 18), '#3b3a37', [0, 3.3, 0])); return join(out);
}
const RIDERS: Member[] = [[-1.1, -.7, 'korea-woman', 0], [-.4, -.75, 'korea-man', 1], [.4, -.7, 'hanbok-woman', 2], [1.1, -.65, 'korea-woman', 3], [-1.05, .1, 'korea-boy', 4], [1.05, .15, 'korea-man-b', 5], [-1, .75, 'hanbok-woman-b', 6], [-.2, .72, 'korea-boy', 7], [.55, .75, 'korea-woman', 8], [0, 0, 'hanbok-elder', 9]].map(([x, z, kind, i]) => ({ kind: kind as string, position: [x as number, .18, z as number], facing: Math.atan2(x as number, z as number) * .4 + (i as number) % 3 * .5, clip: ((i as number) % 2 ? 'look' : 'breathe') as ClipName, phase: (i as number) * 1.3, tint: COATS()[(i as number) % 6], size: kind === 'korea-boy' ? .72 : 1 }));
function COATS() { return ['#8c8272', '#6f7478', '#a59a84', '#7a6a5a', '#5f6a70', '#b5ab96']; }

/** She takes them up sixteen at a time, over the side and down through the hatch. */
function Hoist({ at: [ax, , az] }: { at: Vec3 }) {
    const load = useRef<Group>(null), rope = useRef<Mesh>(null);
    useFrame(({ clock }) => {
        const g = load.current, r = rope.current; if (!g || !r) return;
        const t = clock.elapsedTime % 24, s = (a: number, c: number) => { const k = Math.min(1, Math.max(0, (t - a) / (c - a))); return k * k * (3 - 2 * k); };
        const up = s(3, 10) - s(14, 18), over = s(9, 14), away = t > 19 ? 1 : 0;
        g.visible = r.visible = !away;
        g.position.set(ax + over * 10.6, QUAY + .02 + up * 9.2 + over * 1.4, az + over * -1); g.rotation.set(Math.sin(t * 1.1) * .02 * up, Math.sin(t * .35) * .35 * up, Math.sin(t * .9) * .025 * up);
        const top = 21, low = g.position.y + 3.4; r.position.set(g.position.x, (top + low) / 2, g.position.z); r.scale.y = top - low;
    });
    return <><group ref={load}><Model build={buildPallet} roughness={.8} metalness={.1} grain="none" /><Crowd members={RIDERS} /></group><mesh ref={rope}><cylinderGeometry args={[.025, .025, 1, 5]} /><meshStandardMaterial color="#33322f" /></mesh></>;
}

const KINDS = ['korea-woman', 'korea-man', 'hanbok-woman', 'korea-man-b', 'korea-woman', 'hanbok-woman-b', 'hanbok-elder', 'korea-boy'];
const WAITING: ClipName[] = ['wait', 'breathe', 'look', 'idle', 'talk', 'think', 'nod', 'listen'];
/** Fourteen thousand people came. These stand in front. The way between them stays free for the walker. */
const QUEUE: Member[] = (() => {
    const out: Member[] = [], r = mulberry32(1222), tint = COATS();
    const put = (x: number, z: number, facing: number, clip?: ClipName) => { const i = out.length, kind = KINDS[Math.floor(r() * 8)]; out.push({ kind, position: [x, QUAY, z], facing, clip: clip ?? WAITING[i % 8], phase: r() * 9, tint: tint[i % 6], size: kind === 'korea-boy' ? .7 + r() * .1 : .96 + r() * .08 }); };
    // the thick of the crowd, behind a rope on the land side and further down the quay
    for (let i = 0; i < 74; i++) put(-12.4 + r() * 6.2, -9 - i * .52 + r() * .4, .9 + r() * .7);
    for (let i = 0; i < 46; i++) put(-4.6 + r() * 12, -17 - i * .62, .6 + r() * .8);
    for (let i = 0; i < 40; i++) put(-11 + r() * 20, 33.5 + i * .5, Math.PI - .4 + r() * .8);
    // families by the fires
    FIRES.forEach(([x, , z], k) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + k + .5; if (k === 1 && i === 2) continue; put(x + Math.sin(a) * 1.35, z + Math.cos(a) * 1.35, a + Math.PI, i % 3 === 1 ? 'crouch' : undefined); } });
    return out;
})();
const SEATED: Member[] = [[-9.2, 21.6, 1.9], [-8.6, 22.4, 2.2], [-9.6, 23.1, 1.6], [7.8, 18.6, -1.4], [8.3, 19.5, -1.8], [-9.8, 6.8, 1.4], [-9.4, 5.7, 1.2]].map(([x, z, facing], i) => ({ kind: ['korea-woman', 'hanbok-woman', 'korea-boy'][i % 3], position: [x, QUAY, z], facing, clip: 'rest', phase: i, tint: COATS()[(i * 2) % 6], size: i % 3 === 2 ? .72 : 1 }));
const SOLDIERS: Member[] = [
    { kind: 'm1-c', position: [9.4, QUAY, 1.6], facing: -1.2, clip: 'look', phase: 3, tint: '#6c7753' }, { kind: 'm1', position: [-9.6, QUAY, -8.6], facing: 2.4, clip: 'argue', phase: 5, tint: '#827c57' },
    { kind: 'sailor', position: [9.8, QUAY, -4.9], facing: -1.4, clip: 'urge', phase: 2, tint: '#46536a' }, { kind: 'm1-c', position: [-12.4, QUAY, 12.2], facing: 1.1, clip: 'talk', phase: 4, tint: '#7b8654' },
];
/** They climb the gangway one after another, and at the top they are gone. */
const climb = (live: Live[], time: number) => live.forEach((l, i) => { const k = ((time * .055 + i / 6) % 1) * 5.9; l.x = 10.75 + k * .62; l.y = QUAY + .12 + k * .74; l.z = -5 - k * 1.55; });

const CLIMBERS: Member[] = Array.from({ length: 6 }, (_, i) => ({ kind: KINDS[(i * 3) % 8], position: [10.95 + i * .55, QUAY + .5 + i * .66, -5.8 - i * 1.34], facing: Math.PI - .38, clip: 'trudge', phase: i * .7, tint: COATS()[i % 6], size: KINDS[(i * 3) % 8] === 'korea-boy' ? .74 : 1 }));
const LOADS: Spot[] = [...QUEUE.filter((_, i) => i % 4 === 0).map(({ position: [x, y, z] }, i) => ({ at: [x + .55, y, z + .3] as Vec3, turn: i, size: 1 + i % 3 * .3, tint: ['#a8553f', '#8c9a94', '#c9b98a', '#6c7a92'][i % 4] })), ...SEATED.map(({ position: [x, y, z] }, i) => ({ at: [x - .6, y, z + .5] as Vec3, turn: i * 2, size: 1.3, tint: ['#c9b98a', '#7a5a6a', '#6c7a92'][i % 3] }))];

/** On deck there is not room to sit down: only heads and shawls from the hatch to the bow. */
const DECK: Member[] = (() => { const r = mulberry32(14000), out: Member[] = []; for (let i = 0; i < 300; i++) { const z = 7 + r() * 42, wide = 8.6 - Math.max(0, z - 44) * .16, x = (r() * 2 - 1) * wide, hatch = Math.abs(x) < 4.9 && (Math.abs(z - 25) < 6.6 || Math.abs(z - 50) < 6.6), kind = KINDS[Math.floor(r() * 8)]; if (Math.abs(z - 37.5) < 1.9 && Math.abs(x) < 5.2) continue; out.push({ kind, position: [x, hatch ? 8.36 : 6.56, z], facing: (r() - .5) * 5, clip: (hatch && i % 2 ? 'rest' : WAITING[i % 8]) as ClipName, phase: r() * 9, tint: COATS()[i % 6], size: kind === 'korea-boy' ? .72 : 1 }); } return out; })();

/** The guns of the fleet: a light behind the haze, and a second later another. */
function Broadside({ at, every, off }: { at: Vec3; every: number; off: number }) {
    const flash = useRef<Sprite>(null);
    useFrame(({ clock }) => { const t = (clock.elapsedTime + off) % every; if (flash.current) flash.current.material.opacity = t < .5 ? (1 - t * 2) * .95 : 0; });
    return <sprite ref={flash} position={at} scale={[34, 20, 1]}><spriteMaterial map={softSprite()} color="#ffca7d" transparent opacity={0} depthWrite={false} fog={false} /></sprite>;
}
/** The harbour behind them, set on fire by those who leave it. */
const BLAZE: Vec3[] = [[-150, 26, -150], [-190, 34, -40], [-120, 20, -290], [-170, 30, 90]];
function Burning() {
    const glow = useRef<Group>(null);
    useFrame(({ clock }) => glow.current?.children.forEach((o, i) => { const t = clock.elapsedTime; (o as Sprite).material.opacity = .62 + .16 * Math.sin(t * 5.1 + i * 2) + .1 * Math.sin(t * 11.3 + i); }));
    return <group ref={glow}>{BLAZE.map((at, i) => <sprite key={i} position={at} scale={[120 + i % 2 * 40, 74, 1]}><spriteMaterial map={softSprite()} color="#ff8a3c" transparent depthWrite={false} fog={false} /></sprite>)}</group>;
}
const destroyer: Vec3 = [330, .4, -120];
const LAMPS: Vec3[] = [[-10.5, 26], [-10.5, 4], [-10.5, -18]].map(([x, z]) => [x * M, QUAY * M, z * M]);

export function Hungnam() {
    const { id } = useStage();
    const sailed = id === 'meredith' || id === 'left-on-quay', deck = id === 'meredith', full = sailed ? id === 'left-on-quay' ? 104 : 34 : 0, put = useDone('carried-bundle');
    const snow = useMemo(() => groundNoise('#c3c9cf', [26, 44], 50), []);
    const crowd = useMemo(() => [...QUEUE, ...SEATED, ...SOLDIERS], []);
    return <group>
        <Sea x={(EDGE + 200) * M} y={.4} z={0} size={410 * M} depth={520 * M} color="#4a5f68" calm />
        <MountainChain snow centers={[[-430, -260, 170, 130, 104], [-300, -470, 230, 120, 128], [-60, -560, 220, 110, 96], [-520, 90, 140, 200, 86], [260, -620, 260, 90, 70]]} />
        <group scale={M}>
            <InstancedBoxes items={QUAYSIDE} shadow />
            <mesh rotation-x={-HALF} position={[-24, QUAY + .012, -10]} receiveShadow><planeGeometry args={[71, 200]} /><meshStandardMaterial map={snow} roughness={.92} /></mesh>
            <Building build={buildSheds} at={[-29, QUAY, -4]} turn={HALF} courses={BRICK} lit={.03} />
            <group position={[-29, QUAY, -4]} rotation-y={HALF}><InstancedBoxes items={ROOFSNOW} /></group>
            <Many build={buildBollard} spots={BOLLARDS} roughness={.6} metalness={.4} grain="none" />
            <Many build={buildDrum} spots={DRUMS} roughness={.6} metalness={.3} grain="none" />
            <Many build={lorry} spots={LORRIES} roughness={.75} metalness={.1} grain="none" />
            <InstancedBoxes items={CRATES} shadow /><InstancedBoxes items={CRATESNOW} />
            <Many build={plain} spots={LOADS} roughness={.92} metalness={0} grain="none" />
            {!sailed && <InstancedBoxes items={HAWSERS} />}
            <group position={[EDGE + 11.4 + full, .1, -30]}>
                <Model build={freighter} roughness={.7} metalness={.12} />
                {deck && <Crowd members={DECK} />}
            </group>
            {!sailed && <>
                <group position={[12.6, QUAY + 2.35, -9.6]} rotation-y={Math.PI - .37}><Model build={buildGangway} rotation={[-.44, 0, 0]} roughness={.8} metalness={0} grain="none" /></group>
                <Model build={buildBoom} position={[19.4, 7.6, 6.4]} rotation={[-.18, 0, .72]} roughness={.6} metalness={.1} grain="none" /><Model build={buildBoom} position={[26.4, 7.6, 6.4]} rotation={[-.14, 0, .32]} roughness={.6} metalness={.1} grain="none" />
                <Hoist at={[7.4, 0, 5.4]} /><Crowd members={CLIMBERS} drive={climb} />
                {put && <Many build={red} spots={ON_PALLET} roughness={.92} metalness={0} grain="none" />}
            </>}
            {!deck && <Crowd key={sailed ? 'left' : 'here'} members={crowd} />}
            {!deck && !sailed && <Notable model="hyun" at={[4.6, QUAY, 1.9]} facing={-1.9} clip="wait" />}
        </group>
        {FIRES.map(([x, y, z]) => <Fire key={x} position={[x * M, (y + .8) * M, z * M]} scale={2} />)}
        <Lamps points={LAMPS} height={24} lit color="#3c4044" />
        {[[-40, -60, 34], [-52, 40, 40], [-62, -20, 48], [-46, 120, 36]].map(([x, z, h], i) => <SmokeColumn key={i} at={[x * M, 2, z * M]} height={h * M * .7} spread={2.4} color={i % 2 ? '#3d3b3a' : '#55524f'} strength={.6} />)}
        <Model build={buildDestroyer} position={sailed ? [560, .4, -420] : destroyer} rotation={[0, .5, 0]} scale={3.4} /><Model build={buildDestroyer} position={[620, .4, 190]} rotation={[0, -.3, 0]} scale={3.4} /><Model build={buildDestroyer} position={[640, .4, -330]} rotation={[0, .2, 0]} scale={3.4} />
        <Broadside at={sailed ? [548, 26, -396] : [318, 26, -96]} every={7} off={0} /><Broadside at={[610, 26, 200]} every={9} off={4} /><Broadside at={[630, 26, -320]} every={8} off={2} />
        <RampBoat at={[150, .4, 210]} turn={.6} run={16} /><Model build={buildLandingCraft} position={[210, .4, 300]} rotation={[0, 2.4, 0]} scale={4} />
        {sailed && deck && <Burning />}
        {deck && <Explosion at={[-24 * M, 4, -26 * M]} low={[-60 * M, 2, -70 * M]} high={[6 * M, 50 * M, 30 * M]} metre={M * 4} wait={1.6} papers={0} tone="#8d857a" shade="#3f3a35" />}
        <Particles count={900} area={260} height={70} color="#f2f5f8" size={.5} speed={1.1} snow />
    </group>;
}
const ON_PALLET: Spot[] = [{ at: [5.9, QUAY, 3.2], turn: .7, size: 1 }];
