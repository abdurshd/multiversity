/* Omaha Beach's defences and the first wave on the sand. */
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { buildApron, buildBurntTank, buildHedgehog } from './army';
import { buildCasemate, buildFlotsam, buildGate, buildGunPit, buildRamp, buildShingle, buildStake } from './beachKit';
import { coastHeight } from './coast';
import { Many, type Placed } from './Many';

const M = 2.13;
const brokenCasemate = () => buildCasemate(true);
const wholeCasemate = () => buildCasemate(false);
const flotsamA = () => buildFlotsam(3), flotsamB = () => buildFlotsam(11);
const shingle = () => buildShingle(coastHeight);
const burnt = () => buildBurntTank('m1');
/** Draws, gaps the columns use, and the lane where the player's men come ashore stay clear. */
const open = (x: number) => Math.abs(x - 9) > 11 && Math.abs(x + 76) > 8;

/** Rows of steel and timber below the tide mark; `extra` is how many weeks of work the wait gave the defenders. */
export function Obstacles({ extra }: { extra: number }) {
    const rows = useMemo(() => {
        const random = mulberry32(31), hogs: Placed[] = [], gates: Placed[] = [], stakes: Placed[] = [], ramps: Placed[] = [], wire: Placed[] = [], litter: [Placed[], Placed[]] = [[], []];
        const put = (list: Placed[], x: number, z: number, turn: number, size = 1, lean?: [number, number, number]) => { if (open(x)) list.push({ at: [x, coastHeight(x, z) - .04, z], size: M * size, turn, lean, tint: random() < .5 ? '#ffffff' : '#cfc6b8' }); };
        for (let i = 0; i < 46 + extra * 22; i++) put(hogs, (random() - .5) * 256, [13, 28, 41][i % (extra ? 3 : 2)] + (random() - .5) * 9, random() * 6.3, .88 + random() * .24, [(random() - .5) * .3, 0, (random() - .5) * .3]);
        for (let i = 0; i < 11 + extra * 5; i++) put(gates, -122 + i * 244 / (10 + extra * 5) + (random() - .5) * 7, 62 + random() * 5, (random() - .5) * .3, 1.05);
        for (let i = 0; i < 32 + extra * 14; i++) put(stakes, (random() - .5) * 252, 48 + (i % 2) * 6 + random() * 3, (random() - .5) * .35, .95 + random() * .2);
        for (let i = 0; i < 13 + extra * 5; i++) put(ramps, (random() - .5) * 250, 35 + random() * 5, (random() - .5) * .3, 1);
        // wire along the top of the shingle and again at the foot of the bluff
        for (let i = 0; i < 21; i++) { const x = -128 + i * 12.8, z = -21 + 4 * Math.sin(x * .08); put(wire, x, z, Math.cos(x * .08) * -.3); if (i % 2) put(wire, x + 4, z - 5.5, .1); }
        for (let i = 0; i < 26; i++) { const x = (random() - .5) * 190, z = i % 3 ? 66 + random() * 7 : -5 + random() * 40; litter[i % 2].push({ at: [x, coastHeight(x, z), z], size: M, turn: random() * 6 }); }
        return { hogs, gates, stakes, ramps, wire, litter };
    }, [extra]);
    return <>
        <Many build={buildHedgehog} items={rows.hogs} grain="metal" roughness={.85} metalness={.2} />
        <Many build={buildGate} items={rows.gates} grain="metal" roughness={.85} metalness={.2} />
        <Many build={buildStake} items={rows.stakes} />
        <Many build={buildRamp} items={rows.ramps} />
        <Many build={buildApron} items={rows.wire} shadow={false} />
        <Many build={flotsamA} items={rows.litter[0]} />
        <Many build={flotsamB} items={rows.litter[1]} />
        <Model build={shingle} grain="none" roughness={.95} metalness={0} />
    </>;
}

/** Casemates and gun pits on the bluff. A post sits on the lowest ground under it so no edge hangs in the air. */
export function Batteries({ taken, extra }: { taken: boolean; extra: number }) {
    const posts = useMemo(() => {
        const sites: [number, number, number, number][] = [[-94, -73, .16, 1.65], [-46, -79, -.2, 1.65], [4, -50, .16, 1.35], [48, -80, -.2, 1.65], [92, -73, .16, 1.65]];
        if (extra) sites.push([-28, -49, 0, 1.4], [30, -50, -.31, 1.4]);
        if (extra > 1) sites.push([9, -84, .24, 1.3]);
        const low = (x: number, z: number, s: number) => Math.min(...[[-5, 3.6], [5, 3.6], [0, 4], [-5, 0], [5, 0]].map(([a, b]) => coastHeight(x + a * s, z + b * s)));
        const all = sites.map(([x, z, turn, size]): Placed => ({ at: [x, low(x, z, size) + .1, z], size, turn }));
        const pits = [[-70, -58], [-20, -52], [22, -44], [66, -60], [-108, -60], [108, -58], [-58, -64], [36, -62]].map(([x, z]): Placed => ({ at: [x, coastHeight(x, z) + .35, z], size: M, turn: Math.sin(x) * .4 }));
        return { whole: taken ? all.slice(3) : all, broken: taken ? all.slice(0, 3) : [], pits };
    }, [taken, extra]);
    return <>
        {posts.whole.length > 0 && <Many build={wholeCasemate} items={posts.whole} />}
        {posts.broken.length > 0 && <Many build={brokenCasemate} items={posts.broken} />}
        <Many build={buildGunPit} items={posts.pits} />
    </>;
}

