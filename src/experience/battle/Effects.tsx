/* What the fight does to the air and the ground: muzzle flashes, hanging powder smoke, shell bursts, dust, sparks and burning wrecks. */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { daze, jolt } from '../director/shake';
import { isModernEra, usesFirearms, type BattleState } from './battleSim';
import { MACHINE_METRE } from './Troops';
import { FIELD_METRE } from './scale';
import { Pool } from './particles';
import { Ground } from './Ground';
import { gunSmoke } from './gunSmoke';
import { weatherOf } from './weather';
import { sinceVolley } from './drill';
import { sound } from '../audio/sound';
import { smokeLight } from '../look/puffs';
import { useTier } from '../look/tier';
import { char, flatten, growBack, shock, treadOn } from '../look/tread';

const c = (hex: string) => new THREE.Color(hex);
/** Fire is brighter than white paper: these run over into the bloom of the lens. */
const hot = (hex: string, k: number) => c(hex).multiplyScalar(k);
const FLASH = hot('#ffb45c', 2.1), CORE = hot('#fff0cf', 2.8), EMBER = hot('#ff7a26', 2.4), SPARK = hot('#ffdf9a', 2);
const SNOW = new Set(['chosin', 'philadelphia-raid']);
const STREET = new Set(['odeon', 'sa', 'bendler', 'bastille', 'convoy', 'coup']);
const SAND = new Set(['alamein', 'gates-of-europe', 'omaha']);

const gaze = new THREE.Vector3();

// ─── Craters ───────────────────────────────────────────────────────────────
const HOLES = 72;
const hole = new THREE.Object3D(), tone = new THREE.Color(), slope = new THREE.Vector3(), twist = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

