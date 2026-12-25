/* The southern corridor to Berlin, October 1948: a stream of Skymasters over woods and cloud, a fighter that comes to look, the roofless city, and Tempelhof between the blocks of flats. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, DirectionalLight, FogExp2, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, type Group, type Mesh } from 'three';
import { photographed } from '../look/photo';
import { sound } from '../audio/sound';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { useExperience } from '../store';
import { buildArmyTruck } from '../world/coldwar/machines';
import { Model } from '../world/Model';
import { canvasTexture, softSprite } from '../world/textures';
import { buildJeep } from '../world/vehicles';
import { Puffs, Smoke } from './Air';
import { BLOCK, buildBeacon, buildBeaconLight, buildFence, buildFlats, buildGraves, buildHall, buildHill, buildScree, buildSign, citySheet, citySheets, streetSheet } from './berlinKit';
import { Ceiling, Clouds, type Billow } from './Clouds';
import { CELLS } from './courses';
import { FIELD } from './craft';
import { ENGINES, buildBlades, buildLegs, buildParachute, buildSkymaster, buildYak } from './planeKit';
import { useRun, type Run } from './run';
import { Movers, Scatter, Stage, type Pose, type Spot } from './Scatter';
import { dice, mix, smooth, type Track } from './track';

/** Where the city begins, and the hill from which the children watch. */
const CITY = 1560, HILL = { off: 31, z: 2946 };

