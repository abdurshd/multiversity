/* The road to Otrar, January 1405: frozen steppe, two arms of the river, a caravan going home, wolves on a ridge, the tents of the army. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import { sound } from '../audio/sound';
import { photographed } from '../look/photo';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { SADDLE } from '../people/casting';
import { Model } from '../world/Model';
import { Banner, Fire } from '../world/parts';
import { Drift, Puffs, Smoke, Trail, Veil } from './Air';
import { CAMELS, COURSES } from './courses';
import { place } from './drive';
import { Land, type Soil } from './Land';
import { Rider } from './Rider';
import { Ridge } from './Ridge';
import { buildCrack, buildWolf, buildWolfLeg } from './rockKit';
import { useRun, type Run } from './run';
import { Movers, Scatter, Stage, type Pose, type Spot } from './Scatter';
import { buildBalbal, buildBoulder, buildBrokenCart, buildDrift, buildFloes, buildGrass, buildGreatYurt, buildLoad, buildMarker, buildOtrar, buildPlainYurt, buildReeds, buildSacks, buildSaxaul, buildScrub, buildThinIce } from './steppeKit';
import { dice, smooth, type Track } from './track';

const GRASS = new Color('#a98f64'), DEEP = new Color('#1d3f50');

const SOIL: Soil = {
    patch: 5, roughness: .8, print: () => photographed('snow', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, off, slope, track, bed) => {
        // wind-packed snow, bare grass where it has been swept off the crests, blue ice under the river
        const swept = smooth(track.rough(x / 17, z / 23, 3), .16, .42) * smooth(Math.abs(off), 3, 10), dune = track.rough(x / 7, z / 4, 2) * .035;
        out.setRGB(.86 + dune, .89 + dune, .95 + dune);
        out.lerp(GRASS, swept * .55 + smooth(slope, .12, .4) * .35);
        out.lerp(DEEP, bed * .85);
    },
    road: {
        patch: 3.4, roughness: .72, print: () => photographed('mud', '#ffffff', [1, 1], { contrast: .55 }),
        paint: (out, z, across, track) => {
            const a = Math.abs(across), rut = smooth(1 - Math.abs(a - .34) / .2, 0, 1), worn = track.rough(across * 1.7, z / 6, 3);
            out.setRGB(.25 - rut * .12 + worn * .16, .215 - rut * .11 + worn * .14, .2 - rut * .1 + worn * .13);
            return Math.min(1, (1 - smooth(a + worn * .3, .55, 1.14)) * (.66 + rut * .3 + worn * .45));
        },
    },
    ice: { colour: '#2f6076', snow: '#b9cfdc' },
};

/** Everything that stands beside the road, sown once from the seed of the course. */
function sow(track: Track) {
    const random = dice(track.lay.seed + 1), out = { reeds: [] as Spot[], grass: [] as Spot[], scrub: [] as Spot[], saxaul: [] as Spot[], stones: [] as Spot[], balbals: [] as Spot[], poles: [] as Spot[] };
    const put = (z: number, off: number, extra: Partial<Spot> = {}): Spot => {
        const slope = track.turn(z), k = Math.sqrt(1 + slope * slope), x = track.x(z) + off / k, at = z - off * slope / k;
        return { x, y: track.ground(x, at), z: at, turn: random() * 6.28, ...extra };
    };
    const side = () => random() < .5 ? -1 : 1, clear = track.half + .7;
    for (let z = -60; z < track.long + 120; z += .55) {
        const off = side() * (clear + random() ** 1.9 * 52), s = put(z + random(), off), wet = track.bed(s.x, s.z);
        if (z > track.long - 30 && Math.abs(off) < 30) continue;
        if (!wet && track.rough(s.x / 17, s.z / 23, 3) > .02) out.grass.push({ ...s, size: .7 + random() * .9, tint: random() < .5 ? '#fff6e2' : '#e6d6b4' });
    }
    for (let z = -40; z < track.long + 60; z += 1.7) {
        const s = put(z + random() * 2, side() * (clear + 1 + random() ** 1.6 * 60));
        if (track.bed(s.x, s.z) < .1 && random() < .5) out.scrub.push({ ...s, size: .7 + random() * .8 });
    }
    // reeds stand in belts along both banks
    for (const river of track.lay.crossings ?? []) for (let i = 0; i < 520; i++) {
        const off = side() * (2.6 + random() ** 1.5 * 78), bank = side() * (river.wide / 2 * (1.02 + random() * .42) + smooth(Math.abs(off), 20, 90) * 8), x = track.x(river.z) + off, z = river.z + off * river.skew + Math.sin(off / 34) * 9 * smooth(Math.abs(off), 8, 40) + bank;
        if (Math.abs(track.off(x, z)) < track.half + .4) continue;
        out.reeds.push({ x, y: track.ground(x, z) - .05, z, turn: random() * 6.28, size: .8 + random() * .55, tint: random() < .4 ? '#f3e3c0' : '#ffffff' });
    }
    for (const thing of COURSES.steppe.things) if (thing.blow === 'reeds') for (let i = 0; i < 15; i++) {
        const a = random() * 6.28, r = Math.sqrt(random()) * thing.radius;
        out.reeds.push({ ...put(thing.z + Math.sin(a) * r, thing.off + Math.cos(a) * r), size: .75 + random() * .4 });
    }
    for (let z = 30; z < track.long + 40; z += 13 + random() * 16) {
        const s = put(z, side() * (clear + 3 + random() * 40));
        if (track.bed(s.x, s.z) < .1) out.saxaul.push({ ...s, size: .9 + random() * .9 });
    }
    for (let z = 20; z < track.long; z += 19 + random() * 30) {
        const s = put(z, side() * (clear + 2.5 + random() ** 2 * 60));
        if (track.bed(s.x, s.z) < .1) out.stones.push({ ...s, size: .4 + random() * 1.1 });
    }
    for (const [z, off] of [[42, 5.4], [128, -5.8], [262, 6.2], [344, -6], [352, -7.4], [359, -5.9], [596, 6], [604, 7.3], [742, -6]] as const) out.balbals.push(put(z, off, { turn: Math.PI + Math.atan(track.turn(z)) + (random() - .5) * .5, lean: (random() - .5) * .16, size: 1 + random() * .3 }));
    // poles show where the ice will carry a horse
    for (const [z, off] of [[158, 2.7], [159, -3], [167.5, .6], [176, -1], [176.5, 1.2], [185, 2.6], [194, -2.9], [194, 3], [451, 2.9], [451, -3], [461, -1.4], [470, -1.6], [478.5, 1.7], [487, .4], [496, 3], [497, -3]] as const) if (Math.abs(off) > 2.4 || z < 160 || (z > 190 && z < 460) || z > 490) out.poles.push(put(z, off * 1.12, { size: .9 + random() * .2 }));
    for (const thing of COURSES.steppe.things) if (thing.blow === 'ice') out.poles.push(put(thing.z - 1.2, thing.off + Math.sign(-thing.off) * (thing.radius + .35), { size: .72, lean: (random() - .5) * .2 }));
    return out;
}

