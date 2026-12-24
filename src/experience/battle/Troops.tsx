/* The two armies: every unit of the simulation is drawn as a small file of real soldiers. */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ArmyConfig, BattleConfig, BattleSide } from '../types';
import { gaitFor, HELMETS, HOOF, SADDLE } from '../people/casting';
import type { ClipName } from '../people/clips';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { isModernEra, usesFirearms, type BattleState, type Unit } from './battleSim';
import { buildMachineGun, buildTank, paintedMetal } from './machines';

/** Scene units in one metre on the battlefields. */
export const FIELD_METRE = 1.85;
/** Tanks and guns are drawn a little smaller than life so that a battalion fits its frontage. */
export const MACHINE_METRE = 1.3;
/** Room for flanking cavalry and reinforcements. */
const AIRY = { airy: true };
export const EXTRA = 80;

interface Uniforms { foot: string[]; shooters: string[]; rider: string; horse: 'horse' | 'horse-dark' | 'horse-light' | 'horse-grey' }

function dress(config: BattleConfig, side: BattleSide): Uniforms {
    const army: ArmyConfig = config[side];
    const horse = side === 'player' ? 'horse' : 'horse-dark';
    if (config.id === 'mars') return { foot: ['spacesuit-armed'], shooters: ['spacesuit-armed'], rider: 'spacesuit-armed', horse };
    if (config.id === 'chosin' && side === 'enemy') return { foot: ['pva'], shooters: ['pva'], rider: 'pva', horse };
    if (config.id === 'sa' || config.id === 'odeon') {
        if (side === 'player') return { foot: ['police-armed'], shooters: ['police-armed', 'stahlhelm'], rider: 'police-armed', horse };
        // brown shirts and field caps, without badges
        return { foot: config.id === 'sa' ? ['soldier-1914'] : ['stahlhelm', 'soldier-1914', 'stahlhelm'], shooters: ['soldier-1914'], rider: 'soldier-1914', horse };
    }
    if (config.id === 'bastille' && side === 'player') return { foot: ['sansculotte', 'sansculotte', 'musketeer', 'colonial-worker'], shooters: ['musketeer'], rider: 'hussar', horse };
    if (config.id === 'antietam' || config.id === 'gettysburg') return { foot: ['civilwar'], shooters: ['civilwar'], rider: 'civilwar-rider', horse };
    if (config.era === 'musket') {
        const napoleonic = config.id === 'marengo' || config.id === 'valmy';
        return { foot: napoleonic ? ['musketeer', 'musketeer', 'musketeer', 'grenadier'] : ['musketeer'], shooters: ['musketeer'], rider: 'hussar', horse };
    }
    if (isModernEra(config)) {
        const kind = HELMETS[army.helmet ?? (side === 'enemy' ? 'stahlhelm' : config.era === 'ww2' ? 'm1' : 'brodie')];
        return { foot: [kind], shooters: [kind], rider: kind, horse };
    }
    return { foot: ['timurid-spear'], shooters: ['timurid-archer'], rider: 'timurid-rider', horse };
}

/** What the army wore, where the map's marker colour is too far from it. */
const CLOTH: Partial<Record<string, Partial<Record<BattleSide, string>>>> = {
    chosin: { player: '#6d7052', enemy: '#a08d68' }, pusan: { player: '#6d7052' }, marne: { player: '#6c7468' }, convoy: { enemy: '#8a7a4f' },
};
const clothOf = (config: BattleConfig, side: BattleSide) => CLOTH[config.id]?.[side] ?? config[side].color;

const noise = (n: number) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
};

/** Where the others of a file stand: [to the side, behind], in scene units. */
const FILE: [number, number][] = [[0, 0], [1.55, .1], [.2, 1.55], [1.75, 1.65]];
const LOOSE: [number, number][] = [[0, 0], [1.7, 1.2], [-.4, 2.3], [2, 2.9]];

interface Post { side: BattleSide; type: 'infantry' | 'cavalry' | 'archer'; n: number; k: number; horse?: number }

