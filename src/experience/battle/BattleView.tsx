/* Renders + drives the real-time battle simulation with instanced meshes. */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { BattleConfig, BattleDeployment, BattleSide, UnitType } from '../types';
import {
    ABILITIES, type BattleState, createBattle, dueEvent, isModernEra, morale, readLine, tick, useBattleHud, usesFirearms,
} from './battleSim';
import { batteryPositions } from './deployment';
import { FieldDetails } from './FieldDetails';
import { Banner } from '../world/parts';
import { softSprite } from '../world/textures';
import { sound } from '../audio/sound';
import {
    buildOfficerTrim, buildRank, buildArcher, buildArrow, buildBullet, buildCatapultFrame, buildCavalry, buildDragoon, buildFieldSilhouette, buildGunWheel, buildHorseLeg, buildInfantry, buildMachineGunner, buildModernCavalry, buildMusketBall, buildMusketeer, buildRifleman, buildTank, buildTrenchSoldier,
    figureMaterial,
} from '../world/figures';

/** Live sim handle so the DOM overlay can apply tactical modifiers. */
export const simRef: { state: BattleState | null } = { state: null };

/** Keep ground markers and the HUD key identifiable when uniforms share trim. */
export function battleColors(config: BattleConfig): Record<BattleSide, string> {
    const distinct = (first: string, second: string) => {
        const a = new THREE.Color(first).convertLinearToSRGB();
        const b = new THREE.Color(second).convertLinearToSRGB();
        return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b) >= 0.28;
    };
    const light = (value: string) => {
        const color = new THREE.Color(value);
        const { h, s, l } = color.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
        return `#${color.setHSL(h, s, THREE.MathUtils.clamp(l, 0.56, 0.79), THREE.SRGBColorSpace).getHexString()}`;
    };
    const p = light(config.player.color);
    const e = light(config.enemy.color);
    if (distinct(p, e)) return { player: p, enemy: e };
    const playerTrim = light(config.player.accentColor);
    const enemyTrim = light(config.enemy.accentColor);
    if (distinct(playerTrim, e)) return { player: playerTrim, enemy: e };
    if (distinct(p, enemyTrim)) return { player: p, enemy: enemyTrim };
    if (distinct(playerTrim, enemyTrim)) return { player: playerTrim, enemy: enemyTrim };
    return { player: p, enemy: distinct(p, '#f4cf81') ? '#f4cf81' : '#8aa4db' };
}

const MAX_EXTRA = 80; // headroom for flank cavalry / reinforcements
const MAX_PROJECTILES = 400;
const MAX_IMPACTS = 60;

const _dummy = new THREE.Object3D();
const _leg = new THREE.Object3D();
const _legMatrix = new THREE.Matrix4();
const _dir = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const SIM_STEP = 1 / 30;
const HORSE_COATS = { player: new THREE.Color('#8d6647'), enemy: new THREE.Color('#57463b') };
const MAX_ORDER_MARKS = 36;
const MAX_FLASHES = 90;
const CHARGE_CHEVRON = new THREE.Shape([
    new THREE.Vector2(0, -1), new THREE.Vector2(-0.62, 0.38), new THREE.Vector2(-0.38, 0.63),
    new THREE.Vector2(0, -0.28), new THREE.Vector2(0.38, 0.63), new THREE.Vector2(0.62, 0.38),
]);
const level = () => 0;

function flushInstances(mesh: THREE.InstancedMesh | null, count: number) {
    if (!mesh) return;
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
}