/** Things to steer round, drawn where the rules say they are. */
function Hazards() {
    const run = useRun();
    const fixed = useMemo(() => {
        const at = (id: string, extra: Partial<Spot> = {}) => run.course.things.filter(t => t.id.startsWith(id)).map((t, i): Spot => { const [x, z] = place(t, 0, run.track); return { x, y: run.track.ground(x, z), z, turn: Math.atan(run.track.turn(z)) + i * .7, size: 1, ...extra }; });
        return { stones: at('stone').map(s => ({ ...s, size: .92 })), drifts: at('drift').map((s, i) => ({ ...s, turn: Math.PI / 2 + (i % 2 ? .3 : -.3), size: .95 })), cart: at('cart', { turn: .5 }), sacks: at('sacks'), ice: at('ice').map((s, i) => ({ ...s, y: s.y + .03, size: run.course.things.filter(t => t.id.startsWith('ice'))[i].radius })) };
    }, [run]);
    const thin = useMemo(() => run.course.things.filter(t => t.blow === 'ice'), [run]);
    return <>
        <Scatter build={buildBoulder} spots={fixed.stones} />
        <Scatter build={buildDrift} spots={fixed.drifts} roughness={.7} />
        <Scatter build={buildBrokenCart} spots={fixed.cart} />
        <Scatter build={buildSacks} spots={fixed.sacks} />
        <Scatter build={buildThinIce} spots={fixed.ice} roughness={.95} shadow={false} />
        <Movers build={buildFloes} count={thin.length} grain="none" roughness={.25} pose={(i, p) => {
            if (!run.going.struck.has(thin[i].id)) return false;
            const spot = fixed.ice[i];
            p.x = spot.x; p.y = spot.y + .02; p.z = spot.z; p.turn = i; p.size = thin[i].radius * .8;
            return true;
        }} />
    </>;
}