function muster(config: BattleConfig, sim: BattleState, compact: boolean) {
    const men: Member[] = [], horses: Member[] = [], posts: Post[] = [];
    const armour = config.era === 'ww2', modern = isModernEra(config);
    const deep = compact ? 2 : modern ? 3 : 4;
    const colour = new THREE.Color(), hsl = { h: 0, s: 0, l: 0 };
    for (const side of ['player', 'enemy'] as const) {
        const kit = dress(config, side);
        const count = (type: Unit['type']) => sim.units.filter(u => u.side === side && u.type === type).length;
        const tint = (i: number) => {
            colour.set(clothOf(config, side)).getHSL(hsl);
            // the figures' cloth is already shaded, so dark dyes are lifted a little; period dyes were never neon
            return `#${colour.setHSL(hsl.h, hsl.s * .84, Math.min(1, hsl.l * ((hsl.s > .4 ? .62 : .98) + noise(i) * .2))).getHexString()}`;
        };
        const add = (type: Post['type'], n: number, k: number, kind: string, horse?: string) => {
            const i = men.length;
            const base = { position: [0, -50, 0] as const, size: .96 + noise(i + .3) * .09 };
            posts.push({ side, type, n, k, horse: horse ? horses.length : undefined });
            men.push({ kind, tint: tint(i), ...base });
            if (horse) horses.push({ kind: horse, ...base });
        };
        const base = count('infantry');
        for (let n = 0; n < base + EXTRA; n++) {
            for (let k = 0; k < (n < base ? deep : 1); k++) add('infantry', n, k, kit.foot[(n * 3 + k) % kit.foot.length]);
        }
        for (let n = 0; n < count('archer'); n++) for (let k = 0; k < (modern && !compact ? 2 : 1); k++) add('archer', n, k, kit.shooters[n % kit.shooters.length]);
        if (!armour) {
            const riders = count('cavalry');
            for (let n = 0; n < riders + EXTRA / 2; n++) add('cavalry', n, 0, kit.rider, n % 7 === 3 ? 'horse-light' : n % 11 === 5 ? 'horse-grey' : kit.horse);
        }
    }
    return { men, horses, posts };
}

const MOVES: ClipName[] = ['breathe', 'aim', 'fire', 'reload', 'march', 'charge', 'run', 'thrust', 'draw', 'crouch', 'fall', 'fall2', 'cheer', 'slash'];
const RIDES: ClipName[] = ['ride', 'ride-charge'];
const GAITS: ClipName[] = ['walk', 'run'];
/** The riders' crowd moves the horses. */
const led = () => undefined;