export function BattleView({ config, deployment, compact = false }: {
    config: BattleConfig; deployment: BattleDeployment; compact?: boolean;
}) {
    const sim = useMemo(() => createBattle(config, deployment), [config, deployment]);
    const elevation = deployment.elevation ?? level;
    const armour = config.era === 'ww2';
    const modern = isModernEra(config);
    const firearms = usesFirearms(config);

    useEffect(() => {
        simRef.state = sim;
        const hud = useBattleHud.getState();
        useBattleHud.setState({
            deploymentLines: { player: readLine(sim, 'player'), enemy: readLine(sim, 'enemy') },
            lines: null, paused: true, intro: true, manualView: false, descentAt: 0, ready: false, event: null, outcome: null, resolution: null,
            order: null, tactic: null, aim: null, targeting: null, playerMorale: 1, enemyMorale: 1,
            abilityCooldowns: { rally: 0, strike: 0, charge: 0 },
            abilityActive: { rally: false, strike: false, charge: false },
        });
        let last = performance.now();
        let accumulator = 0;
        let lastHud = 0;
        let fx = { ...sim.fx };
        const timer = window.setInterval(() => {
            const now = performance.now();
            const elapsed = Math.min((now - last) / 1000, 0.5);
            last = now;
            const { paused, intro } = useBattleHud.getState();
            if (paused || intro || document.hidden || sim.outcome) {
                accumulator = 0;
                return;
            }

            accumulator += elapsed;
            while (accumulator >= SIM_STEP) {
                const event = dueEvent(sim);
                if (event) {
                    sim.firedEvents.push(event.id);
                    sim.lastEventTime = sim.time;
                    hud.setHud({ paused: true, event, targeting: null, aim: null });
                    break;
                }
                tick(sim, SIM_STEP);
                accumulator -= SIM_STEP;
                if (sim.outcome) break;
            }

            sound.battle(config.era, sim.fx.shots - fx.shots, sim.fx.booms - fx.booms, sim.fx.hits - fx.hits);
            fx = { ...sim.fx };
            if (sim.outcome) sound.cue(sim.outcome === 'defeat' ? 'defeat' : 'victory');

            if (sim.outcome || sim.time - lastHud >= 0.15) {
                lastHud = sim.time;
                const a = sim.abilities;
                hud.setHud({
                    lines: { player: readLine(sim, 'player'), enemy: readLine(sim, 'enemy') },
                    playerMorale: morale(sim, 'player'),
                    enemyMorale: morale(sim, 'enemy'),
                    abilityCooldowns: { rally: a.rally.cooldown, strike: a.strike.cooldown, charge: a.charge.cooldown },
                    abilityActive: { rally: a.rally.active > 0, strike: false, charge: a.charge.active > 0 },
                    ...(sim.outcome ? { paused: true, outcome: sim.outcome, resolution: sim.resolution, targeting: null, aim: null } : {}),
                });
            }
        }, 50);
        return () => {
            window.clearInterval(timer);
            if (simRef.state === sim) {
                simRef.state = null;
                useBattleHud.setState({ deploymentLines: null, ready: false, intro: true, event: null, outcome: null });
            }
        };
    }, [sim, config.era]);

    // instanced mesh refs, one per side+type, plus projectiles/impacts
    const meshRefs = {
        player: {
            infantry: useRef<THREE.InstancedMesh>(null),
            cavalry: useRef<THREE.InstancedMesh>(null),
            archer: useRef<THREE.InstancedMesh>(null),
        },
        enemy: {
            infantry: useRef<THREE.InstancedMesh>(null),
            cavalry: useRef<THREE.InstancedMesh>(null),
            archer: useRef<THREE.InstancedMesh>(null),
        },
    } as const;
    const ranks = { player: useRef<THREE.InstancedMesh>(null), enemy: useRef<THREE.InstancedMesh>(null) };
    const front = useRef<THREE.InstancedMesh>(null);
    const previousLines = useRef<ReturnType<typeof useBattleHud.getState>['lines']>(null);
    const dustRef = useRef<THREE.InstancedMesh>(null);
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const rankModels = useMemo(() => {
        const folded = config.era === 'musket' && !['gettysburg', 'antietam', 'marengo'].includes(config.id);
        const cap = folded ? 'folded' : firearms ? 'round' : 'conical';
        return {
            player: buildRank(config.player.color, config.player.accentColor, cap),
            enemy: buildRank(config.enemy.color, config.enemy.accentColor, cap),
        };
    }, [config, firearms]);
    useEffect(() => () => {
        rankModels.player.dispose();
        rankModels.enemy.dispose();
    }, [rankModels]);
    const arrowsRef = useRef<THREE.InstancedMesh>(null);
    const fireArrowsRef = useRef<THREE.InstancedMesh>(null);
    const stonesRef = useRef<THREE.InstancedMesh>(null);
    const impactsRef = useRef<THREE.InstancedMesh>(null);
    const puffsRef = useRef<THREE.InstancedMesh>(null);
    const shadeRef = useRef<THREE.InstancedMesh>(null);
    const contactRef = useRef<THREE.InstancedMesh>(null);
    const legsRef = useRef<THREE.InstancedMesh>(null);
    const flashesRef = useRef<THREE.InstancedMesh>(null);
    const rallyRef = useRef<THREE.InstancedMesh>(null);
    const chargeRef = useRef<THREE.InstancedMesh>(null);
    const contactCapacity = sim.units.length + MAX_EXTRA * 4;
    const colors = useMemo(() => battleColors(config), [config]);
    const contactColors = useMemo(() => ({ player: new THREE.Color(colors.player), enemy: new THREE.Color(colors.enemy) }), [colors]);

    // detailed merged figure geometries, one per side+type (single draw call each)
    const figures = useMemo(() => {
        const pPal = { cloth: config.player.color, accent: colors.player };
        const ePal = { cloth: config.enemy.color, accent: colors.enemy };
        if (compact && (config.era === 'modern' || config.era === 'ww2')) {
            const armour = config.era === 'ww2';
            const playerHelmet = config.player.helmet ?? (armour ? 'm1' : 'brodie');
            const enemyHelmet = config.enemy.helmet ?? 'stahlhelm';
            const formation = (palette: typeof pPal, helmet: typeof playerHelmet) => ({
                infantry: buildFieldSilhouette(palette, helmet, 'infantry', armour),
                archer: buildFieldSilhouette(palette, helmet, 'archer', armour),
                cavalry: buildFieldSilhouette(palette, helmet, 'cavalry', armour),
            });
            return {
                player: formation(pPal, playerHelmet),
                enemy: formation(ePal, enemyHelmet),
                arrow: buildBullet(),
                fireArrow: buildBullet(),
            };
        }
        if (config.era === 'ww2') {
            const ph = config.player.helmet ?? 'm1';
            const eh = config.enemy.helmet ?? 'stahlhelm';
            return {
                player: { infantry: buildTrenchSoldier(pPal, ph), archer: buildMachineGunner(pPal, ph), cavalry: buildTank(pPal, ph) },
                enemy: { infantry: buildTrenchSoldier(ePal, eh), archer: buildMachineGunner(ePal, eh), cavalry: buildTank(ePal, eh) },
                arrow: buildBullet(),
                fireArrow: buildBullet(),
            };
        }
        if (config.era === 'modern') {
            const ph = config.player.helmet ?? 'brodie';
            const eh = config.enemy.helmet ?? 'stahlhelm';
            return {
                player: { infantry: buildTrenchSoldier(pPal, ph), archer: buildMachineGunner(pPal, ph), cavalry: buildModernCavalry(pPal, ph, '#6b4a2f') },
                enemy: { infantry: buildTrenchSoldier(ePal, eh), archer: buildMachineGunner(ePal, eh), cavalry: buildModernCavalry(ePal, eh, '#473325') },
                arrow: buildBullet(),
                fireArrow: buildBullet(),
            };
        }
        if (config.era === 'musket') {
            const dress = ['antietam', 'gettysburg'].includes(config.id) ? 'civil'
                : ['valmy', 'marengo'].includes(config.id) ? 'republic' : 'colonial';
            return {
                player: { infantry: buildMusketeer(pPal, dress), archer: buildRifleman(pPal), cavalry: buildDragoon(pPal, '#6b4a2f', dress) },
                enemy: { infantry: buildMusketeer(ePal, dress), archer: buildRifleman(ePal), cavalry: buildDragoon(ePal, '#473325', dress) },
                arrow: buildMusketBall(),
                fireArrow: buildMusketBall(),
            };
        }
        return {
            player: { infantry: buildInfantry(pPal), archer: buildArcher(pPal), cavalry: buildCavalry(pPal, '#6b4a2f') },
            enemy: { infantry: buildInfantry(ePal), archer: buildArcher(ePal), cavalry: buildCavalry(ePal, '#473325') },
            arrow: buildArrow('#d9c8a4'),
            fireArrow: buildArrow('#ff8a2a'),
        };
    }, [config, compact, colors]);
    const figureMat = useMemo(() => figureMaterial(), []);
    const officers = useRef<THREE.InstancedMesh>(null);
    const trim = useMemo(() => config.era === 'musket' && config.id !== 'bastille' ? buildOfficerTrim() : null, [config]);
    useEffect(() => () => trim?.dispose(), [trim]);
    const horseLeg = useMemo(() => armour ? null : buildHorseLeg(), [armour]);
    const arrowMat = useMemo(() => modern ? new THREE.MeshBasicMaterial({ color: '#ffcb65', toneMapped: false }) : figureMaterial(), [modern]);
    const fireArrowMat = useMemo(() => {
        const m = figureMaterial();
        m.emissive = new THREE.Color('#ff6a00');
        m.emissiveIntensity = 1.6;
        return m;
    }, []);
    useEffect(() => () => {
        for (const side of [figures.player, figures.enemy]) {
            for (const geometry of Object.values(side)) geometry.dispose();
        }
        figures.arrow.dispose();
        figures.fireArrow.dispose();
        horseLeg?.dispose();
    }, [figures, horseLeg]);
    useEffect(() => () => {
        figureMat.dispose();
        arrowMat.dispose();
        fireArrowMat.dispose();
    }, [figureMat, arrowMat, fireArrowMat]);

    const capacity = useMemo(() => {
        const cap = (side: BattleSide, type: UnitType) =>
            sim.units.filter((u) => u.side === side && u.type === type).length + MAX_EXTRA;
        return {
            player: { infantry: cap('player', 'infantry'), cavalry: cap('player', 'cavalry'), archer: cap('player', 'archer') },
            enemy: { infantry: cap('enemy', 'infantry'), cavalry: cap('enemy', 'cavalry'), archer: cap('enemy', 'archer') },
        };
    }, [sim]);

    useFrame(({ camera }) => {
        if (!useBattleHud.getState().ready) useBattleHud.setState({ ready: true });
        // A broken stripe along each advancing front, sampled at the HUD
        // cadence. Leave gaps where an entire section has fallen or routed.
        const { lines } = useBattleHud.getState();
        if (front.current && previousLines.current !== lines) {
            previousLines.current = lines;
            let n = 0;
            for (const side of ['player', 'enemy'] as const) {
                const edge = lines?.[side].edge ?? [];
                for (let i = 1; i < edge.length; i++) {
                    const [x, z] = edge[i - 1], [u, v] = edge[i];
                    const distance = Math.hypot(u - x, v - z);
                    if (distance > (deployment[side].width ?? 70) / 7) continue;
                    for (const t of [.25, .75]) {
                        const px = x + (u - x) * t, pz = z + (v - z) * t;
                        _dummy.position.set(px, elevation(px, pz) + .21, pz);
                        _dummy.rotation.set(-Math.PI / 2, -Math.atan2(v - z, u - x), 0, 'YXZ');
                        _dummy.scale.set(distance * .38, .52, 1);
                        _dummy.updateMatrix();
                        front.current.setMatrixAt(n, _dummy.matrix);
                        front.current.setColorAt(n++, contactColors[side]);
                    }
                }
            }
            if (front.current.instanceColor) front.current.instanceColor.needsUpdate = true;
            flushInstances(front.current, n);
        }
        // ── write instance matrices ──
        const t = sim.time;
        const counters: Record<BattleSide, Record<UnitType, number>> = {
            player: { infantry: 0, cavalry: 0, archer: 0 },
            enemy: { infantry: 0, cavalry: 0, archer: 0 },
        };

        const files = { player: 0, enemy: 0 };
        let dustCount = 0;
        const dust = dustRef.current;
        let contactCount = 0;
        let legCount = 0;
        let officerCount = 0;
        let flashCount = 0;
        let rallyCount = 0;
        let chargeCount = 0;
        const contact = contactRef.current;
        const legs = legsRef.current;
        const flashes = flashesRef.current;
        const rally = rallyRef.current;
        const charge = chargeRef.current;
        const rallying = sim.abilities.rally.active > 0;
        const charging = sim.abilities.charge.active > 0;
        for (const u of sim.units) {
            const mesh = meshRefs[u.side][u.type].current;
            if (!mesh) continue;
            const i = counters[u.side][u.type]++;
            if (i >= capacity[u.side][u.type]) continue;

            const dying = u.state === 'dead';
            const tank = armour && u.type === 'cavalry';
            const horse = !armour && u.type === 'cavalry';
            const crew = modern && u.type === 'archer';
            const bow = !firearms && u.type === 'archer';
            const skirmisher = config.era === 'musket' && u.type === 'archer';
            const marching = sim.time > 0 && (u.state === 'advance' || u.state === 'rout');
            const player = u.side === 'player';
            const surging = charging && player && (u.type === 'cavalry' || (firearms && u.type === 'infantry'));
            const sinceAttack = sim.time - u.lastAttack;
            const recoil = Math.max(0, 1 - sinceAttack / (tank ? 0.42 : 0.27));
            const drawBow = bow && u.state === 'fight' ? THREE.MathUtils.clamp(1 - u.cooldown / 0.42, 0, 1) : 0;
            const gait = t * (horse ? (surging ? 14 : 10) : (surging ? 11 : 7)) + u.bobPhase;
            const step = marching ? Math.sin(gait) : 0;
            const tankPitch = marching ? Math.sin(t * 2.4 + u.bobPhase) * 0.05 : 0;
            const fall = dying ? Math.min(1, u.deadT * 2.2) * (tank ? 0.12 : 1) : 0;
            const rest = dying ? fall * (tank ? 0 : .37) : 0;
            const bob = Math.abs(step) * (horse ? 0.27 : crew ? 0.035 : tank ? 0.015 : 0.15);
            const sway = tank || crew ? 0 : step * (horse ? 0.085 : 0.11);
            const face = u.heading;
            const ground = elevation(u.x, u.z);
            const sin = Math.sin(face);
            const cos = Math.cos(face);
            const fires = tank || crew || bow || firearms;
            const lunge = dying ? 0 : recoil * (fires ? (crew ? -0.19 : tank ? -0.36 : -0.23) : 0.45);
            const lean = dying ? fall * Math.PI / 2 : tank ? tankPitch - recoil * 0.075
                : horse ? step * 0.19 + (surging ? 0.1 : 0)
                    : crew ? recoil * -0.12 : skirmisher ? 0.19 - recoil * 0.2
                        : (marching ? 0.09 : 0) + (bow ? 0.18 * drawBow - 0.23 * recoil : 0.27 * recoil);
            const officer = horse && trim && i < 2;
            const scale = officer ? 1.46 : tank ? 1 : horse ? 1.22 : 1.3;
            _dummy.position.set(u.x + sin * lunge, ground + bob + rest, u.z + cos * lunge);
            _dummy.rotation.set(lean, face, sway, 'YXZ');
            // Slightly exaggerated profiles hold up across a whole formation on a phone.
            _dummy.scale.set(scale * (crew ? 1.43 : 1.24), scale * (tank ? 1.14 : skirmisher ? 1.32 : horse ? 1.50 : 1.65),
                scale * (horse || crew ? 1.54 : 1.20));
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
            if (officer && officers.current) officers.current.setMatrixAt(officerCount++, _dummy.matrix);
            // Infantry are sections, not additional damage dealers. Keep the
            // companion on the same side of its leader through turns and losses.
            const rank = ranks[u.side].current;
            if (rank && u.type === 'infantry' && (!compact || u.bobPhase < Math.PI)) {
                const rx = u.x + cos * 1.52 - sin * .77;
                const rz = u.z - sin * 1.52 - cos * .77;
                const floor = elevation(rx, rz);
                if (Math.abs(floor - ground) < 1) {
                    _dummy.position.set(rx, floor + bob * .65 + rest, rz);
                    _dummy.rotation.set(lean, face + .06, -sway, 'YXZ');
                    _dummy.scale.set(1.2 * scale, (1.42 + u.bobPhase * .025) * scale, 1.2 * scale);
                    _dummy.updateMatrix();
                    rank.setMatrixAt(files[u.side]++, _dummy.matrix);
                }
            }
            if (horse && legs) {
                for (let leg = 0; leg < 4; leg++) {
                    _leg.position.set(leg % 2 === 0 ? -0.24 : 0.24, 0.92, leg < 2 ? 0.55 : -0.58);
                    _leg.rotation.x = marching ? Math.sin(gait + leg * 2.05) * 0.64 : leg < 2 ? -0.1 : 0.12;
                    _leg.updateMatrix();
                    _legMatrix.multiplyMatrices(_dummy.matrix, _leg.matrix);
                    legs.setMatrixAt(legCount, _legMatrix);
                    legs.setColorAt(legCount++, HORSE_COATS[u.side]);
                }
            }

            if (dust && !reduced && marching && (horse || tank || i % 5 === 0) && dustCount < (compact ? 46 : 135)) {
                const age = (t * .91 + u.bobPhase) % 1;
                const size = Math.sin(age * Math.PI) * (surging ? 5 : horse || tank ? 3.6 : 2);
                const back = .6 + age * (surging ? 6 : 3.5);
                _dummy.position.set(u.x - sin * back + age, ground + .24 + age * .95, u.z - cos * back);
                _dummy.quaternion.copy(camera.quaternion);
                _dummy.scale.set(size * 1.55, size, 1);
                _dummy.updateMatrix();
                dust.setMatrixAt(dustCount++, _dummy.matrix);
            }
            if (flashes && !reduced && !dying && !bow && fires && !horse && sinceAttack < 0.23 && flashCount < MAX_FLASHES) {
                const reach = tank ? 3.65 : crew ? 2.55 : 1.3;
                const burst = (1 - sinceAttack / 0.23) * (tank ? 3.2 : crew ? 1.9 : 1.35);
                _dummy.position.set(u.x + sin * reach, ground + (tank ? 2.15 : crew ? 1.42 : 2.6), u.z + cos * reach);
                _dummy.rotation.set(Math.PI / 2, face, 0, 'YXZ');
                _dummy.scale.set(burst, burst * 1.6, burst);
                _dummy.updateMatrix();
                flashes.setMatrixAt(flashCount++, _dummy.matrix);
            }

            if (contact && !dying && contactCount < contactCapacity) {
                _dummy.position.set(u.x, ground + 0.12, u.z);
                _dummy.rotation.set(-Math.PI / 2, face, 0, 'YXZ');
                _dummy.scale.set(tank ? 4.4 : crew ? 3.1 : 1.9, tank ? 5.6 : horse || crew ? 3.75 : 2.15, 1);
                _dummy.updateMatrix();
                contact.setMatrixAt(contactCount, _dummy.matrix);
                if (shadeRef.current) {
                    _dummy.position.set(u.x + 1.52, ground + .17, u.z + 1);
                    _dummy.rotation.set(-Math.PI / 2, -.58, 0, 'YXZ');
                    _dummy.scale.set(tank || horse ? 8.6 : 6.4, tank || horse ? 3.4 : 2.55, 1);
                    _dummy.updateMatrix();
                    shadeRef.current.setMatrixAt(contactCount, _dummy.matrix);
                }
                contact.setColorAt(contactCount++, contactColors[u.side]);
            }
            if (dying || !player) continue;
            if (rally && rallying && i % 6 === 0 && rallyCount < MAX_ORDER_MARKS) {
                const elapsed = ABILITIES.rally.duration - sim.abilities.rally.active;
                const pulse = (elapsed * 0.75 + u.bobPhase * 0.08) % 1;
                _dummy.position.set(u.x, ground + 0.24 + pulse * 0.68, u.z);
                _dummy.rotation.set(-Math.PI / 2, 0, 0, 'YXZ');
                _dummy.scale.setScalar(1.4 + pulse * 2.8);
                _dummy.updateMatrix();
                rally.setMatrixAt(rallyCount++, _dummy.matrix);
            }
            if (charge && surging && i % 4 === 0 && chargeCount < MAX_ORDER_MARKS) {
                const slide = (t * 3 + u.bobPhase) % 3;
                _dummy.position.set(u.x + sin * (3 + slide), ground + 0.23, u.z + cos * (3 + slide));
                _dummy.rotation.set(-Math.PI / 2, face, 0, 'YXZ');
                _dummy.scale.set(1.6, 2.4 + slide * 0.4, 1);
                _dummy.updateMatrix();
                charge.setMatrixAt(chargeCount++, _dummy.matrix);
            }
        }
        flushInstances(shadeRef.current, contactCount);
        flushInstances(ranks.player.current, files.player);
        flushInstances(ranks.enemy.current, files.enemy);
        flushInstances(dust, dustCount);
        flushInstances(legs, legCount);
        if (legs?.instanceColor) legs.instanceColor.needsUpdate = true;
        flushInstances(rally, rallyCount);
        flushInstances(charge, chargeCount);
        if (contact) {
            contact.count = contactCount;
            contact.instanceMatrix.needsUpdate = true;
            if (contact.instanceColor) contact.instanceColor.needsUpdate = true;
        }

        (['player', 'enemy'] as const).forEach((side) => {
            (['infantry', 'cavalry', 'archer'] as const).forEach((type) => {
                const mesh = meshRefs[side][type].current;
                if (!mesh) return;
                mesh.count = Math.min(counters[side][type], capacity[side][type]);
                mesh.instanceMatrix.needsUpdate = true;
            });
        });

        // projectiles
        let arrowI = 0, fireI = 0, stoneI = 0;
        for (const pr of sim.projectiles) {
            if (!pr.alive) continue;
            if (pr.kind === 'stone') {
                if (!stonesRef.current || stoneI >= MAX_PROJECTILES) continue;
                _dummy.position.set(pr.x, pr.y + elevation(pr.x, pr.z), pr.z);
                _dummy.rotation.set(t * 3, t * 2, 0);
                _dummy.scale.setScalar(1);
                _dummy.updateMatrix();
                stonesRef.current.setMatrixAt(stoneI++, _dummy.matrix);
            } else {
                const mesh = pr.kind === 'fire-arrow' ? fireArrowsRef.current : arrowsRef.current;
                const idx = pr.kind === 'fire-arrow' ? fireI : arrowI;
                if (!mesh || idx >= MAX_PROJECTILES) continue;
                _dummy.position.set(pr.x, pr.y + elevation(pr.x, pr.z), pr.z);
                _dir.set(pr.vx, pr.vy, pr.vz).normalize();
                _dummy.quaternion.setFromUnitVectors(UP, _dir);
                _dummy.scale.setScalar(1);
                _dummy.updateMatrix();
                if (modern) _dummy.matrix.scale(_dir.set(3.2, 21, 3.2));
                mesh.setMatrixAt(idx, _dummy.matrix);
                if (pr.kind === 'fire-arrow') fireI++; else arrowI++;
            }
        }
        if (arrowsRef.current) { arrowsRef.current.count = arrowI; arrowsRef.current.instanceMatrix.needsUpdate = true; }
        if (fireArrowsRef.current) { fireArrowsRef.current.count = fireI; fireArrowsRef.current.instanceMatrix.needsUpdate = true; }
        if (stonesRef.current) { stonesRef.current.count = stoneI; stonesRef.current.instanceMatrix.needsUpdate = true; }

        // Low dust spreads across the ground while the flash marks the hit.
        if (impactsRef.current && puffsRef.current) {
            let n = 0;
            let np = 0;
            for (const im of sim.impacts) {
                if (n >= MAX_IMPACTS) break;
                const grow = (im.big ? 8.6 : 1.7) * Math.min(1, im.t * 2.9);
                const ground = elevation(im.x, im.z);
                _dummy.position.set(im.x, ground + 0.15, im.z);
                _dummy.rotation.set(-Math.PI / 2, 0, 0);
                _dummy.scale.setScalar(Math.max(0.001, grow));
                _dummy.updateMatrix();
                impactsRef.current.setMatrixAt(n++, _dummy.matrix);
                if (im.big && flashes && im.t < 0.4 && flashCount < MAX_FLASHES) {
                    const fade = 1 - im.t / 0.4;
                    _dummy.position.set(im.x, ground + 1.6, im.z);
                    _dummy.rotation.set(0, t, -0.3, 'YXZ');
                    _dummy.scale.set(3.5 * fade, 5.6 * fade, 3.5 * fade);
                    _dummy.updateMatrix();
                    flashes.setMatrixAt(flashCount++, _dummy.matrix);
                }
                if (im.big && np < MAX_IMPACTS) {
                    for (let k = 0; k < 2 && np < MAX_IMPACTS; k++) {
                        const a = k * 2.1 + im.x;
                        _dummy.position.set(
                            im.x + Math.cos(a) * (0.6 + im.t * 1.6),
                            ground + 0.7 + im.t * (3.4 + k * 1.4),
                            im.z + Math.sin(a) * (0.6 + im.t * 1.6)
                        );
                        _dummy.quaternion.copy(camera.quaternion);
                        _dummy.rotateZ(a * 0.1);
                        const spread = Math.max(0.01, (1 + k * 0.3) * Math.sin(im.t / 1.6 * Math.PI));
                        _dummy.scale.set(spread * 9, spread * 6, 1);
                        _dummy.updateMatrix();
                        puffsRef.current.setMatrixAt(np++, _dummy.matrix);
                    }
                }
            }
            impactsRef.current.count = n;
            impactsRef.current.instanceMatrix.needsUpdate = true;
            puffsRef.current.count = np;
            puffsRef.current.instanceMatrix.needsUpdate = true;
        }
        flushInstances(officers.current, officerCount);
        flushInstances(flashes, flashCount);
    });

    const { heading, positions } = useMemo(() => batteryPositions(deployment, firearms), [deployment, firearms]);

    return (
        <group>
            {trim && <instancedMesh ref={officers} args={[trim, figureMat, 4]} frustumCulled={false} />}
            <instancedMesh ref={front} args={[undefined, undefined, 48]} count={0} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial transparent opacity={.75} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={shadeRef} args={[undefined, undefined, contactCapacity]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color="#181726" transparent opacity={.88} depthWrite={false} />
            </instancedMesh>
            <instancedMesh ref={contactRef} args={[undefined, undefined, contactCapacity]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color="#ffffff" transparent opacity={0.68} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={dustRef} args={[undefined, undefined, 135]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color={['chosin', 'philadelphia-raid', 'omaha'].includes(config.id) ? '#edf3ff' : '#ead1a2'}
                    transparent opacity={.32} depthWrite={false} />
            </instancedMesh>
            {(['player', 'enemy'] as const).map(side =>
                <instancedMesh key={side} ref={ranks[side]} args={[rankModels[side], figureMat, capacity[side].infantry]} frustumCulled={false} />
            )}
            {/* ── armies: detailed merged figures, one draw call per side+type ── */}
            <instancedMesh ref={meshRefs.player.infantry} args={[figures.player.infantry, figureMat, capacity.player.infantry]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.player.archer} args={[figures.player.archer, figureMat, capacity.player.archer]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.player.cavalry} args={[figures.player.cavalry, figureMat, capacity.player.cavalry]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.enemy.infantry} args={[figures.enemy.infantry, figureMat, capacity.enemy.infantry]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.enemy.archer} args={[figures.enemy.archer, figureMat, capacity.enemy.archer]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.enemy.cavalry} args={[figures.enemy.cavalry, figureMat, capacity.enemy.cavalry]} frustumCulled={false} castShadow />
            {horseLeg && <instancedMesh ref={legsRef}
                args={[horseLeg, figureMat, 4 * (capacity.player.cavalry + capacity.enemy.cavalry)]} frustumCulled={false} />}
            <instancedMesh ref={rallyRef} args={[undefined, undefined, MAX_ORDER_MARKS]} frustumCulled={false}>
                <ringGeometry args={[0.78, 1, 24]} />
                <meshBasicMaterial color="#ffce61" transparent opacity={0.82} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={chargeRef} args={[undefined, undefined, MAX_ORDER_MARKS]} frustumCulled={false}>
                <shapeGeometry args={[CHARGE_CHEVRON]} />
                <meshBasicMaterial color="#7de7ff" transparent opacity={0.87} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={flashesRef} args={[undefined, undefined, MAX_FLASHES]} frustumCulled={false}>
                <octahedronGeometry args={[1, 0]} />
                <meshBasicMaterial color="#ffd698" toneMapped={false} />
            </instancedMesh>

            {/* ── projectiles ── */}
            <instancedMesh ref={arrowsRef} args={[figures.arrow, arrowMat, MAX_PROJECTILES]} frustumCulled={false} />
            <instancedMesh ref={fireArrowsRef} args={[figures.fireArrow, fireArrowMat, MAX_PROJECTILES]} frustumCulled={false} />
            <instancedMesh ref={stonesRef} args={[undefined, undefined, MAX_PROJECTILES]} frustumCulled={false}>
                {config.era === 'musket' || config.era === 'modern' || config.era === 'ww2' ? (
                    <>
                        <sphereGeometry args={[0.5, 10, 8]} />
                        <meshStandardMaterial color="#26282c" roughness={0.45} metalness={0.7} />
                    </>
                ) : (
                    <>
                        <dodecahedronGeometry args={[0.9, 0]} />
                        <meshStandardMaterial color="#6e675c" roughness={1} flatShading />
                    </>
                )}
            </instancedMesh>
            <instancedMesh ref={impactsRef} args={[undefined, undefined, MAX_IMPACTS]} frustumCulled={false}>
                <ringGeometry args={[0.82, 1, 20]} />
                <meshBasicMaterial color="#cbb795" transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
            </instancedMesh>
            <instancedMesh ref={puffsRef} args={[undefined, undefined, MAX_IMPACTS]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color="#786756" transparent opacity={0.65} depthWrite={false} />
            </instancedMesh>

            <FieldDetails compact={compact} sim={sim} reduced={reduced} />
            <AbilityEffects sim={sim} />
            {config.era === 'ww2' && <StrikeFlyover sim={sim} />}

            {/* siege engines behind the player line */}
            {config.id !== 'omaha' && positions.map((position, i) => {
                const Battery = modern ? FieldGun : firearms ? Cannon : Catapult;
                return <Battery key={i} sim={sim} position={position} heading={heading} delay={i * 0.13} />;
            })}
            {firearms && <MusketSmoke sim={sim} color={modern ? '#bfbbac' : '#efeae0'} />}
            <FieldObjective field={deployment} />
            {!compact && <>
                <FormationStandard sim={sim} side="player" color={colors.player} lane={0.62} />
                <FormationStandard sim={sim} side="enemy" color={colors.enemy} lane={-0.62} />
            </>}
            <FormationStandard sim={sim} side="player" color={colors.player} lane={-0.48} />
            <FormationStandard sim={sim} side="enemy" color={colors.enemy} lane={0.48} />
        </group>
    );
}

function FieldObjective({ field }: { field: BattleDeployment }) {
    const [x, z] = field.objective.at;
    const y = field.elevation?.(x, z) ?? 0;
    const marker = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (!marker.current) return;
        marker.current.rotation.y = clock.elapsedTime * 0.8;
        marker.current.position.y = 5.2 + Math.sin(clock.elapsedTime * 1.7) * 0.46;
    });
    return (
        <group position={[x, y + 0.2, z]}>
            <mesh ref={marker} position-y={5.2}>
                <octahedronGeometry args={[1.35]} />
                <meshBasicMaterial color="#ffe4a0" toneMapped={false} />
            </mesh>
            <mesh rotation-x={-Math.PI / 2}>
                <ringGeometry args={[4.8, 5.1, 32]} />
                <meshBasicMaterial color="#ffe4a0" opacity={0.65} transparent depthWrite={false} toneMapped={false} />
            </mesh>
        </group>
    );
}

function FormationStandard({ sim, side, color, lane }: { sim: BattleState; side: BattleSide; color: string; lane: number }) {
    const stand = useRef<THREE.Group>(null);
    const initialized = useRef(false);
    const bearers = useMemo(() => sim.units.filter(unit => unit.side === side && unit.type === 'infantry')
        .slice(0, 27).sort((a, b) => Math.abs((a.lane ?? 0) - lane) - Math.abs((b.lane ?? 0) - lane)),
    [sim, side, lane]);
    useFrame((_, delta) => {
        if (!stand.current) return;
        const bearer = bearers.find(unit => unit.state !== 'dead');
        stand.current.visible = !!bearer;
        if (!bearer) return;
        const x = bearer.x - Math.sin(bearer.heading) * 1.1;
        const z = bearer.z - Math.cos(bearer.heading) * 1.1;
        const y = sim.deployment?.elevation?.(x, z) ?? 0;
        const smooth = initialized.current ? 1 - Math.exp(-Math.min(delta, 0.1) * 8) : 1;
        stand.current.position.x = THREE.MathUtils.lerp(stand.current.position.x, x, smooth);
        stand.current.position.y = THREE.MathUtils.lerp(stand.current.position.y, y, smooth);
        stand.current.position.z = THREE.MathUtils.lerp(stand.current.position.z, z, smooth);
        initialized.current = true;
    });
    return <group ref={stand} visible={false}><Banner height={9.8} color={color} standard={side} /></group>;
}

/** Click target for the strike ability, aim reticle, and marked impact area. */
function AbilityEffects({ sim }: { sim: BattleState }) {
    const targeting = useBattleHud((s) => s.targeting);
    const aim = useBattleHud((s) => s.aim);
    const reticle = useRef<THREE.Group>(null);
    const marker = useRef<THREE.Mesh>(null);
    const canvas = useThree((state) => state.gl.domElement);
    const camera = useThree((state) => state.camera);

    useEffect(() => {
        if (targeting !== 'strike') return;
        const ray = new THREE.Raycaster();
        const floor = new THREE.Plane(UP, -0.05);
        const pointer = new THREE.Vector2();
        const point = new THREE.Vector3();
        let down: { id: number; x: number; y: number } | null = null;
        const start = (event: PointerEvent) => {
            if (event.isPrimary && event.button === 0) down = { id: event.pointerId, x: event.clientX, y: event.clientY };
        };
        const end = (event: PointerEvent) => {
            if (!down || down.id !== event.pointerId) return;
            const distance = Math.hypot(event.clientX - down.x, event.clientY - down.y);
            down = null;
            if (distance > 9) return;
            const rect = canvas.getBoundingClientRect();
            pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
            ray.setFromCamera(pointer, camera);
            if (!ray.ray.intersectPlane(floor, point)) return;
            const elevation = sim.deployment?.elevation;
            if (elevation) {
                for (let i = 0; i < 3; i++) {
                    floor.constant = -elevation(point.x, point.z);
                    if (!ray.ray.intersectPlane(floor, point)) return;
                }
                floor.constant = -0.05;
            }
            if (Math.abs(point.x) <= 130 && Math.abs(point.z) <= 130) {
                useBattleHud.setState({ aim: { x: point.x, z: point.z } });
            }
        };
        const cancel = () => { down = null; };
        canvas.addEventListener('pointerdown', start);
        canvas.addEventListener('pointerup', end);
        canvas.addEventListener('pointercancel', cancel);
        return () => {
            canvas.removeEventListener('pointerdown', start);
            canvas.removeEventListener('pointerup', end);
            canvas.removeEventListener('pointercancel', cancel);
        };
    }, [camera, canvas, sim, targeting]);

    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        if (reticle.current) {
            if (aim) reticle.current.position.set(aim.x, (sim.deployment?.elevation?.(aim.x, aim.z) ?? 0) + 0.35, aim.z);
            reticle.current.visible = targeting === 'strike' && aim !== null;
            reticle.current.rotation.y = t * 0.7;
        }
        if (marker.current) {
            const st = sim.strikeTarget;
            marker.current.visible = !!st && st.t < 2.6;
            if (st) {
                marker.current.position.set(st.x, (sim.deployment?.elevation?.(st.x, st.z) ?? 0) + 0.2, st.z);
                const k = 1 - Math.min(1, st.t / 2.6);
                marker.current.scale.setScalar(13 * (0.75 + k * 0.25));
                (marker.current.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.45 * Math.abs(Math.sin(t * 8)) * k;
            }
        }
    });

    return (
        <group>
            <group ref={reticle} visible={false}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[11.5, 13, 48]} />
                    <meshBasicMaterial color="#ff5a2a" transparent opacity={0.85} toneMapped={false} depthWrite={false} />
                </mesh>
                {[0, 1, 2, 3].map((k) => (
                    <mesh key={k} rotation={[-Math.PI / 2, 0, (k * Math.PI) / 2]} position={[Math.cos((k * Math.PI) / 2) * 14, 0, -Math.sin((k * Math.PI) / 2) * 14]}>
                        <planeGeometry args={[2.4, 0.5]} />
                        <meshBasicMaterial color="#ff5a2a" toneMapped={false} depthWrite={false} />
                    </mesh>
                ))}
            </group>
            <mesh ref={marker} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                <ringGeometry args={[0.85, 1, 40]} />
                <meshBasicMaterial color="#ff8152" transparent opacity={0.5} toneMapped={false} depthWrite={false} />
            </mesh>
        </group>
    );
}

