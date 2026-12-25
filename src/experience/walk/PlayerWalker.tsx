/* The player's own figure in a walkable scene: click the ground, tap a place label,
   or steer with W A S D / arrow keys. Opens a hotspot on arrival. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { useExperience } from '../store';
import { sound } from '../audio/sound';
import { groundUnder } from './ground';
import { finishLesson } from '../tutorial';
import { openUp, surveyStreet, walled } from './clearance';
import { roundCorner, walkAround, walkRoute } from './route';
import { closeness, figureScale, streets } from './streets';
import { actKey, actNear, beginWork, emptyHands, openActs, outcome, stopWork, useDeeds, work } from './deeds';
import { DeedPlaces, Thing } from './DeedScene';
import { Errands } from './Errands';
import { greetersOf } from './greeters';
import { Murmurs } from './Murmurs';
import { StreetLife } from './StreetLife';
import { groundAt, surveyGround, type Footing } from './footing';
import { forgetAll, leave, pause, settle, stand, take, useSettled } from './leisure';
import { Company } from './Company';
import { MarkPilot } from './MarkPilot';
import { cartAt, pastimeNear, struck, useLeisure } from './pastimes';
import { Pastimes } from './PastimeScene';
import { Traces, type Tread } from './Traces';
import { THINGS } from './things';
import type { Grip } from '../people/arms';
import type { CharacterDef, ExploreBeat, FieldPoint } from '../types';
import { LENS_ROOM, lensRoom } from '../look/foliage';
import { HeroCharacter, type FigureMotion } from '../world/HeroCharacter';
import { useWalkHud, walker, walkTo } from './walkState';

/** Scene units a second at an easy jog, and with Shift held or after a double click. */
const SPEED = 11.4;
const SPRINT = 17.5;
/** Metres a second: a quiet walk (C), the first steps of every start, and a loaded handcart. */
const STROLL = 1.55, FIRST = 1.75, HAUL = 1.7;
/** Seconds of steady going before a walk becomes a jog. */
const WARM = .55;
/** Stop this far from a hotspot instead of standing on top of it. */
const REACH = 6.5;
const NEAR = 10;
/** Metres between two who talk, at most. */
const TALK = 1.9;
/** The other hand hangs as it was. */
const LOOSE = { x: 0, y: 0, z: 0, weight: 0 };
const KEYS: Record<string, [number, number]> = {
    w: [0, 1], arrowup: [0, 1], s: [0, -1], arrowdown: [0, -1],
    a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0],
};