/** Shells falling on the sand: a jet of earth, then smoke that thins as it spreads. */
export function ShellBursts({ spots }: { spots: [number, number][] }) {
    const camera = useThree(s => s.camera), puffs = 13;
    const mesh = useMemo(() => {
        const out = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softSprite(), transparent: true, opacity: .62, depthWrite: false }), spots.length * puffs), tint = new THREE.Color();
        for (let i = 0; i < out.count; i++) out.setColorAt(i, tint.set(['#7a6b55', '#5e5447', '#8f8068', '#4b443c'][i % 4]));
        out.frustumCulled = false;
        return out;
    }, [spots]);
    const spot = useRef(new THREE.Object3D());
    useFrame(({ clock }) => {
        const d = spot.current;
        spots.forEach(([x, z], s) => {
            const t = (clock.elapsedTime * .8 + s * 2.37) % 6.5, ground = coastHeight(x, z);
            for (let k = 0; k < puffs; k++) {
                const a = k * 2.4 + s, high = k / puffs, rise = (1 - Math.exp(-t * 3.2)) * (2 + high * 12) - t * t * .34 * high, wide = .5 + t * (.55 + (k % 3) * .3);
                d.position.set(x + Math.cos(a) * wide * (1 - high * .5) + t * .7, ground + .6 + Math.max(0, rise), z + Math.sin(a) * wide * .7);
                d.scale.setScalar(t < .04 ? .001 : (1.6 + (1 - high) * 2 + t * .9) * Math.max(.001, 1 - (t / 6.5) ** 2));
                d.quaternion.copy(camera.quaternion);
                d.updateMatrix();
                mesh.setMatrixAt(s * puffs + k, d.matrix);
            }
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}

const BURSTS: [number, number][] = [[-34, 33], [27, 45], [-12, 22], [46, 18], [-58, 52], [3, 8]];
const TANKS: [number, number, number, boolean][] = [[-31, 46, 2.9, true], [31, 38, 3.4, true]];

/** The first minutes: men running from the ramps, others pressed behind steel or against the stones, tanks alight. */
export function FirstWave() {
    const still = useMemo<Member[]>(() => {
        const random = mulberry32(77), out: Member[] = [];
        const add = (x: number, z: number, clip: Member['clip'], facing = Math.PI) => out.push({ kind: 'm1', position: [x, coastHeight(x, z), z], facing: facing + (random() - .5) * .5, clip, tint: ['#6d7350', '#7a7a58', '#62694a'][out.length % 3], phase: random() * 7, size: .96 + random() * .08 });
        for (let i = 0; i < 17; i++) add(-44 + i * 5.3 + random() * 2, -6.4 + 4 * Math.sin((-44 + i * 5.3) * .08) + random() * 1.4, i % 4 === 0 ? 'aim' : i % 4 === 2 ? 'kneel' : 'crouch');
        for (const [x, z] of [[-27.5, 50], [-29.6, 51.2], [-33, 51.4], [28.6, 43], [30.8, 43.8], [33.4, 43.2], [-14, 45], [-16.2, 46], [-3.6, 33], [-5.4, 34.2]]) add(x, z, out.length % 3 ? 'crouch' : 'kneel');
        return out;
    }, []);
    const running = useMemo<Member[]>(() => Array.from({ length: 34 }, (_, i): Member => ({ kind: 'm1', position: [0, 0, 60], clip: 'run', tint: ['#6d7350', '#7a7a58', '#62694a'][i % 3], phase: i * .61, size: .96 + (i % 5) * .02 })), []);
    const drive = useMemo(() => (live: Live[], time: number) => live.forEach((m, i) => {
        const lane = [-23, -10, 1, 12, 24, -36][i % 6], span = 84, d = (time * (5.4 + (i % 5) * .3) + i * 13.7) % span, z = 78 - d, x = lane + Math.sin(i * 7.1) * 4 + Math.sin(z * .07 + i) * 1.8;
        Object.assign(m, { x, y: coastHeight(x, z), z, facing: Math.PI + Math.cos(z * .07 + i) * .12, rate: 1.05 });
    }), []);
    return <>
        <Crowd members={still} metre={M} />
        <Crowd members={running} metre={M} drive={drive} />
        {TANKS.map(([x, z, turn]) => <Model key={x} build={burnt} position={[x, coastHeight(x, z) - .2, z]} rotation={[0, turn, 0]} scale={1.05} roughness={.9} metalness={.1} />)}
        <ShellBursts spots={BURSTS} />
    </>;
}