/** A brief pass over the marked point makes the air order visible above the lines. */
function StrikeFlyover({ sim }: { sim: BattleState }) {
    const plane = useRef<THREE.Group>(null);
    useFrame(() => {
        const target = sim.strikeTarget;
        if (!plane.current) return;
        plane.current.visible = Boolean(target && target.t < 3.1);
        if (!target) return;
        plane.current.position.set(target.x - 30 + target.t * 23, 39 + target.t * 3, target.z + 32 - target.t * 25);
        plane.current.rotation.set(-0.07, -0.74, Math.sin(target.t * 2.1) * 0.18);
    });

    return (
        <group ref={plane} visible={false}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.7]}>
                <capsuleGeometry args={[0.49, 4, 3, 8]} />
                <meshStandardMaterial color="#53604d" roughness={0.51} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.32, -0.55]} scale={[0.54, 0.34, 0.83]}>
                <sphereGeometry args={[1, 10, 7]} />
                <meshStandardMaterial color="#7899a1" roughness={0.42} metalness={0.38} />
            </mesh>
            {[-1, 1].map((side) => (
                <group key={side}>
                    <mesh position={[side * 1.88, -0.07, 0.14]} rotation={[0, side * -0.13, side * 0.08]}>
                        <boxGeometry args={[3.44, 0.15, 1.37]} />
                        <meshStandardMaterial color="#657262" roughness={0.63} />
                    </mesh>
                    <mesh position={[side * 2.4, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.42, 12]} />
                        <meshBasicMaterial color="#e3d9c3" />
                    </mesh>
                </group>
            ))}
            <mesh position={[0, 0.35, 1.83]} rotation={[0.18, 0, 0]}>
                <boxGeometry args={[0.16, 1, 0.98]} />
                <meshStandardMaterial color="#53604d" roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.01, 1.88]}>
                <boxGeometry args={[2.37, 0.12, 0.71]} />
                <meshStandardMaterial color="#657262" roughness={0.68} />
            </mesh>
        </group>
    );
}