const DRIVERS = [1, 4, 7];
const CARAVAN: Member[] = [
    ...CAMELS.map((_, i): Member => ({ kind: 'camel', position: [0, 0, 0], clip: 'walk', phase: i * .37, size: 1.02 + (i % 3) * .04 })),
    ...DRIVERS.map((_, i): Member => ({ kind: i === 1 ? 'timurid-elder' : 'timurid-man', position: [0, 0, 0], clip: 'walk', phase: i * .8, tint: ['#7a6247', '#5c6670', '#8a4a3a'][i] })),
    { kind: 'timurid-man', position: [0, 0, 0], clip: 'sit', tint: '#6b5640' },
];
function Caravan() {
    const run = useRun();
    const drive = (live: Live[]) => {
        const time = run.going.time, far = run.going.z > 420 || run.going.z < 60;
        live.forEach((l, i) => {
            l.hidden = far;
            if (far) return;
            const lead = i < CAMELS.length ? i : i < CAMELS.length + DRIVERS.length ? DRIVERS[i - CAMELS.length] : 0;
            const [x, z] = place(CAMELS[lead], time, run.track), turn = Math.atan(run.track.turn(z)), beside = i < CAMELS.length || i === live.length - 1 ? 0 : 1.35;
            l.x = x + Math.cos(turn) * beside;
            l.z = z - Math.sin(turn) * beside;
            l.y = run.track.ground(l.x, l.z) + (i === live.length - 1 ? SADDLE.camel * 1.35 : 0);
            l.facing = turn + Math.PI;
            // the beasts turn their heads and shy when somebody rides into them
            if (i < CAMELS.length && run.going.struck.has(CAMELS[i].id)) l.pitch = -.05;
        });
    };
    return <>
        <Crowd members={CARAVAN} drive={drive} />
        <Movers build={buildLoad} count={CAMELS.length - 1} grain="none" roughness={.9} pose={(i, p) => {
            if (run.going.z > 420 || run.going.z < 60) return false;
            const [x, z] = place(CAMELS[i + 1], run.going.time, run.track);
            p.x = x; p.z = z; p.y = run.track.ground(x, z) + .28 + Math.sin(run.clock * 3.4 + i) * .02; p.turn = Math.atan(run.track.turn(z)) + Math.PI; p.roll = Math.sin(run.clock * 1.7 + i * 2) * .035;
            return true;
        }} />
    </>;
}

const PACK = 7, HIPS = [[.11, .56, .3], [-.11, .56, .3], [.09, .62, -.42], [-.09, .62, -.42]] as const, foreleg = buildWolfLeg(false), hindleg = buildWolfLeg(true);
/** Wolves keep pace on the high ground for a while and then think better of it. */
export function Wolves() {
    const run = useRun();
    const wolf = (i: number, p: Pose) => {
        const { track, going: { z, speed }, clock } = run, near = smooth(z, 496, 548) * (1 - smooth(z, 640, 700));
        if (near <= 0 || z < 490) return false;
        const along = z + 24 - i * 4.3 + Math.sin(clock * .4 + i * 2) * 2.4, off = 42 - near * 26 + (i % 3) * 2.3 + Math.sin(clock * .3 + i) * 1.4, beat = clock * (speed < 1 ? 0 : 11.5) + i * 1.3;
        p.x = track.x(along) + off; p.z = along; p.size = 1.16 - (i % 3) * .09; p.turn = Math.atan(track.turn(along)) - .1 + Math.sin(clock * .3 + i) * .05;
        p.y = track.ground(p.x, along) - .04 + Math.max(0, Math.sin(beat)) * .1; p.pitch = Math.cos(beat) * .1;
        return true;
    };
    const leg = (hind: number) => (n: number, p: Pose) => {
        const i = Math.floor(n / 2), k = hind * 2 + n % 2, beat = run.clock * (run.going.speed < 1 ? 0 : 11.5) + i * 1.3;
        if (!wolf(i, p)) return false;
        const [x, y, z] = HIPS[k], size = p.size ?? 1, nod = p.pitch ?? 0, sin = Math.sin(p.turn), cos = Math.cos(p.turn);
        p.x += (cos * x + sin * z) * size; p.z += (-sin * x + cos * z) * size; p.y += (y + z * nod) * size;
        p.pitch = nod + Math.sin(beat + (hind ? 2.5 : 0) + (n % 2) * .7) * .85;
        return true;
    };
    return <>
        <Movers build={buildWolf} count={PACK} pose={wolf} grain="none" roughness={.95} metalness={0} />
        <Movers build={foreleg} count={PACK * 2} pose={leg(0)} grain="none" roughness={.95} metalness={0} />
        <Movers build={hindleg} count={PACK * 2} pose={leg(1)} grain="none" roughness={.95} metalness={0} />
    </>;
}

