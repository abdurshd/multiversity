/* The flag bridge of USS Mount McKinley at first light, 15 September 1950: General MacArthur in the watch chair, the crew around him, and the boats already circling below. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, type Group, type Mesh, type Sprite } from 'three';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { Grip } from '../../people/arms';
import { Notable } from '../../people/Figures';
import { Person } from '../../people/Person';
import type { Vec3 } from '../../types';
import { sinceDone, useDeeds, useDone, work } from '../../walk/deeds';
import { walker } from '../../walk/walkState';
import { Flag } from '../civilwar';
import { Model } from '../Model';
import { TextPlate } from '../modern/kit';
import { buildDestroyer, buildFreighter } from '../ships';
import { softSprite } from '../textures';
import { Mood } from '../../look/Mood';
import { MapBoard } from './civic';
import { buildBigEyes, buildBridge, buildChartTable, buildFlagBag, buildHoist, buildLamp, buildManned, buildMcKinley, buildWatchChair, FLAG } from './shipKit';

/** Scene units in a metre on board, and where the ship lies. */
const M = 1.75;
const SHIP: Vec3 = [-30, .3, 250];
const steel = { roughness: .72, metalness: .16 } as const, still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const crew = (kind: string, x: number, z: number, facing: number, clip: Member['clip'], tint?: string, size = 1): Member => ({ kind, position: [x, 0, z], facing, clip, tint, size, phase: Math.abs(x * 3.7 + z * 1.9) % 9 });
/** Blue dungarees at sea; the whites are for port. */
const BLUE = '#66809f', DARKBLUE = '#4d6480';
const KHAKI = '#b9a67c', OLIVE = '#7a7a55';
const WATCH: Member[] = [
    crew('sailor', 8.3, 2.9, 1.2, 'look', BLUE), crew('sailor', -7.7, 5.9, .2, 'wait', DARKBLUE), crew('sailor', -1.1, 7.2, .15, 'listen', BLUE), crew('sailor', 5.4, -5.9, -2.6, 'crouch', BLUE), crew('sailor', 4.1, -5.3, 1.5, 'talk', DARKBLUE),
    crew('sailor', -5.6, -4.9, -2.3, 'idle', BLUE, .97), crew('sailor', -9.4, 2.2, -1.3, 'look', BLUE), crew('m1', -2.2, -6.7, .1, 'breathe'), crew('m1', 2.4, -6.8, -.1, 'look'), crew('officer', -4.9, 5, .35, 'think', KHAKI), crew('officer', -5.7, 5.6, .9, 'talk2', KHAKI, 1.02),
];
const STAFF: Member[] = [crew('general', 3.9, 4.9, -.5, 'talk', OLIVE), crew('officer', 1.15, 4.6, .3, 'listen', KHAKI, 1.03), crew('general', .7, 6, .8, 'wait', OLIVE, .98)];
const HANDS: Member[] = Array.from({ length: 11 }, (_, i) => ({ kind: 'sailor', position: [i % 2 ? 6.4 : -6.2, 9.2, 22 + i * 3.4] as Vec3, facing: i % 3 ? 0 : Math.PI, clip: i % 4 ? 'walk' : 'talk', phase: i * 1.7, tint: i % 3 ? BLUE : DARKBLUE }));
/** The deck gang goes up and down beside the hatches. */
function pace(live: Live[], time: number) {
    for (const [i, p] of live.entries()) {
        if (p.clip !== 'walk') continue;
        const run = 9 + i % 3 * 2, t = (time * 1.1 + i * 5.3) % (run * 2), up = t < run;
        p.z = 24 + i * 1.7 + (up ? t : run * 2 - t);
        p.facing = up ? 0 : Math.PI;
    }
}

function Glass({ at, facing, kind, grip }: { at: Vec3; facing: number; kind: string; grip: Grip }) {
    const hands = useRef<Grip>(grip);
    return <Person model={kind} position={at} rotation={facing} clip="breathe" phase={3} grip={hands} />;
}
const EYES: Grip = { weight: 1, half: .26, up: .06, ahead: .42 };

/** Long and short, as a shutter would give them. */
const flash = (t: number) => { const k = (t * 3.1) % 5; return k < .75 || k > 1.1 && k < 1.35 || k > 1.7 && k < 2.45 || k > 2.8 && k < 3.05 ? 1 : 0; };

/** Our own lamp under the player's hand, and the destroyer that answers. */
function Signals() {
    const near = useRef<Sprite>(null), far = useRef<Sprite>(null), done = useDone('signalled');
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, since = done ? sinceDone('lamp', t) : Infinity, busy = work.on === 'lamp:start';
        if (near.current) near.current.material.opacity = busy ? flash(t) : .06;
        if (far.current) far.current.material.opacity = since < 14 && since > .8 ? flash(t + 1.7) : done && t % 23 < 2.6 ? flash(t) : 0;
    });
    return <>
        <sprite ref={near} position={[10.25, 1.46, 2.5]} scale={2.2}><spriteMaterial map={softSprite()} color="#fff3cf" transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></sprite>
        <sprite ref={far} position={[30, 6, 92]} scale={7.5}><spriteMaterial map={softSprite()} color="#fff0c4" transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></sprite>
    </>;
}