// ─── The country below the cloud ───────────────────────────────────────────
const CELL = 26, WIDE = 58;
function country(track: Track) {
    const rows = Math.ceil((CITY + 460) / CELL), at: number[] = [], uv: number[] = [], tone: number[] = [], index: number[] = [], woods: Spot[] = [], random = dice(41);
    const c = new Color(), wood = new Color('#4c5a40'), lake = new Color('#4a6876');
    for (let j = 0; j <= rows; j++) for (let i = -WIDE; i <= WIDE; i++) {
        const x = i * CELL, z = j * CELL - 420, forest = track.rough(x / 240 + 9, z / 240, 2), water = track.rough(x / 330 + 31, z / 260 + 4, 2), wet = smooth(water, .22, .27);
        c.set('#ffffff').lerp(wood, smooth(forest, .06, .14)).lerp(lake, wet).multiplyScalar(.86 + track.rough(x / 40, z / 40, 2) * .2);
        at.push(x, mix(track.ground(x, z), 1.4, wet), z); uv.push((x * .94 + z * .34) / 940, (z * .94 - x * .34) / 940); tone.push(c.r, c.g, c.b);
        if (j < rows && i < WIDE) { const a = j * (WIDE * 2 + 1) + i + WIDE, b = a + WIDE * 2 + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
        if (forest > .1 && !wet && z > 0 && Math.abs(i) < 26) woods.push({ x: x + (random() - .5) * 20, y: track.ground(x, z) - .4, z: z + (random() - .5) * 20, turn: random() * 6, size: .8 + random() * .5, tint: ['#ffffff', '#d9d2b0', '#c8b27c'][Math.floor(random() * 3)] });
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('color', new BufferAttribute(new Float32Array(tone), 3));
    g.setIndex(index); g.computeVertexNormals();
    return { ground: g, woods };
}
/** Brandenburg from above: long strips of stubble, beet and ploughed earth, sandy roads with trees along them, a few red roofs. */
const strips = () => canvasTexture('ride-strips', 1024, (ctx, s) => {
    const random = dice(77), tones = ['#b39c66', '#a08a58', '#6f7f48', '#7f8a50', '#7a6349', '#8b7355', '#5f7242', '#bda874', '#94854f'];
    for (let y = 0; y < s;) {
        const tall = Math.min(s - y, 70 + random() * 110), last = s - y - tall < 60 ? s - y : tall;
        for (let x = -random() * 60; x < s;) {
            const wide = 12 + random() ** 2 * 88;
            ctx.fillStyle = tones[Math.floor(random() * tones.length)]; ctx.fillRect(x, y, wide + 1, last);
            // furrows, and a balk of grass between one farmer and the next
            ctx.fillStyle = 'rgba(40,30,16,.13)'; for (let k = 2; k < wide; k += 3) ctx.fillRect(x + k, y, 1, last);
            ctx.fillStyle = 'rgba(70,82,44,.7)'; ctx.fillRect(x, y, 1.4, last);
            if (random() < .2) { ctx.fillStyle = 'rgba(255,240,200,.35)'; for (let k = 0; k < 14; k++) ctx.fillRect(x + random() * wide, y + random() * last, 2, 2); }
            x += wide;
        }
        ctx.fillStyle = '#c9b98d'; ctx.fillRect(0, y, s, 3.4);
        for (let x = 0; x < s; x += 7 + random() * 9) { ctx.fillStyle = 'rgba(24,30,14,.45)'; ctx.beginPath(); ctx.arc(x + 2, y + 6, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = random() < .4 ? '#a5873f' : '#4d5a2f'; ctx.beginPath(); ctx.arc(x, y + 3.6, 3.1, 0, 7); ctx.fill(); }
        y += last;
    }
    for (let v = 0; v < 2; v++) { const x = 220 + v * 480, y = 260 + v * 390; for (let i = 0; i < 34; i++) { const px = x + (random() - .5) * 130, py = y + (random() - .5) * 60; ctx.fillStyle = 'rgba(30,24,16,.4)'; ctx.fillRect(px + 1, py + 1, 9, 6); ctx.fillStyle = random() < .7 ? '#9c4f38' : '#6d5a4c'; ctx.fillRect(px, py, 9, 5); } }
});
/** A clump of pines and birches as seen from the air. */
function buildGrove() {
    const random = dice(8), at: number[] = [], tone: number[] = [], c = new Color();
    for (let i = 0; i < 9; i++) {
        const x = (random() - .5) * 26, z = (random() - .5) * 26, r = 3 + random() * 2.4, h = 9 + random() * 7;
        for (let k = 0; k < 7; k++) {
            const a = k / 7 * 6.28, b = (k + 1) / 7 * 6.28;
            for (const [p, q, s, l] of [[[x + Math.cos(b) * r, 1.4, z + Math.sin(b) * r], [x + Math.cos(a) * r, 1.4, z + Math.sin(a) * r], [x, h, z], .8 + (k % 3) * .12]] as const) { at.push(...p, ...q, ...s); for (const v of [.62, .62, 1.25]) { c.set(i % 4 ? '#34452f' : '#7d6a35').multiplyScalar(v * l); tone.push(c.r, c.g, c.b); } }
        }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(tone), 3));
    g.computeVertexNormals();
    return g;
}

/** Tenements along the streets of a plan of blocks: whole near the edge, mostly shells in the middle. */
function city(track: Track) {
    const mid = track.x(CITY + 1200), random = dice(48), out = { tenement: [] as Spot[], shell: [] as Spot[], shellToo: [] as Spot[], heap: [] as Spot[] }, kinds = Object.keys(out) as (keyof typeof out)[];
    const tints = ['#ffffff', '#e9dcc8', '#d8d2c8', '#e2c9b0', '#cfc9bd'];
    for (let bz = 0; bz < 15; bz++) for (let bx = -6; bx <= 5; bx++) {
        const cx = mid + (bx + .5) * BLOCK[0], cz = CITY + (bz + .5) * BLOCK[1], bad = .5 + track.rough(cx / 260, cz / 260, 2) * .75;
        const put = (x: number, z: number, turn: number) => {
            // the river, the approach with its churchyard and the airfield are left free
            const off = Math.abs(x - mid);
            if (Math.abs(z - RIVER) < 34 || (z > 2520 && off < 58) || z > FIELD.fence - 26) return;
            const luck = random(), kind = luck > bad ? 0 : luck > bad * .5 ? 1 : luck > bad * .2 ? 2 : 3;
            out[kinds[kind]].push({ x, y: -.1, z, turn, tall: kind === 3 ? 1 : .86 + random() * .3, tint: tints[Math.floor(random() * 5)] });
        };
        const hx = BLOCK[0] / 2 - 17.5, hz = BLOCK[1] / 2 - 17.5;
        for (let k = 0; k < 6; k++) { const z = cz - hz + 9 + k * (hz * 2 - 18) / 5; put(cx + hx + 2, z, Math.PI / 2); put(cx - hx - 2, z, -Math.PI / 2); }
        for (let k = 0; k < 3; k++) { const x = cx - hx + 13 + k * (hx * 2 - 26) / 2; put(x, cz + hz + 2, 0); put(x, cz - hz - 2, Math.PI); }
        // yard buildings behind
        if (random() < .7) put(cx + (random() - .5) * 16, cz + (random() - .5) * 50, random() < .5 ? 0 : Math.PI / 2);
    }
    return { mid, ...out };
}
const RIVER = 2080;

function City() {
    const { track } = useRun(), sheet = useMemo(citySheet, []), plan = useMemo(() => city(track), [track]), mid = plan.mid;
    const streets = useMemo(() => { const map = streetSheet(); map.repeat.set(14, 15); return map; }, []);
    useEffect(() => () => { sheet.dispose(); streets.dispose(); }, [sheet, streets]);
    const side = useMemo(() => {
        const flats: Spot[] = [], graves: Spot[] = [], lamps: Spot[] = [], scree: Spot[] = [], fence: Spot[] = [], random = dice(3);
        for (let z = 2566; z < 2960; z += 57) for (const s of [-1, 1]) flats.push({ x: mid + s * (s > 0 && z > 2850 ? 74 : 53), y: 0, z, turn: -s * Math.PI / 2, tint: ['#fff4e2', '#e9dcc4', '#f2e2cf'][Math.floor(random() * 3)], tall: 1 + random() * .1 });
        for (let z = 2560; z < 2890; z += 12) for (const x of [-26, -14, 14, 26]) if (random() < .8) graves.push({ x: mid + x + random() * 2, y: 0, z, turn: random() < .5 ? 0 : .1 });
        for (let z = 2470; z < FIELD.sill; z += 38) lamps.push({ x: mid, y: z > 2900 ? -2 : 0, z });
        for (let i = 0; i < 46; i++) { const a = random() * 6.28, r = Math.sqrt(random()) * 17, x = mid + HILL.off + Math.cos(a) * r * 1.2, z = HILL.z + Math.sin(a) * r * .8; scree.push({ x, y: hill(x - mid, z) - .1, z, turn: random() * 6, size: .7 + random() * .6 }); }
        for (let i = -34; i <= 34; i++) if (Math.abs(i) > 1) fence.push({ x: mid + i * 8, y: 0, z: FIELD.fence });
        return { flats, graves, lamps, scree, fence, stacks: ([[1770, -190], [1930, 160], [2260, -130], [2480, 210], [2690, -170]] as const).map(([z, x]) => ({ x: mid + x, y: 21, z })) };
    }, [mid]);
    const rubble = { map: sheet, roughness: 1, grain: 'none' as const, ahead: 1500, behind: 60 };
    return <>
        <mesh position={[mid, -.05, CITY + BLOCK[1] * 7.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[BLOCK[0] * 14, BLOCK[1] * 15]} /><meshStandardMaterial map={streets} roughness={1} userData={GROUND} /></mesh>
        <Scatter build={citySheets.tenement} spots={plan.tenement} {...rubble} />
        <Scatter build={citySheets.shell} spots={plan.shell} {...rubble} both cut={.5} />
        <Scatter build={citySheets.shellToo} spots={plan.shellToo} {...rubble} both cut={.5} />
        <Scatter build={citySheets.heap} spots={plan.heap} {...rubble} both cut={.5} />
        <Scatter build={buildFlats} spots={side.flats} {...rubble} ahead={900} />
        {/* the canal, with a bridge that lies in it */}
        <mesh position={[mid, .12, RIVER]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1500, 44]} /><meshStandardMaterial color="#33444a" roughness={.12} metalness={.1} userData={NONE} /></mesh>
        {[-1, 1].map(s => <mesh key={s} position={[mid, .5, RIVER + s * 24]} receiveShadow><boxGeometry args={[1500, 1.8, 4]} /><meshStandardMaterial color="#8f8777" roughness={.95} /></mesh>)}
        {[-150, -6, 170].map((x, i) => <group key={x} position={[mid + x, 0, RIVER]}>{i === 1 ? <><mesh position={[0, .6, -15]} rotation={[.24, 0, .06]} castShadow><boxGeometry args={[13, 1.4, 22]} /><meshStandardMaterial color="#7d7467" roughness={1} /></mesh><mesh position={[1, .4, 14]} rotation={[-.3, 0, -.05]} castShadow><boxGeometry args={[13, 1.4, 20]} /><meshStandardMaterial color="#857b6d" roughness={1} /></mesh></> : <mesh position={[0, 3.2, 0]} castShadow><boxGeometry args={[14, 1.6, 56]} /><meshStandardMaterial color="#8a8071" roughness={1} /></mesh>}</group>)}
        <Smoke from={side.stacks} colour="#c9c7c2" dark="#6d6964" tall={48} size={7} lean={LEAN} dense={.5} count={9} />
        <Stage from={1900}>
            <mesh position={[mid, .02, 2724]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[78, 480]} /><meshStandardMaterial map={photographed('grass', '#76804e', [16, 96])} color={photographed('grass', '#76804e', [16, 96]) ? '#ffffff' : '#76804e'} roughness={1} userData={GROUND} /></mesh>
            <Scatter build={buildGraves} spots={side.graves} ahead={600} />
            <Scatter build={buildBeacon} spots={side.lamps} ahead={900} />
            <Scatter build={buildBeaconLight} spots={side.lamps} ahead={1200} glow={5} shadow={false} />
            <Scatter build={buildFence} spots={side.fence} ahead={600} />
            <Scatter build={buildScree} spots={side.scree} ahead={600} />
            <Heap map={sheet} at={[mid + HILL.off, 0, HILL.z]} />
        </Stage>
    </>;
}
const GROUND = { grain: 'ground' }, NONE = { grain: 'none' }, LEAN: [number, number] = [.8, .2];
function Heap({ map, at }: { map: MeshStandardMaterial['map']; at: [number, number, number] }) {
    const shape = useMemo(buildHill, []);
    useEffect(() => () => shape.dispose(), [shape]);
    return <mesh geometry={shape} position={at} receiveShadow castShadow><meshStandardMaterial map={map} vertexColors roughness={1} userData={NONE} /></mesh>;
}
/** How high one stands on the hill of rubble. */
const hill = (off: number, z: number) => { const r = Math.hypot((off - HILL.off) / 21, (z - HILL.z) / 15); return r >= 1 ? 0 : Math.sqrt(1 - r * r) ** 1.5 * 6.4 - .1; };

// ─── People ────────────────────────────────────────────────────────────────
function Watchers() {
    const run = useRun(), { track } = run, mid = track.x(HILL.z), handed = useRef(false);
    const { children, balconies } = useMemo(() => {
        const random = dice(61), children: Member[] = [], balconies: Member[] = [], coats = ['#8a4a3e', '#4f6079', '#6d6a4a', '#7d5a68', '#9a8a62', '#4a5a4a'];
        for (let i = 0; i < 27; i++) {
            const a = i * 2.4, r = .6 + Math.sqrt(i) * 1.55, off = HILL.off - 3 + Math.cos(a) * r, z = HILL.z - 2 + Math.sin(a) * r * .82;
            children.push({ kind: i % 9 === 7 ? 'utility-woman' : i % 2 ? 'boy' : 'girl', position: [mid + off, hill(off, z), z], facing: -2.25 + (random() - .5) * .9, clip: i % 5 === 4 ? 'look' : 'cheer', phase: random() * 5, size: i % 9 === 7 ? 1 : .68 + random() * .2, tint: coats[i % 6] });
        }
        for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, row = 1 + Math.floor(random() * 4), z = 2566 + Math.floor(random() * 6) * 57 + (Math.floor(random() * 3) - 1) * 18 + (random() < .5 ? -4.5 : 4.5); if (s > 0 && z > 2830) continue; balconies.push({ kind: ['coat-man', 'blouse-woman', 'cap-man', 'headscarf-woman', 'elder-coat'][i % 5], position: [mid + s * (53 - 7.2), row * 3.72 + .32, z], facing: -s * Math.PI / 2, clip: i % 3 ? 'look' : 'cheer', phase: random() * 6, tint: coats[(i + 2) % 6] }); }
        return { children, balconies };
    }, [mid]);
    const near = (live: Live[]) => {
        const ok = run.going.z > 2300 && (run.going.z < 3100 || run.view !== null);
        for (const l of live) l.hidden = !ok;
        if (ok && !handed.current && run.going.z > 2900) { handed.current = true; sound.cue('discover'); }
    };
    return <><Crowd members={children} drive={near} detail={60} /><Crowd members={balconies} drive={near} detail={40} /></>;
}

/** Those who empty the aircraft, and those who are glad that it has come. */
function groundCrew(run: Run) {
    const { track } = run, z = track.long + 11, mid = track.x(track.long), out: Member[] = [];
    const put = (kind: string, off: number, ahead: number, facing: number, clip: Member['clip'], tint?: string) => out.push({ kind, position: [mid + off, 0, z + ahead], facing, clip, phase: out.length * 1.7, tint });
    put('officer', 5.4, 17, Math.PI + .2, 'urge', '#6a6d48'); put('coat-man', 8, 15.6, Math.PI + .5, 'cheer', '#5b5f66'); put('cap-worker', 9.4, 15, Math.PI + .8, 'clap', '#5c5548');
    put('cap-worker', 11, 4, -Math.PI / 2, 'wait', '#615a4a'); put('cap-man', 12.2, 2.6, -Math.PI / 2, 'look', '#4d5a63'); put('cap-worker', 11.6, 1, -1.9, 'talk', '#6d6552'); put('coat-man', 13, -.6, -1.4, 'listen', '#54504a'); put('cap-man', 12, -2.4, -1.5, 'wait', '#6a5f4d'); put('cap-worker', 13.6, -4, -1.7, 'idle', '#4f5a4a');
    put('m1', 15, 6, -2.2, 'idle', '#767a58'); put('utility-woman', 10.4, 16.8, Math.PI + 1, 'cheer', '#7a5257');
    return out;
}

// ─── The airfield ──────────────────────────────────────────────────────────
const runway = () => canvasTexture('ride-runway', 1024, (ctx, s) => {
    const random = dice(17);
    ctx.fillStyle = '#8b8a85'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 26; i++) for (let k = 0; k < 7; k++) { ctx.fillStyle = `rgba(${random() < .5 ? '60,60,58' : '190,186,176'},${random() * .16})`; ctx.fillRect(k * s / 7, i * s / 26, s / 7 - 2, s / 26 - 2); }
    ctx.strokeStyle = 'rgba(40,40,40,.4)'; ctx.lineWidth = 2; for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.moveTo(k * s / 7, 0); ctx.lineTo(k * s / 7, s); ctx.stroke(); }
    // rubber where thousands of wheels have touched down
    for (let i = 0; i < 90; i++) { const x = s * (.5 + (random() < .5 ? -1 : 1) * (.1 + random() * .05)), y = random() * s * .55 + s * .3; ctx.fillStyle = `rgba(22,22,24,${.1 + random() * .2})`; ctx.fillRect(x, y, 12, 40 + random() * 150); }
    ctx.fillStyle = '#e9e5d8'; for (let i = 0; i < 12; i++) if (i % 2) ctx.fillRect(s / 2 - 8, i * s / 12, 16, s / 15);
    for (let i = 0; i < 10; i++) if (i !== 4 && i !== 5) ctx.fillRect(s * (.09 + i * .083), s * .955, s * .045, s * .035);
});
const HALL = { radius: 236, off: -78 }, hall = () => buildHall(HALL.radius), saloon = () => buildArmyTruck('#56613f', '#7c7a5c'), coal = () => buildArmyTruck('#4c5a44', '#5d5a4c');

