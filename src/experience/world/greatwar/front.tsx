import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import type { ClipName } from '../../people/clips';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { buildMachineGun } from '../../battle/machines';
import { soilTexture } from '../../look/relief';
import { Wood, type Planted } from '../../look/Wood';
import { Flag } from '../civilwar';
import { Model } from '../Model';
import { SmokeColumn } from '../modern/kit';
import { mulberry32 } from '../parts';
import { buildBiplane } from '../vehicles';
import { Barrage } from './Barrage';
import { buildBag, buildBalloon, buildCoil, buildMarkFour, buildRuin, buildStump } from './frontKit';
import { bend, bendAngle, FLOOR, frontHeight, groundShape, LINE, METRE, poolShape, shellHoles, STEP, type Hole } from './ground';
import { DispatchTable, PeriodFigure } from './people';
import { Batch, type Placement } from './scenery';

/** Many copies of one shape, each with its own place and colour. */
function Copies({ build, items, painted = false }: { build: () => THREE.BufferGeometry; items: Placement[]; painted?: boolean }) {
    const mesh = useMemo(() => {
        const material = new THREE.MeshStandardMaterial({ vertexColors: painted, roughness: .94, side: painted ? THREE.DoubleSide : THREE.FrontSide });
        const out = new THREE.InstancedMesh(build(), material, items.length), spot = new THREE.Object3D(), tint = new THREE.Color();
        items.forEach(({ at, size, color, rotation }, i) => {
            spot.position.set(...at);
            spot.rotation.set(...(rotation ?? [0, 0, 0]));
            spot.scale.set(...size);
            spot.updateMatrix();
            out.setMatrixAt(i, spot.matrix);
            out.setColorAt(i, tint.set(color));
        });
        out.castShadow = out.receiveShadow = true;
        out.computeBoundingSphere();
        return out;
    }, [build, items, painted]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); mesh.dispose(); }, [mesh]);
    return <primitive object={mesh} />;
}

function Ground({ holes, fresh }: { holes: Hole[]; fresh: boolean }) {
    const [earth, pools] = useMemo(() => [groundShape(holes, fresh), poolShape(holes)], [holes, fresh]);
    useEffect(() => () => { earth.dispose(); pools.dispose(); }, [earth, pools]);
    return <>
        <mesh geometry={earth} receiveShadow castShadow>
            <meshStandardMaterial vertexColors map={soilTexture()} roughness={.97} userData-grain="ground" />
        </mesh>
        <mesh geometry={pools} receiveShadow>
            <meshStandardMaterial color="#4c4a40" roughness={.07} metalness={.1} envMapIntensity={1.5} userData-grain="none" />
        </mesh>
    </>;
}

