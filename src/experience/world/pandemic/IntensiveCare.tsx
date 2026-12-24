/* The ward where Marco lies, at twenty past three in the morning: a dim corridor, a wall of glass, and one lit bed. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Group, type Mesh, type MeshBasicMaterial } from 'three';
import { Extra, Notable } from '../../people/Figures';
import type { Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign } from '../helix';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { buildBag, buildBed, buildBlanket, buildDrip, buildGownTrolley, buildHeadwall, buildMask, buildPillow, buildSeats, buildVentilator } from './ward';

/** Scene units in a metre: the size of the cast on this ward. */
const M = 3.72;
const BAYS = [-7.6, 0, 7.6], HIGH = 2.9, DEEP = -5.2, BED_X = -1.05;
const cotton = { roughness: .92, metalness: 0, grain: 'none' } as const, smooth = { roughness: .4, metalness: .1, grain: 'none' } as const;

function curves(flat: boolean) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 256;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#071014'; c.fillRect(0, 0, 512, 256);
    c.lineWidth = 3.4; c.lineJoin = 'round';
    const draw = (tone: string, middle: number, wave: (t: number) => number) => {
        c.strokeStyle = tone; c.beginPath();
        for (let x = 0; x <= 512; x += 2) c.lineTo(x, middle - wave(x / 128 % 1) * 46);
        c.stroke();
    };
    draw('#58e08c', 62, t => flat ? 0 : t < .1 ? Math.sin(t * 31) * .16 : t < .2 ? 0 : t < .24 ? -.2 : t < .29 ? 1 : t < .33 ? -.32 : t < .6 && t > .42 ? Math.sin((t - .42) * 17.4) * .24 : 0);
    draw('#6fc7f2', 140, t => flat ? 0 : Math.max(0, Math.sin(t * 6.28)) * .5 + Math.max(0, Math.sin(t * 6.28 - 1.6)) * .2);
    draw('#f0c95a', 214, t => (t < .4 ? t / .4 : t < .5 ? 1 - (t - .4) * 9 : .1) * .56);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace; map.wrapS = RepeatWrapping;
    return map;
}

export function Screen({ at, turn = [0, 0, 0], w, h, flat = false }: { at: [number, number, number]; turn?: [number, number, number]; w: number; h: number; flat?: boolean }) {
    const map = useMemo(() => curves(flat), [flat]), mesh = useRef<Mesh>(null);
    useEffect(() => () => map.dispose(), [map]);
    useFrame(({ clock }) => {
        const own = (mesh.current?.material as MeshBasicMaterial | undefined)?.map;
        if (own) own.offset.x = clock.elapsedTime * .16 % 1;
    });
    return <mesh ref={mesh} position={at} rotation={turn}><planeGeometry args={[w, h]} /><meshBasicMaterial key={map.uuid} map={map} toneMapped={false} /></mesh>;
}

/** One patient, one machine. */
function Bay({ x, lit, flat = false }: { x: number; lit: boolean; flat?: boolean }) {
    const breath = useRef<Group>(null);
    useFrame(({ clock }) => { if (breath.current && !flat) breath.current.scale.y = 1 + Math.sin(clock.elapsedTime * 1.5) * .012; });
    return <group position-x={x}>
        <Model build={buildHeadwall} position={[0, 0, DEEP + .1]} {...smooth} />
        <group position={[BED_X, 0, -3.95]}>
            <Model build={buildBed} {...smooth} />
            <Model build={buildPillow} position={[0, .92, -.84]} rotation={[.24, 0, 0]} {...cotton} />
            <group ref={breath}><Model build={buildBlanket} both {...cotton} /></group>
        </group>
        <Model build={vent} position={[BED_X - .98, 0, -4.62]} rotation={[0, .5, 0]} {...smooth} />
        <Screen at={[BED_X - .98 + Math.sin(.5) * .098, 1.36, -4.62 + Math.cos(.5) * .098]} turn={[-.16, .5, 0]} w={.41} h={.29} />
        <Model build={buildDrip} position={[BED_X + .86, 0, -4.5]} {...smooth} />
        <Screen at={[BED_X + .1, 2.13, DEEP + .22]} turn={[.12, 0, 0]} w={.74} h={.44} flat={flat} />
        {lit && <mesh position={[BED_X, 1.8, DEEP + .17]}><boxGeometry args={[1.5, .05, .06]} /><meshBasicMaterial color="#ffe7c0" toneMapped={false} /></mesh>}
    </group>;
}
const vent = () => buildVentilator([.98 * Math.cos(.5) + .24 * Math.sin(.5), 1.12, -.24 * Math.cos(.5) + .98 * Math.sin(.5)]);