function Airfield() {
    const run = useRun(), { track } = run, { long } = track, mid = track.x(long), people = useMemo(() => groundCrew(run), [run]), jeep = useRef<Group>(null), lorry = useRef<Group>(null);
    const turf = useMemo(() => photographed('grass', '#7f8757', [70, 90], { contrast: .8 }), []), stone = useMemo(() => photographed('slabs', '#a3a099', [18, 40]), []);
    const parked = useMemo(() => Array.from({ length: 8 }, (_, i): Pose => { const a = Math.PI / 2 + (i - 3.5) * .185, r = HALL.radius - 66; return { x: mid + HALL.off + Math.sin(a) * r, y: 0, z: long + 30 + Math.cos(a) * r, turn: a + Math.PI + .5 }; }), [mid, long]);
    const lorries = useMemo(() => parked.flatMap((p, i): Spot[] => [{ x: p.x + Math.cos(p.turn) * 8, y: 0, z: p.z - Math.sin(p.turn) * 8 - 5, turn: p.turn + 1.4, size: 1 }, { x: p.x + 9 + i, y: 0, z: p.z + 15, turn: p.turn + .4 }]), [parked]);
    const loaders = useMemo(() => parked.flatMap((p, i): Member[] => [0, 1, 2, 3].map(k => ({ kind: ['cap-worker', 'coat-man', 'm1', 'cap-man'][(k + i) % 4], position: [p.x + Math.cos(p.turn) * (5 + k * 1.3), 0, p.z - Math.sin(p.turn) * (5 + k) - 3 + k], facing: p.turn - 1.4 + k, clip: (['walk', 'talk', 'wait', 'idle'] as const)[k], phase: k + i }))), [parked]);
    useFrame(() => {
        // the jeep waits beside the runway and then drives ahead; a lorry backs up to the big door
        const { going } = run, t = going.rest, ahead = going.air ? 0 : smooth(going.z, long - 210, long);
        jeep.current?.position.set(mid + mix(15, 3.5, smooth(ahead, 0, .5)), 0, Math.max(long - 120, Math.min(long + 38, going.z + 40)) + smooth(t, .5, 5) * 12);
        if (jeep.current) jeep.current.rotation.y = -.5 * smooth(ahead, 0, .3) * (1 - smooth(ahead, .4, .7));
        lorry.current?.position.set(mid + mix(58, 9.2, smooth(t, .5, 6.5)), 0, long + mix(22, 6, smooth(t, .5, 6.5)));
        if (lorry.current) lorry.current.rotation.y = -Math.PI / 2 - .3 + smooth(t, 2, 6) * .3;
    });
    return <>
        <mesh position={[mid, -.02, FIELD.fence + 620]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1500, 1270]} /><meshStandardMaterial map={turf} color={turf ? '#ece2cb' : '#7f8757'} roughness={1} userData={GROUND} /></mesh>
        <mesh position={[mid, .03, FIELD.sill + 400]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[46, 830]} /><meshStandardMaterial map={runway()} roughness={.82} userData={GROUND} /></mesh>
        <mesh position={[mid + 98, .02, long + 30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[152, 470]} /><meshStandardMaterial map={stone} color={stone ? '#ffffff' : '#a3a099'} roughness={.9} userData={GROUND} /></mesh>
        <group position={[mid + HALL.off, 0, long + 30]} rotation={[0, Math.PI / 2, 0]}><Model build={hall} roughness={.9} metalness={0} grain="none" /></group>
        <Movers build={buildSkymaster} count={parked.length} grain="metal" roughness={.34} metalness={.72} pose={(i, p) => { Object.assign(p, parked[i]); return true; }} />
        <Movers build={buildLegs} count={parked.length} pose={(i, p) => { Object.assign(p, parked[i]); return true; }} />
        <Scatter build={saloon} spots={lorries} ahead={900} />
        <Crowd members={loaders} detail={30} />
        <Crowd members={people} detail={40} />
        <group ref={jeep}><Model build={buildJeep} roughness={.7} metalness={.1} /><Model build={buildSign} roughness={.8} metalness={0} grain="none" /></group>
        <group ref={lorry}><Model build={coal} roughness={.8} metalness={.05} /></group>
    </>;
}