/** Boards, posts, duckboards and sandbags of one front line. `side` 1 is the German line, -1 the Allied one. */
function Trench({ side }: { side: 1 | -1 }) {
    const { timber, bags } = useMemo(() => {
        const random = mulberry32(side > 0 ? 41 : 38), timber: Placement[] = [], bags: Placement[] = [];
        const wood = ['#6d563f', '#7d6249', '#8b6d50', '#5f4b38'];
        const pick = () => wood[Math.floor(random() * 4)];
        const near = side > 0 ? 92 : 74;
        for (let x = -126; x < 126; x += 1.5) {
            const middle = side * LINE + bend(x), turn = bendAngle(x);
            const add = (d: number, y: number, size: Vec3, lean = 0, color = pick()) => timber.push({ at: [x, y, middle + d * side], size, rotation: [lean, turn, 0], color });
            for (let k = 0; k < 4; k++) add(1.33, FLOOR + .36 + k * .66, [1.62, .6, .09], side * .04 * (random() - .5));
            for (let k = 0; k < 4; k++) add(-1.45, STEP + .34 + k * .58, [1.62, .53, .09], side * .04 * (random() - .5));
            add(-1.2, STEP + .04, [1.6, .09, .62]);
            add(-.88, (FLOOR + STEP) / 2, [1.6, STEP - FLOOR, .08]);
            if (Math.round(x / 1.5) % 2) {
                add(1.24, FLOOR + 1.35, [.17, 2.95, .15]);
                add(-1.36, STEP + 1.2, [.17, 2.5, .15]);
                if (random() < .2) add(0, .42, [.15, .15, 2.9]);
            }
            if (Math.abs(x) < near) for (let k = 0; k < 4; k++) add(.12, FLOOR + .1, [.27, .06, 1.12], 0, k % 2 ? '#6f5b45' : '#7f6a50');
            if (Math.abs(x) < near) for (let k = 0; k < 4; k++) timber[timber.length - 1 - k].at = [x - .56 + k * .38, FLOOR + .1, side * LINE + bend(x - .56 + k * .38) + .12 * side];
        }
        for (let x = -near; x < near; x += .98) for (const [d, y, course] of [[-1.86, 1.0, 0], [-2.44, 1.06, 0], [-2.1, 1.36, 1], [1.84, .54, 0]] as const) {
            if (random() < (course ? .2 : .06)) continue;
            const at = x + course * .5 + random() * .1;
            bags.push({
                at: [at, y + random() * .05, side * LINE + bend(at) + (d + (random() - .5) * .12) * side], size: [.98 + random() * .12, .37, .6],
                rotation: [(random() - .5) * .16, bendAngle(at) + (random() - .5) * .28, (random() - .5) * .12], color: ['#a28f6d', '#8f7d5f', '#ad9b79', '#7f6f55'][Math.floor(random() * 4)],
            });
        }
        return { timber, bags };
    }, [side]);
    return <><Batch items={timber} shadow /><Copies build={buildBag} items={bags} /></>;
}

function Wire({ z, holes }: { z: number; holes: Hole[] }) {
    const { coils, stakes, strands } = useMemo(() => {
        const random = mulberry32(Math.round(z * 3 + 200)), coils: Placement[] = [], stakes: Placement[] = [], strands: number[] = [];
        for (const row of [0, 2.4]) for (let x = -96; x < 96; x += 5.6) {
            const zz = z + row * Math.sign(z) * -1 + Math.sin(x * .2 + row) * .8, y = frontHeight(holes, x, zz);
            if (random() < .09) continue;
            coils.push({ at: [x, y - .06, zz], size: [1.45, 1.35 + random() * .4, 1.45], rotation: [0, (random() - .5) * .3, Math.atan((frontHeight(holes, x + 2, zz) - frontHeight(holes, x - 2, zz)) / 4)], color: '#5e564b' });
            const top = y + 1.75;
            stakes.push({ at: [x - 2.8, y + .8, zz], size: [.09, 2.2, .09], rotation: [(random() - .5) * .34, random(), (random() - .5) * .3], color: '#4d443a' });
            const next = frontHeight(holes, x + 5.6, zz) + 1.75;
            for (const drop of [0, .6, 1.15]) strands.push(x - 2.8, top - drop, zz, x, (top + next) / 2 - drop - .2, zz + .1, x, (top + next) / 2 - drop - .2, zz + .1, x + 2.8, next - drop, zz);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(strands, 3));
        return { coils, stakes, strands: g };
    }, [z, holes]);
    useEffect(() => () => strands.dispose(), [strands]);
    return <>
        <Copies build={buildCoil} items={coils} />
        <Batch items={stakes} shadow />
        <lineSegments geometry={strands}><lineBasicMaterial color="#5d564a" /></lineSegments>
    </>;
}

const stumps = [3, 11, 29].map(seed => () => buildStump(seed));
const ruins = [2, 5].map(seed => () => buildRuin(seed));

