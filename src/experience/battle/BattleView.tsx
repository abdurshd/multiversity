/* Renders + drives the real-time battle simulation with instanced meshes. */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BattleConfig, BattleSide, UnitType } from '../types';
import {
    type BattleState, createBattle, dueEvent, morale, tick, useBattleHud,
} from './battleSim';
import { Banner } from '../world/parts';
import { softSprite } from '../world/textures';
import { sound } from '../audio/sound';
import {
    buildArcher, buildArrow, buildBullet, buildCavalry, buildDragoon, buildFieldSilhouette, buildInfantry, buildMachineGunner, buildModernCavalry, buildMusketBall, buildMusketeer, buildRifleman, buildTank, buildTrenchSoldier,
    figureMaterial,
} from '../world/figures';

/** Live sim handle so the DOM overlay can apply tactical modifiers. */
export const simRef: { state: BattleState | null } = { state: null };

/** Keep ground markers and the HUD key identifiable when uniforms share trim. */
export function battleColors(config: BattleConfig): Record<BattleSide, string> {
    const distinct = (first: string, second: string) => {
        const a = new THREE.Color(first).convertLinearToSRGB();
        const b = new THREE.Color(second).convertLinearToSRGB();
        return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b) >= 0.36;
    };
    if (distinct(config.player.accentColor, config.enemy.accentColor)) {
        return { player: config.player.accentColor, enemy: config.enemy.accentColor };
    }
    if (distinct(config.player.color, config.enemy.color)) {
        return { player: config.player.color, enemy: config.enemy.color };
    }
    return { player: '#72d1df', enemy: '#e48e68' };
}

const MAX_EXTRA = 80; // headroom for flank cavalry / reinforcements
const MAX_PROJECTILES = 400;
const MAX_IMPACTS = 60;

const _dummy = new THREE.Object3D();
const _dir = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const SIM_STEP = 1 / 30;