type BatteryProps = { position: [number, number, number]; sim: BattleState; heading: number; delay: number };

const gunWheels = { cannon: buildGunWheel(0.9), field: buildGunWheel(0.85), catapult: buildGunWheel(0.62) };
const wheelMaterial = figureMaterial();
const catapultFrame = buildCatapultFrame();

function salvoTime(sim: BattleState, delay: number) {
    return (sim.strikeTarget?.t ?? -1) - delay;
}

/** Field gun: wheeled carriage + bronze barrel aimed at the enemy line. */
function Cannon({ position, sim, heading, delay }: BatteryProps) {
    const barrel = useRef<THREE.Group>(null!);
    useFrame(() => {
        const t = salvoTime(sim, delay);
        barrel.current.position.z = t < 0 ? 0 : t < 0.14 ? t * 5 : Math.max(0, 0.7 - (t - 0.14) * 1.15);
    });
    return (
        <group position={position} rotation-y={heading + Math.PI}>
            <mesh position={[0, 0.9, 0.4]} castShadow>
                <boxGeometry args={[1.2, 0.5, 3]} />
                <meshStandardMaterial color="#5b4129" roughness={1} />
            </mesh>
            {[-0.85, 0.85].map((x) => (
                <mesh key={x} position={[x, 0.9, 0]} rotation-y={Math.PI / 2}
                    geometry={gunWheels.cannon} material={wheelMaterial} dispose={null} />
            ))}
            <group ref={barrel}>
                <mesh position={[0, 1.45, -0.6]} rotation={[Math.PI / 2 - 0.1, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.24, 0.34, 3, 12]} />
                    <meshStandardMaterial color="#9c7a3c" roughness={0.35} metalness={0.8} />
                </mesh>
                <mesh position={[0, 1.59, -2.1]} rotation-x={Math.PI / 2 - 0.1}>
                    <torusGeometry args={[0.21, 0.056, 5, 12]} />
                    <meshStandardMaterial color="#bc964e" roughness={0.58} metalness={0.54} />
                </mesh>
            </group>
        </group>
    );
}