export function PlayerWalker({ beat, def }: { beat: ExploreBeat; def: CharacterDef }) {
    const zone = beat.walk!;
    const root = useRef<THREE.Group>(null);
    const trail = useRef<THREE.InstancedMesh>(null);
    const ring = useRef<THREE.Mesh>(null);
    const motion = useRef<FigureMotion>({ speed: 0 });
    const held = useRef(new Set<string>());
    const sprint = useRef(false);
    /** C: go slowly, until it is pressed again. */
    const slowly = useRef(false);
    const tread = useRef<Tread | null>(null);
    const footing = useRef<Footing | null>(null);
    /** The direction the keys ask for. */
    const wanted = useRef(0);
    /** Speed now, how far the body leans into a turn, and ground covered since the last footfall. */
    const gait = useRef({ speed: 0, lean: 0, tilt: 0, stride: 0, going: 0, side: 1, turn: 0 });
    const heading = useRef(zone.facing ?? 0);
    /** Frames until the set stands and can be measured. */
    const settling = useRef(0);
    /** Seconds without getting on although he has somewhere to go. */
    const stuck = useRef(0);
    const planned = useRef<THREE.Vector3 | null>(null);
    const route = useRef<FieldPoint[]>([]);
    const metre = figureScale(def.id, beat.environment) * 1.83;
    /** How near to a thing the player has to be to take hold of it. */
    const arm = Math.max(4, metre * 2.1);
    const busyWith = useLeisure(s => s.on?.kind);
    const carrying = useDeeds(s => beat.deeds?.find(d => d.id === s.carrying)?.carry?.thing);
    const seated = useSettled(s => s.down) && busyWith === 'bench';
    const grip = useRef<Grip>({ weight: 0, half: .2, up: -.2, ahead: .4 });
    const scratch = useMemo(() => ({ matrix: new THREE.Matrix4(), forward: new THREE.Vector3(), step: new THREE.Vector3() }), []);
    const { t: words } = useTranslation('components-experience');
    const murmurs = useMemo(() => beat.murmurs ?? greetersOf(beat.environment, zone.start[1], words), [beat.murmurs, beat.environment, zone, words]);
    const placement = useMemo(() => ({ id: def.id, position: zone.start, facing: zone.facing ?? 0 }), [def.id, zone]);

    useEffect(() => {
        walker.position.set(zone.start[0], zone.start[1], zone.start[2]);
        walker.goal = null;
        walker.goalHotspot = null;
        walker.goalAct = null;
        walker.goalRest = null;
        walker.plan = null;
        footing.current = null;
        slowly.current = false;
        settling.current = 0;
        emptyHands();
        forgetAll();
        walker.active = true;
        walker.metre = metre;
        lensRoom.value = metre * 2.2;
        walker.heading = heading.current;
        walker.pace = 0;
        gait.current = { speed: 0, lean: 0, tilt: 0, stride: 0, going: 0, side: 1, turn: 0 };
        useWalkHud.setState({ ready: true, nearId: null, moved: false });
        const keys = held.current;
        const down = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key.toLowerCase();
            if (key === 'shift') sprint.current = true;
            if (key === 'c' && !event.repeat) slowly.current = !slowly.current;
            if (KEYS[key]) {
                keys.add(key);
                event.preventDefault();
            }
        };
        const up = (event: KeyboardEvent) => {
            if (event.key === 'Shift') sprint.current = false;
            keys.delete(event.key.toLowerCase());
        };
        const clear = () => { keys.clear(); sprint.current = false; };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        window.addEventListener('blur', clear);
        return () => {
            useWalkHud.setState({ ready: false, nearId: null });
            walker.active = false;
            lensRoom.value = LENS_ROOM;
            walker.goal = null;
            emptyHands();
            forgetAll();
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
            window.removeEventListener('blur', clear);
        };
    }, [zone, metre]);

    useFrame(({ camera, clock, scene }, delta) => {
        const dt = Math.min(delta, 0.1);
        if (!walker.plan && ++settling.current > 3) {
            const plan = surveyStreet(scene, zone.bounds, zone.start[1], true, metre, true);
            for (const { at, carry } of beat.deeds ?? []) for (const [x, , z] of carry ? [at, carry.to] : [at]) openUp(plan, x, z, metre * 1.7);
            walker.plan = plan;
            footing.current = surveyGround(scene, zone.bounds, zone.start[1], metre);
        }
        const plan = walker.plan;
        const state = useExperience.getState();
        const open = state.activeHotspotId;
        const position = walker.position;
        const { forward, step } = scratch;
        step.set(0, 0, 0);

        const g = gait.current, near = beat.environment === 'samarkand-day' ? .7 : Math.max(.72, closeness(beat.environment));
        const load = useDeeds.getState().carrying;
        // with full hands nobody runs
        const top = load ? Math.min(SPEED * near * .64, metre * 2.6) : (sprint.current || walker.goal && walker.hurry ? SPRINT : SPEED) * near;
        const on = useLeisure.getState().on, hauling = on?.kind === 'cart' && useSettled.getState().down;
        // weight: the first steps are walked, then he gathers speed, and he brakes harder than he starts
        const pace = hauling ? HAUL * metre : slowly.current ? Math.min(top, STROLL * metre) : g.going < WARM && !sprint.current ? Math.min(top, FIRST * metre) : top;
        const pick = (g.speed > FIRST * metre ? 13 : 24) * near * dt, brake = 34 * near * dt;
        let stride = 0, steering = false;
        if (on && !hauling && (held.current.size || walker.goal) && useSettled.getState().down) leave();
        else if (on && walker.goal) leave();
        if (!open && !(work.on && work.alone) && (!on || hauling)) {
            let kx = 0;
            let kz = 0;
            for (const key of held.current) {
                kx += KEYS[key][0];
                kz += KEYS[key][1];
            }
            if (kx || kz) {
                // keys steer relative to the camera and cancel any click destination
                walker.goal = null;
                walker.goalHotspot = null;
                stopWork(true);
                camera.getWorldDirection(forward);
                forward.y = 0;
                forward.normalize();
                step.set(forward.x * kz - forward.z * kx, 0, forward.z * kz + forward.x * kx).normalize();
                wanted.current = Math.atan2(step.x, step.z);
                steering = true;
            } else if (walker.goal) {
                const goal = walker.goal;
                if (planned.current !== goal) {
                    planned.current = goal;
                    const here: FieldPoint = [position.x, position.z], there: FieldPoint = [goal.x, goal.z];
                    const reach = walker.goalHotspot ? (zone.reach ?? Math.min(REACH - .4, metre * TALK)) : walker.goalAct ? Math.max(1.3, metre * .95) : walker.goalRest ? Math.max(1.2, metre * .9) : .4;
                    // a handcart left in the way is walked round as well
                    const carts = walker.movers.filter(m => m.cart && m.cart !== walker.goalRest?.id);
                    const shut = (x: number, z: number) => !!plan && walled(plan, x, z) || carts.some(m => Math.hypot(m.x - x, m.z - z) < m.r + metre * .3);
                    const free = (far: number) => plan && walkAround(zone, here, there, far, shut);
                    const around = free(reach) || (walker.goalHotspot && !zone.reach ? free(REACH - .4) : null);
                    if (plan && !around && import.meta.env.DEV) console.warn('No free way in', beat.id, 'to', walker.goalHotspot ?? walker.goalAct ?? there);
                    route.current = around ?? walkRoute(zone, here, there, reach);
                }
                const path = route.current;
                while (path.length && Math.hypot(path[0][0] - position.x, path[0][1] - position.z) < .1) path.shift();
                if (path.length) {
                    step.set(path[0][0] - position.x, 0, path[0][1] - position.z);
                    let left = step.length();
                    for (let i = 1; i < path.length; i++) left += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
                    // slow down over the last steps instead of stopping dead
                    g.speed = Math.min(g.speed + pick, Math.max(pace, g.speed - brake), Math.sqrt(2 * 20 * near * left) + metre * .45);
                    stride = Math.min(g.speed * dt, step.length());
                    step.normalize();
                } else {
                    const id = walker.goalHotspot, act = useDeeds.getState().near, rest = walker.goalRest;
                    walker.goalRest = null;
                    if (rest) { walker.goal = null; take(rest); }
                    if (act && actKey(act) === walker.goalAct) beginWork(act, true);
                    walker.goalAct = null;
                    walker.goal = null;
                    walker.goalHotspot = null;
                    if (id && Math.hypot(position.x - goal.x, position.z - goal.z) <= NEAR) {
                        state.visitHotspot(id);
                        state.openHotspot(id);
                    }
                }
            }
        }

        const wish = step.lengthSq() > 0;
        if (steering || !wish) {
            if (wish) {
                // a sharp turn costs speed, and the first steps follow the way he faces
                let off = Math.atan2(step.x, step.z) - heading.current;
                off = Math.atan2(Math.sin(off), Math.cos(off));
                const aim = pace * Math.max(.2, Math.cos(Math.min(Math.abs(off), 1.45)));
                g.speed = g.speed > aim ? Math.max(aim, g.speed - brake) : Math.min(aim, g.speed + pick);
                forward.set(Math.sin(heading.current), 0, Math.cos(heading.current));
                // a cart goes where it points
                step.lerp(forward, hauling ? 1 : Math.min(.75, Math.abs(off) * .5)).normalize();
            } else {
                g.speed = Math.max(0, g.speed - brake);
                if (g.speed > .05) step.set(Math.sin(heading.current), 0, Math.cos(heading.current));
            }
            stride = g.speed * dt;
        }
        if (open && g.speed < 1) {
            // face the person or the thing you stopped for
            const spot = beat.hotspots.find(h => h.id === open);
            if (spot) {
                const [x, , z] = spot.look ?? spot.position, off = Math.atan2(x - position.x, z - position.z) - heading.current;
                heading.current += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 4));
            }
        }
        const act = useDeeds.getState().near;
        if (work.on && act && g.speed < 1) {
            const off = Math.atan2(act.at[0] - position.x, act.at[2] - position.z) - heading.current;
            heading.current += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 9));
        }
        g.going = wish && !hauling ? g.going + dt : 0;
        // the last step to a bench, a fire, a door or a cart, and the turn towards it
        let creep = 0;
        if (on && !hauling && !useSettled.getState().down) {
            const to = stand(on, metre), dx = to.x - position.x, dz = to.z - position.z, gap = Math.hypot(dx, dz);
            const sitting = on.kind === 'bench' && gap < metre * .55, aim = gap > metre * .5 ? Math.atan2(dx, dz) : to.facing;
            const off = aim - heading.current;
            heading.current += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 7));
            const left = Math.atan2(Math.sin(to.facing - heading.current), Math.cos(to.facing - heading.current));
            const way = Math.min(gap, metre * (sitting ? .8 : 1.5) * dt);
            if (gap > .001) { position.x += dx / gap * way; position.z += dz / gap * way; }
            creep = gap > metre * .12 ? metre * 1.2 : 0;
            if (gap < metre * .06 && Math.abs(left) < .12 || performance.now() / 1000 - pause.from > 4) {
                settle(clock.elapsedTime);
                if (on.kind === 'door' || on.kind === 'pump') { struck.set(on.id, clock.elapsedTime + .25); if (on.kind === 'door') sound.shopBell(); else sound.pump(); }
                if (on.kind === 'cart') sound.bump('cart', .3);
            }
        }
        if (on && useSettled.getState().down) {
            // a moment's work ends by itself
            if ((on.kind === 'door' || on.kind === 'pump') && clock.elapsedTime - pause.since > (on.kind === 'door' ? 1.5 : 2.8)) leave();
            if (on.kind === 'fire' || on.kind === 'bench') {
                const off = stand(on, metre).facing - heading.current;
                heading.current += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 5));
            }
        }
        const moving = step.lengthSq() > 0 && stride > 0;
        if (moving) {
            const fromX = position.x, fromZ = position.z;
            position.addScaledVector(step, stride);
            const [minX, maxX, minZ, maxZ] = zone.bounds;
            position.x = THREE.MathUtils.clamp(position.x, minX, maxX);
            position.z = THREE.MathUtils.clamp(position.z, minZ, maxZ);
            for (const [bx, bz, radius] of zone.blocks ?? []) {
                const dx = position.x - bx;
                const dz = position.z - bz;
                const gap = Math.hypot(dx, dz);
                if (gap < radius && gap > 0.001) {
                    position.x = bx + (dx / gap) * radius;
                    position.z = bz + (dz / gap) * radius;
                }
            }
            // a wall stops whoever steers by hand; along it he slides on
            if (steering && plan && walled(plan, position.x, position.z) && !walled(plan, fromX, fromZ)) {
                if (!walled(plan, position.x, fromZ)) position.z = fromZ;
                else if (!walled(plan, fromX, position.z)) position.x = fromX;
                else position.set(fromX, position.y, fromZ);
                // head-on against a table or a post: he steps round the nearer corner
                if (Math.hypot(position.x - fromX, position.z - fromZ) < stride * .35) {
                    const side = roundCorner((x, z) => walled(plan, x, z), fromX, fromZ, step.x, step.z, metre);
                    if (side) position.set(fromX - step.z * side * stride * .8, position.y, fromZ + step.x * side * stride * .8);
                }
            }
            // round carts and cars, always by the same side so that nobody gets caught between two wheels
            if (stuck.current < 1.6) for (const { x, z, r, cart } of walker.movers) {
                if (cart && cart === on?.id) continue;
                const dx = position.x - x, dz = position.z - z, gap = Math.hypot(dx, dz), room = r + walker.metre * .24;
                if (gap >= room || gap < .001) continue;
                const push = (room - gap) / gap;
                position.x += dx * push + (steering ? 0 : dz * push * .5);
                position.z += dz * push - (steering ? 0 : dx * push * .5);
            }
            stuck.current = !steering && Math.hypot(position.x - fromX, position.z - fromZ) < stride * .3 ? stuck.current + dt : Math.max(0, stuck.current - dt * .6);
            if (hauling) {
                // the wheels must have room as well
                const s = Math.sin(heading.current), c = Math.cos(heading.current), nose = 2.35 * metre, blocked = (x: number, z: number) => !!plan && walled(plan, x, z) || x < zone.bounds[0] || x > zone.bounds[1] || z < zone.bounds[2] || z > zone.bounds[3];
                if (blocked(position.x + s * nose, position.z + c * nose) && !blocked(fromX + s * nose * .5, fromZ + c * nose * .5)) position.set(fromX, position.y, fromZ);
                cartAt.set(on.id, { x: position.x + s * 1.42 * metre, z: position.z + c * 1.42 * metre, facing: heading.current, roll: (cartAt.get(on.id)?.roll ?? 0) + Math.hypot(position.x - fromX, position.z - fromZ) / metre / .468 });
            }
            // nobody runs on the spot against a wall
            const went = Math.hypot(position.x - fromX, position.z - fromZ);
            if (went < stride * .5) g.speed = Math.max(went / Math.max(dt, .001), g.speed - brake * 2, 0);
            const aim = steering ? wanted.current : Math.atan2(step.x, step.z);
            let turn = aim - heading.current;
            turn = wish ? Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * (hauling ? 1.7 : g.speed > FIRST * metre * 1.3 ? 7 : 9))) : 0;
            heading.current += turn;
            g.lean += (THREE.MathUtils.clamp(-turn / Math.max(dt, .001) * g.speed / (SPRINT * near) * .062, -.17, .17) - g.lean) * (1 - Math.exp(-dt * 7));
            g.stride += stride;
            // one footfall for each step of the motion that is played
            const quick = g.speed / metre;
            if (g.stride > (quick > 2.6 ? .62 + quick * .135 : .42 + quick * .2) * metre) {
                g.stride = 0;
                g.side = -g.side;
                const effort = Math.min(1, g.speed / (SPRINT * near)), ground = groundUnder(beat.environment, position.x, position.z);
                sound.step(ground, effort);
                if (hauling) sound.passing('cart', .5);
                tread.current?.(position.x, position.y, position.z, heading.current, g.side, effort, ground);
            }
            if (wish && !useWalkHud.getState().moved) {
                finishLesson('walk');
                useWalkHud.getState().setMoved(true);
            }
        }
        if (!moving) { g.speed = 0; g.lean *= Math.exp(-dt * 7); g.stride = 0; }
        // feet follow kerbs, steps and slopes
        if (footing.current) {
            const ground = groundAt(footing.current, position.x, position.z, position.y);
            if (ground !== null) position.y += (ground - position.y) * (1 - Math.exp(-dt * (ground > position.y ? 13 : 9)));
        }
        g.tilt += (((wish ? Math.max(0, 1 - g.speed / top) : -Math.min(1, g.speed / 8)) * .09) * (moving ? 1 : 0) - g.tilt) * (1 - Math.exp(-dt * 9));
        motion.current.speed = Math.max(g.speed, creep);
        walker.heading = heading.current;
        walker.pace = g.speed / (SPEED * near);

        if (root.current) {
            root.current.position.copy(position);
            root.current.rotation.set(g.tilt, heading.current, g.lean, 'YXZ');
        }
        if (ring.current) {
            ring.current.visible = !!walker.goal;
            if (walker.goal) ring.current.position.set(walker.goal.x, zone.start[1] + .07 * metre, walker.goal.z);
        }
        if (trail.current) {
            const path = trail.current;
            path.count = 0;
            if (walker.goal) {
                let x = position.x, z = position.z, offset = metre * .6;
                const spacing = Math.max(metre * .55, position.distanceTo(walker.goal) / 24);
                for (const [tx, tz] of route.current) {
                    const length = Math.hypot(tx - x, tz - z);
                    while (offset < length && path.count < 28) {
                        const { matrix } = scratch;
                        matrix.makeRotationX(-Math.PI / 2).setPosition(x + (tx - x) * offset / length, zone.start[1] + .07 * metre, z + (tz - z) * offset / length);
                        path.setMatrixAt(path.count++, matrix);
                        offset += spacing;
                    }
                    x = tx;
                    z = tz;
                    offset -= length;
                }
                path.instanceMatrix.needsUpdate = true;
            }
        }

        let nearId: string | null = null;
        let best = NEAR;
        for (const hotspot of beat.hotspots) {
            const gap = Math.hypot(hotspot.position[0] - position.x, hotspot.position[2] - position.z);
            if (gap < best) {
                best = gap;
                nearId = hotspot.id;
            }
        }
        // what the player was sent for or is busy with comes first, then whatever lies closest to hand; with full hands, whoever waits for the thing
        const acts = open || !beat.deeds ? [] : openActs(beat.deeds, state.flags, load), here: FieldPoint = [position.x, position.z];
        const meant = acts.filter(a => actKey(a) === (work.on ?? walker.goalAct));
        const found = actNear(meant, here, arm) ?? actNear(acts, here, load ? arm : Math.min(arm, best));
        if (actKey(found) !== actKey(act)) useDeeds.setState({ near: found });
        // a bench or a fire at hand, unless a person or the story is nearer
        const rest = on || open || found || load || beat.hotspots.some(h => h.id === nearId && Math.hypot(h.position[0] - position.x, h.position[2] - position.z) < metre * 1.6) ? null : pastimeNear(beat.environment, position.x, position.z, metre);
        if (useLeisure.getState().near !== rest) useLeisure.setState({ near: rest });
        useWalkHud.getState().setNear(open || found || rest || on ? null : nearId);
        if (work.on && work.on !== actKey(found)) stopWork(true);
        if (work.on && found) {
            work.done = Math.min(1, work.done + dt / Math.max(.32, found.hold));
            if (work.done === 1) {
                const { carrying: next, flag } = outcome(found);
                stopWork(true);
                sound.cue(flag ? 'discover' : 'tap');
                if (flag) {
                    work.given = { id: found.deed.id, at: clock.elapsedTime };
                    state.addFlags([flag]);
                }
                useDeeds.setState({ carrying: next, near: null, ...(flag && { answer: found.deed }) });
            }
        }
        const { answer } = useDeeds.getState();
        if (answer && clock.elapsedTime - work.given.at > 3.4 + answer.reply.length * .055) useDeeds.setState({ answer: null });
        const hold = grip.current, thing = load && beat.deeds?.find(d => d.id === load)?.carry?.thing;
        const busy = !!work.on, ease = 1 - Math.exp(-dt * 10);
        const idle = on && useSettled.getState().down && on.kind !== 'bench' ? on.kind : null, t = clock.elapsedTime;
        hold.weight += ((thing || busy || idle ? 1 : 0) - hold.weight) * ease;
        hold.left = idle === 'door' || idle === 'pump' ? LOOSE : undefined;
        if (idle && !thing && !busy) {
            // palms over the coals, a hand on the bell chain, on the pump, both on the shafts
            const want = idle === 'fire' ? { half: .13 + Math.max(0, Math.sin(t * .7)) * Math.sin(t * 9) * .02, up: -.2 + Math.sin(t * .9) * .025, ahead: .47 }
                : idle === 'cart' ? { half: .33, up: -.4, ahead: .44 } : idle === 'door' ? { half: .1, up: .13 + Math.sin(t * 13) * .05, ahead: .5 } : { half: .04, up: -.02 + Math.sin(t * 7) * .16, ahead: .5 };
            hold.half += (want.half - hold.half) * ease; hold.up += (want.up - hold.up) * ease; hold.ahead += (want.ahead - hold.ahead) * ease;
        }
        if (thing || busy) {
            const want = thing ? THINGS[thing].grip : { half: .11, up: -.38 + Math.sin(work.done * 22) * .05, ahead: .5 };
            hold.half += (want.half - hold.half) * ease;
            hold.up += (want.up - (thing && busy ? .14 : 0) - hold.up) * ease;
            hold.ahead += (want.ahead + (thing && busy ? .12 : 0) - hold.ahead) * ease;
        }
    });

    return (
        <>
            <HeroCharacter def={def} model={def.id === 'witness' && beat.environment !== 'samarkand-day' ? streets[beat.environment]?.model ?? `witness-${beat.environment}` : def.id} placement={placement} scale={figureScale(def.id, beat.environment)} motion={motion} rootRef={root} nameplate={false} clip={seated ? 'sit' : undefined} grip={grip} load={carrying && <Thing id={carrying} held />} />
            {beat.deeds && <DeedPlaces deeds={beat.deeds} metre={metre} floor={zone.start[1]} />}
            {beat.deeds && <Errands deeds={beat.deeds} metre={metre} floor={zone.start[1]} />}
            {murmurs.length > 0 && <Murmurs murmurs={murmurs} metre={metre} />}
            <StreetLife place={beat.environment} metre={metre} floor={zone.start[1]} />
            <Pastimes place={beat.environment} metre={metre} floor={zone.start[1]} />
            <Traces place={beat.environment} metre={metre} tread={tread} />
            <Company beat={beat} floor={zone.start[1]} metre={metre} />
            <MarkPilot />
            {/* invisible floor that takes clicks and taps: go there */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[(zone.bounds[0] + zone.bounds[1]) / 2, zone.start[1] - .1, (zone.bounds[2] + zone.bounds[3]) / 2]}
                visible={false}
                onClick={(event) => {
                    if (event.delta > 6 || useExperience.getState().activeHotspotId) return;
                    event.stopPropagation();
                    // a click on the ground beside a thing means the thing
                    const { carrying: full } = useDeeds.getState();
                    const act = actNear(openActs(beat.deeds, useExperience.getState().flags, full), [event.point.x, event.point.z], Math.max(2.4, metre * .8));
                    if (act) walkTo(act.at[0], act.at[2], undefined, false, actKey(act)!);
                    else walkTo(event.point.x, event.point.z);
                }}
                onDoubleClick={(event) => {
                    if (useExperience.getState().activeHotspotId) return;
                    event.stopPropagation();
                    walkTo(event.point.x, event.point.z, undefined, true);
                }}
            >
                <planeGeometry args={[zone.bounds[1] - zone.bounds[0] + 8, zone.bounds[3] - zone.bounds[2] + 8]} />
                <meshBasicMaterial />
            </mesh>
            <instancedMesh ref={trail} args={[undefined, undefined, 28]} frustumCulled={false}>
                <circleGeometry args={[metre * .035, 14]} />
                <meshBasicMaterial color="#ffe6b4" transparent opacity={.62} depthWrite={false} toneMapped={false} />
            </instancedMesh>
            <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                <ringGeometry args={[metre * .2, metre * .225, 40]} />
                <meshBasicMaterial color="#ffe6b4" transparent opacity={.8} depthWrite={false} toneMapped={false} />
            </mesh>
        </>
    );
}