function Remains({ holes, fresh }: { holes: Hole[]; fresh: boolean }) {
    const { trees, clods, living } = useMemo(() => {
        const random = mulberry32(287), trees: Placement[][] = [[], [], []], clods: Placement[] = [];
        for (let i = 0; i < 400 && trees.flat().length < 46; i++) {
            const wood = i % 3 ? [-58, 4] : [56, -18], x = wood[0] + (random() - .5) * 74, z = wood[1] + (random() - .5) * 62;
            if (Math.abs(Math.abs(z) - LINE) < 9 || Math.abs(x) < 19) continue;
            const size = METRE * (.8 + random() * .75);
            trees[i % 3].push({ at: [x, frontHeight(holes, x, z), z], size: [size, size, size], rotation: [(random() - .5) * .14, random() * 6, (random() - .5) * .14], color: ['#ffffff', '#d9cdbf', '#b5a99b'][i % 3] });
        }
        for (let i = 0; i < (fresh ? 220 : 1100); i++) {
            const x = (random() - .5) * 190, z = (random() - .5) * 170;
            if (Math.abs(Math.abs(z - bend(x)) - LINE) < 3 || z > 54 && Math.abs(x) < 46) continue;
            const s = .1 + random() ** 3 * .5;
            clods.push({ at: [x, frontHeight(holes, x, z) + s * .2, z], size: [s * 1.3, s * .8, s], rotation: [random() * 3, random() * 3, 0], color: ['#6a5744', '#54463a', '#7f6d56'][i % 3] });
        }
        const living = trees.flat().map(({ at }, i): Planted => ({ at, tall: 11 + i * 7 % 9, species: i % 4 ? 'oak' : 'linden' }));
        return { trees, clods, living };
    }, [holes, fresh]);
    return <>
        {fresh ? <Wood trees={living} shadow /> : trees.map((items, i) => <Copies key={i} build={stumps[i]} items={items} painted />)}
        <Batch items={clods} shape="crown" />
        {!fresh && <>
        <Model build={ruins[0]} position={[-58, 0, -88]} rotation={[0, .5, 0]} scale={1.7} roughness={.95} metalness={0} grain="none" />
        <Model build={ruins[1]} position={[62, 0, -84]} rotation={[0, -.9, 0]} scale={1.9} roughness={.95} metalness={0} grain="none" />
        <Model build={ruins[1]} position={[-86, 0, 74]} rotation={[0, 2.1, 0]} scale={1.8} roughness={.95} metalness={0} grain="none" />
        </>}
    </>;
}

const markFour = buildMarkFour;

function Tank({ at, heading, holes, rolling = false }: { at: [number, number]; heading: number; holes: Hole[]; rolling?: boolean }) {
    const root = useRef<THREE.Group>(null);
    const gone = useRef(0);
    const settle = useCallback((g: THREE.Group, x: number, z: number, shake: number) => {
        const fx = Math.sin(heading) * 4, fz = Math.cos(heading) * 4;
        const front = Math.max(-.7, frontHeight(holes, x + fx, z + fz)), back = Math.max(-.7, frontHeight(holes, x - fx, z - fz));
        g.position.set(x, (front + back) / 2 - .06, z);
        g.rotation.set(-Math.atan2(front - back, 8) + shake, heading, 0, 'YXZ');
    }, [heading, holes]);
    useFrame(({ clock }, delta) => {
        if (!root.current) return;
        if (rolling) gone.current += Math.min(delta, .09) * .95;
        settle(root.current, at[0] + Math.sin(heading) * gone.current, at[1] + Math.cos(heading) * gone.current, rolling ? Math.sin(clock.elapsedTime * 9) * .004 : 0);
    });
    return <group ref={root} position={[at[0], 0, at[1]]} rotation={[0, heading, 0]}>
        <Model build={markFour} scale={METRE} roughness={.8} metalness={.12} />
        {rolling && <SmokeColumn at={exhaust} height={7} color="#5d5850" spread={.34} count={8} />}
    </group>;
}
const exhaust: Vec3 = [0, 4.6, -3];

const observer: Member[] = [{ kind: 'stahlhelm', position: [0, -12.55, .3], facing: 0, clip: 'look', tint: '#7c8272' }];