// ─── In the air ────────────────────────────────────────────────────────────
/** When the lens went to the hill. */
const opened = { at: 0 };
/** The aircraft in front flies the path as it should be flown. Behind it, once ours is down, comes the next one. */
function leader(run: Run, i: number, p: Pose) {
    const { going, track, view, clock } = run;
    let z = going.z + (i ? 520 : 168);
    if (i === 2) { if (!view) return false; z = 2660 + (clock - opened.at) * 40 % 700; }
    else if (going.z > FIELD.sill - 400 && !i && going.z > 3260) z = 3428 + smooth(going.z, 3260, track.long) * 60;
    if (i === 1 && z > 2400) return false;
    if (going.away || going.rounds && going.z < FIELD.again + 40) return false;
    const y = Math.max(0, track.y(z) + (i === 2 ? 3 : i ? 0 : 1.5)), t = clock, off = i === 2 ? 2 : !i ? smooth(z, 3330, 3470) * -34 : 5;
    p.x = track.x(z) + off + Math.sin(t * .5 + i) * 1.2 * smooth(y, 5, 60); p.z = z; p.y = y + Math.sin(t * .7 + i * 2) * .8 * smooth(y, 5, 60);
    p.turn = Math.atan(track.turn(z)) - (i ? 0 : smooth(z, 3330, 3400) * (1 - smooth(z, 3440, 3480)) * .5); p.pitch = y > .2 ? (track.y(z + 20) - track.y(z)) / 20 * .7 + (z > 2950 ? .07 : 0) : 0; p.roll = -Math.sin(t * .6 + i) * .03 * smooth(y, 5, 60);
    return true;
}
const disc = () => canvasTexture('ride-disc', 256, (ctx, s) => { const g = ctx.createRadialGradient(s / 2, s / 2, 8, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(30,32,34,.5)'); g.addColorStop(.86, 'rgba(40,42,44,.2)'); g.addColorStop(.9, 'rgba(220,180,60,.4)'); g.addColorStop(.95, 'rgba(60,60,60,.12)'); g.addColorStop(1, 'rgba(60,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, s, s); });

function Stream() {
    const run = useRun(), spin = (p: Pose, k: number) => { const [ex, ey, ez] = ENGINES[k], sin = Math.sin(p.turn), cos = Math.cos(p.turn), dz = ez + 1.16, roll = p.roll ?? 0; p.y += ey + ex * Math.sin(roll) + (p.pitch ?? 0) * dz; p.x += cos * ex + sin * dz; p.z += -sin * ex + cos * dz; p.roll = run.clock * 21 + k; };
    const yak = (i: number, p: Pose) => {
        // two of them come from behind on the left, one passes under the nose
        const t = (run.going.z - 470 - i * 34) / 250;
        if (t < 0 || t > 1.25) return false;
        const z = run.going.z - 60 + t * 330, away = i ? 40 - t * 15 : 58 - 96 * smooth(t, .3, .95);
        p.x = run.track.x(z) + away; p.z = z; p.y = 214 + (i ? 9 + Math.sin(t * 5) * 3 : 5 - smooth(t, .3, .7) * 11 + smooth(t, .8, 1.2) * 40); p.turn = Math.atan(run.track.turn(z)) - (i ? .05 : .3 * smooth(t, .3, .5) * (1 - smooth(t, .8, 1))); p.pitch = i ? 0 : smooth(t, .75, 1) * .5; p.roll = i ? .1 : .9 * smooth(t, .28, .5) * (1 - smooth(t, .75, 1));
        return true;
    };
    return <>
        <Movers build={buildSkymaster} count={3} grain="metal" roughness={.34} metalness={.72} pose={(i, p) => leader(run, i, p)} />
        <Movers build={buildLegs} count={3} pose={(i, p) => leader(run, i, p) && p.y < 130} />
        <Movers build={buildBlades} count={12} pose={(i, p) => { if (!leader(run, Math.floor(i / 4), p)) return false; spin(p, i % 4); return true; }} />
        <Movers build={buildYak} count={2} pose={yak} roughness={.55} metalness={.15} />
    </>;
}

/** Handkerchiefs with chocolate: let go with the space bar, or by the engineer if the pilot has his hands full. */
const SWEETS = 14;
function Sweets() {
    const run = useRun(), falls = useRef<{ x: number; y: number; z: number; at: number; to: number }[]>([]), asked = useRef(false);
    useEffect(() => {
        const press = (event: KeyboardEvent) => { if (event.code === 'Space' && !event.repeat && run.going.z > 2500 && run.going.z < 3010) { event.preventDefault(); asked.current = true; } };
        window.addEventListener('keydown', press);
        return () => window.removeEventListener('keydown', press);
    }, [run]);
    useFrame(() => {
        const { going: go, track, clock, view } = run, list = falls.current;
        if (view && clock - opened.at < .2 && !list.some(f => f.at > clock - 1)) for (let i = 0; i < SWEETS; i++) list.push({ x: track.x(HILL.z) + 2 + run.random() * 22, y: 15 + run.random() * 14, z: HILL.z - 38 + run.random() * 34, at: clock - .7, to: HILL.off - 4 + run.random() * 8 });
        if (list.length > 60) list.splice(0, list.length - 60);
        if (go.rest > 0 || go.z < 2500 || go.z > 3000 || !(asked.current || go.z > 2850)) return;
        const last = list[list.length - 1];
        if (list.length < SWEETS && (!last || clock - last.at > .13)) { if (!last) sound.cue('discover'); list.push({ x: go.x + (run.random() - .5) * 2, y: go.y + 2.4, z: go.z - 7, at: clock, to: HILL.off - 10 + run.random() * 14 }); }
    });
    return <Movers build={buildParachute} count={60} grain="none" roughness={.9} metalness={0} pose={(i, p) => {
        const f = falls.current[i];
        if (!f) return false;
        const t = run.clock - f.at, mid = run.track.x(HILL.z), open = smooth(t, 0, .6), x = mix(f.x, mid + f.to, smooth(t, 0, 9)), z = f.z + (run.view ? t * .5 : 17 * (1 - Math.exp(-t * 1.4))), low = Math.max(hill(x - mid, z), 0) + .1, y = Math.max(low, f.y - t * (run.view ? 1.3 : 2.5));
        p.x = x + Math.sin(t * 1.7 + i) * .5; p.y = y; p.z = z; p.turn = t + i; p.roll = Math.sin(t * 2.2 + i) * .28; p.pitch = Math.cos(t * 1.9 + i) * .2; p.size = (y > low + .01 ? 1.35 : .8) * (.2 + open * .8);
        return t < 26;
    }} />;
}

/** The weather between the layers: white inside the cloud, grey and hazy below it. */
const ABOVE = new Color('#d3dbe0'), INSIDE = new Color('#d9dcdd'), BELOW = new Color('#a7abab'), inCloud = (y: number, z: number) => smooth(y, FIELD.ceiling - 6, FIELD.ceiling + 7) * (1 - smooth(y, 194, 209)) * smooth(z, 1000, 1180), under = (y: number) => 1 - smooth(y, FIELD.ceiling - 7, FIELD.ceiling + 6);
function Weather() {
    const run = useRun(), scene = useThree(s => s.scene), dome = useRef<Mesh>(null), sun = useRef<{ light: DirectionalLight; power: number } | null>(null), was = useRef(-1), tone = useMemo(() => new Color(), []), shape = useMemo(() => new SphereGeometry(3300, 24, 14), []);
    useEffect(() => () => shape.dispose(), [shape]);
    useFrame(() => {
        const y = run.view ? run.view.eye[1] : run.going.y, z = run.going.z, thick = inCloud(y, z) * (run.view ? 0 : 1), low = under(y);
        tone.copy(ABOVE).lerp(BELOW, low).lerp(INSIDE, thick);
        if (scene.fog instanceof FogExp2) { scene.fog.color.copy(tone); scene.fog.density = mix(mix(.0009, .00088, low), .026, thick); }
        const m = dome.current;
        if (m) { const paint = m.material as MeshBasicMaterial; paint.color.copy(tone); paint.opacity = Math.max(low, thick); m.visible = paint.opacity > .01; m.position.set(run.going.x, 0, z); }
        if (!sun.current) scene.traverse(o => { if (o instanceof DirectionalLight && o.castShadow) sun.current = { light: o, power: o.intensity }; });
        const dim = Math.max(low * .52, thick * .7);
        if (sun.current && Math.abs(dim - was.current) > .004) { was.current = dim; sun.current.light.intensity = sun.current.power * (1 - dim); }
    });
    return <mesh ref={dome} geometry={shape} renderOrder={-6}><meshBasicMaterial transparent opacity={0} side={1} depthWrite={false} fog={false} /></mesh>;
}

function heaps(track: Track): Billow[] {
    const random = dice(1949), out: Billow[] = [];
    // a sea of cloud with holes in it, closing up towards the city
    for (let i = 0; i < 520 && out.length < 270; i++) {
        const z = -60 + random() * 1720, off = (random() - .5) * (random() < .5 ? 560 : 1500), x = track.x(z) + off;
        if (track.rough(x / 230 + 5, z / 230, 2) + smooth(z, 760, 1300) * .7 < -.02) continue;
        out.push({ x, y: 150 + random() * 26, z, size: 80 + random() * 90, pale: .92 + random() * .08, flat: .4 });
    }
    // hills of it to both sides
    for (let i = 0; i < 40; i++) { const z = 60 + random() * 1300, s = random() < .5 ? -1 : 1, x = track.x(z) + s * (120 + random() * 420); for (let k = 0; k < 2; k++) out.push({ x: x + (random() - .5) * 60, y: 190 + k * 34 + random() * 20, z: z + (random() - .5) * 40, size: 90 + random() * 60 - k * 24, pale: 1, flat: .72 }); }
    for (const c of CELLS) for (let k = 0; k < 15; k++) { const a = k * 2.4, r = c.radius * (.75 - k * .03) * Math.sqrt((k % 5) / 5); out.push({ x: track.x(c.z) + c.off + Math.cos(a) * r, y: 172 + k * 6.4 + random() * 5, z: c.z + Math.sin(a) * r, size: c.radius * (2.5 - k * .075), pale: .34 + k * .04, flat: .85 }); }
    return out;
}

/** Ours: engines, flaps and wheels, with the shadow of the crew behind the glass. */
function Ship() {
    const run = useRun(), ship = useRef<Group>(null), legs = useRef<Group>(null), props = useRef<Group>(null), turn = useRef(0), told = useRef(false);
    useFrame((_, delta) => {
        const { going: go } = run, g = ship.current, dt = Math.min(delta, .1);
        if (!g) return;
        g.position.set(go.x, go.y, go.z);
        g.rotation.set(-go.pitch, go.head, -go.lean, 'YXZ');
        if (legs.current) { const out = smooth(go.z, 2050, 2200); legs.current.visible = out > 0; legs.current.position.y = (1 - out) * 1.6; if (out > 0 && !told.current) { told.current = true; sound.bump('tyres', .12); } }
        // the engines are cut when she has come to a stand
        turn.current += dt * 34 * (1 - smooth(go.rest, 1.5, 7) * .96);
        props.current?.children.forEach((p, i) => { p.rotation.z = turn.current + i; });
        // thin smoke from the exhausts, water thrown from the runway
        if (run.random() < .3 && go.rest < 2) { const [ex, ey, ez] = ENGINES[Math.floor(run.random() * 4)], sin = Math.sin(go.head), cos = Math.cos(go.head); run.puff({ x: go.x + cos * ex + sin * (ez - 5), y: go.y + ey - ex * go.lean, z: go.z - sin * ex + cos * (ez - 5), vx: sin * go.speed * .6, vz: cos * go.speed * .6, vy: .2, size: .5, grow: 2.4, life: .7, dense: .07, light: .2 }); }
    });
    return <group ref={ship}>
        <Model build={buildSkymaster} roughness={.32} metalness={.74} />
        <group ref={legs}><Model build={buildLegs} /></group>
        <group ref={props}>{ENGINES.map(([x, y, z]) => <group key={x} position={[x, y, z + 1.16]}><Model build={buildBlades} roughness={.5} /><mesh><circleGeometry args={[2.02, 30]} /><meshBasicMaterial map={disc()} transparent opacity={.8} side={2} depthWrite={false} /></mesh></group>)}</group>
        <mesh position={[0, 6.6, -15.9]}><sphereGeometry args={[.12, 8, 6]} /><meshBasicMaterial color="#fff6df" /></mesh>
        <sprite position={[17.6, 3.9, .1]} scale={1.3}><spriteMaterial map={softSprite()} color="#ff3a2a" depthWrite={false} transparent opacity={.8} /></sprite>
        <sprite position={[-17.6, 3.9, .1]} scale={1.3}><spriteMaterial map={softSprite()} color="#3aff7a" depthWrite={false} transparent opacity={.8} /></sprite>
    </group>;
}

/** While the Chronicle speaks, the lens goes to the children: the next aircraft is already coming in. */
function Replay() {
    const run = useRun(), later = useExperience(s => s.rideTime !== null && s.narrationIndex > 0);
    useFrame(() => {
        if (!later) { run.view = null; return; }
        if (!run.view) opened.at = run.clock;
        const mid = run.track.x(HILL.z), drift = run.still ? 0 : (run.clock - opened.at) * .12;
        run.view = { eye: [mid + HILL.off + 9 - drift, 9.1, HILL.z + 13], aim: [mid + 12, 11.4, HILL.z - 40], fov: 56 };
    });
    return null;
}

export function Airlift() {
    const { track } = useRun(), land = useMemo(() => country(track), [track]), clouds = useMemo(() => heaps(track), [track]), fields = useMemo(strips, []);
    useEffect(() => () => land.ground.dispose(), [land]);
    return <>
        <Weather />
        <Stage to={2100}>
            <mesh geometry={land.ground} receiveShadow><meshStandardMaterial vertexColors map={fields} roughness={.95} userData={GROUND} /></mesh>
            <Scatter build={buildGrove} spots={land.woods} ahead={1300} behind={60} roughness={1} />
        </Stage>
        <Stage from={1000}><City /></Stage>
        <Stage from={1900}><Airfield /><Watchers /></Stage>
        <Stage to={1900}><Clouds heaps={clouds} warm="#fbf4e8" shade="#aab6c4" haze="#d3dbe0" thin={.0011} /></Stage>
        <Ceiling high={FIELD.ceiling + 5} below={under} colour="#c4c7c9" />
        <Stream />
        <Sweets />
        <Ship />
        <Puffs colour="#d9d9d6" dark="#4b4a48" />
        <Replay />
    </>;
}