export function BattleView({ config, compact = false }: { config: BattleConfig; compact?: boolean }) {
    const sim = useMemo(() => createBattle(config), [config]);

    useEffect(() => {
        simRef.state = sim;
        const hud = useBattleHud.getState();
        useBattleHud.setState({
            paused: true, intro: true, ready: false, event: null, outcome: null, resolution: null,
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
                useBattleHud.setState({ ready: false, intro: true, event: null, outcome: null });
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
    const arrowsRef = useRef<THREE.InstancedMesh>(null);
    const fireArrowsRef = useRef<THREE.InstancedMesh>(null);
    const stonesRef = useRef<THREE.InstancedMesh>(null);
    const impactsRef = useRef<THREE.InstancedMesh>(null);
    const puffsRef = useRef<THREE.InstancedMesh>(null);
    const contactRef = useRef<THREE.InstancedMesh>(null);
    const contactCapacity = sim.units.length + MAX_EXTRA * 4;
    const contactColors = useMemo(() => {
        const colors = battleColors(config);
        return { player: new THREE.Color(colors.player), enemy: new THREE.Color(colors.enemy) };
    }, [config]);

    // detailed merged figure geometries, one per side+type (single draw call each)
    const figures = useMemo(() => {
        const pPal = { cloth: config.player.color, accent: config.player.accentColor };
        const ePal = { cloth: config.enemy.color, accent: config.enemy.accentColor };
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
            return {
                player: { infantry: buildMusketeer(pPal), archer: buildRifleman(pPal), cavalry: buildDragoon(pPal, '#6b4a2f') },
                enemy: { infantry: buildMusketeer(ePal), archer: buildRifleman(ePal), cavalry: buildDragoon(ePal, '#473325') },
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
    }, [config, compact]);
    const figureMat = useMemo(() => figureMaterial(), []);
    const arrowMat = useMemo(() => figureMaterial(), []);
    const fireArrowMat = useMemo(() => {
        const m = figureMaterial();
        m.emissive = new THREE.Color('#ff6a00');
        m.emissiveIntensity = 1.6;
        return m;
    }, []);

    const capacity = useMemo(() => {
        const cap = (side: BattleSide, type: UnitType) =>
            sim.units.filter((u) => u.side === side && u.type === type).length + MAX_EXTRA;
        return {
            player: { infantry: cap('player', 'infantry'), cavalry: cap('player', 'cavalry'), archer: cap('player', 'archer') },
            enemy: { infantry: cap('enemy', 'infantry'), cavalry: cap('enemy', 'cavalry'), archer: cap('enemy', 'archer') },
        };
    }, [sim]);

    useFrame(({ clock }) => {
        if (!useBattleHud.getState().ready) useBattleHud.setState({ ready: true });
        // ── write instance matrices ──
        const t = clock.elapsedTime;
        const armour = config.era === 'ww2';
        const counters: Record<BattleSide, Record<UnitType, number>> = {
            player: { infantry: 0, cavalry: 0, archer: 0 },
            enemy: { infantry: 0, cavalry: 0, archer: 0 },
        };

        let contactCount = 0;
        const contact = contactRef.current;
        for (const u of sim.units) {
            const mesh = meshRefs[u.side][u.type].current;
            if (!mesh) continue;
            const i = counters[u.side][u.type]++;
            if (i >= capacity[u.side][u.type]) continue;

            const dying = u.state === 'dead';
            // tanks don't topple: a knocked-out tank lists and slowly settles into the mud
            const tank = armour && u.type === 'cavalry';
            const fall = dying ? Math.min(1, u.deadT * 2.2) * (tank ? 0.12 : 1) : 0;
            const sink = dying ? Math.max(0, (u.deadT - 4) * 0.25) * (tank ? 0.2 : 1) : 0;
            // figures stand with feet at y=0; cavalry gallops with a faster bob
            const bobSpeed = u.type === 'cavalry' ? 9 : 6;
            const bobAmp = tank ? 0.02 : u.state === 'advance' ? 0.14 : 0.05;
            const bob = dying ? 0 : Math.abs(Math.sin(t * bobSpeed + u.bobPhase)) * bobAmp;
            const sway = dying || tank ? 0 : Math.sin(t * bobSpeed + u.bobPhase) * 0.045;
            const lunge = u.state === 'fight' ? Math.sin(t * 8 + u.bobPhase) * (tank ? 0.05 : 0.2) : 0;

            _dummy.position.set(u.x, bob - sink * 2 - fall * 0.15, u.z);
            // face the target / travel direction
            const tgt = u.target >= 0 ? sim.units[u.target] : null;
            const face = tgt ? Math.atan2(tgt.x - u.x, tgt.z - u.z) : u.side === 'player' ? Math.PI : 0;
            _dummy.rotation.set(fall * (Math.PI / 2), face, sway);
            _dummy.position.x += Math.sin(face) * lunge;
            _dummy.position.z += Math.cos(face) * lunge;
            _dummy.scale.setScalar(Math.max(0.001, 1 - sink * 1.5));
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);

            if (contact && !dying && contactCount < contactCapacity) {
                _dummy.position.set(u.x, 0.06, u.z);
                _dummy.rotation.set(-Math.PI / 2, 0, face);
                _dummy.scale.set(tank ? 3.65 : 1.35, tank ? 5.6 : u.type === 'cavalry' ? 3.4 : 1.65, 1);
                _dummy.updateMatrix();
                contact.setMatrixAt(contactCount, _dummy.matrix);
                contact.setColorAt(contactCount++, contactColors[u.side]);
            }
        }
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
                _dummy.position.set(pr.x, pr.y, pr.z);
                _dummy.rotation.set(t * 3, t * 2, 0);
                _dummy.scale.setScalar(1);
                _dummy.updateMatrix();
                stonesRef.current.setMatrixAt(stoneI++, _dummy.matrix);
            } else {
                const mesh = pr.kind === 'fire-arrow' ? fireArrowsRef.current : arrowsRef.current;
                const idx = pr.kind === 'fire-arrow' ? fireI : arrowI;
                if (!mesh || idx >= MAX_PROJECTILES) continue;
                _dummy.position.set(pr.x, pr.y, pr.z);
                _dir.set(pr.vx, pr.vy, pr.vz).normalize();
                _dummy.quaternion.setFromUnitVectors(UP, _dir);
                _dummy.scale.setScalar(1);
                _dummy.updateMatrix();
                mesh.setMatrixAt(idx, _dummy.matrix);
                if (pr.kind === 'fire-arrow') fireI++; else arrowI++;
            }
        }
        if (arrowsRef.current) { arrowsRef.current.count = arrowI; arrowsRef.current.instanceMatrix.needsUpdate = true; }
        if (fireArrowsRef.current) { fireArrowsRef.current.count = fireI; fireArrowsRef.current.instanceMatrix.needsUpdate = true; }
        if (stonesRef.current) { stonesRef.current.count = stoneI; stonesRef.current.instanceMatrix.needsUpdate = true; }

        // impacts: expanding dust rings + billowing puffs on heavy hits
        if (impactsRef.current && puffsRef.current) {
            let n = 0;
            let np = 0;
            for (const im of sim.impacts) {
                if (n >= MAX_IMPACTS) break;
                const grow = (im.big ? 7 : 2.4) * Math.min(1, im.t * 2);
                _dummy.position.set(im.x, 0.15, im.z);
                _dummy.rotation.set(-Math.PI / 2, 0, 0);
                _dummy.scale.setScalar(Math.max(0.001, grow));
                _dummy.updateMatrix();
                impactsRef.current.setMatrixAt(n++, _dummy.matrix);
                if (im.big && np < MAX_IMPACTS) {
                    // three offset dust balls rising and tumbling
                    for (let k = 0; k < 3 && np < MAX_IMPACTS; k++) {
                        const a = k * 2.1 + im.x;
                        _dummy.position.set(
                            im.x + Math.cos(a) * (0.6 + im.t * 1.6),
                            0.4 + im.t * (2.0 + k * 0.5),
                            im.z + Math.sin(a) * (0.6 + im.t * 1.6)
                        );
                        _dummy.rotation.set(im.t * 2 + k, a, im.t);
                        _dummy.scale.setScalar(Math.max(0.001, (0.8 + k * 0.3) * Math.min(1, im.t * 3) * (1.6 - im.t * 0.8)));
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
    });

    const p = config.player;
    const e = config.enemy;

    return (
        <group>
            <instancedMesh ref={contactRef} args={[undefined, undefined, contactCapacity]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color="#5b5545" transparent opacity={0.62} depthWrite={false} />
            </instancedMesh>
            {/* ── armies: detailed merged figures, one draw call per side+type ── */}
            <instancedMesh ref={meshRefs.player.infantry} args={[figures.player.infantry, figureMat, capacity.player.infantry]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.player.archer} args={[figures.player.archer, figureMat, capacity.player.archer]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.player.cavalry} args={[figures.player.cavalry, figureMat, capacity.player.cavalry]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.enemy.infantry} args={[figures.enemy.infantry, figureMat, capacity.enemy.infantry]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.enemy.archer} args={[figures.enemy.archer, figureMat, capacity.enemy.archer]} frustumCulled={false} castShadow />
            <instancedMesh ref={meshRefs.enemy.cavalry} args={[figures.enemy.cavalry, figureMat, capacity.enemy.cavalry]} frustumCulled={false} castShadow />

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
                <ringGeometry args={[0.5, 1, 16]} />
                <meshBasicMaterial color="#cbb795" transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
            </instancedMesh>
            <instancedMesh ref={puffsRef} args={[undefined, undefined, MAX_IMPACTS]} frustumCulled={false}>
                <icosahedronGeometry args={[1, 0]} />
                <meshStandardMaterial color="#b8a684" transparent opacity={0.5} flatShading depthWrite={false} />
            </instancedMesh>

            <AbilityEffects sim={sim} />
            {config.era === 'ww2' && <StrikeFlyover sim={sim} />}

            {/* siege engines behind the player line */}
            {config.era === 'modern' || config.era === 'ww2' ? (
                <>
                    <FieldGun position={[-34, 0, 62]} />
                    <FieldGun position={[-12, 0, 66]} />
                    <FieldGun position={[12, 0, 66]} />
                    <FieldGun position={[34, 0, 62]} />
                    <MusketSmoke sim={sim} color="#b9b2a2" />
                </>
            ) : config.era === 'musket' ? (
                <>
                    <Cannon position={[-34, 0, 62]} />
                    <Cannon position={[-12, 0, 66]} />
                    <Cannon position={[12, 0, 66]} />
                    <Cannon position={[34, 0, 62]} />
                    <MusketSmoke sim={sim} />
                </>
            ) : (
                <>
                    <Catapult position={[-34, 0, 62]} />
                    <Catapult position={[34, 0, 62]} />
                </>
            )}
            <Banner position={[-40, 0, 58]} color={p.color} height={8} />
            <Banner position={[40, 0, 58]} color={p.color} height={8} />
            <Banner position={[0, 0, -70]} color={e.color} height={8} />
        </group>
    );
}

/** Click target for the strike ability, the aim reticle, and buff auras. */
function AbilityEffects({ sim }: { sim: BattleState }) {
    const targeting = useBattleHud((s) => s.targeting);
    const aim = useBattleHud((s) => s.aim);
    const reticle = useRef<THREE.Group>(null);
    const marker = useRef<THREE.Mesh>(null);
    const rallyAura = useRef<THREE.Mesh>(null);
    const chargeAura = useRef<THREE.Mesh>(null);

    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        if (reticle.current) {
            if (aim) reticle.current.position.set(aim.x, 0.35, aim.z);
            reticle.current.visible = targeting === 'strike' && aim !== null;
            reticle.current.rotation.y = t * 0.7;
        }
        if (marker.current) {
            const st = sim.strikeTarget;
            marker.current.visible = !!st && st.t < 2.6;
            if (st) {
                marker.current.position.set(st.x, 0.2, st.z);
                const k = 1 - Math.min(1, st.t / 2.6);
                marker.current.scale.setScalar(13 * (0.75 + k * 0.25));
                (marker.current.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.45 * Math.abs(Math.sin(t * 8)) * k;
            }
        }
        // auras sit on the centre of the living player army
        let cx = 0, cz = 0, n = 0;
        for (const u of sim.units) {
            if (u.side === 'player' && u.state !== 'dead') { cx += u.x; cz += u.z; n++; }
        }
        if (n) { cx /= n; cz /= n; }
        const rally = sim.abilities.rally;
        if (rallyAura.current) {
            rallyAura.current.visible = rally.active > 0;
            rallyAura.current.position.set(cx, 0.25, cz);
            const grow = 1 - rally.active / 8;
            rallyAura.current.scale.setScalar(18 + grow * 30 + Math.sin(t * 4) * 1.5);
            (rallyAura.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * (rally.active / 8) + 0.1;
        }
        const charge = sim.abilities.charge;
        if (chargeAura.current) {
            chargeAura.current.visible = charge.active > 0;
            chargeAura.current.position.set(cx, 0.3, cz - 8);
            chargeAura.current.scale.set(26, 26 + Math.sin(t * 10) * 2, 1);
        }
    });

    return (
        <group>
            {/* The ground plane receives clicks only while a strike is being aimed. */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.05, 0]}
                visible={false}
                onClick={targeting === 'strike' ? (event) => {
                    if (event.delta > 6) return;
                    event.stopPropagation();
                    useBattleHud.setState({ aim: { x: event.point.x, z: event.point.z } });
                } : undefined}
            >
                <planeGeometry args={[260, 260]} />
                <meshBasicMaterial />
            </mesh>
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
                <circleGeometry args={[1, 40]} />
                <meshBasicMaterial color="#ff3b1a" transparent opacity={0.5} toneMapped={false} depthWrite={false} />
            </mesh>
            <mesh ref={rallyAura} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                <ringGeometry args={[0.92, 1, 64]} />
                <meshBasicMaterial color="#ffc94a" transparent opacity={0.6} toneMapped={false} depthWrite={false} />
            </mesh>
            <mesh ref={chargeAura} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                <ringGeometry args={[0.9, 1, 3, 1, -Math.PI / 2 - 0.5, 1]} />
                <meshBasicMaterial color="#7dd3fc" transparent opacity={0.55} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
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

/** Field gun: wheeled carriage + bronze barrel aimed at the enemy line. */
function Cannon({ position }: { position: [number, number, number] }) {
    const barrel = useRef<THREE.Group>(null!);
    useFrame(({ clock }) => {
        // recoil kick every few seconds
        const t = (clock.elapsedTime + position[0] * 0.13) % 5;
        barrel.current.position.z = t < 0.25 ? t * 2.4 : Math.max(0, 0.6 - (t - 0.25) * 0.8);
    });
    return (
        <group position={position} rotation={[0, Math.PI, 0]}>
            <mesh position={[0, 0.9, 0.4]} castShadow>
                <boxGeometry args={[1.2, 0.5, 3]} />
                <meshStandardMaterial color="#5b4129" roughness={1} />
            </mesh>
            {[-0.85, 0.85].map((x) => (
                <mesh key={x} position={[x, 0.9, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.9, 0.9, 0.18, 14]} />
                    <meshStandardMaterial color="#4a3423" roughness={1} />
                </mesh>
            ))}
            <group ref={barrel}>
                <mesh position={[0, 1.45, -0.6]} rotation={[Math.PI / 2 - 0.1, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.24, 0.34, 3, 12]} />
                    <meshStandardMaterial color="#9c7a3c" roughness={0.35} metalness={0.8} />
                </mesh>
            </group>
        </group>
    );
}

/** Quick-firing field gun (the French 75 or British 18-pounder): grey steel, gun shield, recoil. */
function FieldGun({ position }: { position: [number, number, number] }) {
    const barrel = useRef<THREE.Group>(null!);
    useFrame(({ clock }) => {
        const t = (clock.elapsedTime + position[0] * 0.17) % 3;
        barrel.current.position.z = t < 0.12 ? t * 5 : Math.max(0, 0.6 - (t - 0.12) * 1.2);
    });
    return (
        <group position={position} rotation={[0, Math.PI, 0]}>
            {/* trail resting on the ground */}
            <mesh position={[0, 0.5, 1.6]} rotation={[-0.25, 0, 0]} castShadow>
                <boxGeometry args={[0.4, 0.3, 3.2]} />
                <meshStandardMaterial color="#4e5546" roughness={0.8} />
            </mesh>
            {[-0.9, 0.9].map((x) => (
                <mesh key={x} position={[x, 0.85, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.85, 0.85, 0.14, 16]} />
                    <meshStandardMaterial color="#3d3326" roughness={1} />
                </mesh>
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

/** Rising white powder smoke where muskets fire. */
function MusketSmoke({ sim, color = '#efeae0' }: { sim: BattleState; color?: string }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const MAX = 220;
    useFrame(() => {
        const mesh = ref.current;
        if (!mesh) return;
        let n = 0;
        for (const sm of sim.smoke) {
            if (n >= MAX) break;
            const k = sm.t / 2.4;
            _dummy.position.set(sm.x + k * 1.2, 1.4 + k * 2.2, sm.z);
            _dummy.rotation.set(k * 2, k * 3, 0);
            _dummy.scale.setScalar(0.5 + k * 1.6);
            _dummy.updateMatrix();
            mesh.setMatrixAt(n++, _dummy.matrix);
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, MAX]} frustumCulled={false}>
            <icosahedronGeometry args={[0.7, 1]} />
            <meshStandardMaterial color={color} transparent opacity={0.22} roughness={1} depthWrite={false} />
        </instancedMesh>
    );
}

function Catapult({ position }: { position: [number, number, number] }) {
    const armRef = useRef<THREE.Group>(null!);
    useFrame(({ clock }) => {
        // idle creak + slow re-arm cycle
        const t = clock.elapsedTime % 6;
        const angle = t < 0.3 ? -1.0 + t * 4 : t < 3 ? 0.2 - (t - 0.3) * 0.45 : -1.0;
        armRef.current.rotation.x = Math.max(-1.05, Math.min(0.25, angle));
    });
    return (
        <group position={position}>
            <mesh position={[0, 0.6, 0]}>
                <boxGeometry args={[3.4, 1.2, 5]} />
                <meshStandardMaterial color="#7a5a3a" roughness={1} />
            </mesh>
            {[-1.4, 1.4].map((x) => (
                <mesh key={x} position={[x, 1.8, 0]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.3, 2.4, 0.3]} />
                    <meshStandardMaterial color="#5e4426" roughness={1} />
                </mesh>
            ))}
            <group ref={armRef} position={[0, 2.6, 0.6]}>
                <mesh position={[0, 0, -2.2]} rotation={[Math.PI / 2, 0, 0]}>
                    <boxGeometry args={[0.35, 4.6, 0.35]} />
                    <meshStandardMaterial color="#8a6a44" roughness={1} />
                </mesh>
                <mesh position={[0, 0.3, -4.4]}>
                    <sphereGeometry args={[0.55, 8, 6]} />
                    <meshStandardMaterial color="#6e675c" roughness={1} />
                </mesh>
            </group>
            {/* wheels */}
            {[[-1.6, 1.9], [1.6, 1.9], [-1.6, -1.9], [1.6, -1.9]].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.55, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.55, 0.55, 0.3, 10]} />
                    <meshStandardMaterial color="#4e3a24" roughness={1} />
                </mesh>
            ))}
        </group>
    );
}