function shell(open: boolean) {
    const items: Placement[] = [], wall = '#d5dedc', frame = '#8b999e';
    items.push(b(0, HIGH / 2, DEEP - .1, 23, HIGH, .2, wall), b(0, .5, DEEP + .02, 23, 1, .03, '#a9c3c5'), b(0, 1.02, DEEP + .03, 23, .05, .05, '#7f9ea3'));
    items.push(b(0, HIGH + .1, -.6, 23, .2, 9.6, '#cdd5d4'));
    // both ends of the corridor: a wall with a pair of swing doors
    for (const s of [-1, 1]) items.push(b(s * 11.5, HIGH / 2, -.6, .16, HIGH, 9.6, wall), b(s * 11.4, 1.05, 2, .05, 2.1, 1.8, '#6f8f98'), b(s * 11.37, 1.05, 2, .03, 2.1, .03, '#2f4650'),
        ...[-.42, .42].map(z => b(s * 11.36, 1.55, 2 + z, .03, .5, .26, '#b9d2da')));
    for (const x of [-3.8, 3.8]) items.push(b(x, HIGH / 2, -2.7, .12, HIGH, 5, wall));
    // the glazed front: a low panel, a deep header and slim posts, with a door standing in the middle bay
    items.push(b(0, 2.62, 0, 23, .56, .16, '#e3e9e7'), b(0, 2.36, .09, 23, .05, .02, '#3f7f92'));
    for (const [from, to] of [[-11.5, -.55], [.75, 11.5]]) items.push(b((from + to) / 2, .22, 0, to - from, .44, .12, '#e3e9e7'), b((from + to) / 2, .46, 0, to - from, .05, .15, frame));
    for (let x = -11.2; x < 11.4; x += 1.3) if (Math.abs(x - .1) > .6) items.push(b(x, 1.2, 0, .06, 2.4, .1, frame));
    items.push(b(-.55, 1.18, 0, .07, 2.36, .13, frame), b(.75, 1.18, 0, .07, 2.36, .13, frame), b(.1, 2.42, .12, 1.4, .1, .12, '#5d6b70'));
    const door = open ? 1.36 : .1;
    items.push(...[-.6, .6].map(s => b(door + s, 1.16, .09, .06, 2.3, .05, frame)), b(door, 2.29, .09, 1.24, .06, .05, frame), b(door, .05, .09, 1.24, .08, .05, frame), b(door - .5, 1.1, .14, .03, .34, .03, '#50606a'));
    // the corridor's side: a hand rail and a kerb of the same blue
    items.push(b(0, .02, .3, 23, .012, .07, '#3f7f92'), b(0, .02, 3.9, 23, .012, .07, '#3f7f92'));
    return items;
}