/** Loaded landing craft going round in a ring until the whole wave is there, each with its trail of foam. */
const RINGS = [{ at: [-104, 226], wide: 23, boats: 6, way: 1 }, { at: [42, 236], wide: 25, boats: 6, way: -1 }, { at: [6, 124], wide: 20, boats: 5, way: 1 }] as const;
const FOAM = 7;
function Boats() {
    const { boats, foam } = useMemo(() => {
        const n = RINGS.reduce((sum, r) => sum + r.boats, 0), hull = new MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: .05 });
        const boats = new InstancedMesh(buildManned(), hull, n), foam = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: softSprite(), color: '#dbe5e2', transparent: true, opacity: .34, depthWrite: false }), n * FOAM);
        for (const mesh of [boats, foam]) { mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; }
        boats.castShadow = true;
        return { boats, foam };
    }, []);
    useEffect(() => () => { for (const mesh of [boats, foam]) { mesh.geometry.dispose(); (mesh.material as MeshStandardMaterial).dispose(); mesh.dispose(); } }, [boats, foam]);
    const spot = useMemo(() => new Object3D(), []), calm = useMemo(still, []);
    useFrame(({ clock }) => {
        const t = calm ? 0 : clock.elapsedTime;
        let n = 0;
        for (const [r, ring] of RINGS.entries()) for (let i = 0; i < ring.boats; i++, n++) {
            const turn = t * .16 + i / ring.boats * Math.PI * 2 + r, wide = ring.wide + Math.sin(i * 2.7 + t * .2) * 1.6;
            const put = (angle: number, y: number) => spot.position.set(ring.at[0] + Math.sin(angle * ring.way) * wide, y, ring.at[1] + Math.cos(angle * ring.way) * wide);
            put(turn, .28 + Math.sin(t * 1.5 + n) * .1);
            spot.rotation.set(-.045 + Math.sin(t * 1.3 + n) * .02, turn * ring.way + ring.way * Math.PI / 2, ring.way * -.05, 'YXZ');
            spot.scale.setScalar(1.35);
            spot.updateMatrix();
            boats.setMatrixAt(n, spot.matrix);
            for (let k = 0; k < FOAM; k++) {
                put(turn - .26 - k * .13, .46);
                spot.rotation.set(0, (turn - k * .13) * ring.way + Math.PI / 2, 0, 'YXZ');
                spot.scale.set(3 + k * 1.1, 1, 6);
                spot.scale.multiplyScalar(1 - k * .05);
                spot.updateMatrix();
                foam.setMatrixAt(n * FOAM + k, spot.matrix);
            }
        }
        boats.instanceMatrix.needsUpdate = foam.instanceMatrix.needsUpdate = true;
    });
    return <><primitive object={foam} /><primitive object={boats} /></>;
}

/** Hoists of flags on their halyards, lifted by the wind. */
function Hoists() {
    const lines = useRef<(Group | null)[]>([]);
    useFrame(({ clock }) => lines.current.forEach((g, i) => { if (g) g.rotation.y = -.5 + Math.sin(clock.elapsedTime * .9 + i * 1.7) * .22; }));
    return <>{[[-4.9, 15.2], [4.7, 15.2], [-3.2, 18.2], [3, 18.2]].map(([x, y], i) => <group key={x} ref={g => { lines.current[i] = g; }} position={[x, y, -10]}><Model build={buildHoist} roughness={.9} metalness={0} grain="none" both /></group>)}</>;
}

const LINE_AHEAD: { at: Vec3; turn: number; size: number }[] = [{ at: [-84, .27, 88], turn: Math.PI - .12, size: .8 }, { at: [70, .3, 116], turn: Math.PI + .3, size: .8 }, { at: [150, .3, 30], turn: Math.PI + .7, size: .8 }];
const TRANSPORTS: { at: Vec3; turn: number }[] = [{ at: [118, .3, 268], turn: Math.PI + .12 }, { at: [-196, .3, 300], turn: Math.PI - .1 }, { at: [56, .3, 420], turn: Math.PI }, { at: [-120, .3, 470], turn: Math.PI + .06 }, { at: [250, .3, 390], turn: Math.PI + .2 }];
const freighter = () => buildFreighter(), destroyer = () => buildDestroyer('#7d8a91');

/** Sunrise over the Yellow Sea: a warm rim of sky under blue-grey cloud. */
const DAWN = { top: '#4d6a92', horizon: '#eebb95', sun: '#ffc08a', cover: .4 };