export function Troops({ sim, config, compact, elevation, shadow = true }: {
    sim: BattleState; config: BattleConfig; compact: boolean; elevation: (x: number, z: number) => number; shadow?: boolean;
}) {
    const { men, horses, posts } = useMemo(() => muster(config, sim, compact), [config, sim, compact]);
    const herd = useRef<Live[] | null>(null);
    const guns = useRef<THREE.InstancedMesh>(null);
    const modern = isModernEra(config), firearms = usesFirearms(config);
    /** Seconds into the current motion, and whether the man has been put on the field yet. */
    const film = useMemo(() => ({ phase: Float32Array.from(men, (_, i) => noise(i) * 9), placed: new Uint8Array(men.length), last: 0 }), [men]);
    const crews = useMemo(() => modern ? sim.units.filter(u => u.type === 'archer').length : 0, [modern, sim]);
    const gun = useMemo(() => crews ? buildMachineGun() : null, [crews]);
    const metal = useMemo(paintedMetal, []);
    useEffect(() => () => { gun?.dispose(); }, [gun]);
    useEffect(() => () => metal.dispose(), [metal]);

    const yard = useMemo<Yard>(() => new Map(), []);
    const drive = useCallback((live: Live[], now: number, delta: number) => {
        const t = sim.time;
        // before the first shot the ranks breathe in real time, afterwards everything follows the battle's clock
        const dt = t === 0 ? delta : Math.min(Math.max(t - film.last, 0), .2);
        film.last = t;
        const ease = 1 - Math.exp(-Math.min(delta, .1) * 13);
        const roll = { player: { infantry: [], cavalry: [], archer: [] }, enemy: { infantry: [], cavalry: [], archer: [] } } as Record<BattleSide, Record<Unit['type'], Unit[]>>;
        for (const u of sim.units) roll[u.side][u.type].push(u);
        park(sim, yard, delta);
        const charging = sim.abilities.charge.active > 0;
        let tripods = 0;

        posts.forEach((post, i) => {
            const l = live[i], u = roll[post.side][post.type][post.n];
            const mount = post.horse === undefined ? undefined : herd.current?.[post.horse];
            l.hidden = !u;
            if (!u) { if (mount) mount.hidden = true; return; }
            const luck = noise(i + 17), { k } = post;
            const [aside, behind] = (modern ? LOOSE : FILE)[k];
            const sin = Math.sin(u.heading), cos = Math.cos(u.heading);
            let x = u.x + cos * aside - sin * behind + (luck - .5) * (modern ? 1.3 : .22), z = u.z - sin * aside - cos * behind + (noise(i + 5) - .5) * (modern ? 1.3 : .22);
            if (u.state !== 'dead' && k < 2) {
                // a blow throws the man back a step, his own carries him forward
                const hurt = t - u.lastHit, struck = t - u.lastAttack, near = post.type !== 'archer' && !(firearms && post.type === 'infantry');
                const lean = (hurt < .4 ? (hurt / .4 - 1) * .95 : 0) + (near && struck < .45 ? Math.sin(struck / .45 * Math.PI) * .8 : 0);
                x += sin * lean; z += cos * lean;
            }
            // walk round the tanks
            for (const tank of yard.values()) {
                const dx = x - tank.x, dz = z - tank.z, gap = Math.hypot(dx, dz), room = 3.3;
                if (gap < room && u.state !== 'dead') {
                    const s = Math.sin(tank.heading), c = Math.cos(tank.heading), side = Math.sign(dx * c - dz * s || 1), across = Math.abs(dx * c - dz * s);
                    x += c * side * (room - across);
                    z -= s * side * (room - across);
                    break;
                }
            }
            const dead = u.state === 'dead' && u.deadT > k * .22 + luck * .25;
            const fresh = !film.placed[i];
            if (fresh || Math.abs(l.x - x) + Math.abs(l.z - z) > 9) { l.x = x; l.z = z; l.facing = u.heading; film.placed[i] = 1; }
            if (!dead) {
                l.x += (x - l.x) * ease;
                l.z += (z - l.z) * ease;
                l.facing += Math.atan2(Math.sin(u.heading - l.facing), Math.cos(u.heading - l.facing)) * ease * .6;
            }
            l.y = elevation(l.x, l.z);

            const moving = t > 0 && (u.state === 'advance' || u.state === 'rout');
            const surge = charging && post.side === 'player' && (post.type === 'cavalry' || firearms && post.type === 'infantry');
            const foe = u.target >= 0 ? sim.units[u.target] : undefined;
            const apart = foe ? Math.hypot(foe.x - u.x, foe.z - u.z) : 99;
            const pace = u.speed * (u.state === 'rout' ? 1.4 : surge ? post.type === 'cavalry' ? 2 : 1.6 : 1) / FIELD_METRE;
            let clip: ClipName = 'breathe', rate = 1, exact = -1;

            if (mount) {
                const gallop = moving && pace > 2.4;
                clip = gallop || u.state === 'fight' ? 'ride-charge' : 'ride';
                rate = moving ? 1 : u.state === 'fight' ? .7 : .35;
                Object.assign(mount, { x: l.x, y: l.y, z: l.z, facing: l.facing, size: l.size, hidden: false });
                const gait: ClipName = gallop ? 'run' : moving ? 'walk' : 'idle';
                mount.since = now - film.phase[i];
                mount.clip = gait;
                mount.rate = gait === 'idle' ? 1 : pace / HOOF[gait];
                l.y += SADDLE.horse * FIELD_METRE * l.size;
                if (u.state === 'dead') {
                    // the rider drops and the horse bolts
                    const gone = u.deadT * 9;
                    mount.x += sin * gone; mount.z += cos * gone;
                    mount.y = elevation(mount.x, mount.z);
                    mount.clip = 'run'; mount.rate = .9;
                    mount.hidden = u.deadT > 5;
                    l.y = Math.max(elevation(l.x, l.z), l.y - u.deadT ** 2 * 9);
                }
            } else if (moving) {
                ({ clip, rate } = gaitFor(pace, u.state !== 'rout'));
                if (u.state === 'rout') clip = 'run';
            } else if (u.state === 'fight') {
                const since = t - u.lastAttack;
                if (post.type === 'archer' && !firearms) clip = 'draw';
                else if (post.type === 'archer' && modern) clip = 'crouch';
                else if (!firearms || apart < 5) { clip = 'thrust'; rate = .8 + luck * .4; }
                else if (k === 0 && since < .7) { clip = 'fire'; exact = since; }
                else {
                    // the rest of the file fire in turn: load, level, shoot
                    const turn = modern ? 2.6 : 5.2, c = (t + luck * turn + k) % turn;
                    if (c < .7) { clip = 'fire'; exact = c; }
                    else clip = !modern && c < 3.4 ? 'reload' : 'aim';
                }
            } else if (sim.outcome && u.state === 'hold') {
                // arms and weapons go up, some leap, and the ranks loosen: it has to read from high above
                clip = luck < .4 ? 'slash' : luck < .86 ? 'cheer' : 'breathe'; rate = clip === 'slash' ? .5 + luck * .4 : .85 + luck * .4;
                l.y += Math.max(0, Math.sin((now + luck * 9) * (4.6 + luck * 2)) - .35) * (luck < .86 && (luck * 10) % 1 < .6 ? .55 : 0) * FIELD_METRE;
                l.facing += Math.sin(luck * 40) * .035 * Math.max(0, 1 - Math.abs(Math.sin(u.heading - l.facing)) * 1.1);
            } else if (u.state === 'hold' && t > 0) {
                clip = post.type === 'archer' && modern ? 'crouch' : firearms ? modern && luck < .45 ? 'crouch' : 'aim' : 'breathe';
            } else if (post.type === 'archer' && modern && u.state === 'hold') clip = 'crouch';
            if (dead) { clip = luck > .5 ? 'fall' : 'fall2'; exact = u.deadT - k * .22 - luck * .25; }

            if (exact >= 0) film.phase[i] = exact;
            else if (l.clip !== clip) film.phase[i] = luck * 3;
            else film.phase[i] += dt * rate;
            l.clip = clip;
            l.since = now - film.phase[i];
            if (mount) { mount.since = now - film.phase[i] * mount.rate; mount.rate = 1; }

            if (guns.current && clip === 'crouch' && post.type === 'archer' && k === 0 && tripods < crews) {
                const reach = .95 * FIELD_METRE;
                spot.position.set(l.x + Math.sin(l.facing) * reach, elevation(l.x + Math.sin(l.facing) * reach, l.z + Math.cos(l.facing) * reach), l.z + Math.cos(l.facing) * reach);
                spot.rotation.set(0, l.facing, 0);
                spot.scale.setScalar(FIELD_METRE * 1.1);
                spot.updateMatrix();
                guns.current.setMatrixAt(tripods++, spot.matrix);
            }
        });
        if (guns.current) { guns.current.count = tripods; guns.current.instanceMatrix.needsUpdate = true; }
    }, [sim, posts, film, elevation, modern, firearms, crews, yard]);

    return <group userData={AIRY}>
        <Crowd members={men} metre={FIELD_METRE} clips={horses.length ? [...MOVES, ...RIDES] : MOVES} drive={drive} detail={20} shadow={shadow} />
        {horses.length > 0 && <Crowd members={horses} metre={FIELD_METRE} clips={GAITS} live={herd} drive={led} detail={20} shadow={shadow} />}
        {gun && <instancedMesh ref={guns} args={[gun, metal, crews]} frustumCulled={false} castShadow />}
        {config.era === 'ww2' && <><Armour sim={sim} side="player" yard={yard} elevation={elevation} /><Armour sim={sim} side="enemy" yard={yard} elevation={elevation} /></>}
    </group>;
}