export function IntensiveCare() {
    const { id, line } = useStage();
    const inside = id === 'door-outcome', phone = id === 'phone-outcome', flat = (inside || phone) && line >= 1;
    const items = useMemo(() => shell(inside), [inside]);
    const lamps = useMemo(() => [
        ...[-6.6, 0, 6.6].map(x => b(x, HIGH - .01, 2.4, 1.5, .03, .3, x ? '#5f7f8c' : '#c4e2ee')),
        b(4.6, 2.62, .1, .5, .2, .03, '#48c07a'), b(-1.9, 2.62, .1, .5, .2, .02, '#0f1a1e'),
        // the city asleep behind the blinds
        ...BAYS.flatMap(x => Array.from({ length: 9 }, (_, i) => b(x + 1.75, .98 + i * .16, DEEP + .03, 1.5, .1, .01, i % 3 ? '#22344a' : '#2d435c'))),
    ], []);
    const blinds = useMemo(() => BAYS.flatMap(x => [
        ...Array.from({ length: 11 }, (_, i) => b(x + 1.75, .92 + i * .145, DEEP + .07, 1.56, .02, .06, '#dfe6e4', [.5, 0, 0])),
        b(x + 1.75, 2.52, DEEP + .07, 1.64, .08, .1, '#e8eceb'), b(x + 1.75, .84, DEEP + .1, 1.7, .05, .18, '#e8eceb'),
        ...[-.8, .8].map(s => b(x + 1.75 + s, 1.68, DEEP + .05, .06, 1.66, .08, '#e8eceb')),
    ]), []);
    return <group>
        <group scale={M}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .006, -.6]} receiveShadow>
                <planeGeometry args={[23, 9.6]} /><meshStandardMaterial color="#8fa3a6" roughness={.24} metalness={.04} userData={{ grain: 'none' }} />
            </mesh>
            {/* the wall across the corridor is only there for eyes inside it, so that a camera can stand behind */}
            <mesh rotation-y={Math.PI} position={[0, HIGH / 2, 4.2]}><planeGeometry args={[23, HIGH]} /><meshStandardMaterial color="#b9c7c7" roughness={.8} userData={{ grain: 'none' }} /></mesh>
            {[[-4.4, '#3f7f92'], [1.6, '#b58a58'], [2.5, '#7a3a36'], [6.4, '#3f7f92']].map(([x, tone]) => <mesh key={x} rotation-y={Math.PI} position={[+x, 1.62, 4.18]}><planeGeometry args={[.62, .86]} /><meshStandardMaterial color={tone} roughness={.6} userData={{ grain: 'none' }} /></mesh>)}
            <mesh rotation-y={Math.PI} position={[0, .98, 4.17]}><planeGeometry args={[23, .16]} /><meshStandardMaterial color="#6f949c" roughness={.6} userData={{ grain: 'none' }} /></mesh>
            <InstancedBoxes items={items} shadow clean />
            <InstancedBoxes items={blinds} clean />
            <GlowBoxes items={lamps} boost={1} />
            {[[-6.02, 10.9], [6.1, 10.7]].map(([x, w]) => <mesh key={x} position={[x, 1.42, 0]}>
                <planeGeometry args={[w, 1.88]} /><meshStandardMaterial color="#cfe6ec" transparent opacity={.1} roughness={.04} metalness={.3} depthWrite={false} userData={{ grain: 'none' }} />
            </mesh>)}
            <mesh position={[inside ? 1.36 : .1, 1.17, .09]}>
                <planeGeometry args={[1.16, 2.2]} /><meshStandardMaterial color="#cfe6ec" transparent opacity={.12} roughness={.04} metalness={.3} depthWrite={false} userData={{ grain: 'none' }} />
            </mesh>
            {BAYS.map(x => <Bay key={x} x={x} lit={!x} flat={!x && flat} />)}
            <Model build={buildMask} position={[BED_X, 1.07, -4.6]} rotation={[.12, 0, 0]} {...smooth} />
            <group position={[BED_X, .8, -3.02]} rotation-x={-1.47}><Notable model="marco-abed" at={[0, 0, 0]} clip="breathe" watch={false} /></group>
            <Extra kind="suited" at={[-8.0, 0, -2.5]} facing={Math.PI} clip="listen" />
            <Extra kind="suited" at={[7.6, 0, -2.6]} facing={-2.5} clip="idle" />
            <Extra kind="medic" at={[-6.2, 0, 1.9]} facing={-1.4} clip="think" tint="#7fa9a4" />
            <Model build={buildGownTrolley} position={[-2.7, 0, .56]} {...smooth} />
            <Model build={buildSeats} position={[3.6, 0, .55]} {...smooth} />
            <Model build={buildBag} position={[3.15, .455, .56]} rotation={[0, .3, 0]} {...cotton} />
            {inside && <>
                <Model build={oneSeat} position={[BED_X + .98, 0, -3.72]} rotation={[0, -1.4, 0]} {...smooth} />
                <Notable model="anna-gown" at={[BED_X + .96, 0, -3.72]} facing={-1.4} clip="sit" watch={false} />
            </>}
        </group>
        <Sign lit={false} text="TERAPIA INTENSIVA  ·  INTENSIVE CARE" at={[-4.6 * M, 2.64 * M, .1 * M]} width={3.6 * M} height={.3 * M} color="#23424c" />
        <Sign text="03:20" at={[-1.9 * M, 2.62 * M, .13 * M]} width={.46 * M} height={.17 * M} color="#ff6a4a" />
        <Sign lit={false} text="NO VISITORS" at={[(inside ? 1.36 : .1) * M, 1.98 * M, .12 * M]} width={.62 * M} height={.17 * M} color="#ffffff" background="#b5332a" />
        <pointLight position={[BED_X * M, 1.95 * M, -4.3 * M]} color="#ffdcae" intensity={92} distance={24} decay={1.9} />
        <pointLight position={[.8 * M, 2.5 * M, -2.2 * M]} color="#a8d4e6" intensity={36} distance={24} decay={1.9} />
        <pointLight position={[.4 * M, 2.1 * M, -.4 * M]} color="#ffe9cc" intensity={34} distance={16} decay={1.9} />
        {[-7.6, 7.6].map(x => <pointLight key={x} position={[x * M, 2.2 * M, -3.6 * M]} color="#6fb0c4" intensity={44} distance={22} decay={1.9} />)}
        <pointLight position={[0, 2.6 * M, 2.4 * M]} color="#bfdce8" intensity={74} distance={34} decay={1.8} />
        <hemisphereLight args={['#8fb0c0', '#2b3a40', .16]} />
    </group>;
}
const oneSeat = () => buildSeats(1);