/** Quick-firing field gun (the French 75 or British 18-pounder): grey steel, gun shield, recoil. */
function FieldGun({ position, sim, heading, delay }: BatteryProps) {
    const barrel = useRef<THREE.Group>(null!);
    useFrame(() => {
        const t = sim.config.era === 'ww2' ? -1 : salvoTime(sim, delay);
        barrel.current.position.z = t < 0 ? 0 : t < 0.12 ? t * 5 : Math.max(0, 0.6 - (t - 0.12) * 1.2);
    });
    return (
        <group position={position} rotation-y={heading + Math.PI}>
            {/* trail resting on the ground */}
            <mesh position={[0, 0.5, 1.6]} rotation={[-0.25, 0, 0]} castShadow>
                <boxGeometry args={[0.4, 0.3, 3.2]} />
                <meshStandardMaterial color="#4e5546" roughness={0.8} />
            </mesh>
            {[-0.9, 0.9].map((x) => (
                <mesh key={x} position={[x, 0.85, 0]} rotation-y={Math.PI / 2}
                    geometry={gunWheels.field} material={wheelMaterial} dispose={null} />
            ))}
            {/* armoured gun shield */}
            <mesh position={[0, 1.5, -0.25]} castShadow>
                <boxGeometry args={[2.0, 1.5, 0.08]} />
                <meshStandardMaterial color="#59614f" roughness={0.6} metalness={0.4} />
            </mesh>
            <group ref={barrel}>
                <mesh position={[0, 1.45, -1.3]} rotation={[Math.PI / 2 - 0.06, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.11, 0.16, 2.8, 12]} />
                    <meshStandardMaterial color="#3a3e40" roughness={0.4} metalness={0.8} />
                </mesh>
                <mesh position={[0, 1.4, 0.15]} castShadow>
                    <boxGeometry args={[0.42, 0.4, 0.9]} />
                    <meshStandardMaterial color="#2f3335" roughness={0.5} metalness={0.7} />
                </mesh>
            </group>
        </group>
    );
}