const spot = new THREE.Object3D();
const rise = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const tilt = new THREE.Quaternion();

/** Where each tank is drawn. The simulation lets them share a spot, the eye does not. */
type Yard = Map<Unit, { x: number; z: number; heading: number }>;

function park(sim: BattleState, yard: Yard, delta: number) {
    if (sim.config.era !== 'ww2') return;
    const step = Math.min(delta, .1), ease = 1 - Math.exp(-step * 5);
    for (const u of sim.units) {
        if (u.type !== 'cavalry') continue;
        let p = yard.get(u);
        if (!p) yard.set(u, p = { x: u.x, z: u.z, heading: u.heading });
        if (u.state === 'dead') continue;
        p.x += (u.x - p.x) * ease;
        p.z += (u.z - p.z) * ease;
        p.heading += Math.atan2(Math.sin(u.heading - p.heading), Math.cos(u.heading - p.heading)) * ease * .4;
    }
    const all = [...yard.values()], room = 7.6;
    for (let round = 0; round < 3; round++) for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j], dx = b.x - a.x || .01 * (i - j), dz = b.z - a.z, gap = Math.hypot(dx, dz) || .01;
        if (gap >= room) continue;
        const push = (room - gap) / gap * .25;
        a.x -= dx * push; a.z -= dz * push;
        b.x += dx * push; b.z += dz * push;
    }
}

