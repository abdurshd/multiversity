/* The two armies: every unit of the simulation is drawn as a small file of real soldiers. */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ArmyConfig, BattleConfig, BattleSide } from '../types';
import { HELMETS, HOOF, SADDLE, STEP } from '../people/casting';
import type { ClipName } from '../people/clips';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { ABILITIES, isModernEra, usesFirearms, type BattleState, type Unit } from './battleSim';
import { buildDrum, buildMachineGun, buildRover, buildTank, paintedMetal } from './machines';
import { Bearers } from './Bearers';
import { sinceVolley } from './drill';
import { captain, outside, shut } from './leadership';
import { FIELD_METRE } from './scale';

/** Tanks and guns are drawn a little smaller than life so that a battalion fits its frontage. */
export const MACHINE_METRE = 1.3;
/** Room for flanking cavalry and reinforcements. */
const AIRY = { airy: true };
export const EXTRA = 80;

interface Uniforms { foot: string[]; shooters: string[]; officer?: string; drummer?: string; rider: string; horse: 'horse' | 'horse-dark' | 'horse-light' | 'horse-grey' }

function dress(config: BattleConfig, side: BattleSide): Uniforms {
    const army: ArmyConfig = config[side];
    const horse = side === 'player' ? 'horse' : 'horse-dark';
    if (config.id === 'coup') return side === 'player' ? { foot: ['m1'], shooters: ['m1'], rider: 'm1', horse } : { foot: ['police-armed', 'stahlhelm'], shooters: ['stahlhelm'], officer: 'officer', rider: 'stahlhelm', horse };
    if (config.orders === 'future') return { foot: ['spacesuit-armed'], shooters: ['spacesuit-armed'], rider: 'spacesuit-armed', horse };
    if (config.id === 'chosin' && side === 'enemy') return { foot: ['pva'], shooters: ['pva'], rider: 'pva', horse };
    if (config.id === 'sa' || config.id === 'odeon') {
        if (side === 'player') return { foot: ['police-armed'], shooters: ['police-armed', 'stahlhelm'], rider: 'police-armed', horse };
        // brown shirts and field caps, without badges
        return { foot: config.id === 'sa' ? ['soldier-1914'] : ['stahlhelm', 'soldier-1914', 'stahlhelm'], shooters: ['soldier-1914'], rider: 'soldier-1914', horse };
    }
    if (config.id === 'bastille' && side === 'player') return { foot: ['sansculotte', 'sansculotte', 'musketeer', 'colonial-worker'], shooters: ['musketeer'], rider: 'hussar', horse };
    if (config.id === 'antietam' || config.id === 'gettysburg') return { foot: ['civilwar'], shooters: ['civilwar'], officer: 'civilwar-rider', drummer: 'civilwar', rider: 'civilwar-rider', horse };
    if (config.era === 'musket') {
        const napoleonic = config.id === 'marengo' || config.id === 'valmy';
        return { foot: napoleonic ? ['musketeer', 'musketeer', 'musketeer', 'grenadier'] : ['musketeer'], shooters: ['musketeer'], officer: 'officer-1825', drummer: 'musketeer', rider: 'hussar', horse };
    }
    if (isModernEra(config)) {
        const kind = HELMETS[army.helmet ?? (side === 'enemy' ? 'stahlhelm' : config.era === 'ww2' ? 'm1' : 'brodie')];
        return { foot: [kind], shooters: [kind], officer: kind === 'm1' ? undefined : kind === 'pickelhaube' || kind === 'adrian' || kind === 'soldier-1914' ? 'officer-1914' : 'officer', rider: kind, horse };
    }
    if (side === 'enemy' && config.id === 'china-campaign') return { foot: ['ming-spear', 'ming-spear', 'ming-archer'], shooters: ['ming-archer'], officer: 'ming-rider', rider: 'ming-rider', horse };
    if (side === 'enemy' && config.id === 'steppe-revolt') return { foot: ['horde-spear', 'timurid-spear', 'horde-spear'], shooters: ['timurid-archer'], officer: 'horde-rider', rider: 'horde-rider', horse };
    if (side === 'enemy' && config.id === 'gates-of-europe') return { foot: ['janissary'], shooters: ['janissary-archer'], officer: 'sipahi', rider: 'sipahi', horse };
    return { foot: ['timurid-spear'], shooters: ['timurid-archer'], officer: 'timurid-rider', rider: 'timurid-rider', horse };
}

/** What the army wore, where the map's marker colour is too far from it. */
const CLOTH: Partial<Record<string, Partial<Record<BattleSide, string>>>> = {
    chosin: { player: '#8d8f6c', enemy: '#b39f78' }, pusan: { player: '#94946e', enemy: '#a99a6c' }, marne: { player: '#8d968a' }, kaiserschlacht: { player: '#8d968a', enemy: '#ab9a6c' },
    convoy: { player: '#9b9a70', enemy: '#a8935c' }, cuba: { player: '#8f976c', enemy: '#9c9a62' }, omaha: { player: '#a39d74', enemy: '#87917f' }, alamein: { enemy: '#b3a477' },
    sudeten: { player: '#a09a68', enemy: '#87917f' }, sa: { player: '#628a72', enemy: '#a5814f' }, odeon: { player: '#628a72', enemy: '#8f8a6c' }, bendler: { player: '#949c8c', enemy: '#737d86' },
    coup: { player: '#8fa9c9', enemy: '#565b63' },
};
const clothOf = (config: BattleConfig, side: BattleSide) => CLOTH[config.id]?.[side] ?? config[side].color;

