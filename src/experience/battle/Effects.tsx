/* What the fight does to the air and the ground: muzzle flashes, hanging powder smoke, shell bursts, dust, sparks and burning wrecks. */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { jolt } from '../director/shake';
import { isModernEra, usesFirearms, type BattleState } from './battleSim';
import { FIELD_METRE, MACHINE_METRE } from './Troops';
import { Pool } from './particles';
import { sinceVolley } from './drill';
import { sound } from '../audio/sound';

const c = (hex: string) => new THREE.Color(hex);
const FLASH = c('#ffc069'), CORE = c('#fff0cf'), EMBER = c('#ff8a35'), SPARK = c('#ffdf9a');
const SNOW = new Set(['chosin', 'philadelphia-raid']);
const STREET = new Set(['odeon', 'sa', 'bendler', 'bastille', 'convoy', 'coup']);
const SAND = new Set(['alamein', 'cuba', 'gates-of-europe', 'omaha']);

const gaze = new THREE.Vector3();

// ─── Craters ───────────────────────────────────────────────────────────────
const HOLES = 72;
const hole = new THREE.Object3D(), tone = new THREE.Color(), slope = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** The hole a shell leaves: a lip of thrown-up earth round a dark bowl, one unit across. */
function crater() {
    const rings: [number, number, number][] = [[0, .012, .16], [.34, .02, .2], [.56, .075, .5], [.7, .17, 1.05], [.82, .13, .95], [1, .02, .85], [1.16, -.05, .8]];
    const at: number[] = [], paint: number[] = [], index: number[] = [], around = 18;
    rings.forEach(([r, y, k], ring) => {
        for (let i = 0; i < around; i++) {
            const a = i / around * Math.PI * 2, wobble = ring > 1 ? 1 + Math.sin(a * 3 + ring) * .07 + Math.sin(a * 7 + 2) * .05 : 1;
            at.push(Math.sin(a) * r * wobble, y * (ring > 2 && ring < 5 ? .7 + .5 * Math.abs(Math.sin(a * 2.5 + 1)) : 1), Math.cos(a) * r * wobble);
            paint.push(k, k, k);
            if (ring) { const n = (ring - 1) * around, m = ring * around, j = (i + 1) % around; index.push(n + i, m + i, m + j, n + i, m + j, n + j); }
        }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3));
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
        const y = elevation(x, z), step = 1.2;
        slope.set(elevation(x - step, z) - elevation(x + step, z), step * 2, elevation(x, z - step) - elevation(x, z + step)).normalize();
        hole.position.set(x, y + .015, z);
        hole.quaternion.setFromUnitVectors(UP, slope);
        hole.scale.set(size, size * (paved ? .5 : 1), size);
        hole.updateMatrix();
        const n = next.current++ % HOLES;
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
        <meshStandardMaterial vertexColors roughness={1} userData={{ grain: 'ground' }} />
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
    const pools = useMemo(() => ({
        smoke: new Pool(compact ? 260 : Math.min(1400, 620 + sim.units.length * 3), 'smoke'), glow: new Pool(compact ? 60 : 220, 'glow'), clods: new Pool(compact ? 60 : 460, 'clod'),
    }), [compact, sim]);
    useEffect(() => () => { pools.smoke.dispose(); pools.glow.dispose(); pools.clods.dispose(); }, [pools]);
    const soil = useMemo(() => {
        const id = config.id;
        return SNOW.has(id) ? { dust: c('#e8edf2'), earth: c('#b9bfc4'), clod: c('#8f8a84') }
            : id === 'mars' ? { dust: c('#c98a62'), earth: c('#8f5236'), clod: c('#6b3a26') }
            : SAND.has(id) ? { dust: c('#dcc496'), earth: c('#a98a5e'), clod: c('#7d6442') }
            : STREET.has(id) ? { dust: c('#c4bcae'), earth: c('#8d857a'), clod: c('#6d655c') }
            : { dust: c('#cdb891'), earth: c('#6f5a41'), clod: c('#43352a') };
    }, [config.id]);
    const powder = useMemo(() => ({ white: c('#ece9e2'), grey: c('#a9a59b'), black: c('#26221f') }), []);
    const lamp = useRef<THREE.PointLight>(null);
    const lit = useRef(0);
    const last = useRef(0);

    useFrame(({ camera }, delta) => {
        const now = sim.time, before = last.current;
        const { smoke, glow, clods } = pools;
        last.current = now;
        smoke.tick(now); glow.tick(now); clods.tick(now);
        const light = lamp.current;
        if (light) {
            lit.current *= Math.exp(-Math.min(delta, .1) * 13);
            light.intensity = lit.current;
        }
        if (now <= before || reduced) return;
        const eye = camera.position;
        const flare = (x: number, y: number, z: number, power: number) => {
            if (!light || power * 1.7 < lit.current) return;
            // held well above every head: a lamp that touches a helmet is brighter than the picture can count, and one such point blackens the frame
            light.position.set(x, Math.max(y, elevation(x, z) + 9), z);
            lit.current = Math.min(1500, power * 1.7);
        };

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
            jolt(Math.min(.8, 26 / (18 + away)));
            if (firearms) {
                glow.add({ x: im.x, y: y + 1.2, z: im.z, life: .22, from: 6, to: 17, opacity: 1, color: FLASH });
                glow.add({ x: im.x, y: y + 1, z: im.z, life: .14, from: 4, to: 8, opacity: 1, color: CORE });
                for (let i = 0; i < 6; i++) glow.add({ x: im.x, y: y + 1, z: im.z, vx: spread(15), vy: 7 + r() * 13, vz: spread(15), life: .5 + r() * .5, from: .5, to: .16, opacity: 1, color: EMBER, drag: 1.4, fall: 16 });
                flare(im.x, y + 3.5, im.z, 900);
            }
            const burst = firearms ? 1 : .62;
            // the column of earth, then the cloud that stays after it
            for (let i = 0; i < 9; i++) smoke.add({
                x: im.x + spread(.9), y: y + .6, z: im.z + spread(.9), vx: spread(4.5), vy: (6 + i * 2.6) * burst, vz: spread(4.5),
                life: 1.7 + r() * 1.5, from: 1.4, to: (4 + r() * 3.4) * burst, opacity: .92, color: i % 3 ? soil.earth : soil.clod, drag: 2, fall: 3.4,
            });
            for (let i = 0; i < 7; i++) {
                const a = i / 7 * Math.PI * 2 + r();
                smoke.add({ x: im.x, y: y + .5, z: im.z, vx: Math.cos(a) * 9 * burst, vy: .8 + r(), vz: Math.sin(a) * 9 * burst, life: 2.4 + r() * 2, from: 1.6, to: 6 * burst, opacity: .5, color: soil.dust, drag: 2.2 });
            }
            if (firearms) for (let i = 0; i < 3; i++) smoke.add({
                x: im.x + spread(2), y: y + 3 + i * 2, z: im.z + spread(2), vy: 1.6, life: 15 + r() * 9, from: 4, to: 15 + r() * 8, opacity: .4, color: i ? powder.grey : powder.black, drag: .5,
            }, .15);
            for (let i = 0; i < 20; i++) clods.add({
                x: im.x, y: y + .12, z: im.z, vx: spread(13) * burst, vy: (9 + r() * 15) * burst, vz: spread(13) * burst,
                life: 14 + r() * 9, from: .28 + r() * .62, to: .28 + r() * .55, opacity: 1, color: soil.clod, drag: .28, fall: 23,
            });
        }

        // rifle and tank smoke; the muskets fire by rank, below
        for (const sm of sim.smoke) {
            if (sm.seen) continue;
            sm.seen = true;
            if (!modern) continue;
            const y = elevation(sm.x, sm.z) + 1.35 * FIELD_METRE, x = sm.x + sm.dx * 1.6, z = sm.z + sm.dz * 1.6;
            smoke.add({ x, y, z, vx: sm.dx * 5, vy: .3, vz: sm.dz * 5, life: .9, from: .5, to: 1.6, opacity: .4, color: powder.grey, drag: 3.2 });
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
                        flare(u.x, y + 4, u.z, 1100);
                        jolt(.35);
                    }
                    if (u.deadT < 60 && Math.floor(u.deadT * 5) !== Math.floor(early * 5)) {
                        glow.add({ x: u.x + spread(.7), y: y + 1.6 * MACHINE_METRE, z: u.z + spread(.7), vy: 3.4, life: .6, from: 2.6, to: .7, opacity: .8, color: EMBER, drag: .6 });
                        if (Math.floor(u.deadT * 2.5) !== Math.floor(early * 2.5)) smoke.add({ x: u.x, y: y + 2.6 * MACHINE_METRE, z: u.z, vy: 4.6, vx: spread(.5), life: 7 + r() * 2, from: 1.8, to: 9, opacity: .8, color: powder.black, drag: .22 });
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
                    glow.add({ ...at, vx: sin * 7, vz: cos * 7, life: .13, from: 1.1, to: 3, opacity: 1, color: FLASH });
                    glow.add({ ...at, life: .07, from: .7, to: 1.5, opacity: 1, color: CORE });
                    smoke.add({ ...at, vx: sin * 13, vy: .2, vz: cos * 13, life: 1.5, from: .5, to: 3.8, opacity: .7, color: powder.white, drag: 3.4 });
                    if (r() < .8) smoke.add({ x: at.x + sin * 4, y: up + .2, z: at.z + cos * 4, vx: sin * 1.2 + spread(.4), vy: .22 + r() * .3, vz: cos * 1.2 + spread(.4), life: 13 + r() * 9, from: 2.4, to: 11 + r() * 6, opacity: .27, color: powder.white, drag: .6 }, .15);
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
                    glow.add({ ...at, vx: sin * 7, vz: cos * 7, life: .15, from: tank ? 3 : 1.2, to: tank ? 7.5 : 3.1, opacity: 1, color: FLASH });
                    glow.add({ ...at, life: .08, from: tank ? 2 : .8, to: tank ? 4 : 1.7, opacity: 1, color: CORE });
                    volley++; vx += at.x; vz += at.z;
                    if (tank) {
                        jolt(.12);
                        flare(at.x, at.y + 1, at.z, 700);
                        for (let i = 0; i < 4; i++) smoke.add({ ...at, vx: sin * (6 + i * 4), vy: .5, vz: cos * (6 + i * 4), life: 1.6 + r(), from: 1.2, to: 5, opacity: .5, color: powder.grey, drag: 2.4 });
                        for (let i = 0; i < 4; i++) smoke.add({ x: u.x + spread(3), y: y + .3, z: u.z + spread(3), vx: spread(5), vy: .6, vz: spread(5), life: 1.8 + r(), from: 1.2, to: 5, opacity: .4, color: soil.dust, drag: 2.4 });
                    }
                } else if (foe && gap < 6) {
                    // steel on steel, and the ground trodden to dust under the melee
                    const x = u.x + (foe.x - u.x) * .55, z = u.z + (foe.z - u.z) * .55;
                    if (r() < .55) for (let i = 0; i < 3; i++) glow.add({ x, y: y + 1.35 * FIELD_METRE, z, vx: spread(6), vy: 2 + r() * 4, vz: spread(6), life: .2 + r() * .2, from: .34, to: .08, opacity: 1, color: SPARK, drag: 1.5, fall: 14 });
                    if (r() < .5) smoke.add({ x: x + spread(1.4), y: y + .3, z: z + spread(1.4), vx: spread(1.6), vy: .8 + r() * .7, vz: spread(1.6), life: 2.4 + r() * 2.6, from: 1.1, to: 4.6, opacity: .3, color: soil.dust, drag: 1.3 });
                }
            }
            // marching feet, hooves and tracks
            if (u.state === 'advance' || u.state === 'rout') {
                const beat = horse || tank ? 3 : .8, t = now * beat + u.bobPhase;
                if (Math.floor(t) === Math.floor(t - step * beat)) continue;
                const big = horse || tank;
                if (big && r() < (tank ? .9 : .45)) for (let i = 0; i < (tank ? 3 : 1); i++) clods.add({
                    x: u.x - Math.sin(u.heading) * (tank ? 4 : 1.8) + Math.cos(u.heading) * (tank ? (i % 2 ? 1.5 : -1.5) : spread(.6)), y: y + .15, z: u.z - Math.cos(u.heading) * (tank ? 4 : 1.8) - Math.sin(u.heading) * (tank ? (i % 2 ? 1.5 : -1.5) : spread(.6)),
                    vx: -Math.sin(u.heading) * (3 + r() * 3) + spread(1.2), vy: 3 + r() * 4, vz: -Math.cos(u.heading) * (3 + r() * 3) + spread(1.2), life: 3 + r() * 3, from: .16 + r() * .2, to: .16 + r() * .2, opacity: 1, color: soil.clod, drag: .3, fall: 22,
                });
                smoke.add({
                    x: u.x - Math.sin(u.heading) * (big ? 2 : .8) + spread(big ? 1 : 1.6), y: y + .25, z: u.z - Math.cos(u.heading) * (big ? 2 : .8) + spread(big ? 1 : 1.6),
                    vx: -Math.sin(u.heading) * 1.6 + spread(.6), vy: .7 + r() * .8, vz: -Math.cos(u.heading) * 1.6 + spread(.6), life: 1.9 + r() * 1.7, from: big ? 1 : .6, to: big ? 4.8 : 2.9, opacity: big ? .4 : .24, color: soil.dust, drag: 1.4,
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
        {firearms && <Craters sim={sim} elevation={elevation} earth={soil.earth} paved={STREET.has(config.id)} />}
        <primitive object={pools.clods.mesh} dispose={null} />
        <primitive object={pools.smoke.mesh} dispose={null} />
        <primitive object={pools.glow.mesh} dispose={null} />
        {firearms && !compact && <pointLight ref={lamp} color="#ffb469" intensity={0} distance={54} decay={1.5} />}
    </group>;
}