// ─── What passes by on the long stretches ──────────────────────────────────
const RIDERS = 6, HORSES = ['horse-dark', 'horse', 'horse-grey', 'horse', 'horse-light', 'horse-dark'];
const PATROL: Member[] = [...HORSES.map((kind, i): Member => ({ kind, position: [0, 0, 0], clip: 'run', phase: i * .31, size: 1.04 })), ...HORSES.map((_, i): Member => ({ kind: i % 3 === 1 ? 'timurid-archer' : 'timurid-spear', position: [0, 0, 0], clip: 'ride', phase: i * .4, tint: ['#5f6f86', '#7b2f33', '#6a5b48'][i % 3] }))];
/** A patrol gallops the other way, first out of the squall and later away from the camp. */
const MEETINGS = [[212, 7.4], [566, -7.6]] as const;
function Patrol() {
    const run = useRun(), heard = useRef(0);
    const drive = (live: Live[]) => {
        const { going: { z }, track } = run, [from, off] = MEETINGS[z < 420 ? 0 : 1], gone = z - from, on = gone > 0 && gone < 74;
        live.forEach((l, n) => {
            const i = n % RIDERS, rides = n >= RIDERS, at = from + 130 - gone * 1.75 + Math.floor(i / 2) * 5.2 + (i % 2) * 1.8, aside = off + (i % 2) * 2.3 * Math.sign(off), beat = Math.sin((run.clock + i * .31) * 9.6);
            l.hidden = !on;
            if (!on) return;
            l.x = track.x(at) + aside; l.z = at; l.y = track.ground(l.x, at) + (rides ? SADDLE.horse * 1.04 + beat * .04 : 0); l.facing = Math.atan(track.turn(at)) + Math.PI; l.rate = 1.25;
            if (rides) l.pitch = .2 + beat * .03;
            else if (run.random() < .16) run.puff({ x: l.x, y: l.y + .1, z: at, vy: 1.5 + run.random(), vz: -3, size: .3, grow: 1.6, life: .8, dense: .4 });
        });
        if (on && run.clock - heard.current > .11 && Math.abs(130 - gone * 2.75) < 60) { heard.current = run.clock; sound.hoof('snow', .5); }
    };
    return <Crowd members={PATROL} drive={drive} detail={24} />;
}

const FAR = 13, TRAIN: Member[] = Array.from({ length: FAR }, (_, i) => ({ kind: i % 6 === 3 ? 'timurid-man' : 'camel', position: [0, 0, 0], clip: 'walk', phase: i * .43, size: i % 6 === 3 ? 1 : 1.08, tint: i % 6 === 3 ? '#6b5640' : undefined }));
/** A second caravan crosses the plain a long way off. */
function FarCaravan() {
    const run = useRun(), at = (i: number, p: { x: number; y: number; z: number }) => { const z = 452 - run.going.time * .7 + i * 4.8 + 60, off = -36 - i * 1.9 - Math.sin(i * .7) * 1.5; p.x = run.track.x(z) + off; p.z = z; p.y = run.track.ground(p.x, z); return Math.abs(z - run.going.z) < 200; };
    return <>
        <Crowd members={TRAIN} drive={live => live.forEach((l, i) => { l.hidden = !at(i, l); l.facing = Math.PI + .38; })} detail={10} />
        <Movers build={buildLoad} count={FAR} grain="none" roughness={.9} pose={(i, p) => { if (i % 6 === 3 || !at(i, p)) return false; p.y += .28; p.turn = Math.PI + .38; p.roll = Math.sin(run.clock * 1.7 + i * 2) * .035; return true; }} />
    </>;
}