const noise = (n: number) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
};

/** Where the others of a file stand: [to the side, behind], in scene units. */
const FILE: [number, number][] = [[0, 0], [1.55, .1], [.2, 1.55], [1.75, 1.65]];
/** From 1914 a file is two men who move from cover to cover together. */
const LOOSE: [number, number][] = [[0, 0], [2.5, 1.5]];

interface Post { side: BattleSide; type: 'infantry' | 'cavalry' | 'archer'; n: number; k: number; horse?: number; staff?: 'officer' | 'drummer' }

function muster(config: BattleConfig, sim: BattleState, compact: boolean) {
    const men: Member[] = [], horses: Member[] = [], posts: Post[] = [];
    const armour = config.era === 'ww2', modern = isModernEra(config);
    const deep = modern ? 1 : compact ? 2 : 4;
    const colour = new THREE.Color(), hsl = { h: 0, s: 0, l: 0 };
    for (const side of ['player', 'enemy'] as const) {
        const kit = dress(config, side);
        const count = (type: Unit['type']) => sim.units.filter(u => u.side === side && u.type === type).length;
        const tint = (i: number) => {
            colour.set(clothOf(config, side)).getHSL(hsl);
            // the figures' cloth is already shaded, so dark dyes are lifted a little; period dyes were never neon
            return `#${colour.setHSL(hsl.h, hsl.s * .84, Math.min(1, hsl.l * ((hsl.s > .4 ? .62 : .98) + noise(i) * .2))).getHexString()}`;
        };
        const add = (type: Post['type'], n: number, k: number, kind: string, horse?: string, staff?: Post['staff']) => {
            const i = men.length;
            const base = { position: [0, -50, 0] as const, size: .96 + noise(i + .3) * .09 };
            posts.push({ side, type, n, k, horse: horse ? horses.length : undefined, staff });
            men.push({ kind, tint: tint(i), ...base });
            if (horse) horses.push({ kind: horse, ...base });
        };
        const base = count('infantry');
        for (let n = 0; n < base + EXTRA; n++) {
            for (let k = 0; k < (n < base ? deep : 1); k++) add('infantry', n, k, kit.foot[(n * 3 + k) % kit.foot.length]);
        }
        // one leads each company from the front, and a boy beats the step behind it
        if (kit.officer && !compact) for (let n = 0; n < base; n += modern ? 12 : 6) if (modern || n < base * .7) add('infantry', n, 0, kit.officer, undefined, 'officer');
        if (kit.drummer && !compact) for (let n = 3; n < base * .6; n += 12) add('infantry', n, 0, kit.drummer, undefined, 'drummer');
        for (let n = 0; n < count('archer'); n++) for (let k = 0; k < (modern && !compact ? 2 : 1); k++) add('archer', n, k, kit.shooters[n % kit.shooters.length]);
        if (!armour) {
            const riders = count('cavalry');
            for (let n = 0; n < riders + EXTRA / 2; n++) add('cavalry', n, 0, kit.rider, n % 7 === 3 ? 'horse-light' : n % 11 === 5 && config.era !== 'musket' ? 'horse-grey' : kit.horse);
        }
    }
    return { men, horses, posts };
}

const MOVES: ClipName[] = ['breathe', 'aim', 'fire', 'reload', 'march', 'charge', 'run', 'thrust', 'draw', 'crouch', 'kneel', 'fall', 'fall2', 'blast', 'cheer', 'slash', 'clap', 'urge', 'prone', 'prone-fire', 'trudge', 'captive', 'rest', 'look'];
/** Seconds a man takes to come to rest once he is hit, and how much room his body takes. */
const SINK = .9, BODY = 2.6;
/** Paved streets, where men kneel at corners rather than lie in the open. */
const PAVED = new Set(['odeon', 'sa', 'bendler', 'convoy', 'coup']);
const RIDES: ClipName[] = ['ride', 'ride-charge'];
const GAITS: ClipName[] = ['walk', 'trot', 'run', 'rear', 'tumble', 'crouch'];
/** Metres a second at which a soldier breaks into a jog. */
const JOG = 1.8;
/** The riders' crowd moves the horses. */
const led = () => undefined;

/** Something that men on foot walk round: its place, its long axis, half its length and half its breadth. */
interface Bulk { x: number; z: number; sin: number; cos: number; long: number; wide: number }