/** Tanks follow the slope of the ground, rock back when they fire and burn out when they are hit. */
function Armour({ sim, side, yard, elevation }: { sim: BattleState; side: BattleSide; yard: Yard; elevation: (x: number, z: number) => number }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const { helmet } = sim.config[side], color = clothOf(sim.config, side);
    const shape = useMemo(() => buildTank(color, helmet ?? (side === 'enemy' ? 'stahlhelm' : 'm1')), [color, helmet, side]);
    const paint = useMemo(paintedMetal, []);
    const size = useMemo(() => sim.units.filter(u => u.side === side && u.type === 'cavalry').length + EXTRA / 2, [sim, side]);
    useEffect(() => () => shape.dispose(), [shape]);
    useEffect(() => () => paint.dispose(), [paint]);
    const char = useMemo(() => [new THREE.Color('#ffffff'), new THREE.Color('#3a3430')], []);
    useFrame(() => {
        const mesh = ref.current;
        if (!mesh) return;
        let n = 0;
        for (const u of sim.units) {
            if (u.side !== side || u.type !== 'cavalry' || n >= size) continue;
            const p = yard.get(u);
            if (!p) continue;
            const { x, z, heading: facing } = p, y = elevation(x, z), step = 2;
            rise.set(elevation(x - step, z) - elevation(x + step, z), step * 2, elevation(x, z - step) - elevation(x, z + step)).normalize();
            const kick = Math.max(0, 1 - (sim.time - u.lastAttack) / .45);
            const dead = u.state === 'dead';
            spot.position.set(x - Math.sin(facing) * kick * .3, y - (dead ? .1 : 0), z - Math.cos(facing) * kick * .3);
            spot.rotation.set(-kick * .05 + (dead ? .05 : Math.sin(sim.time * 5 + u.bobPhase) * (u.state === 'advance' ? .012 : 0)), facing, dead ? .07 : 0, 'YXZ');
            spot.quaternion.premultiply(tilt.setFromUnitVectors(UP, rise));
            spot.scale.setScalar(MACHINE_METRE);
            spot.updateMatrix();
            mesh.setMatrixAt(n, spot.matrix);
            mesh.setColorAt(n++, char[dead ? 1 : 0]);
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
    return <instancedMesh ref={ref} args={[shape, paint, size]} frustumCulled={false} castShadow receiveShadow />;
}
