/* The player's commander on the field: behind his line while the battle is watched from the hill, under W A S D once the player joins his men. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SADDLE } from '../people/casting';
import type { ClipName } from '../people/clips';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { Person } from '../people/Person';
import { groundOf, sound } from '../audio/sound';
import { finishLesson } from '../tutorial';
import { jolt } from '../director/shake';
import { subjects } from '../look/subjects';
import { LENS_ROOM, lensRoom } from '../look/foliage';
import { softSprite } from '../world/textures';
import type { EnvironmentId } from '../types';
import { companies, isModernEra, TENDED, useBattleHud, usesFirearms, type BattleState } from './battleSim';
import { Colours, type Stand } from './Colours';
import { captain, commanderOf, shut, standTo, towardsFoe } from './leadership';
import { FIELD_METRE } from './scale';
import { clothOf, handOf } from './uniform';

const KEYS: Record<string, [number, number]> = {
    w: [0, 1], arrowup: [0, 1], s: [0, -1], arrowdown: [0, -1],
    a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0],
};
/** Scene units a second: at ease, and with Shift held. */
const PACE = { foot: [6.6, 11.6], horse: [10.5, 20] } as const;
const EDGE = 100;
const MOUNTED_OR_FOOT: ClipName[] = ['ride', 'ride-charge', 'breathe', 'walk', 'run'];
const PACES: ClipName[] = ['walk', 'trot', 'run', 'rear'];
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const ahead = new THREE.Vector3();
const led = () => undefined;

/** Who holds the colours beside him: on a horse when he rides, otherwise a man without a rifle. */
function bearerOf(sim: BattleState, mounted: boolean): string {
    const { id } = sim.config;
    if (mounted) return isModernEra(sim.config) ? 'officer-1914' : !usesFirearms(sim.config) ? 'timurid-rider' : id === 'antietam' || id === 'gettysburg' ? 'civilwar-rider' : 'hussar';
    return id === 'mars' ? 'spacesuit' : isModernEra(sim.config) ? handOf(sim.config) : 'guard-1793';
}