export function Troops({ sim, config, compact, elevation, shadow = true }: {
    sim: BattleState; config: BattleConfig; compact: boolean; elevation: (x: number, z: number) => number; shadow?: boolean;
}) {
    const { men, horses, posts } = useMemo(() => muster(config, sim, compact), [config, sim, compact]);
    const herd = useRef<Live[] | null>(null);
    const guns = useRef<THREE.InstancedMesh>(null);
    const modern = isModernEra(config), firearms = usesFirearms(config);
    const deep = modern ? 1 : compact ? 2 : 4;
    /** For each man: seconds into the current motion, his pace in metres a second, whether he is on the field yet, when he fell and which way. */
    const film = useMemo(() => ({
        phase: Float32Array.from(men, (_, i) => noise(i) * 9), pace: new Float32Array(men.length), placed: new Uint8Array(men.length),
        fell: new Float32Array(men.length).fill(-1), last: 0,
        // how far he has stepped aside for his neighbours
        ox: new Float32Array(men.length), oz: new Float32Array(men.length), afoot: new Uint8Array(men.length),
        // how he falls, and where he comes to rest beside those who fell before him
        way: new Uint8Array(men.length), broke: new Float32Array(men.length).fill(-1), rx: new Float32Array(men.length), rz: new Float32Array(men.length), graves: new Map<number, number[]>(),
    }), [men]);
    const drums = useRef<THREE.InstancedMesh>(null);
    const drummers = useMemo(() => posts.filter(p => p.staff === 'drummer').length, [posts]);
    const drum = useMemo(() => drummers ? buildDrum() : null, [drummers]);
    useEffect(() => () => { drum?.dispose(); }, [drum]);
    const crews = useMemo(() => modern ? sim.units.filter(u => u.type === 'archer').length : 0, [modern, sim]);
    const gun = useMemo(() => crews ? buildMachineGun() : null, [crews]);
    const metal = useMemo(paintedMetal, []);
    useEffect(() => () => { gun?.dispose(); }, [gun]);
    useEffect(() => () => metal.dispose(), [metal]);

    const yard = useMemo<Yard>(() => new Map(), []);
    /** The line from the lens to the commander, which has to stay open. */
    const lens = useMemo(() => ({ x: 0, y: 0, z: 0, dx: 0, dz: 1, reach: 0, drop: 0 }), []);
    const drive = useCallback((live: Live[], now: number, delta: number) => {
        const t = sim.time;
        // before the first shot the ranks breathe in real time, afterwards everything follows the battle's clock
        const dt = t === 0 ? delta : Math.min(Math.max(t - film.last, 0), .2);
        film.last = t;
        const settle = 1 - Math.exp(-dt * 7);
        const roll = { player: { infantry: [], cavalry: [], archer: [] }, enemy: { infantry: [], cavalry: [], archer: [] } } as Record<BattleSide, Record<Unit['type'], Unit[]>>;
        for (const u of sim.units) roll[u.side][u.type].push(u);
        park(sim, yard, t === 0 ? 0 : dt);
        const bulks: Bulk[] = [];
        for (const m of yard.values()) if (!m.gone) bulks.push({ x: m.x, z: m.z, sin: Math.sin(m.heading), cos: Math.cos(m.heading), long: m.tank ? 4.6 : 2.4, wide: m.tank ? 3 : 1.25 });
        if (captain.sim === sim) bulks.push({ x: captain.x, z: captain.z, sin: Math.sin(captain.heading), cos: Math.cos(captain.heading), long: captain.mounted ? 2.9 : 1.5, wide: captain.mounted ? 1.7 : 1.3 });
        const charging = sim.abilities.charge.active > 0, surgeSide = 'player';
        // men who can see their commander turn their heads when he comes, and when he gives an order
        const calls = sim.leader && (captain.since < 4.5 || sim.abilities.rally.active > ABILITIES.rally.duration - 2.6 || sim.marches.some(m => m && m.t < 1.8)) ? sim.leader : null;
        const down = sim.leader ? lens : null;
        // what has just burst, and the ball that comes skipping along the ground: whoever is near ducks, and whoever runs stumbles
        const struck = sim.impacts.filter(im => im.big && im.t < 1.5).map(im => ({ x: im.x, z: im.z, t: im.t, wide: 17 }));
        for (const s of sim.shots) if (s.age > .1 && s.y - elevation(s.x, s.z) < 7) struck.push({ x: s.x + s.vx * .06, z: s.z + s.vz * .06, t: .1, wide: 9 });
        let tripods = 0, beating = 0, i = -1;

        for (const post of posts) {
            const l = live[++i], u = roll[post.side][post.type][post.n];
            const mount = post.horse === undefined ? undefined : herd.current?.[post.horse];
            l.hidden = !u;
            if (!u) { if (mount) mount.hidden = true; continue; }
            const luck = noise(i + 17), { k } = post, foot = post.type === 'infantry';
            const sin = Math.sin(u.heading), cos = Math.cos(u.heading);
            const surge = charging && post.side === surgeSide && (post.type === 'cavalry' || firearms && foot);

            if (post.horse !== undefined) {
                // ── riders: the horse carries the man, and runs on without him ──
                const m = yard.get(u);
                if (!m || !mount) { l.hidden = true; continue; }
                const metres = m.speed / FIELD_METRE, dead = u.state === 'dead';
                const rear = m.rear < 1.7;
                const gait: ClipName = m.gone ? 'tumble' : rear ? 'rear' : metres > 3.9 ? 'run' : metres > 1.6 ? 'trot' : metres > .2 ? 'walk' : dead && m.loose > 11 ? 'crouch' : 'idle';
                if (mount.clip !== gait) film.phase[i] = gait === 'tumble' || gait === 'rear' ? 0 : luck * 2;
                film.phase[i] += dt * (gait === 'run' ? metres / HOOF.run : gait === 'trot' ? metres / HOOF.trot : gait === 'walk' ? Math.max(.6, metres / HOOF.walk) : 1);
                Object.assign(mount, { x: m.x, y: elevation(m.x, m.z), z: m.z, facing: m.heading, size: l.size, hidden: false, clip: gait, rate: 1, since: now - film.phase[i] });
                if (!dead) {
                    const beat = gait === 'run' ? film.phase[i] : gait === 'trot' ? film.phase[i] * 1.5 : film.phase[i];
                    const up = rear ? Math.sin(m.rear / 1.7 * Math.PI) : 0;
                    l.clip = gait === 'run' || u.state === 'fight' ? 'ride-charge' : 'ride';
                    l.x = m.x - Math.sin(m.heading) * up * .5; l.z = m.z - Math.cos(m.heading) * up * .5; l.facing = m.heading;
                    l.y = mount.y + SADDLE.horse * FIELD_METRE * l.size + up * .5;
                    l.pitch = -up * .35;
                    l.since = now - (gait === 'idle' ? film.phase[i] * .4 : beat);
                    film.fell[i] = -1;
                } else {
                    if (film.fell[i] < 0) { film.fell[i] = t - u.deadT; l.facing += (luck - .5) * 2.4; l.pitch = 0; }
                    l.clip = luck > .5 ? 'fall' : 'fall2';
                    l.y = Math.max(elevation(l.x, l.z), mount.y + SADDLE.horse * FIELD_METRE * l.size - u.deadT ** 2 * 9);
                    l.since = now - u.deadT;
                }
                l.rate = 1;
                if (down) {
                    // a horse is long: it leaves the picture sooner than a man would
                    const ex = m.x - down.x, ez = m.z - down.z, along = ex * down.dx + ez * down.dz;
                    mount.hidden = ex * ex + ez * ez < 34 || along > 0 && along < down.reach - 1 && Math.abs(ex * down.dz - ez * down.dx) < 2;
                    l.hidden = mount.hidden && !dead;
                }
                continue;
            }

            // ── how many of the file still stand, and which place this man takes: those behind step up ──
            const files = foot && !post.staff && post.n < roll[post.side].infantry.length ? deep : 1;
            const left = u.state === 'dead' ? 0 : Math.max(1, Math.ceil(u.hp / u.maxHp * files - .001));
            const turnToFall = (k + post.n) % files;
            const falls = turnToFall >= left || u.state === 'dead' && u.deadT > k * .22 + luck * .25;
            if (falls && film.fell[i] < 0) {
                film.fell[i] = t;
                if (film.placed[i]) {
                    const shell = sim.impacts.find(im => im.big && im.t < .5 && (im.x - l.x) ** 2 + (im.z - l.z) ** 2 < 62);
                    // a shell throws him away from where it struck; a man who runs falls forward; others sink where they stand
                    film.way[i] = shell ? 4 : l.clip === 'prone' || l.clip === 'prone-fire' ? 3 : (luck * 11) % 1 < .14 ? 5 : (luck * 7) % 1 < .3 ? 2 : (luck * 3) % 1 > .5 ? 1 : 0;
                    if (shell) l.facing = Math.atan2(shell.x - l.x, shell.z - l.z) + (luck - .5) * .8;
                    else if (film.way[i] !== 3) l.facing += (luck - .5) * (film.pace[i] > 1.5 ? 1 : 2.4);
                    const on = film.pace[i] > 1.5 && !shell ? 1.6 : 0, at = lay(film.graves, l.x + Math.sin(l.facing) * on, l.z + Math.cos(l.facing) * on, luck);
                    film.rx[i] = at[0]; film.rz[i] = at[1];
                }
            } else if (!falls && film.fell[i] >= 0 && u.hp > u.maxHp * (turnToFall + .35) / files) film.fell[i] = -1;
            let slot = k;
            for (let j = 0; j < k; j++) if ((j + post.n) % files >= left) slot--;

            if (film.fell[i] >= 0) {
                if (!film.placed[i]) { l.x = film.rx[i] = u.x; l.z = film.rz[i] = u.z; l.facing = u.heading; film.placed[i] = 1; }
                // some sink to their knees first
                const gone = t - film.fell[i], way = film.way[i], since = gone * (way === 4 ? .85 : .8 + luck * .45), knees = way === 2 ? .75 : way === 5 ? 1.2 : 0;
                // a few only sit down and hold the wound until the bearers come
                l.clip = way === 4 ? 'blast' : way === 3 ? 'prone' : since < knees ? 'crouch' : way === 5 ? 'rest' : way === 1 ? 'fall' : 'fall2';
                l.since = way === 3 ? now : now - (since < knees ? since : since - knees);
                if (gone < SINK + .1) { const k = Math.min(1, dt * 5); l.x += (film.rx[i] - l.x) * k; l.z += (film.rz[i] - l.z) * k; }
                l.y = elevation(l.x, l.z);
                l.rate = 1;
                film.pace[i] = 0;
                film.afoot[i] = 0;
                continue;
            }

            const [aside, behind] = post.staff === 'officer' ? modern ? [1.6, -3] : [.8, -2.5] : post.staff ? [0, firearms ? 5.6 : 6] : (modern ? LOOSE : FILE)[slot];
            // no line is a ruler: it bows with the ground, and every man stands where he found room; a line under way frays
            const under = u.state === 'advance' && t > 0, lane = u.lane ?? 0, own = post.type === 'infantry' ? modern ? 1.7 : firearms ? .62 : .8 : modern ? 1.3 : .5, fray = own * (under ? 1.35 : 1);
            const bow = modern || !foot ? 0 : (Math.sin(lane * 6.1 + (post.side === 'player' ? .8 : 2.9)) + Math.sin(lane * 14.3 + post.n * .02) * .6) * (under ? .95 : .55);
            const sideways = aside + (luck - .5) * fray + (under ? Math.sin(t * .7 + luck * 19) * .22 : 0), depth = behind + (noise(i + 5) - .5) * fray * 1.15 + bow + (under ? Math.sin(t * .53 + luck * 31) * .3 : 0);
            let x = u.x + cos * sideways - sin * depth, z = u.z - sin * sideways - cos * depth;
            // whoever breaks runs his own way; a few limp, and some throw up their hands
            const broken = u.state === 'rout';
            if (broken && film.broke[i] < 0) film.broke[i] = t; else if (!broken) film.broke[i] = -1;
            const fled = broken ? t - film.broke[i] : 0, lame = broken && luck < .14, yields = broken && firearms && luck > .88 && fled > .5;
            if (broken) { const off = Math.min(12, fled * 1.7); x += Math.sin(luck * 47) * off; z += Math.cos(luck * 47) * off * .6; }
            const foe = u.target >= 0 ? sim.units[u.target] : undefined;
            const apart = foe ? Math.hypot(foe.x - u.x, foe.z - u.z) : 99;
            const close = u.state === 'fight' && apart < 5 && post.type !== 'archer';
            x += film.ox[i]; z += film.oz[i];
            // one walks round horses, tanks and the general
            for (const m of bulks) {
                const dx = x - m.x, dz = z - m.z;
                if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue;
                const fore = dx * m.sin + dz * m.cos, across = dx * m.cos - dz * m.sin;
                if (Math.abs(fore) > m.long || Math.abs(across) > m.wide) continue;
                const push = (m.wide - Math.abs(across)) * (Math.sign(across) || 1);
                x += m.cos * push; z -= m.sin * push;
            }
            ({ x, z } = outside(x, z));
            if (yields) { x = l.x; z = l.z; }
            if (!film.placed[i] || !lame && Math.abs(l.x - x) + Math.abs(l.z - z) > 22) { l.x = x; l.z = z; l.facing = u.heading; film.placed[i] = 1; }

            // ── his own legs carry him to his place; nobody glides ──
            const dx = x - l.x, dz = z - l.z, gap = Math.hypot(dx, dz);
            const moving = t > 0 && (u.state === 'advance' || u.state === 'rout');
            const drill = u.speed * (u.state === 'rout' ? 1.4 : surge ? 1.6 : u.led ? 1.55 : u.order ? 1.2 : u.squad !== undefined ? 1.5 : 1);
            const fast = Math.max(drill * 1.45, 4.6);
            let v = gap < (moving ? .05 : .3) ? 0 : Math.min(fast, gap * 3 + (moving ? 0 : .35));
            if (lame) v = Math.min(v, 2.6);
            if (v * dt > gap) v = dt > 0 ? gap / dt : 0;
            if (v > 0 && dt > 0) {
                const nx = l.x + dx / gap * v * dt, nz = l.z + dz / gap * v * dt;
                if (gap < 9 && shut(nx, nz) && !shut(l.x, l.z)) {
                    // along the wall, not through it
                    if (!shut(nx, l.z)) l.x = nx; else if (!shut(l.x, nz)) l.z = nz; else v = 0;
                } else { l.x = nx; l.z = nz; }
            }
            film.pace[i] += (v / FIELD_METRE - film.pace[i]) * settle;
            const hails = calls && v < .6 && foot && !broken && (l.x - calls.x) ** 2 + (l.z - calls.z) ** 2 < 150 && (luck * 5) % 1 < .62;
            const going = v > 1.4 && gap > .9 ? Math.atan2(dx, dz) : hails ? Math.atan2(calls.x - l.x, calls.z - l.z) : u.heading;
            const turn = Math.atan2(Math.sin(going - l.facing), Math.cos(going - l.facing));
            l.facing += turn * settle * (Math.abs(turn) > 2 ? .5 : .9);
            l.y = elevation(l.x, l.z);
            l.pitch = 0;
            film.afoot[i] = 1;

            const pace = film.pace[i];
            let clip: ClipName = 'breathe', rate = 1, exact = -1;
            if (yields) clip = 'captive';
            else if (hails && u.state !== 'fight') clip = luck > .7 ? 'cheer' : 'look';
            else if (pace > .3 && dt > 0 || moving && dt === 0 && pace > .3) {
                clip = lame ? 'trudge' : u.state === 'rout' ? 'run' : pace > JOG ? firearms && !surge && !modern && apart > 26 ? 'march' : 'charge' : 'march';
                rate = clip === 'march' ? Math.min(1.75, Math.max(.6, pace / STEP.march)) : Math.min(1.75, Math.max(.62, pace / STEP.run));
            } else if (post.staff && u.state !== 'rout' && !sim.outcome) {
                // the officer points the way with his sword, the drummer beats
                clip = post.staff === 'drummer' ? 'clap' : modern ? (t * .13 + luck) % 1 < .45 ? 'urge' : 'crouch' : (t * .11 + luck) % 1 < .5 ? 'slash' : 'breathe';
                rate = clip === 'slash' ? .45 : clip === 'clap' ? 1.5 : 1;
            } else if (modern && post.type === 'infantry' && (u.down || u.state === 'fight' && !close || u.state === 'hold' && t > 0 && !sim.outcome)) {
                // flat behind a fold of the ground, on one knee, or up for a quick shot
                const low = PAVED.has(config.id) ? .22 : u.down ? .8 : .52, beat = (t * (.8 + luck * .3) + luck * 7 + k) % 2.8, shoots = beat < .75 && (u.state === 'fight' || u.down && luck > .5);
                if (luck < low) { clip = shoots ? 'prone-fire' : 'prone'; if (shoots) exact = beat; }
                else if (luck < low + .2 || u.down) clip = luck > .93 ? 'crouch' : 'kneel';
                else if (shoots) { clip = 'fire'; exact = beat; } else clip = 'aim';
            } else if (u.state === 'fight') {
                const since = t - u.lastAttack;
                if (post.type === 'archer' && !firearms) clip = 'draw';
                else if (post.type === 'archer' && modern) clip = 'crouch';
                else if (!firearms || close) {
                    // blow for blow with the man opposite; whoever is struck gives ground
                    if (slot === 0 && since < .9) { clip = 'thrust'; exact = since * 1.1; }
                    else if (slot < 2) { clip = 'thrust'; rate = .7 + luck * .5; }
                    else clip = firearms ? 'aim' : 'breathe';
                } else if (!modern) {
                    const ready = sinceVolley(u, slot < 2 ? 0 : 1, t);
                    if (slot < 2) { clip = ready > .5 && ready < 2.6 && luck > .5 ? 'crouch' : 'kneel'; }
                    else if (ready < .75) { clip = 'fire'; exact = ready; }
                    else clip = ready < 3.9 ? 'reload' : 'aim';
                } else if (luck < .4) clip = 'kneel';
                else {
                    const c = slot === 0 && since < .7 ? since : (t + luck * 2.6 + k) % 2.6;
                    if (c < .7) { clip = 'fire'; exact = c; } else clip = 'aim';
                }
                if (slot < 2) {
                    const hurt = t - u.lastHit, lean = (hurt < .4 ? (hurt / .4 - 1) * (close ? .55 : .2) : 0) + (close && since < .45 ? Math.sin(since / .45 * Math.PI) * .5 : 0);
                    l.pitch = lean * .16;
                }
            } else if (sim.outcome && u.state === 'hold') {
                // arms and weapons go up, some leap, and the ranks loosen: it has to read from high above
                clip = luck < .4 ? 'slash' : luck < .86 ? 'cheer' : 'breathe'; rate = clip === 'slash' ? .5 + luck * .4 : .85 + luck * .4;
                l.y += Math.max(0, Math.sin((now + luck * 9) * (4.6 + luck * 2)) - .35) * (luck < .86 && (luck * 10) % 1 < .6 ? .55 : 0) * FIELD_METRE;
                l.facing += Math.sin(luck * 40) * .035 * Math.max(0, 1 - Math.abs(Math.sin(u.heading - l.facing)) * 1.1);
            } else if (u.state === 'hold' && t > 0) {
                clip = post.type === 'archer' && modern ? 'crouch' : firearms ? modern && luck < .5 || !modern && slot < 2 ? 'kneel' : 'aim' : 'breathe';
            } else if (post.type === 'archer' && modern && u.state === 'hold') clip = 'crouch';

            for (const b of broken || t === 0 ? [] : struck) {
                const gap = Math.hypot(b.x - l.x, b.z - l.z), late = b.t - gap / 70 - luck * .12, lasts = (.45 + luck * .75) * (1 - gap / b.wide * .4);
                if (gap > b.wide || late < 0 || late > lasts || luck * b.wide < gap * .55) continue;
                if (pace > .3) l.pitch = Math.sin(late / lasts * Math.PI) * (.22 + luck * .2);
                else if (clip !== 'prone' && clip !== 'prone-fire') { clip = 'crouch'; exact = -1; l.pitch = Math.sin(late / lasts * Math.PI) * .1; }
                break;
            }

            if (exact >= 0) film.phase[i] = exact;
            else if (l.clip !== clip) film.phase[i] = luck * 3;
            else film.phase[i] += dt * rate;
            l.clip = clip;
            l.since = now - film.phase[i];
            l.rate = 1;

            // on the ground nobody's back fills the picture
            if (down) {
                const ex = l.x - down.x, ez = l.z - down.z, along = ex * down.dx + ez * down.dz;
                l.hidden = ex * ex + ez * ez < 15 || along > -1.5 && along < down.reach && Math.abs(ex * down.dz - ez * down.dx) < 1.15 && l.y + 1.9 * FIELD_METRE > down.y - along * down.drop - .7;
            }

            if (post.staff === 'drummer' && drums.current && !l.hidden && beating < drummers) {
                spot.position.set(l.x + Math.sin(l.facing) * .55, l.y + .88 * FIELD_METRE, l.z + Math.cos(l.facing) * .55);
                spot.rotation.set(.22, l.facing, 0, 'YXZ');
                spot.scale.setScalar(FIELD_METRE);
                spot.updateMatrix();
                drums.current.setMatrixAt(beating++, spot.matrix);
            }
            if (guns.current && clip === 'crouch' && post.type === 'archer' && k === 0 && tripods < crews) {
                const reach = .95 * FIELD_METRE;
                spot.position.set(l.x + Math.sin(l.facing) * reach, elevation(l.x + Math.sin(l.facing) * reach, l.z + Math.cos(l.facing) * reach), l.z + Math.cos(l.facing) * reach);
                spot.rotation.set(0, l.facing, 0);
                spot.scale.setScalar(FIELD_METRE * 1.1);
                spot.updateMatrix();
                guns.current.setMatrixAt(tripods++, spot.matrix);
            }
        }
        // nobody stands inside another: men who come too close give each other room, and drift back when there is some
        if (dt > 0) {
            const room = modern ? 2.4 : 1.05, grid = new Map<number, number[]>(), calm = Math.exp(-dt * .35), give = Math.min(.5, dt * 5);
            for (let a = 0; a < posts.length; a++) {
                if (!film.afoot[a] || live[a].hidden && !sim.leader) continue;
                film.ox[a] *= calm; film.oz[a] *= calm;
                const cx = Math.floor(live[a].x / room), cz = Math.floor(live[a].z / room);
                for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gz = cz - 1; gz <= cz + 1; gz++) for (const b of grid.get(gx * 4096 + gz) ?? []) {
                    const dx = live[a].x - live[b].x || .01, dz = live[a].z - live[b].z || .01, gap = Math.hypot(dx, dz);
                    if (gap >= room) continue;
                    const push = (room - gap) / gap * give * .5;
                    film.ox[a] = THREE.MathUtils.clamp(film.ox[a] + dx * push, -5, 5); film.oz[a] = THREE.MathUtils.clamp(film.oz[a] + dz * push, -5, 5);
                    film.ox[b] = THREE.MathUtils.clamp(film.ox[b] - dx * push, -5, 5); film.oz[b] = THREE.MathUtils.clamp(film.oz[b] - dz * push, -5, 5);
                }
                const key = cx * 4096 + cz, cell = grid.get(key);
                if (cell) cell.push(a); else grid.set(key, [a]);
            }
        }
        if (drums.current) { drums.current.count = beating; drums.current.instanceMatrix.needsUpdate = true; }
        if (guns.current) { guns.current.count = tripods; guns.current.instanceMatrix.needsUpdate = true; }
    }, [sim, config, posts, film, elevation, modern, firearms, crews, drummers, yard, deep, lens]);

    useFrame(({ camera }) => {
        if (!sim.leader) return;
        const dx = captain.x - camera.position.x, dz = captain.z - camera.position.z, far = Math.hypot(dx, dz) || 1;
        Object.assign(lens, { x: camera.position.x, y: camera.position.y, z: camera.position.z, dx: dx / far, dz: dz / far, reach: far - 1.6, drop: (camera.position.y - captain.y - FIELD_METRE) / far });
    });

    return <group userData={AIRY}>
        <Crowd members={men} metre={FIELD_METRE} clips={horses.length ? [...MOVES, ...RIDES] : MOVES} drive={drive} detail={20} shadow={shadow} />
        {horses.length > 0 && <Crowd members={horses} metre={FIELD_METRE} clips={GAITS} live={herd} drive={led} detail={20} shadow={shadow} />}
        {gun && <instancedMesh ref={guns} args={[gun, metal, crews]} frustumCulled={false} castShadow />}
        {drum && <instancedMesh ref={drums} args={[drum, metal, drummers]} frustumCulled={false} castShadow />}
        <Bearers sim={sim} compact={compact} elevation={elevation} shadow={shadow} />
        {config.era === 'ww2' && <><Armour sim={sim} side="player" yard={yard} elevation={elevation} /><Armour sim={sim} side="enemy" yard={yard} elevation={elevation} /></>}
    </group>;
}