/** The river ice answers the hooves: cracks run out behind the horse and ahead of it. */
const CRACKS = 34;
function Cracks() {
    const run = useRun(), stars = useRef<{ x: number; y: number; z: number; turn: number; size: number; at: number }[]>([]), last = useRef(0);
    useFrame(() => {
        const { going: go, track, random, clock } = run;
        if (go.over || go.speed < 2 || go.gone - last.current < 2.1 || track.bed(go.x, go.z) < .6) return;
        last.current = go.gone;
        const ahead = 3 + random() * 9, aside = (random() - .5) * 7, x = go.x + Math.sin(go.head) * ahead + aside, z = go.z + Math.cos(go.head) * ahead;
        if (track.bed(x, z) < .6) return;
        stars.current.push({ x, y: track.ground(x, z) + .035, z, turn: random() * 6.28, size: .7 + random() * .8, at: clock });
        if (stars.current.length > CRACKS) stars.current.shift();
        sound.bump('ice', .08 + random() * .16);
        for (let i = 0; i < 5; i++) run.puff({ x, y: .1 + track.ground(x, z), z, vx: (random() - .5) * 2, vy: 1.4 + random(), vz: (random() - .5) * 2, size: .1, grow: .5, life: .5, dense: .7 });
    });
    return <Movers build={buildCrack} count={CRACKS} grain="none" roughness={.3} metalness={0} pose={(i, p) => {
        const s = stars.current[i];
        if (!s) return false;
        p.x = s.x; p.y = s.y; p.z = s.z; p.turn = s.turn; p.size = s.size * (.12 + .88 * smooth(run.clock - s.at, 0, .35));
        return true;
    }} />;
}

/** A squall between the first river and the second: for some seconds there is only the road. */
const squall = (z: number) => smooth(z, 292, 336) * (1 - smooth(z, 388, 440));
function Squall() {
    const run = useRun();
    useFrame(() => { run.air = 1 + squall(run.going.z) * 10.5; if (!run.going.over && squall(run.going.z) > .1) sound.wind(.45 + squall(run.going.z) * .5); });
    return <>
        <Veil colour="#ddd0c8" level={r => squall(r.going.z) * .97} />
        <Stage from={286} to={446}><Drift count={1500} colour="#ffffff" size={.12} wind={GALE} dense={.95} /></Stage>
    </>;
}
const GALE: [number, number, number] = [17, -2.4, -11];

// ─── The winter camp before Otrar ──────────────────────────────────────────
function camp(track: Track) {
    const { long } = track, tents: Spot[] = [], great: Spot[] = [], random = dice(88);
    const at = (z: number, off: number): Spot => ({ x: track.x(z) + off, y: track.ground(track.x(z) + off, z), z });
    for (const [z, off, size] of [[-52, 11, .95], [-38, -12, 1], [-24, 13.5, 1.05], [-9, -13, 1], [4, 12, 1.1], [16, -11.5, 1.05], [30, 19, 1], [36, -22, 1], [52, 13, 1.05], [58, -14, 1], [66, 30, 1], [70, -34, .95], [84, 5, 1], [88, -21, 1], [92, 24, 1.05]] as const) tents.push({ ...at(long + z, off), size, turn: Math.atan2(-off, -4) + (random() - .5) * .5, tint: random() < .5 ? '#ffffff' : '#e8dccb' });
    great.push({ ...at(long + 40, -.5), size: 1.7, turn: Math.PI });
    return { tents, great, smoke: [...tents.map(t => ({ x: t.x, y: t.y + 3.2 * (t.size ?? 1), z: t.z })), ...great.map(t => ({ x: t.x, y: t.y + 5.4, z: t.z }))] };
}
const GUARDS = (run: Run): Member[] => {
    const { track } = run, long = track.long, out: Member[] = [];
    const put = (kind: string, z: number, off: number, facing: number, clip: Member['clip'], tint?: string, lift = 0) => { const x = track.x(long + z) + off; out.push({ kind, position: [x, track.ground(x, long + z) + lift, long + z], facing, clip, phase: out.length * 1.3, tint }); };
    for (const s of [-1, 1]) { put('timurid-spear', 15, s * 6.2, Math.PI, 'idle', '#5f6f86'); put('timurid-spear', 25, s * 4.8, Math.PI - s * .3, 'wait', '#5f6f86'); }
    put('timurid-man', 14.4, .9, Math.PI + .1, 'talk', '#7b2f33'); put('timurid-elder', 15.4, -2.4, Math.PI - .1, 'look', '#3d5a52');
    put('timurid-man', 7, 6.6, 3.9, 'talk', '#6d5a46'); put('timurid-man', 8, 7.8, 5.2, 'listen', '#4e5a66'); put('timurid-man', 3, -7.4, 2.4, 'crouch', '#7a5a3c'); put('timurid-archer', -14, -7.6, 2.6, 'idle', '#6a5b48'); put('timurid-archer', -34, 7.2, 3.6, 'look', '#6a5b48'); put('timurid-woman', -20, 8.8, 4, 'walk', '#7d4a55'); put('timurid-man', 26, 3.2, 2.9, 'talk2', '#54616e');
    for (const [z, off, facing, kind] of [[-6, 7.8, 1.3, 'horse-dark'], [-3.6, 8.2, 1.5, 'horse'], [-1.2, 7.9, 1.7, 'horse-grey'], [20, 9.4, 4.4, 'horse-light'], [22.6, 9.2, 4.7, 'horse'], [32, -8, .8, 'camel'], [35, -9.6, 1.4, 'camel']] as const) put(kind, z, off, facing, 'idle');
    return out;
};
const FELT = [2.8, .4] as [number, number];