function Balloon() {
    const float = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        float.current?.rotation.set(Math.sin(t * .31) * .02 - .05, -1.15 + Math.sin(t * .11) * .06, Math.sin(t * .39) * .018);
    });
    return <group position={[22, 27, -11]}>
        <mesh position={[0, -21, 0]}><cylinderGeometry args={[.05, .05, 13, 5]} /><meshStandardMaterial color="#57524a" /></mesh>
        <group ref={float} scale={1.22}>
            <Model build={buildBalloon} roughness={.7} metalness={0} grain="none" />
            <Crowd members={observer} metre={1} shadow={false} />
        </group>
    </group>;
}

const fokker = () => buildBiplane('#8a3b30', 'cross'), camel = () => buildBiplane('#6d6a4a', 'roundel');

function Aircraft({ radius, phase, height = 25, enemy = false }: { radius: number; phase: number; height?: number; enemy?: boolean }) {
    const plane = useRef<THREE.Group>(null), prop = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (!plane.current || !prop.current) return;
        const a = clock.elapsedTime * 15 / radius + phase;
        plane.current.position.set(Math.sin(a) * radius, height + Math.sin(a * 2) * 3.4, Math.cos(a) * radius - 7);
        plane.current.rotation.set(-Math.cos(a * 2) * .1, a + Math.PI / 2, -.42 + Math.sin(a * 3) * .08, 'YXZ');
        prop.current.rotation.z = clock.elapsedTime * 41;
    });
    return <group ref={plane} scale={1.3}>
        <Model build={enemy ? fokker : camel} roughness={.7} metalness={.05} grain="none" />
        <group ref={prop} position={[0, 0, 2.2]}>
            <mesh castShadow><boxGeometry args={[.17, 2.5, .05]} /><meshStandardMaterial color="#6b4c30" roughness={.5} /></mesh>
            <mesh><circleGeometry args={[1.25, 28]} /><meshBasicMaterial color="#8f8a7c" transparent opacity={.16} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        </group>
    </group>;
}

const GREY = ['#7d8475', '#737a6c', '#888d7b'], KHAKI = ['#8a7c58', '#7d7150', '#94865f'], BLUE = ['#7587a0', '#6b7d96'];

type Mood = 'fresh' | 'hold' | 'quiet' | 'broken';

/** The men in the two lines: on the fire step, resting on the floor, or standing up once the guns are silent. */
function Garrison({ mood }: { mood: Mood }) {
    const men = useMemo<Member[]>(() => {
        const random = mulberry32(17), list: Member[] = [], early = mood === 'fresh';
        const stand = (side: 1 | -1, x: number, d: number, y: number, clip: ClipName, about: number) => {
            const german = side > 0, french = !german && x > 14;
            const kind = german ? early ? 'pickelhaube' : 'stahlhelm' : french ? early ? 'soldier-1914' : 'adrian' : early ? 'soldier-1914' : 'brodie';
            const tints = german ? GREY : french ? BLUE : KHAKI;
            list.push({ kind, position: [x, y, side * LINE + bend(x) + d * side], facing: (german ? Math.PI : 0) + bendAngle(x) + about, clip, phase: random() * 9, tint: tints[Math.floor(random() * tints.length)], size: .95 + random() * .09 });
        };
        for (const side of [1, -1] as const) for (let x = -58; x < 58; x += side > 0 ? 2.7 : 3.8) {
            const at = x + random() * 1.4, r = random();
            if (mood === 'broken' && (side < 0 || r < .8)) continue;
            if (mood === 'quiet') {
                if (r < .6) stand(side, at, -1.2, STEP + .1, r < .3 ? 'look' : 'wait', (random() - .5) * .8);
                continue;
            }
            if (r < .56) stand(side, at, -1.17, STEP + .1, r < .36 ? 'aim' : 'look', (random() - .5) * .2);
            else if (r < .72) stand(side, at, -.55, FLOOR + .06, 'sit', Math.PI);
            else if (r < .88) stand(side, at, .8, FLOOR + .06, r < .8 ? 'wait' : 'crouch', random() * 3);
        }
        if (mood === 'quiet') {
            const friends: [string, string[]][] = [['stahlhelm', GREY], ['brodie', KHAKI], ['adrian', BLUE]];
            for (let i = 0; i < 30; i++) {
                const knot = i % 6, x = [-21, -12, 11, 20, -28, 27][knot] + Math.cos(i * 1.31) * 1.7, z = [38, 34, 33, 39, 32, 31][knot] + Math.sin(i * 1.31) * 1.7;
                const [kind, tints] = friends[Math.floor(i / 6) % 3];
                list.push({ kind, position: [x, .03, z], facing: Math.atan2(-Math.cos(i * 1.31), -Math.sin(i * 1.31)), clip: (['talk', 'listen', 'nod', 'talk2', 'cheer'] as const)[Math.floor(i / 6)], phase: random() * 9, tint: tints[i % tints.length] });
            }
        }
        return list;
    }, [mood]);
    return <Crowd members={men} metre={METRE} clips={mood === 'quiet' ? ['cheer'] : undefined} />;
}