/** Finds a man who falls a place where nobody lies yet, close to where he was hit. */
function lay(graves: Map<number, number[]>, x: number, z: number, luck: number): [number, number] {
    const cell = 4, key = (u: number, v: number) => Math.floor(u / cell) * 4096 + Math.floor(v / cell);
    let best: [number, number] = [x, z], most = -1;
    for (let i = 0; i < 9 && most < BODY; i++) {
        const far = i ? 1.2 + i * .42 : 0, a = luck * 6.28 + i * 2.4, u = x + Math.sin(a) * far, v = z + Math.cos(a) * far;
        let near = BODY;
        for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) {
            const list = graves.get(key(u + gx * cell, v + gz * cell)) ?? [];
            for (let j = 0; j < list.length; j += 2) near = Math.min(near, Math.hypot(list[j] - u, list[j + 1] - v));
        }
        if (near > most) { most = near; best = [u, v]; }
    }
    const at = key(...best), list = graves.get(at);
    if (list) list.push(...best); else graves.set(at, [...best]);
    return best;
}

const spot = new THREE.Object3D();
const rise = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const tilt = new THREE.Quaternion();

/** Where each tank and each horse is drawn. The simulation lets them share a spot and turn on it, the eye does not. */
interface Mount {
    x: number; z: number; heading: number; speed: number; tank: boolean;
    /** Seconds since the horse lost its rider, since it last rose on its hind legs, and whether it was brought down itself. */
    loose: number; rear: number; gone: boolean;
    /** Where a loose horse runs. */
    flee: number;
}
type Yard = Map<Unit, Mount>;
const near = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function park(sim: BattleState, yard: Yard, step: number) {
    const armour = sim.config.era === 'ww2';
    let n = 0;
    for (const u of sim.units) {
        if (u.type !== 'cavalry') continue;
        const luck = noise(++n + (u.side === 'player' ? 40 : 90));
        let p = yard.get(u);
        if (!p) yard.set(u, p = { x: u.x, z: u.z, heading: u.heading, speed: 0, tank: armour, loose: 0, rear: 9, gone: false, flee: 0 });
        if (!step) continue;
        p.rear += step;
        const dead = u.state === 'dead';
        if (armour) {
            if (dead) continue;
            const ease = 1 - Math.exp(-step * 5), fromX = p.x, fromZ = p.z;
            p.x += (u.x - p.x) * ease;
            p.z += (u.z - p.z) * ease;
            p.speed += (Math.hypot(p.x - fromX, p.z - fromZ) / step - p.speed) * (1 - Math.exp(-step * 4));
            p.heading += near(u.heading - p.heading) * ease * .4;
            continue;
        }
        let want: number, top: number;
        if (dead) {
            if (!p.loose) {
                p.gone = luck < .28;
                // away from the noise, to the nearer flank and back
                const home = sim.deployment?.[u.side].at ?? [0, 0], centre = sim.deployment?.objective.at ?? [0, 0];
                p.flee = Math.atan2((p.x > centre[0] ? 1 : -1) * (30 + luck * 40), (home[1] - centre[1]) * (.4 + luck * .8));
            }
            p.loose += step;
            if (p.gone) { p.speed = 0; continue; }
            want = p.flee + Math.sin(p.loose * .7 + luck * 9) * .35;
            top = p.loose < 4 + luck * 3 ? 15 : p.loose < 8 ? 5.5 : p.loose < 11 ? 1.6 : 0;
        } else {
            // in the melee the horse stops a length short, so that the rider can strike
            const hold = u.state === 'fight' ? 1.7 : 0;
            const dx = u.x - Math.sin(u.heading) * hold - p.x, dz = u.z - Math.cos(u.heading) * hold - p.z, gap = Math.hypot(dx, dz);
            if (gap > 26) { p.x = u.x; p.z = u.z; p.heading = u.heading; }
            const surge = sim.abilities.charge.active > 0 && u.side === 'player' ? 2 : 1;
            const close = gap < 1.3;
            want = close ? u.heading : Math.atan2(dx, dz);
            top = close ? 0 : Math.min(u.speed * surge * 1.35, gap * 1.9);
            // hit, or brought up short before the pikes: some rise on their hind legs
            if (p.rear > 6 && p.speed < 7 && (sim.time - u.lastHit < .1 && luck < .5 || u.state === 'fight' && Math.sin(sim.time * .9 + luck * 60) > .995)) p.rear = 0;
        }
        const off = near(want - p.heading);
        const aim = p.rear < 1.7 ? 0 : top * Math.max(.2, Math.cos(Math.min(Math.abs(off) * .85, 1.45)));
        p.speed = p.speed < aim ? Math.min(aim, p.speed + 13 * step) : Math.max(aim, p.speed - 24 * step);
        const swing = THREE.MathUtils.lerp(3, 1.5, Math.min(1, p.speed / 18)) * step;
        p.heading = near(p.heading + THREE.MathUtils.clamp(off, -swing, swing));
        const nx = p.x + Math.sin(p.heading) * p.speed * step, nz = p.z + Math.cos(p.heading) * p.speed * step;
        if (!shut(nx, nz) || shut(p.x, p.z)) { p.x = nx; p.z = nz; }
        else if (dead) { p.flee += Math.PI * .6 * (luck > .5 ? 1 : -1); p.speed *= .5; }
        else if (!shut(nx, p.z)) p.x = nx;
        else if (!shut(p.x, nz)) p.z = nz;
    }
    const all = [...yard.values()].filter(m => !m.gone), room = armour ? 7.6 : 2.9;
    const rounds = armour ? 3 : 1;
    if (step) for (let round = 0; round < rounds; round++) for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j], dx = b.x - a.x || .01 * (i - j), dz = b.z - a.z;
        if (Math.abs(dx) > room || Math.abs(dz) > room) continue;
        const gap = Math.hypot(dx, dz) || .01;
        if (gap >= room) continue;
        const push = (room - gap) / gap * (armour ? .25 : .12);
        a.x -= dx * push; a.z -= dz * push;
        b.x += dx * push; b.z += dz * push;
    }
}

/** Tanks follow the slope of the ground, rock back when they fire and burn out when they are hit. */
function Armour({ sim, side, yard, elevation }: { sim: BattleState; side: BattleSide; yard: Yard; elevation: (x: number, z: number) => number }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const { helmet } = sim.config[side], color = clothOf(sim.config, side);
    const future = sim.config.orders === 'future', { accentColor } = sim.config[side];
    const shape = useMemo(() => future ? buildRover(color, accentColor) : buildTank(color, helmet ?? (side === 'enemy' ? 'stahlhelm' : 'm1')), [future, accentColor, color, helmet, side]);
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
            // the hull nods over every furrow, dips when it stops and rears a little as it pulls away
            const roll = dead ? 0 : Math.min(1, p.speed / 4), nod = Math.sin(sim.time * 4.3 + u.bobPhase * 3) * .017 + Math.sin(sim.time * 9.1 + u.bobPhase) * .008;
            spot.position.y += roll * Math.abs(Math.sin(sim.time * 6.7 + u.bobPhase)) * .05;
            spot.rotation.set(-kick * .06 + (dead ? .05 : nod * roll), facing, dead ? .07 : Math.sin(sim.time * 3.1 + u.bobPhase * 2) * .014 * roll, 'YXZ');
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