/** The hole a shell leaves, one unit across: a ragged lip of thrown-up earth round a dark bowl, and thrown earth that thins out into the grass. */
function crater() {
    // from the middle out: how far, how high, how light, how solid
    const rings: [number, number, number, number][] = [[0, .012, .13, 1], [.24, .014, .14, 1], [.42, .028, .2, 1], [.55, .07, .34, 1], [.66, .13, .62, 1], [.76, .185, .98, 1], [.87, .15, 1.04, 1], [1, .085, .92, 1], [1.17, .045, .84, .92], [1.42, .022, .78, .5], [1.8, .008, .74, 0]];
    const at: number[] = [], paint: number[] = [], index: number[] = [], around = 36;
    rings.forEach(([r, y, k, solid], ring) => {
        for (let i = 0; i < around; i++) {
            const a = i / around * Math.PI * 2, ragged = Math.sin(a * 2 + .7) * .1 + Math.sin(a * 5 + 1.9) * .06 + Math.sin(a * 11 + ring) * .035;
            const out = r * (1 + ragged * Math.min(1, r * 1.2)), lump = ring < 3 ? 1 : .62 + .4 * Math.abs(Math.sin(a * 1.5 + .6)) + .2 * Math.sin(a * 7 + ring * 1.7) + .16 * Math.sin(a * 13 + ring * 2.9);
            const shade = k * (1 + .13 * Math.sin(a * 9 + ring * 2.3)), streak = solid === 1 || !solid ? solid : solid * (.62 + .38 * Math.sin(a * 7 + 1) * Math.sin(a * 13));
            at.push(Math.sin(a) * out, y * lump, Math.cos(a) * out);
            paint.push(shade, shade, shade, streak);
            if (ring) { const n = (ring - 1) * around, m = ring * around, j = (i + 1) % around; index.push(n + i, m + i, m + j, n + i, m + j, n + j); }
        }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(paint, 4));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
}

/** Holes from the shelling before the attack, and a new one wherever a shell lands. */
function Craters({ sim, elevation, earth, paved }: { sim: BattleState; elevation: (x: number, z: number) => number; earth: THREE.Color; paved: boolean }) {
    const mesh = useRef<THREE.InstancedMesh>(null), next = useRef(0);
    const shape = useMemo(crater, []);
    useEffect(() => () => shape.dispose(), [shape]);
    const dig = (x: number, z: number, size: number) => {
        const m = mesh.current;
        if (!m) return;
        flatten(x, z, size * 2.3, .8);
        const y = elevation(x, z), step = 1.2;
        slope.set(elevation(x - step, z) - elevation(x + step, z), step * 2, elevation(x, z - step) - elevation(x, z + step)).normalize();
        hole.position.set(x, y + .015, z);
        const n = next.current++ % HOLES, long = .86 + (n * 5 % 7) * .05;
        // no two lie the same way round
        hole.quaternion.setFromUnitVectors(UP, slope).multiply(twist.setFromAxisAngle(UP, n * 2.4));
        hole.scale.set(size * long, size * (paved ? .5 : .85 + (n * 3 % 4) * .12), size * (2 - long));
        hole.updateMatrix();
        m.setMatrixAt(n, hole.matrix);
        m.setColorAt(n, tone.copy(earth).multiplyScalar(.85 + (n * 7 % 5) * .06));
        m.count = Math.min(HOLES, next.current);
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
    };
    useLayoutEffect(() => {
        next.current = 0;
        if (paved || !isModernEra(sim.config) || !sim.deployment) return;
        const { player, enemy } = sim.deployment;
        for (let i = 0; i < 30; i++) {
            const f = .14 + .72 * ((i * .618) % 1), side = ((i * .7549 + .3) % 1 - .5) * 104;
            dig(player.at[0] * f + enemy.at[0] * (1 - f) + side, player.at[1] * f + enemy.at[1] * (1 - f), 2 + (i * 5 % 7) * .32);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sim]);
    useFrame(() => { for (const im of sim.impacts) if (im.big && !im.dug) { im.dug = true; dig(im.x, im.z, 2.1 + ((im.x * 13.7 + im.z * 7.1) % 1 + 1) % 1 * 1.5); } });
    return <instancedMesh ref={mesh} args={[shape, undefined, HOLES]} count={0} frustumCulled={false} receiveShadow>
        <meshStandardMaterial vertexColors transparent roughness={1} userData={{ grain: 'ground' }} />
    </instancedMesh>;
}

/** Small repeatable scatter, so that no random numbers are drawn from the battle's own sequence. */
let roll = 7;
const r = () => { roll = (roll * 16807) % 2147483647; return roll / 2147483647; };
const spread = (n: number) => (r() - .5) * 2 * n;

export function Effects({ sim, compact, reduced, elevation }: {
    sim: BattleState; compact: boolean; reduced: boolean; elevation: (x: number, z: number) => number;
}) {
    const { config } = sim;
    const firearms = usesFirearms(config), modern = isModernEra(config), armour = config.era === 'ww2';
    const strong = useTier(t => t.tier) === 'ultra';
    const pools = useMemo(() => ({
        smoke: new Pool(compact ? 260 : Math.min(strong ? 2600 : 1700, (strong ? 1300 : 900) + sim.units.length * 3), 'smoke', weatherOf(sim.config).wind), glow: new Pool(compact ? 60 : strong ? 420 : 260, 'glow'),
        clods: new Pool(compact ? 60 : strong ? 900 : 520, 'clod'), rings: new Pool(24, 'ring'),
    }), [compact, sim, strong]);
    useEffect(() => () => { pools.smoke.dispose(); pools.glow.dispose(); pools.clods.dispose(); pools.rings.dispose(); }, [pools]);
    const soil = useMemo(() => {
        const id = config.id;
        return SNOW.has(id) ? { dust: c('#e8edf2'), earth: c('#b9bfc4'), clod: c('#8f8a84') }
            : id === 'mars' ? { dust: c('#c98a62'), earth: c('#8f5236'), clod: c('#6b3a26') }
            // the red earth of the cane fields
            : id === 'cuba' ? { dust: c('#cfa98a'), earth: c('#7d4b33'), clod: c('#5b3525') }
            : SAND.has(id) ? { dust: c('#dcc496'), earth: c('#a98a5e'), clod: c('#7d6442') }
            : STREET.has(id) ? { dust: c('#c4bcae'), earth: c('#5f574d'), clod: c('#574f46') }
            : { dust: c('#cdb891'), earth: c('#6f5a41'), clod: c('#43352a') };
    }, [config.id]);
    const powder = useMemo(() => ({ white: c('#f0ede6'), grey: c('#b7b2a8'), dark: c('#6b655d'), black: c('#2b2623') }), []);
    const lamp = useRef<THREE.PointLight>(null);
    const lit = useRef(0);
    useLayoutEffect(() => {
        // the armies have marched up through the grass and stand in it
        for (const u of sim.units) for (let back = 0; back < 5; back++) flatten(u.x - Math.sin(u.heading) * back * 3.6, u.z - Math.cos(u.heading) * back * 3.6, 2, .34 - back * .04);
        return growBack;
    }, [sim]);
    const last = useRef(0);

    useFrame(({ camera, scene }, delta) => {
        const now = sim.time, before = last.current;
        const { smoke, glow, clods, rings } = pools, { fog } = scene;
        last.current = now;
        smoke.tick(now, fog); glow.tick(now); clods.tick(now, fog); rings.tick(now, fog);
        treadOn(now, delta);
        const light = lamp.current;
        if (light) {
            lit.current *= Math.exp(-Math.min(delta, .1) * 13);
            light.intensity = lit.current;
            // the same fire lights the smoke around it
            const { value } = smokeLight.blaze;
            value[0] = light.position.x; value[1] = light.position.y - 4; value[2] = light.position.z; value[3] = lit.current / 420;
        }
        if (now <= before || reduced) return;
        const eye = camera.position;
        const flare = (x: number, y: number, z: number, power: number) => {
            if (!light || power * 1.7 < lit.current) return;
            // held well above every head: a lamp that touches a helmet is brighter than the picture can count, and one such point blackens the frame
            light.position.set(x, Math.max(y, elevation(x, z) + 9), z);
            lit.current = Math.min(1500, power * 1.7);
        };

        gunSmoke(sim, pools, { ...soil, white: powder.white, grey: powder.grey, flash: FLASH, core: CORE, ember: EMBER }, elevation, eye, flare);
        for (const im of sim.impacts) {
            if (im.seen) continue;
            im.seen = true;
            const y = elevation(im.x, im.z);
            if (!im.big) {
                // arrows and bullets kick up a pinch of ground
                if (r() < .6) smoke.add({ x: im.x, y: y + .2, z: im.z, vy: 2 + r() * 2, vx: spread(1), vz: spread(1), life: .7 + r() * .5, from: .4, to: 1.7, opacity: .5, color: soil.dust, drag: 2.5 });
                continue;
            }
            const away = Math.hypot(im.x - eye.x, y - eye.y, im.z - eye.z);
            if (config.orders === 'street') {
                // policemen with rifles: a burst that chips the paving, no shells
                for (let i = 0; i < 7; i++) {
                    const x = im.x + spread(4), z = im.z + spread(4), late = r() * .3;
                    glow.add({ x, y: y + .15, z, vx: spread(7), vy: 3 + r() * 4, vz: spread(7), life: .22 + r() * .15, from: .14, to: .05, opacity: 1, color: SPARK, drag: 1.5, fall: 14, streak: 6 }, late);
                    smoke.add({ x, y: y + .2, z, vx: spread(1.4), vy: 2.4 + r() * 2, vz: spread(1.4), life: 1 + r() * .9, from: .3, to: 1.9, opacity: .6, color: soil.dust, drag: 2.6, floor: y }, late);
                }
                continue;
            }
            jolt(Math.min(.8, 26 / (18 + away)));
            const burst = firearms ? 1 : .62, floor = y;
            if (sim.leader && away < 24) {
                // beside the viewer: the ears ring, a sheet of dust rolls past the lens and earth patters down around him
                const near = 1 - away / 24, dx = (eye.x - im.x) / away, dz = (eye.z - im.z) / away;
                if (firearms) { daze(near); sound.ring(near); }
                for (let i = 0; i < 9; i++) smoke.add({ x: im.x + dx * 4 + spread(4), y: y + .8 + r() * 2, z: im.z + dz * 4 + spread(4), vx: dx * (13 + r() * 9) + spread(3), vy: 1 + r() * 1.6, vz: dz * (13 + r() * 9) + spread(3), life: 2.6 + r() * 2, from: 1.4, to: 6.4, opacity: .34, color: soil.dust, drag: 1.5, floor });
                for (let i = 0; i < 26; i++) clods.add({ x: eye.x + spread(7), y: eye.y + 7 + r() * 9, z: eye.z + spread(7), vx: spread(1.5), vy: -2 - r() * 4, vz: spread(1.5), life: 6 + r() * 5, from: .07 + r() * .12, to: .07 + r() * .12, opacity: 1, color: i % 3 ? soil.clod : soil.earth, drag: .2, fall: 20 }, .35 + r() * .8);
            }
            flatten(im.x, im.z, firearms ? 5.2 : 3.4, 1);
            if (firearms) char(im.x, im.z, 8.5, .95);
            shock(im.x, im.z, sim.time, firearms ? 1 : .6);
            rings.add({ x: im.x, y: y + .35, z: im.z, life: firearms ? .62 : .5, from: 2, to: firearms ? 27 : 14, opacity: .4, color: soil.dust });
            if (firearms) {
                glow.add({ x: im.x, y: y + 1.6, z: im.z, life: .2, from: 7, to: 19, opacity: 1, color: FLASH });
                glow.add({ x: im.x, y: y + 1.2, z: im.z, life: .11, from: 4, to: 9, opacity: 1, color: CORE });
                // the ball of fire, which turns to black smoke as it rolls up
                for (let i = 0; i < 6; i++) smoke.add({
                    x: im.x + spread(1.1), y: y + 1 + r() * 1.2, z: im.z + spread(1.1), vx: spread(6), vy: 5 + r() * 9, vz: spread(6), life: 1.5 + r() * 1.3, from: 1.8, to: 5.4 + r() * 2.6,
                    opacity: .95, color: powder.black, drag: 2.3, heat: 1.15, floor,
                });
                for (let i = 0; i < 15; i++) glow.add({ x: im.x, y: y + 1, z: im.z, vx: spread(21), vy: 6 + r() * 19, vz: spread(21), life: .45 + r() * .75, from: .3, to: .1, opacity: 1, color: i % 3 ? EMBER : SPARK, drag: 1.3, fall: 19, streak: 7 });
                flare(im.x, y + 3.5, im.z, 900);
            }
            // the column of earth goes up in fingers and rains back down
            for (let i = 0; i < 13; i++) {
                const lean = spread(1), out1 = 1.4 + Math.abs(lean) * 5;
                smoke.add({
                    x: im.x + lean * .8, y: y + .5, z: im.z + spread(.8), vx: lean * out1, vy: (9 + i * 2.1) * burst, vz: spread(out1),
                    life: 1.5 + r() * 1.2, from: 1.1, to: (3 + r() * 2.4) * burst, opacity: .95, color: i % 3 ? soil.clod : soil.earth, drag: 1.5, fall: 9, floor,
                });
            }
            for (let i = 0; i < 9; i++) {
                const a = i / 9 * Math.PI * 2 + r();
                smoke.add({ x: im.x, y: y + .5, z: im.z, vx: Math.cos(a) * 13 * burst, vy: .7 + r(), vz: Math.sin(a) * 13 * burst, life: 2.6 + r() * 2.4, from: 1.6, to: 6.6 * burst, opacity: .46, color: soil.dust, drag: 2.3, floor });
            }
            // the cloud that stays, and leans away in the wind
            for (let i = 0; i < (firearms ? 4 : 2); i++) smoke.add({
                x: im.x + spread(2), y: y + 2.4 + i * 1.7, z: im.z + spread(2), vy: 1.5 + i * .3, life: 12 + r() * 10, from: 3.4, to: 12 + r() * 7, opacity: .44, color: firearms ? i ? powder.grey : powder.dark : soil.dust, drag: .5, floor,
            }, .15);
            for (let i = 0; i < 26; i++) {
                const big = i < 5 ? .55 : .2, wide = 9 + r() * 9;
                clods.add({
                    x: im.x + spread(.8), y: y + .12, z: im.z + spread(.8), vx: spread(wide) * burst, vy: (8 + r() * 17) * burst, vz: spread(wide) * burst,
                    life: 16 + r() * 12, from: big + r() * .5, to: big + r() * .45, opacity: 1, color: i % 4 ? soil.clod : soil.earth, drag: .28, fall: 23,
                });
            }
        }

        // rifle and tank smoke; the muskets fire by rank, below
        for (const sm of sim.smoke) {
            if (sm.seen) continue;
            sm.seen = true;
            if (!modern) continue;
            const y = elevation(sm.x, sm.z) + 1.35 * FIELD_METRE, x = sm.x + sm.dx * 1.6, z = sm.z + sm.dz * 1.6;
            smoke.add({ x, y, z, vx: sm.dx * 6, vy: .3, vz: sm.dz * 6, life: .9, from: .4, to: 1.7, opacity: .5, color: powder.grey, drag: 3.2, heat: .5 });
            if (r() < .3) smoke.add({ x: x + sm.dx * 2.6, y: y + .3, z: z + sm.dz * 2.6, vx: sm.dx * 1.4 + spread(.5), vy: .35 + r() * .4, vz: sm.dz * 1.4 + spread(.5), life: 8, from: 1.6, to: 7, opacity: .16, color: powder.grey, drag: .7 }, .2);
        }

        const step = now - before;
        let volley = 0, vx = 0, vz = 0;
        const ranks = [0, 0], heard = { near: Infinity, x: 0, z: 0 };
        for (const u of sim.units) {
            const tank = armour && u.type === 'cavalry';
            const horse = !armour && u.type === 'cavalry';
            const y = elevation(u.x, u.z);
            if (u.state === 'dead') {
                const early = u.deadT - step;
                if (tank) {
                    if (early <= 0) {
                        glow.add({ x: u.x, y: y + 2, z: u.z, life: .4, from: 7, to: 15, opacity: 1, color: FLASH });
                        for (let i = 0; i < 7; i++) smoke.add({ x: u.x + spread(1.4), y: y + 2 + r() * 1.5, z: u.z + spread(1.4), vx: spread(7), vy: 6 + r() * 8, vz: spread(7), life: 1.8 + r() * 1.4, from: 2.4, to: 7, opacity: .95, color: powder.black, drag: 2, heat: 1.2 });
                        for (let i = 0; i < 14; i++) glow.add({ x: u.x, y: y + 2, z: u.z, vx: spread(17), vy: 7 + r() * 16, vz: spread(17), life: .6 + r() * .8, from: .32, to: .1, opacity: 1, color: EMBER, drag: 1, fall: 18, streak: 7 });
                        flare(u.x, y + 4, u.z, 1100);
                        jolt(.35);
                    }
                    if (u.deadT < 90 && Math.floor(u.deadT * 6) !== Math.floor(early * 6)) {
                        // tongues of fire from the hatch, and one long black pillar that leans with the wind
                        const top = y + 1.7 * MACHINE_METRE;
                        smoke.add({ x: u.x + spread(.9), y: top, z: u.z + spread(.9), vy: 4.6 + r() * 2, vx: spread(.6), life: .8 + r() * .4, from: 1.5, to: 2.5, opacity: .95, color: powder.black, drag: .8, heat: 1.6 });
                        if (Math.floor(u.deadT * 3) !== Math.floor(early * 3)) smoke.add({ x: u.x + spread(.5), y: top + 1.2, z: u.z + spread(.5), vy: 5.4, vx: spread(.6), life: 8 + r() * 4, from: 1.7, to: 9 + r() * 3, opacity: .86, color: powder.black, drag: .26, heat: .55 });
                        if (r() < .4) glow.add({ x: u.x + spread(1), y: top + 1, z: u.z + spread(1), vy: 6 + r() * 4, vx: spread(2), vz: spread(2), life: 1 + r(), from: .16, to: .06, opacity: 1, color: EMBER, drag: .5, fall: -1, streak: 2 });
                    }
                } else if (early <= .55 && u.deadT > .55) {
                    // the body strikes the ground
                    for (let i = 0; i < 2; i++) smoke.add({ x: u.x + spread(1), y: y + .2, z: u.z + spread(1), vx: spread(2.4), vy: .7, vz: spread(2.4), life: 1.3 + r() * .7, from: .7, to: 2.8, opacity: .42, color: soil.dust, drag: 2.4 });
                }
                continue;
            }
            if (config.era === 'musket' && u.type === 'infantry' && u.state === 'fight') {
                const foe = u.target >= 0 ? sim.units[u.target] : undefined;
                if (foe && Math.hypot(foe.x - u.x, foe.z - u.z) > 5) for (const pair of [0, 1]) {
                    // a rank levels, fires, and disappears in its own smoke, which hangs over the line and drifts off
                    if (sinceVolley(u, pair, now) >= step || u.hp < u.maxHp * .3 && pair) continue;
                    const sin = Math.sin(u.heading), cos = Math.cos(u.heading), up = y + (pair ? 1.42 : .98) * FIELD_METRE, reach = (pair ? .4 : 1.1) * FIELD_METRE;
                    const at = { x: u.x + sin * reach + cos * spread(.8), y: up, z: u.z + cos * reach - sin * spread(.8) };
                    // the tongue of fire, the spark of the pan, and the white jet behind it
                    glow.add({ ...at, vx: sin * 16, vy: .4, vz: cos * 16, life: .11, from: .75, to: 1.7, opacity: 1, color: FLASH, streak: 2.6 });
                    glow.add({ ...at, life: .07, from: .8, to: 1.9, opacity: 1, color: CORE });
                    smoke.add({ ...at, vx: sin * 15, vy: .3, vz: cos * 15, life: 1.7, from: .5, to: 3.6, opacity: .9, color: powder.white, drag: 3.3, heat: .75, floor: y });
                    if (r() < .62) smoke.add({ x: at.x + sin * 4.4, y: up + .3, z: at.z + cos * 4.4, vx: sin * 1.3 + spread(.5), vy: .26 + r() * .3, vz: cos * 1.3 + spread(.5), life: 12 + r() * 10, from: 2.6, to: 9 + r() * 6.5, opacity: .42, color: powder.white, drag: .6, floor: y }, .12);
                    ranks[pair]++;
                    volley++; vx += at.x; vz += at.z;
                    const away = Math.hypot(at.x - eye.x, at.y - eye.y, at.z - eye.z);
                    if (away < heard.near) Object.assign(heard, { near: away, x: at.x, z: at.z });
                    if (away < 22) jolt(.018);
                }
            }
            const struck = u.lastAttack > before && u.lastAttack <= now;
            if (struck) {
                const foe = u.target >= 0 ? sim.units[u.target] : undefined;
                const gap = foe ? Math.hypot(foe.x - u.x, foe.z - u.z) : 99;
                const sin = Math.sin(u.heading), cos = Math.cos(u.heading);
                if (tank || modern && gap > 6 && !horse) {
                    const reach = tank ? 3.95 * MACHINE_METRE : 1.15 * FIELD_METRE, up = tank ? 1.93 * MACHINE_METRE : 1.42 * FIELD_METRE;
                    const at = { x: u.x + sin * reach, y: y + up, z: u.z + cos * reach };
                    glow.add({ ...at, vx: sin * (tank ? 34 : 15), vz: cos * (tank ? 34 : 15), life: tank ? .15 : .1, from: tank ? 2 : .7, to: tank ? 5 : 1.6, opacity: 1, color: FLASH, streak: 2.4 });
                    glow.add({ ...at, life: .08, from: tank ? 2.4 : .7, to: tank ? 6 : 1.7, opacity: 1, color: CORE });
                    volley++; vx += at.x; vz += at.z;
                    if (tank) {
                        jolt(.12);
                        flare(at.x, at.y + 1, at.z, 700);
                        for (let i = 0; i < 4; i++) smoke.add({ ...at, vx: sin * (7 + i * 6), vy: .5, vz: cos * (7 + i * 6), life: 1.8 + r() * 1.6, from: 1, to: 5.4, opacity: .62, color: powder.grey, drag: 2.4, heat: .8 - i * .15, floor: y });
                        rings.add({ x: at.x, y: y + .3, z: at.z, life: .5, from: 2, to: 13, opacity: .4, color: soil.dust });
                        for (let i = 0; i < 4; i++) smoke.add({ x: u.x + spread(3), y: y + .3, z: u.z + spread(3), vx: spread(5), vy: .6, vz: spread(5), life: 1.8 + r(), from: 1.2, to: 5, opacity: .4, color: soil.dust, drag: 2.4 });
                    }
                } else if (foe && gap < 6) {
                    // steel on steel, and the ground trodden to dust under the melee
                    const x = u.x + (foe.x - u.x) * .55, z = u.z + (foe.z - u.z) * .55;
                    if (r() < .55) for (let i = 0; i < 3; i++) glow.add({ x, y: y + 1.35 * FIELD_METRE, z, vx: spread(6), vy: 2 + r() * 4, vz: spread(6), life: .2 + r() * .2, from: .13, to: .05, opacity: 1, color: SPARK, drag: 1.5, fall: 14, streak: 6 });
                    if (r() < .5) smoke.add({ x: x + spread(1.4), y: y + .3, z: z + spread(1.4), vx: spread(1.6), vy: .8 + r() * .7, vz: spread(1.6), life: 2.4 + r() * 2.6, from: 1.1, to: 4.6, opacity: .3, color: soil.dust, drag: 1.3 });
                }
            }
            // marching feet, hooves and tracks
            if (u.state === 'advance' || u.state === 'rout') {
                const beat = horse || tank ? 3 : .8, t = now * beat + u.bobPhase;
                if (Math.floor(t) === Math.floor(t - step * beat)) continue;
                const big = horse || tank;
                if (r() < (tank ? .9 : .5)) flatten(u.x, u.z, tank ? 3 : horse ? 2 : 1.8, tank ? .55 : .16);
                if (big && r() < (tank ? .9 : .45)) for (let i = 0; i < (tank ? 3 : 1); i++) clods.add({
                    x: u.x - Math.sin(u.heading) * (tank ? 4 : 1.8) + Math.cos(u.heading) * (tank ? (i % 2 ? 1.5 : -1.5) : spread(.6)), y: y + .15, z: u.z - Math.cos(u.heading) * (tank ? 4 : 1.8) - Math.sin(u.heading) * (tank ? (i % 2 ? 1.5 : -1.5) : spread(.6)),
                    vx: -Math.sin(u.heading) * (3 + r() * 3) + spread(1.2), vy: 3 + r() * 4, vz: -Math.cos(u.heading) * (3 + r() * 3) + spread(1.2), life: 3 + r() * 3, from: .16 + r() * .2, to: .16 + r() * .2, opacity: 1, color: soil.clod, drag: .3, fall: 22,
                });
                smoke.add({
                    x: u.x - Math.sin(u.heading) * (big ? 2 : .8) + spread(big ? 1 : 1.6), y: y + .25, z: u.z - Math.cos(u.heading) * (big ? 2 : .8) + spread(big ? 1 : 1.6),
                    vx: -Math.sin(u.heading) * 1.6 + spread(.6), vy: .7 + r() * .8, vz: -Math.cos(u.heading) * 1.6 + spread(.6), life: 1.9 + r() * 1.7, from: big ? 1 : .6, to: big ? 5.6 : 2.9, opacity: big ? .46 : .24, color: soil.dust, drag: 1.4, floor: y,
                });
            }
        }
        if (ranks[0] + ranks[1] > 0) {
            camera.getWorldDirection(gaze);
            const dx = heard.x - eye.x, dz = heard.z - eye.z;
            sound.volley(ranks[0] + ranks[1], heard.near, (dz * gaze.x - dx * gaze.z) / Math.max(1, heard.near));
        }
        if (volley > 2) flare(vx / volley, elevation(vx / volley, vz / volley) + 4.5, vz / volley, 90 + volley * 45);
    });

    return <group>
        <Ground field={sim.deployment!} tone={SNOW.has(config.id) ? soil.clod : soil.earth} wet={!!weatherOf(config).wet} kind={STREET.has(config.id) ? 'street' : SNOW.has(config.id) || SAND.has(config.id) || config.id === 'mars' || config.id === 'cuba' ? 'loose' : 'soil'} compact={compact} />
        {firearms && config.orders !== 'street' && <Craters sim={sim} elevation={elevation} earth={soil.earth} paved={STREET.has(config.id)} />}
        <primitive object={pools.rings.mesh} dispose={null} />
        <primitive object={pools.clods.mesh} dispose={null} />
        <primitive object={pools.smoke.mesh} dispose={null} />
        <primitive object={pools.glow.mesh} dispose={null} />
        {firearms && !compact && <pointLight ref={lamp} color="#ffb469" intensity={0} distance={54} decay={1.5} />}
    </group>;
}