/** A relief moving up along the trench floor. */
function Relief() {
    const men = useMemo<Member[]>(() => Array.from({ length: 11 }, (_, i) => ({ kind: 'stahlhelm', position: [i, FLOOR, LINE], clip: 'walk', phase: i * .37, tint: GREY[i % 3], size: .96 + i % 4 * .025 })), []);
    const drive = useCallback((live: Live[], time: number) => live.forEach((l, i) => {
        const x = 46 - THREE.MathUtils.euclideanModulo(time * 1.75 + i * 2.5 + 38, 92);
        Object.assign(l, { x, y: FLOOR + .13, z: LINE + bend(x) + .35, facing: -Math.PI / 2 + bendAngle(x), rate: .84 });
    }), []);
    return <Crowd members={men} metre={METRE} drive={drive} />;
}

/** August 1918: infantry walking forward behind the tanks. */
function Advance({ holes }: { holes: Hole[] }) {
    const men = useMemo<Member[]>(() => {
        const random = mulberry32(88);
        return Array.from({ length: 52 }, (_, i) => {
            const x = -44 + random() * 82, french = x > 12;
            return { kind: french ? 'adrian' : 'brodie', position: [x, 0, -47 + random() * 19 + (i % 2 ? 3 : 0)], clip: random() < .72 ? 'march' : 'charge', phase: random() * 4, tint: (french ? BLUE : KHAKI)[i % 2], size: .95 + random() * .1 };
        });
    }, []);
    const drive = useCallback((live: Live[], _: number, delta: number) => live.forEach((l, i) => {
        l.z += delta * (men[i].clip === 'march' ? 1.7 : 2.5);
        if (l.z > 40) l.z = -40;
        l.y = Math.max(-1.6, frontHeight(holes, l.x, l.z));
    }), [holes, men]);
    return <Crowd members={men} metre={METRE} drive={drive} />;
}

const nests: [number, number][] = [[-9.5, 1], [22, 1], [-34, 1], [4, -1], [-24, -1]];

function StandDown({ peace1918, visible }: { peace1918: boolean; visible: boolean }) {
    const flag = useRef<THREE.Group>(null);
    useFrame(({ clock }, delta) => {
        if (!flag.current) return;
        flag.current.scale.y = THREE.MathUtils.damp(flag.current.scale.y, visible ? 1 : .18, 2.6, delta);
        flag.current.rotation.y = Math.sin(clock.elapsedTime * 3) * .15;
    });
    return (
        <group position={[0, .1, 46]}>
            <DispatchTable at={[0, 0, 0]} papers={5} width={4.5} />
            <PeriodFigure at={[-1.7, 0, -1.6]} wardrobe="soldier" coat="#8a7c58" scale={1.42} pose={visible ? 'reach' : 'stand'} facing={.3} />
            <PeriodFigure at={[1.4, 0, -1.65]} wardrobe="soldier" coat={peace1918 ? '#7d8475' : '#7587a0'} scale={1.45} pose="lean" facing={-.38} />
            <group ref={flag} position={[3.4, 0, -.2]} scale={[1, .18, 1]}>
                <mesh position={[0, 2.6, 0]} castShadow><cylinderGeometry args={[.05, .06, 5.2, 8]} /><meshStandardMaterial color="#7a6850" roughness={.85} /></mesh>
                <mesh position={[.74, 4.48, 0]} rotation={[.07, .31, .12]} castShadow>
                    <planeGeometry args={[1.5, .89, 8, 4]} />
                    <meshStandardMaterial color="#e0d9c8" roughness={.87} side={THREE.DoubleSide} />
                </mesh>
            </group>
        </group>
    );
}