export function CommandShip({ chart }: { chart: boolean }) {
    const swell = useRef<Group>(null), door = useRef<Mesh>(null), calm = useMemo(still, []);
    const [looked, setLooked] = useState(false), awaited = useDeeds(s => s.near?.deed.id === 'lamp');
    useFrame(({ clock }) => {
        // the sea lifts her a hand's breadth; the horizon moves, not the deck under the player's feet
        if (swell.current && !calm) swell.current.rotation.set(Math.sin(clock.elapsedTime * .31) * .0016, Math.PI, Math.sin(clock.elapsedTime * .43) * .0022);
        const close = Math.hypot(walker.position.x - (SHIP[0] - 2.6 * M), walker.position.z - (SHIP[2] - 5.9 * M)) < 5 * M;
        if (close !== looked) setLooked(close);
    });
    return <>
        <Mood {...DAWN} />
        <group ref={swell} position={SHIP} rotation-y={Math.PI} scale={M}>
            <Model build={buildMcKinley} {...steel} />
            <group position={[0, FLAG, 0]}>
                <Model build={buildBridge} {...steel} />
                {[[9.3, 5.2, .5], [-9.3, 5.2, -.35]].map(([x, z, turn]) => <Model key={x} build={buildBigEyes} position={[x, 0, z]} rotation={[0, turn, 0]} {...steel} />)}
                <Glass kind="c-sailor" at={[-8.95, 0, 4.55]} facing={-.35} grip={EYES} />
                {[[9.95, 2.4, Math.PI / 2], [-9.95, 2.4, -Math.PI / 2]].map(([x, z, turn]) => <Model key={x} build={buildLamp} position={[x, 0, z]} rotation={[0, turn, 0]} {...steel} />)}
                {[-5.6, 5.6].map(x => <Model key={x} build={buildFlagBag} position={[x, 0, -7]} roughness={.85} metalness={0} grain="none" />)}
                <Hoists />
                <Model build={buildWatchChair} position={[2.6, 0, 5.9]} rotation={[0, .28, 0]} roughness={.7} metalness={.1} grain="none" />
                <Notable model="macarthur" at={[2.58, .19, 5.86]} facing={looked ? .28 - 1.1 : .28} clip={chart ? 'present' : 'sit'} talking={chart} />
                <Model build={buildChartTable} position={[-4.4, 0, 6.35]} rotation={[0, Math.PI + .12, 0]} roughness={.8} metalness={0} grain="none" />
                {!chart && <Crowd members={WATCH} />}
                <Crowd members={STAFF} />
                {/* warm light behind the glass of the bridge house */}
                {[-3.5, -2.3, -1.1, 1.9].map(x => <mesh key={x} position={[x, 1.72, -7.59]}><circleGeometry args={[.24, 20]} /><meshBasicMaterial color="#ffcf87" toneMapped={false} /></mesh>)}
                <mesh ref={door} position={[3.35, 1.1, -7.58]}><planeGeometry args={[.86, 1.9]} /><meshBasicMaterial color="#8a2a1c" toneMapped={false} /></mesh>
                <TextPlate text="U.S.S. MOUNT McKINLEY" at={[-.55, 2.38, -7.6]} width={.82} height={.16} color="#3a2c16" background="#b8995a" font="600 40px Georgia, serif" />
                <pointLight position={[3.2, 1.6, -6.7]} color="#ff8a5c" intensity={7} distance={9} />
                <pointLight position={[-2.3, 1.9, -6.6]} color="#ffd08a" intensity={9} distance={11} />
                {!chart && <Signals />}
                {awaited && <sprite position={[9.95, 1.46, 2.4]} scale={.9}><spriteMaterial map={softSprite()} color="#ffe2a3" transparent opacity={.4} depthWrite={false} blending={AdditiveBlending} /></sprite>}
            </group>
            <Crowd members={HANDS} drive={pace} />
        </group>
        <Flag position={[SHIP[0], SHIP[1] + 31.8 * M, SHIP[2] + 10.6 * M]} kind="us" height={11} size={1.1} />
        <Flag position={[SHIP[0] + 5.2 * M, SHIP[1] + 28 * M, SHIP[2] + 10.6 * M]} kind="un" height={8} size={.9} />
        {chart && <group position={[SHIP[0] - 5.6 * M, SHIP[1] + (FLAG + 1.75) * M, SHIP[2] - 6.6 * M]} rotation={[0, .5, 0]}><MapBoard mode="incheon" w={4.2} h={3.7} /></group>}
        {LINE_AHEAD.map(({ at, turn, size }) => <Model key={at[0]} build={destroyer} position={at} rotation={[0, turn, 0]} scale={size} />)}
        {TRANSPORTS.map(({ at, turn }) => <Model key={at[0]} build={freighter} position={at} rotation={[0, turn, 0]} scale={.92} />)}
        <Boats />
    </>;
}