/** Wisps stretch away from the muzzle and shrink as they dissipate. */
function MusketSmoke({ sim, color = '#efeae0' }: { sim: BattleState; color?: string }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const capacity = 180;
    const opacity = useMemo(() => new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1)
        .setUsage(THREE.DynamicDrawUsage), []);
    const uniforms = useMemo(() => ({ sprite: { value: softSprite() }, tint: { value: new THREE.Color(color) } }), [color]);
    useFrame(({ camera }) => {
        const mesh = ref.current;
        if (!mesh) return;
        let n = 0;
        for (const sm of sim.smoke) {
            if (n >= capacity) break;
            const k = sm.t / (isModernEra(sim.config) ? 2.4 : 4.4);
            const spread = 1.15 + k * 3.35;
            const ground = sim.deployment?.elevation?.(sm.x, sm.z) ?? 0;
            _dummy.position.set(sm.x + k * (sm.dx * 3.1 + 6), ground + 2.4 + k * 3.1, sm.z + k * sm.dz * 3.1);
            _dummy.quaternion.copy(camera.quaternion);
            _dummy.rotateZ(0.39 * sm.dx);
            _dummy.scale.set(spread * 2.1, spread * 0.85, 1);
            _dummy.updateMatrix();
            opacity.setX(n, Math.min(1, 0.5 + k * 8) * (1 - k) ** 2 * 0.49);
            mesh.setMatrixAt(n++, _dummy.matrix);
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
        opacity.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, capacity]} frustumCulled={false}>
            <planeGeometry><primitive object={opacity} attach="attributes-haze" /></planeGeometry>
            <shaderMaterial uniforms={uniforms} transparent depthWrite={false}
                vertexShader={`
                    attribute float haze;
                    varying vec2 texCoord;
                    varying float alpha;
                    void main() {
                        texCoord = uv;
                        alpha = haze;
                        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
                    }
                `}
                fragmentShader={`
                    uniform sampler2D sprite;
                    uniform vec3 tint;
                    varying vec2 texCoord;
                    varying float alpha;
                    void main() {
                        gl_FragColor = vec4(tint, texture2D(sprite, texCoord).a * alpha);
                        #include <colorspace_fragment>
                    }
                `} />
        </instancedMesh>
    );
}