/** The colours that ride with the commander, so that he is found at a glance. */
function Standard({ sim, color, elevation }: { sim: BattleState; color: string; elevation: (x: number, z: number) => number }) {
    const mounted = !!commanderOf(sim.config).horse;
    const man = useRef<Live[] | null>(null), beast = useRef<Live[] | null>(null);
    const stand = useMemo<Stand>(() => ({ x: 0, y: -60, z: 0, heading: 0, lean: 0, hidden: true }), []);
    const own = useRef({ x: 0, z: 0, heading: 0, pace: 0, set: false });
    const rider = useMemo<Member[]>(() => [{ kind: bearerOf(sim, mounted), position: [0, -60, 0], clip: mounted ? 'ride' : 'breathe', tint: sim.config.id === 'mars' ? undefined : !mounted && isModernEra(sim.config) ? clothOf(sim.config, 'player') : sim.config.player.color }], [sim, mounted]);
    const horse = useMemo<Member[]>(() => mounted ? [{ kind: 'horse', position: [0, -60, 0], clip: 'idle' }] : [], [mounted]);
    useFrame(({ clock }, delta) => {
        const him = man.current?.[0], s = own.current;
        if (!him || captain.sim !== sim) return;
        const dt = Math.min(delta, .1), sin = Math.sin(captain.heading), cos = Math.cos(captain.heading), beside = mounted ? 4.2 : 2.7, back = mounted ? 1.2 : .7;
        // he keeps at the left hand of the commander, on open ground
        let x = captain.x + cos * beside - sin * back, z = captain.z - sin * beside - cos * back;
        if (shut(x, z)) { x = captain.x - cos * beside - sin * back; z = captain.z + sin * beside - cos * back; }
        const dx = x - s.x, dz = z - s.z, gap = Math.hypot(dx, dz);
        if (!s.set || gap > 24) { s.x = x; s.z = z; s.heading = captain.heading; s.pace = 0; s.set = true; }
        else {
            const v = gap < .4 ? 0 : Math.min(gap * 2.2, 22);
            s.x += dx / (gap || 1) * v * dt; s.z += dz / (gap || 1) * v * dt;
            s.pace += (v / FIELD_METRE - s.pace) * (1 - Math.exp(-dt * 6));
            const turn = angle((s.pace > .8 ? Math.atan2(dx, dz) : captain.heading) - s.heading);
            s.heading += turn * (1 - Math.exp(-dt * 5));
        }
        const now = clock.elapsedTime, y = elevation(s.x, s.z), mount = beast.current?.[0], fast = s.pace;
        if (mount) {
            const clip: ClipName = fast > 4 ? 'run' : fast > 1.7 ? 'trot' : fast > .3 ? 'walk' : 'idle';
            if (mount.clip !== clip) mount.since = now;
            Object.assign(mount, { x: s.x, y, z: s.z, facing: s.heading, clip, rate: 1 });
        }
        const clip: ClipName = mounted ? fast > 4 ? 'ride-charge' : 'ride' : fast > 2.2 ? 'run' : fast > .25 ? 'walk' : 'breathe';
        if (him.clip !== clip) him.since = now;
        Object.assign(him, { x: s.x, y: y + (mounted ? SADDLE.horse * FIELD_METRE : 0), z: s.z, facing: s.heading, clip, rate: 1 });
        const hand = .36 * FIELD_METRE, fore = .24 * FIELD_METRE;
        stand.x = s.x - Math.cos(s.heading) * hand + Math.sin(s.heading) * fore; stand.z = s.z + Math.sin(s.heading) * hand + Math.cos(s.heading) * fore;
        stand.y = y + (mounted ? .85 * FIELD_METRE : 0);
        stand.heading = s.heading; stand.lean = Math.min(.14, fast * .03); stand.hidden = false;
    });
    return <>
        <Crowd members={rider} metre={FIELD_METRE} clips={MOUNTED_OR_FOOT} live={man} drive={led} />
        {mounted && <Crowd members={horse} metre={FIELD_METRE} clips={PACES} live={beast} drive={led} />}
        <Colours sim={sim} side="player" color={color} lane={0} stand={stand} />
    </>;
}

