/* Renders + drives the real-time battle simulation with instanced meshes. */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { BattleConfig, BattleDeployment, BattleSide } from '../types';
import {
    ABILITIES, type BattleState, createBattle, dueEvent, isModernEra, morale, readLine, tick, useBattleHud, usesFirearms,
} from './battleSim';
import { batteryPositions } from './deployment';
import { FieldDetails } from './FieldDetails';
import { HELMETS } from '../people/casting';
import { Crowd, type Member } from '../people/Crowd';
import { Banner } from '../world/parts';
import { softSprite } from '../world/textures';
import { sound } from '../audio/sound';
import { buildArrow, buildBall, buildBarrel, buildBullet, buildCarriage, buildFieldGun, buildQuickBarrel, buildThrower, buildThrowerArm, paintedMetal } from './machines';
import { FIELD_METRE, MACHINE_METRE, Troops } from './Troops';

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
const _dir = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const SIM_STEP = 1 / 30;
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

    const front = useRef<THREE.InstancedMesh>(null);
    const previousLines = useRef<ReturnType<typeof useBattleHud.getState>['lines']>(null);
    const dustRef = useRef<THREE.InstancedMesh>(null);
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const arrowsRef = useRef<THREE.InstancedMesh>(null);
    const fireArrowsRef = useRef<THREE.InstancedMesh>(null);
    const stonesRef = useRef<THREE.InstancedMesh>(null);
    const impactsRef = useRef<THREE.InstancedMesh>(null);
    const puffsRef = useRef<THREE.InstancedMesh>(null);
    const contactRef = useRef<THREE.InstancedMesh>(null);
    const flashesRef = useRef<THREE.InstancedMesh>(null);
    const rallyRef = useRef<THREE.InstancedMesh>(null);
    const chargeRef = useRef<THREE.InstancedMesh>(null);
    const contactCapacity = sim.units.length + MAX_EXTRA * 4;
    const colors = useMemo(() => battleColors(config), [config]);
    const contactColors = useMemo(() => ({ player: new THREE.Color(colors.player), enemy: new THREE.Color(colors.enemy) }), [colors]);

    const missiles = useMemo(() => modern ? { plain: buildBullet(), lit: buildBullet() } : firearms ? { plain: buildBall(), lit: buildBall() }
        : { plain: buildArrow('#d9c8a4'), lit: buildArrow('#ff8a2a') }, [modern, firearms]);
    const arrowMat = useMemo(() => modern ? new THREE.MeshBasicMaterial({ color: '#ffcb65', toneMapped: false }) : paintedMetal(), [modern]);
    const fireArrowMat = useMemo(() => {
        const m = paintedMetal();
        m.emissive = new THREE.Color('#ff6a00');
        m.emissiveIntensity = 1.6;
        return m;
    }, []);
    useEffect(() => () => { missiles.plain.dispose(); missiles.lit.dispose(); }, [missiles]);
    useEffect(() => () => { arrowMat.dispose(); fireArrowMat.dispose(); }, [arrowMat, fireArrowMat]);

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
        let dustCount = 0;
        const dust = dustRef.current;
        let contactCount = 0;
        let flashCount = 0;
        let rallyCount = 0;
        let chargeCount = 0;
        const contact = contactRef.current;
        const flashes = flashesRef.current;
        const rally = rallyRef.current;
        const charge = chargeRef.current;
        const rallying = sim.abilities.rally.active > 0;
        const charging = sim.abilities.charge.active > 0;
        let index = 0;
        for (const u of sim.units) {
            const i = index++;
            const dying = u.state === 'dead';
            const tank = armour && u.type === 'cavalry';
            const horse = !armour && u.type === 'cavalry';
            const crew = modern && u.type === 'archer';
            const bow = !firearms && u.type === 'archer';
            const marching = sim.time > 0 && (u.state === 'advance' || u.state === 'rout');
            const player = u.side === 'player';
            const surging = charging && player && (u.type === 'cavalry' || (firearms && u.type === 'infantry'));
            const sinceAttack = sim.time - u.lastAttack;
            const face = u.heading;
            const ground = elevation(u.x, u.z);
            const sin = Math.sin(face);
            const cos = Math.cos(face);
            const fires = tank || crew || firearms;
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
                const reach = tank ? 3.95 * MACHINE_METRE : (crew ? 1.95 : 1.1) * FIELD_METRE;
                const burst = (1 - sinceAttack / 0.23) * (tank ? 6.5 : crew ? 2.6 : 2.2);
                _dummy.position.set(u.x + sin * reach, ground + (tank ? 1.93 * MACHINE_METRE : (crew ? .7 : 1.42) * FIELD_METRE), u.z + cos * reach);
                _dummy.quaternion.copy(camera.quaternion);
                _dummy.scale.set(burst * 1.5, burst, 1);
                _dummy.updateMatrix();
                flashes.setMatrixAt(flashCount++, _dummy.matrix);
            }

            if (contact && !dying && contactCount < contactCapacity) {
                _dummy.position.set(u.x, ground + 0.12, u.z);
                _dummy.rotation.set(-Math.PI / 2, face, 0, 'YXZ');
                _dummy.scale.set(tank ? 4.4 : crew ? 3.1 : 1.9, tank ? 5.6 : horse || crew ? 3.75 : 2.15, 1);
                _dummy.updateMatrix();
                contact.setMatrixAt(contactCount, _dummy.matrix);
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
        flushInstances(dust, dustCount);
        flushInstances(rally, rallyCount);
        flushInstances(charge, chargeCount);
        if (contact) {
            contact.count = contactCount;
            contact.instanceMatrix.needsUpdate = true;
            if (contact.instanceColor) contact.instanceColor.needsUpdate = true;
        }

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
                if (modern) _dummy.matrix.scale(_dir.set(1.3, 26, 1.3));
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
                    _dummy.quaternion.copy(camera.quaternion);
                    _dummy.scale.set(13 * fade, 11 * fade, 1);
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
        flushInstances(flashes, flashCount);
    });

    const { heading, positions } = useMemo(() => batteryPositions(deployment, firearms), [deployment, firearms]);

    return (
        <group>
            <Troops sim={sim} config={config} compact={compact} elevation={elevation} />
            <instancedMesh ref={front} args={[undefined, undefined, 48]} count={0} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial transparent opacity={.75} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={contactRef} args={[undefined, undefined, contactCapacity]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color="#ffffff" transparent opacity={0.34} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={dustRef} args={[undefined, undefined, 135]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color={['chosin', 'philadelphia-raid', 'omaha'].includes(config.id) ? '#edf3ff' : '#ead1a2'}
                    transparent opacity={.32} depthWrite={false} />
            </instancedMesh>
            <instancedMesh ref={rallyRef} args={[undefined, undefined, MAX_ORDER_MARKS]} frustumCulled={false}>
                <ringGeometry args={[0.78, 1, 24]} />
                <meshBasicMaterial color="#ffce61" transparent opacity={0.82} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={chargeRef} args={[undefined, undefined, MAX_ORDER_MARKS]} frustumCulled={false}>
                <shapeGeometry args={[CHARGE_CHEVRON]} />
                <meshBasicMaterial color="#7de7ff" transparent opacity={0.87} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <instancedMesh ref={flashesRef} args={[undefined, undefined, MAX_FLASHES]} frustumCulled={false}>
                <planeGeometry />
                <meshBasicMaterial map={softSprite()} color="#ffcf8a" transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </instancedMesh>

            {/* ── projectiles ── */}
            <instancedMesh ref={arrowsRef} args={[missiles.plain, arrowMat, MAX_PROJECTILES]} frustumCulled={false} />
            <instancedMesh ref={fireArrowsRef} args={[missiles.lit, fireArrowMat, MAX_PROJECTILES]} frustumCulled={false} />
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
                <planeGeometry args={[2.4, 2.4]} />
                <meshBasicMaterial map={softSprite()} color="#4b3d30" transparent opacity={0.55} depthWrite={false} />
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

const metal = paintedMetal();
const bronze = new THREE.MeshStandardMaterial({ color: '#a67c3f', roughness: .32, metalness: .85 });
const smoothbore = { carriage: buildCarriage(), barrel: buildBarrel() };
const thrower = { frame: buildThrower(), arm: buildThrowerArm() };
const quick = new Map<string, { carriage: THREE.BufferGeometry; barrel: THREE.BufferGeometry }>();
function quickGun(paint: string) {
    let gun = quick.get(paint);
    if (!gun) quick.set(paint, gun = { carriage: buildFieldGun(paint), barrel: buildQuickBarrel(paint) });
    return gun;
}

/** Two or three gunners serve each piece. */
function Gunners({ sim, spots }: { sim: BattleState; spots: [number, number, number][] }) {
    const { config } = sim;
    const kind = config.era === undefined || config.era === 'medieval' ? 'timurid-man' : isModernEra(config) ? config.id === 'mars' ? 'suited' : HELMETS[config.player.helmet ?? 'm1']
        : ['antietam', 'gettysburg'].includes(config.id) ? 'civilwar' : 'colonial-worker';
    const crew = useMemo(() => spots.map(([x, z, facing], i): Member => (
        { kind, position: [x, 0, z], facing, clip: (['look', 'crouch', 'wait'] as const)[i % 3], tint: config.player.color, phase: i * 1.7 })), [spots, kind, config]);
    return <Crowd members={crew} metre={FIELD_METRE} />;
}

function salvoTime(sim: BattleState, delay: number) {
    return (sim.strikeTarget?.t ?? -1) - delay;
}

const GUN_CREW: [number, number, number][] = [[1.7, -.6, -1.4], [-1.8, 1.4, 2.2], [2.1, 3.2, 3]];
const THROWER_CREW: [number, number, number][] = [[2.6, 2.4, -2.2], [-2.7, 1.6, 1.8], [2.8, -1.6, -1.2]];

/** Smoothbore field gun: the barrel jumps back when it fires. */
function Cannon({ position, sim, heading, delay }: BatteryProps) {
    const barrel = useRef<THREE.Mesh>(null!);
    useFrame(() => {
        const t = salvoTime(sim, delay);
        barrel.current.position.z = t < 0 ? 0 : -(t < 0.14 ? t * 3 : Math.max(0, 0.42 - (t - 0.14) * 0.7));
    });
    return (
        <group position={position} rotation-y={heading}>
            <group scale={MACHINE_METRE * 1.15}>
                <mesh geometry={smoothbore.carriage} material={metal} dispose={null} castShadow receiveShadow />
                <group position={[0, 1.02, .3]} rotation-x={-.06}><mesh ref={barrel} geometry={smoothbore.barrel} material={bronze} dispose={null} castShadow /></group>
            </group>
            <Gunners sim={sim} spots={GUN_CREW} />
        </group>
    );
}

/** Quick-firing field gun (the French 75 or British 18-pounder) behind its shield. */
function FieldGun({ position, sim, heading, delay }: BatteryProps) {
    const barrel = useRef<THREE.Mesh>(null!);
    const gun = quickGun(sim.config.player.color);
    useFrame(() => {
        const t = sim.config.era === 'ww2' ? -1 : salvoTime(sim, delay);
        barrel.current.position.z = t < 0 ? 0 : -(t < 0.12 ? t * 5 : Math.max(0, 0.6 - (t - 0.12) * 1.2));
    });
    return (
        <group position={position} rotation-y={heading}>
            <group scale={MACHINE_METRE * 1.15}>
                <mesh geometry={gun.carriage} material={metal} dispose={null} castShadow receiveShadow />
                <group position={[0, 1.02, .1]} rotation-x={-.09}><mesh ref={barrel} geometry={gun.barrel} material={metal} dispose={null} castShadow /></group>
            </group>
            <Gunners sim={sim} spots={GUN_CREW} />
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
    const arm = useRef<THREE.Mesh>(null!);
    useFrame(() => {
        const t = salvoTime(sim, delay);
        // cocked low at the back, thrown up against the crossbar, then wound down again
        arm.current.rotation.x = t < 0 ? -.35 : t < 0.18 ? -.35 + t * 9.2 : Math.max(-.35, 1.3 - (t - 0.18) * 0.7);
    });
    return (
        <group position={position} rotation-y={heading}>
            <group scale={MACHINE_METRE * 1.35}>
                <mesh geometry={thrower.frame} material={metal} dispose={null} castShadow receiveShadow />
                <mesh ref={arm} position={[0, 1.72, .3]} geometry={thrower.arm} material={metal} dispose={null} castShadow />
            </group>
            <Gunners sim={sim} spots={THROWER_CREW} />
        </group>
    );
}