function Catapult({ position, sim, heading, delay }: BatteryProps) {
    const armRef = useRef<THREE.Group>(null!);
    useFrame(() => {
        const t = salvoTime(sim, delay);
        const angle = t < 0 ? -1 : t < 0.3 ? -1 + t * 4 : 0.2 - (t - 0.3) * 0.69;
        armRef.current.rotation.x = Math.max(-1.05, Math.min(0.25, angle));
    });
    return (
        <group position={position} rotation-y={heading + Math.PI}>
            <mesh geometry={catapultFrame} material={wheelMaterial} dispose={null} castShadow />
            <group ref={armRef} position={[0, 2.85, 0.42]}>
                <mesh position={[0, 0, -1.6]}>
                    <boxGeometry args={[0.44, 0.43, 5.45]} />
                    <meshStandardMaterial color="#8a6a44" roughness={1} />
                </mesh>
                <mesh position={[0, 0.38, -4.28]}>
                    <dodecahedronGeometry args={[0.52]} />
                    <meshStandardMaterial color="#817568" roughness={1} />
                </mesh>
                <mesh position={[0, -0.43, 1.06]}>
                    <boxGeometry args={[1.26, 0.49, 0.92]} />
                    <meshStandardMaterial color="#65503d" roughness={0.92} />
                </mesh>
            </group>
            {[[-1.6, 1.9], [1.6, 1.9], [-1.6, -1.9], [1.6, -1.9]].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.62, z]} rotation-y={Math.PI / 2}
                    geometry={gunWheels.catapult} material={wheelMaterial} dispose={null} />
            ))}
        </group>
    );
}