export function Commander({ sim, environment, elevation, color }: { sim: BattleState; environment: EnvironmentId; elevation: (x: number, z: number) => number; color: string }) {
    const who = commanderOf(sim.config), { horse } = who;
    const crowd = who.model.startsWith('c-');
    const root = useRef<THREE.Group>(null), ring = useRef<THREE.Mesh>(null);
    const gait = useRef({ speed: 0 });
    const mount = useRef<Live[] | null>(null), rider = useRef<Live[] | null>(null);
    const [riding, setRiding] = useState<ClipName>('ride');
    const ground = useBattleHud(s => s.ground);
    const held = useRef(new Set<string>()), sprint = useRef(false);
    const groups = useMemo<{ x: number; z: number; count: number }[]>(() => [], []);
    const body = useRef({ stride: 0, tilt: 0, phase: 0, rear: 9, hurt: 0, whiz: 0, carried: -Infinity, seen: false, sent: 0, stuck: 0, search: .7 });
    const figure = useMemo<Member[]>(() => crowd ? [{ kind: who.model.slice(2), position: [0, -60, 0], tint: who.tint, clip: horse ? 'ride' : 'breathe' }] : [], [crowd, who, horse]);
    const steed = useMemo<Member[]>(() => horse ? [{ kind: horse, position: [0, -60, 0], clip: 'idle', size: 1.04 }] : [], [horse]);

    useEffect(() => {
        const { at } = sim.deployment!.player, heading = sim.units.find(u => u.side === 'player')?.heading ?? Math.PI;
        Object.assign(captain, { sim, heading, speed: 0, mounted: !!horse, since: 0, plan: null, x: at[0] - Math.sin(heading) * 13 + Math.cos(heading) * 4, z: at[1] - Math.cos(heading) * 13 - Math.sin(heading) * 4 });
        body.current.carried = sim.carriedAt;
        return () => { if (captain.sim === sim) captain.sim = captain.plan = null; };
    }, [sim, horse]);

    useEffect(() => {
        if (!ground) return;
        const keys = held.current, group = root.current;
        const down = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key.toLowerCase();
            if (key === 'shift') sprint.current = true;
            if (!KEYS[key]) return;
            keys.add(key);
            event.preventDefault();
        };
        const up = (event: KeyboardEvent) => {
            if (event.key === 'Shift') sprint.current = false;
            keys.delete(event.key.toLowerCase());
        };
        const clear = () => { keys.clear(); sprint.current = false; };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        window.addEventListener('blur', clear);
        if (group) subjects.add(group);
        lensRoom.value = FIELD_METRE * 2.4;
        return () => {
            clear();
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
            window.removeEventListener('blur', clear);
            if (group) subjects.delete(group);
            lensRoom.value = LENS_ROOM;
        };
    }, [ground]);

    useFrame(({ camera, clock }, delta) => {
        const dt = Math.min(delta, .1), hud = useBattleHud.getState(), b = body.current, me = sim.leader;
        const still = hud.paused && !sim.outcome || hud.intro;
        if (hud.ground && (sim.outcome || !me)) {
            // carried to the rear, or the day is decided: the view goes back up the hill
            useBattleHud.setState({ ground: false, manualView: false, follow: -1, hurt: 0, tended: sim.outcome ? 0 : TENDED });
            if (!sim.outcome) sound.cue('stinger');
        }
        captain.since += delta;
        const tended = TENDED - (sim.time - sim.carriedAt), wounded = tended > 0;
        if (me && Math.abs(me.hurt - b.sent) > .03 || me && me.follow !== hud.follow) { b.sent = me.hurt; useBattleHud.setState({ hurt: me.hurt, follow: me.follow }); }
        if (Math.ceil(Math.max(0, tended)) !== hud.tended && !hud.ground) useBattleHud.setState({ tended: Math.ceil(Math.max(0, tended)) });

        // ── where to ──
        const [easy, fast] = PACE[horse ? 'horse' : 'foot'];
        let want: number | null = null, look: number | null = null, top: number = easy;
        if (!still && me) {
            let kx = 0, kz = 0;
            if (sim.gunner < 0) for (const key of held.current) { kx += KEYS[key][0]; kz += KEYS[key][1]; }
            if (sim.gunner >= 0) want = null;
            else if (kx || kz) {
                camera.getWorldDirection(ahead);
                want = Math.atan2(ahead.x * kz - ahead.z * kx, ahead.z * kz + ahead.x * kx);
                if (sprint.current) top = fast;
                finishLesson('field');
                captain.goal = null;
                captain.bound = -1;
            } else if (captain.goal) {
                const dx = captain.goal.x - captain.x, dz = captain.goal.z - captain.z, gap = Math.hypot(dx, dz);
                if (gap < (horse ? 3 : 1.4) || captain.since > 1 && b.stuck > 1.2) { captain.goal = null; b.stuck = 0; standTo(true); }
                else if (captain.bound >= 0 && standTo()) want = null;
                else { want = Math.atan2(dx, dz); top = Math.min(gap > 24 ? fast : easy, gap * 2.4 + 1); b.stuck = captain.speed < 1 ? b.stuck + dt : 0; }
                finishLesson('field');
            }
        } else if (!still && !sim.outcome) {
            // nobody steers him: he keeps close behind the company in the middle of his line, and watches the enemy
            const line = companies(sim, groups).filter(c => c.count);
            if (line.length) {
                const x = line.reduce((n, c) => n + c.x, 0) / line.length, z = line.reduce((n, c) => n + c.z, 0) / line.length;
                const mid = line.reduce((best, c) => Math.hypot(c.x - x, c.z - z) < Math.hypot(best.x - x, best.z - z) ? c : best);
                const face = sim.units[0].heading, back = wounded ? 34 : 11;
                const dx = mid.x - Math.sin(face) * back + Math.cos(face) * 3 - captain.x, dz = mid.z - Math.cos(face) * back - Math.sin(face) * 3 - captain.z, gap = Math.hypot(dx, dz);
                if (gap > 8 || captain.speed > .5 && gap > 2.5) { want = Math.atan2(dx, dz); top = Math.min(easy * .8, gap); }
                else look = towardsFoe(sim);
            }
        }

        // ── legs and hooves: a horse only goes where it looks, and turns wide when it is fast ──
        let speed = captain.speed;
        const off = want === null ? look === null ? 0 : angle(look - captain.heading) * .5 : angle(want - captain.heading);
        const aim = want === null ? 0 : top * Math.max(horse ? .28 : .2, Math.cos(Math.min(Math.abs(off) * (horse ? .8 : 1), 1.45)));
        const pick = (horse ? 15 : 30) * dt, brake = (horse ? 20 : 46) * dt;
        speed = speed < aim ? Math.min(aim, speed + pick) : Math.max(aim, speed - brake);
        if (b.rear < 1.7 || still) speed = still ? 0 : Math.min(speed, 1);
        const swing = horse ? THREE.MathUtils.lerp(2.9, 1.35, Math.min(1, speed / fast)) : 9;
        const turned = horse ? THREE.MathUtils.clamp(off, -swing * dt, swing * dt) * (still ? 0 : 1) : off * (1 - Math.exp(-dt * swing)) * (still ? 0 : 1);
        captain.heading = angle(captain.heading + turned);
        if (speed > .02) {
            const nx = THREE.MathUtils.clamp(captain.x + Math.sin(captain.heading) * speed * dt, -EDGE, EDGE), nz = THREE.MathUtils.clamp(captain.z + Math.cos(captain.heading) * speed * dt, -EDGE, EDGE);
            const step = (x: number, z: number) => {
                const y = elevation(x, z);
                if (y - captain.y > Math.max(.9, speed * dt * 1.6) || shut(x, z) && !shut(captain.x, captain.z)) return false;
                captain.x = x; captain.z = z;
                return true;
            };
            if (!step(nx, nz) && !step(nx, captain.z) && !step(captain.x, nz)) speed = Math.min(speed, 1.5);
            b.stride += speed * dt;
            const metres = b.stride / FIELD_METRE;
            if (metres > (horse ? speed > 12 ? 1.5 : 1 : speed > 8 ? 1.3 : .85)) {
                b.stride = 0;
                if (me) sound.step(groundOf(environment), Math.min(1, speed / fast) * (horse ? 1.25 : 1), horse ? 'hoof' : 'foot');
            }
        }
        captain.speed = speed;
        captain.y = elevation(captain.x, captain.z);
        if (me) { me.x = captain.x; me.z = captain.z; me.heading = captain.heading; }

        // ── danger is felt before it strikes ──
        if (me && !still) {
            b.whiz -= dt * (me.danger * 6 + (sim.fx.shots ? .25 : 0));
            if (b.whiz < 0) {
                b.whiz = .5 + Math.random();
                const a = Math.random() * 6.28, far = 1.5 + Math.random() * 4;
                sim.impacts.push({ x: captain.x + Math.sin(a) * far, z: captain.z + Math.cos(a) * far, t: 0, big: false });
                sound.whiz(sim.config.era, Math.random() * 2 - 1);
            }
            // where the lines have not met yet the first shells and shafts already search the ground ahead
            b.search -= dt;
            if (b.search < 0) {
                b.search = .9 + Math.random() * 1.1;
                const a = captain.heading + (Math.random() - .5) * 1.7, far = 13 + Math.random() * 17, guns = usesFirearms(sim.config);
                for (let i = 0; i < (guns ? 1 : 7); i++) {
                    const x = captain.x + Math.sin(a) * far + (i ? (Math.random() - .5) * 9 : 0), z = captain.z + Math.cos(a) * far + (i ? (Math.random() - .5) * 9 : 0);
                    sim.impacts.push({ x, z, t: 0, big: guns });
                }
                if (guns) sim.fx.booms++;
            }
            if (me.hurt > b.hurt + .13) { jolt(.22 + me.hurt * .2); b.hurt = me.hurt; sound.thud(); if (horse && speed < 3 && b.rear > 6) b.rear = 0; }
            b.hurt = Math.min(b.hurt, me.hurt);
        } else b.hurt = 0;
        b.rear += dt;

        // ── the figure ──
        b.tilt += ((horse ? -turned / Math.max(dt, .001) * speed * .006 : 0) - b.tilt) * (1 - Math.exp(-dt * 6));
        const metres = speed / FIELD_METRE, now = clock.elapsedTime;
        const y = captain.y + (horse ? SADDLE[horse] * FIELD_METRE * 1.04 : 0);
        gait.current.speed = horse ? 0 : speed;
        const beast = mount.current?.[0];
        const rearing = b.rear < 1.7;
        const wantRide: ClipName = metres > 4 ? 'ride-charge' : 'ride';
        if (beast) {
            const clip: ClipName = rearing ? 'rear' : metres > 4 ? 'run' : metres > 1.7 ? 'trot' : metres > .15 ? 'walk' : 'idle';
            const rate = clip === 'run' ? metres / 6 : clip === 'trot' ? metres / 2.74 : clip === 'walk' ? Math.max(.6, metres / .96) : 1;
            if (beast.clip !== clip) b.phase = 0;
            b.phase += dt * rate;
            Object.assign(beast, { x: captain.x, y: captain.y, z: captain.z, facing: captain.heading, clip, rate: 1, since: now - b.phase });
        }
        const up = rearing && horse ? Math.sin(Math.min(1, b.rear / 1.7) * Math.PI) : 0;
        const man = rider.current?.[0];
        if (man) {
            const clip: ClipName = horse ? wantRide : metres > 2.2 ? 'run' : metres > .15 ? 'walk' : 'breathe';
            const rate = horse ? metres > .15 ? 1 : .35 : clip === 'run' ? metres / 2.85 : clip === 'walk' ? metres / 1.1 : 1;
            Object.assign(man, { x: captain.x, y: y + up * .5, z: captain.z, facing: captain.heading, clip, rate: 1, since: man.since + dt * (1 - rate), pitch: -up * .35 });
        }
        if (root.current) {
            root.current.position.set(captain.x - Math.sin(captain.heading) * up * .5, y + up * .55, captain.z - Math.cos(captain.heading) * up * .5);
            root.current.rotation.set(-up * .5, captain.heading, b.tilt, 'YXZ');
        }
        if (horse && !crowd && riding !== wantRide) setRiding(wantRide);
        if (ring.current) {
            ring.current.visible = !hud.ground && !hud.intro && !sim.outcome;
            ring.current.position.set(captain.x, captain.y + .3, captain.z);
            ring.current.scale.setScalar(1 + Math.sin(now * 2.2) * .06);
        }
    });

    return <>
        <Standard sim={sim} color={color} elevation={elevation} />
        <group ref={root}>
            {!crowd && <Person model={who.model} metre={FIELD_METRE * 1.04} clip={horse ? riding : 'breathe'} gait={horse ? undefined : gait} />}
            {!horse && <mesh rotation-x={-Math.PI / 2} position-y={.06} renderOrder={1}>
                <planeGeometry args={[2.4, 2]} />
                <meshBasicMaterial map={softSprite()} color="#161521" transparent opacity={.5} depthWrite={false} />
            </mesh>}
        </group>
        {crowd && <Crowd members={figure} metre={FIELD_METRE * 1.04} clips={MOUNTED_OR_FOOT} live={rider} drive={led} />}
        {horse && <Crowd members={steed} metre={FIELD_METRE} clips={PACES} live={mount} drive={led} />}
        <mesh ref={ring} rotation-x={-Math.PI / 2} visible={false} renderOrder={2}>
            <ringGeometry args={[horse ? 2.7 : 1.8, horse ? 3.1 : 2.15, 40]} />
            <meshBasicMaterial color="#ffe08a" transparent opacity={.9} depthWrite={false} toneMapped={false} />
        </mesh>
    </>;
}