/** The hour of arrival shows before anybody speaks: his household kneels before the tent when the fever is back. */
const HOUSEHOLD = 5;
function Vigil() {
    const run = useRun(), { track, course } = run;
    const members = useMemo(() => Array.from({ length: HOUSEHOLD }, (_, i): Member => { const z = track.long + 29 + (i % 2) * 1.6, x = track.x(track.long) - 4 + i * 1.7; return { kind: i % 2 ? 'timurid-elder' : 'timurid-man', position: [x, track.ground(x, z), z], facing: (i - 2) * -.12, clip: 'kneel', phase: i * 1.7, tint: ['#5a4a58', '#4c5a4e', '#6b4a3c', '#46546a', '#5e5648'][i] }; }), [track]);
    return <Crowd members={members} drive={live => { for (const l of live) l.hidden = run.going.time <= course.par; }} />;
}

function Goal() {
    const run = useRun(), { track } = run, long = track.long;
    const { tents, great, smoke } = useMemo(() => camp(track), [track]), people = useMemo(() => GUARDS(run), [run]);
    const y = (z: number, off: number) => track.ground(track.x(long + z) + off, long + z), x = track.x(long);
    return <>
        <Scatter build={buildPlainYurt} spots={tents} ahead={330} behind={60} roughness={.95} />
        <Scatter build={buildGreatYurt} spots={great} ahead={330} behind={60} roughness={.95} />
        <Smoke from={smoke} colour="#dfe3ea" dark="#8d8a8c" tall={13} size={1.5} lean={FELT} dense={.42} count={9} />
        <Crowd members={people} />
        <Vigil />
        <Banner position={[x + 8.6, y(18, 8.6), long + 18]} height={5.4} color="#8b3a35" />
        <Banner position={[x - 8.6, y(18, -8.6), long + 18]} height={5.4} color="#8b3a35" />
        <Banner position={[x + 6.6, y(36, 6.6), long + 36]} height={7} color="#355f7c" />
        <Fire position={[x + 7.2, y(4.6, 7.2), long + 4.6]} scale={.4} />
        <Fire position={[x - 8.6, y(3.4, -8.6), long + 3.4]} scale={.4} />
        <Model build={buildOtrar} position={[track.x(long) - 60, track.ground(track.x(long) - 60, long + 330) - 4, long + 330]} roughness={.95} metalness={0} grain="none" />
    </>;
}

const SNOW: [number, number, number] = [6.4, -1.6, -3.2], HOOVES: [number, number] = [.24, .34], FEET = [.15, -.13, .11, -.17];

export function Steppe() {
    const { track } = useRun(), land = useMemo(() => sow(track), [track]);
    return <>
        <Land soil={SOIL} />
        <Ridge high={86} haze="#dccabd" rock="#5b6f96" snow="#eef2fb" />
        <Scatter build={buildReeds} spots={land.reeds} sways={3} both ahead={150} />
        <Scatter build={buildGrass} spots={land.grass} sways={9} both ahead={78} behind={10} shadow={false} />
        <Scatter build={buildScrub} spots={land.scrub} sways={3} both ahead={110} behind={10} shadow={false} />
        <Scatter build={buildSaxaul} spots={land.saxaul} ahead={230} />
        <Scatter build={buildBoulder} spots={land.stones} ahead={230} />
        <Scatter build={buildBalbal} spots={land.balbals} roughness={.95} />
        <Scatter build={buildMarker} spots={land.poles} sways={.4} both />
        <Hazards />
        <Caravan />
        <Wolves />
        <Patrol />
        <FarCaravan />
        <Cracks />
        <Squall />
        <Stage from={track.long - 300}><Goal /></Stage>
        <Rider />
        <Trail step={1.35} sides={FEET} size={HOOVES} colour="#5f7390" dense={.75} back={.3} />
        <Drift count={900} colour="#ffffff" size={.075} wind={SNOW} />
        <Puffs colour="#f7faff" dark="#a9bccb" />
    </>;
}