const fires: { at: Vec3; height: number; spread: number }[] = [{ at: [-58, 1, -88], height: 46, spread: 1.5 }, { at: [66, 1, -84], height: 38, spread: 1.2 }, { at: [44, 0, -22], height: 17, spread: .7 }, { at: [-40, 0, 14], height: 13, spread: .6 }];

export function FrontSet() {
    const beat = useExperience((s) => s.beatId);
    const index = useExperience((s) => s.narrationIndex);
    const ending = useExperience((s) => s.ending?.id);
    const peace1918 = beat === 'peace-1918' || beat === 'ending' && ending === 'negotiated-peace-1918';
    const peace = peace1918 || beat === 'stalemate' || beat === 'ending' && ending === 'negotiated-peace';
    const attack = beat === 'hundred-days';
    const quiet = peace && (index > 0 || beat === 'ending');
    // the third line of the race to the sea is about Verdun and the Somme: by then the woods are gone
    const race = beat === 'race-to-the-sea' && index < 2;
    const holes = useMemo(() => shellHoles(race), [race]);
    return (
        <group>
            <Ground holes={holes} fresh={race} />
            <Trench side={1} />
            <Trench side={-1} />
            <Wire z={33} holes={holes} />
            <Wire z={-33} holes={holes} />
            <Remains holes={holes} fresh={race} />
            <Garrison mood={race ? 'fresh' : quiet ? 'quiet' : attack ? 'broken' : 'hold'} />
            {!race && !quiet && !attack && <Relief />}
            {attack && <Advance holes={holes} />}
            {!quiet && nests.map(([x, side]) => <group key={x} position={[x, .82, side * (LINE - 2.05) + bend(x)]} rotation={[0, side > 0 ? Math.PI : 0, 0]} scale={METRE}><Model build={buildMachineGun} /></group>)}
            {!race && <Tank at={[-17, attack ? -41 : -63]} heading={attack ? 0 : -.3} holes={holes} rolling={attack} />}
            {!race && <Tank at={[12.5, attack ? -38 : -66]} heading={attack ? 0 : .24} holes={holes} rolling={attack} />}
            {attack && <Tank at={[-27.5, -45]} heading={0} holes={holes} rolling />}
            {!race && !quiet && <Balloon />}
            {!quiet && <Aircraft radius={54} phase={-1.1} enemy />}
            {!quiet && !race && <Aircraft radius={75} phase={1.1} height={31} />}
            {!quiet && <Barrage far={beat === 'explore-front' || race} />}
            {(!attack || index < 2) && <Flag position={[0, .1, 59.2]} kind="german-empire" height={6.8} size={.62} />}
            {attack && index >= 2 && <Flag position={[-2, .1, 56]} kind="france" height={7.2} size={.65} />}
            <Flag position={[-23, .1, -58]} kind="uk" height={7.1} size={.67} />
            <Flag position={[25, .1, -57]} kind="france" height={7.2} size={.61} />
            {peace && <StandDown peace1918={peace1918} visible={quiet} />}
            {beat === 'explore-front' && (
                <>
                    <DispatchTable at={[0, .11, 59]} papers={4} width={4.35} />
                    <PeriodFigure at={[1.1, .13, 57.3]} wardrobe="soldier" coat="#7d8475" scale={1.45} pose="reach" facing={.33} />
                </>
            )}
            {!quiet && !race && fires.map(f => <SmokeColumn key={f.at[0]} {...f} color="#57514a" />)}
            <hemisphereLight args={[quiet ? '#e0d2b3' : '#d4d9d7', '#6b5145', quiet ? .55 : .36]} />
        </group>
    );
}
