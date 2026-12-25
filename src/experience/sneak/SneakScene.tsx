/* Slipping past patrols: the player walks, creeps and hides, and the guards see by the light they carry. The rules are in `watch` and `night`; this file holds the keys, the lens, the figures and the sounds together. */
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type ComponentType } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, MathUtils, Object3D, PerspectiveCamera, Vector3, type Group, type Mesh, type PointLight, type SpotLight } from 'three';
import { sound, type Ground as Underfoot } from '../audio/sound';
import { calm, jolt, shake } from '../director/shake';
import { Sky, type SkyLook } from '../look/Sky';
import { Sun } from '../look/Sun';
import { Breeze } from '../look/Wood';
import { wear } from '../look/surfaces';
import { Person, type Gait } from '../people/Person';
import type { Grip } from '../people/arms';
import type { ClipName } from '../people/clips';
import { useExperience } from '../store';
import type { SneakBeat, SneakId } from '../types';
import { walkAround } from '../walk/route';
import { softSprite } from '../world/textures';
import { barred, fallBack, letGo, pass, type Night } from './night';
import { FRESH, mark, press, show, StageContext, startStage, stoop, useSneakView, useStage, type Stage } from './stage';
import { clear, SIGHT, solid, wrap, type Guard } from './watch';
import { BeerHall } from './BeerHall';
import { Bend } from './Bend';
import { Bandage, Follower } from './Follower';
import { Liteiny } from './Liteiny';
import { Shaft } from './Shaft';
import { YorkCamp } from './YorkCamp';

interface Watchman { /** Empty when the scene draws him itself. */ model: string; tint?: string; clip?: ClipName }
interface Look {
    sky: SkyLook; haze: string; thick: number;
    moon: { colour: string; power: number }; fill: { sky: string; ground: string; power: number }; air: number; wear: number;
    floor: Underfoot; player: string; guards: Record<string, Watchman>;
    /** Where the lens may stand, in metres, and how far behind the walker. */
    room?: [number, number, number, number]; boom: [back: number, up: number];
    /** Places too narrow for a lens behind him: it stands still while he is there. */
    nook?: { at: [x0: number, x1: number, z0: number, z1: number]; eye: [number, number, number]; aim: [number, number, number]; fov: number; /** Where a guard steps in. */ guard: [number, number] };
    lamp: string;
}

const LOOKS: Record<SneakId, Look> = {
    keller: {
        sky: { top: '#0d1626', horizon: '#26364f', ground: '#14161a', sun: '#c9d8f2', sunAt: [-62, 46, 16], cover: .3, disc: .1, night: true },
        haze: '#141a26', thick: .0016, moon: { colour: '#a9c2f2', power: 5 }, fill: { sky: '#a3afc8', ground: '#4a3a2c', power: 1.25 }, air: .4, wear: .4,
        floor: 'wood', player: 'elser', room: [-11.2, 11.2, -12.6, 16.8], boom: [4.4, 2.75], lamp: '#ffe2ae',
        guards: { watchman: { model: 'pensioner' }, cellarman: { model: 'c-cap-man', tint: '#6d6a5e' } },
    },
    marquee: {
        sky: { top: '#0b1528', horizon: '#2f415f', ground: '#1a221f', sun: '#cfdcf4', sunAt: [-58, 44, -40], cover: .3, disc: 1.3, night: true },
        haze: '#1f2b40', thick: .0045, moon: { colour: '#a9c0ea', power: 1.35 }, fill: { sky: '#7388b2', ground: '#30362f', power: .8 }, air: .62, wear: .6,
        floor: 'grass', player: 'james', boom: [5.4, 3], lamp: '#ffc987',
        // over his shoulder, across the table and out into the camp
        nook: { at: [-3.3, 3.3, -9.62, -5.4], eye: [1.5, 2, -9.4], aim: [-.75, 1.02, -5.6], fov: 62, guard: [-.35, -6.35] },
        guards: { marquee: { model: 'c-musketeer', tint: '#a62a33' }, fire: { model: 'c-musketeer', tint: '#a62a33' }, waggons: { model: 'c-musketeer', tint: '#a62a33' }, pickets: { model: 'c-musketeer', tint: '#a62a33' } },
    },
    smolny: {
        sky: { top: '#10182a', horizon: '#3a4660', ground: '#20242c', sun: '#cfdcf4', sunAt: [48, 40, -52], cover: .62, disc: 1.2, night: true },
        haze: '#2a3347', thick: .0036, moon: { colour: '#a9bfe8', power: 1.3 }, fill: { sky: '#7488b0', ground: '#3d3933', power: .95 }, air: .8, wear: .8,
        floor: 'stone', player: 'lenin-hidden', boom: [5.6, 3], lamp: '#ffcf8f',
        guards: { bridge: { model: 'c-police-armed', tint: '#77716a' }, post: { model: 'c-police-armed', tint: '#77716a' }, riders: { model: '' }, street: { model: 'c-police-armed', tint: '#77716a' } },
    },
};
const WORLDS: Record<SneakId, ComponentType<{ fine: boolean }>> = { keller: BeerHall, marquee: YorkCamp, smolny: Liteiny };

const KEYS: Record<string, [number, number]> = { w: [0, 1], arrowup: [0, 1], s: [0, -1], arrowdown: [0, -1], a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0] };
const STEP = 1 / 30;
const V = new Vector3(), A = new Vector3();

/** How far the lens can go back before something tall is in its way. */
function roomBehind(night: Night, turn: number, back: number, up: number) {
    const { x, z } = night.me, { ground } = night.course;
    for (let i = 3; i <= 14; i++) {
        const far = back * i / 14, px = x - Math.sin(turn) * far, pz = z - Math.cos(turn) * far, high = 1.45 + (up - 1.45) * i / 14;
        for (const b of ground.blocks) if (!b.soft && (b.h > high || b.h > 2.2) && solid({ ...ground, blocks: [b] }, px, pz, .22)) return Math.max(.9, far - back / 14);
    }
    return back;
}

/** A place for the guard to stand and stop him: in front of him, on free ground. */
function confront(night: Night, guard: Guard, gap: number, step?: [number, number]) {
    const { me, course } = night, from = Math.atan2(guard.x - me.x, guard.z - me.z);
    if (step) [guard.x, guard.z] = step;
    else for (const off of [0, .4, -.4, .9, -.9, 1.5, -1.5, 2.2, -2.2, 3.1]) {
        const x = me.x + Math.sin(from + off) * gap, z = me.z + Math.cos(from + off) * gap;
        if (!solid(course.ground, x, z, .3) && clear(course.ground, me.x, me.z, x, z, 1.2)) { guard.x = x; guard.z = z; break; }
    }
    guard.speed = 0; guard.head = 0;
    guard.face = Math.atan2(me.x - guard.x, me.z - guard.z);
    me.face = guard.face + Math.PI; me.low = false; me.speed = 0;
}

/** Reads the keys, moves the night on, and holds the lens. Runs before everything that is drawn. */
function Going({ stage, look, ready }: { stage: Stage; look: Look; ready: boolean }) {
    const { camera, gl } = useThree(), slip = useExperience(s => s.slipAway), addFlags = useExperience(s => s.addFlags);
    const eye = useMemo(() => new Vector3(), []), aim = useMemo(() => new Vector3(), []), keys = useMemo(() => new Set<string>(), []);
    const beat = useRef({ stride: 0, near: 0, side: 0, told: '', way: 0, nook: false, latched: false });
    useEffect(() => {
        const down = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key.toLowerCase(), target = event.target as HTMLElement | null;
            if (useSneakView.getState().caught) return;
            if (key === 'shift') press.hush = true;
            if (key === 'c' && !event.repeat) stoop();
            if (key === 'e' || key === 'enter' && !target?.closest('button, a')) press.work = true;
            if (KEYS[key]) { keys.add(key); event.preventDefault(); }
        };
        const up = (event: KeyboardEvent) => {
            const key = event.key.toLowerCase();
            if (key === 'shift') press.hush = false;
            if (key === 'e' || key === 'enter') press.work = false;
            keys.delete(key);
        };
        const clearAll = () => { keys.clear(); press.hush = press.work = false; };
        let last: { x: number; y: number } | null = null;
        const canvas = gl.domElement;
        const grab = (event: PointerEvent) => { last = { x: event.clientX, y: event.clientY }; };
        const drag = (event: PointerEvent) => {
            if (!last || !event.buttons) { last = null; return; }
            stage.lens.turn -= (event.clientX - last.x) * .006;
            stage.lens.lift = MathUtils.clamp(stage.lens.lift + (event.clientY - last.y) * .005, -.5, .9);
            if (Math.abs(event.clientX - last.x) > 1) stage.lens.own = 0;
            last = { x: event.clientX, y: event.clientY };
        };
        Object.assign(press, { work: false, hush: false, low: false, answer: null, done: 0 });
        window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clearAll);
        canvas.addEventListener('pointerdown', grab); window.addEventListener('pointermove', drag);
        calm();
        return () => {
            window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clearAll);
            canvas.removeEventListener('pointerdown', grab); window.removeEventListener('pointermove', drag);
            calm();
        };
    }, [gl, keys, stage]);

    useFrame((_, delta) => {
        const { night, hands, lens, beat: scene } = stage, { me, course } = night, m = course.metre, dt = Math.min(delta, .1), b = beat.current, view = useSneakView.getState();
        // ── the hands ──
        let kx = 0, kz = 0;
        if (!night.caught && !night.over) for (const key of keys) { kx += KEYS[key][0]; kz += KEYS[key][1]; }
        hands.hush = press.hush; hands.low = press.low; hands.work = press.work;
        // when the picture is cut while he walks, he goes on the way he was going until the keys are let go
        const box = look.nook?.at, inside = !!box && me.x > box[0] && me.x < box[1] && me.z > box[2] && me.z < box[3];
        if (inside !== b.nook && (kx || kz)) b.latched = true;
        b.nook = inside;
        if (!kx && !kz) b.latched = false;
        if (!b.latched) b.way = inside && look.nook ? Math.atan2(look.nook.aim[0] - look.nook.eye[0], look.nook.aim[2] - look.nook.eye[2]) : lens.turn;
        if (kx || kz) {
            stage.path = [];
            const long = Math.hypot(kx, kz), sin = Math.sin(b.way), cos = Math.cos(b.way);
            hands.x = (sin * kz - cos * kx) / long; hands.z = (cos * kz + sin * kx) / long;
        } else {
            while (stage.path.length && Math.hypot(stage.path[0][0] - me.x, stage.path[0][1] - me.z) < .2) stage.path.shift();
            const to = stage.path[0], gap = to ? Math.hypot(to[0] - me.x, to[1] - me.z) : 0;
            hands.x = to ? (to[0] - me.x) / gap : 0; hands.z = to ? (to[1] - me.z) / gap : 0;
        }
        // ── the night ──
        if (ready) for (let left = dt; left > .0005; left -= STEP) for (const event of pass(night, hands, Math.min(STEP, left))) {
            if (event.what === 'stir') { sound.cue('stir'); if (b.told !== 'stir' && view.line !== scene.stir) { b.told = 'stir'; show({ line: { ...scene.stir } }); } }
            else if (event.what === 'lost') { sound.cue('lost'); if (b.told === 'stir') { b.told = 'lost'; show({ line: { ...scene.lost } }); } }
            else if (event.what === 'caught') {
                sound.cue('caught'); jolt(stage.still ? 0 : .25);
                confront(night, event.guard, event.guard.round.light === 'rider' ? 2.7 : 1.7, b.nook ? look.nook?.guard : undefined);
                stage.held = 0; stage.path = []; keys.clear(); press.work = press.hush = false; stoop(false);
                show({ caught: true, times: night.times, line: null });
            } else if (event.what === 'goal') {
                const done = scene.goals.find(g => g.id === event.id);
                sound.cue(night.over ? 'history' : 'discover'); press.work = false; b.told = '';
                show({ line: done?.done ?? null });
            }
        }
        if (night.caught) stage.held += dt;
        const { answer } = press;
        if (answer && night.caught) {
            // he talks his way on, or the picture goes dark and he is back where it was safe
            if (answer.to === 'on') {
                letGo(night); press.answer = null;
                if (answer.flags) addFlags(answer.flags);
                show({ caught: false, line: answer.reply, used: [...view.used, answer.id] });
            } else {
                if (!stage.dark) { show({ dark: true }); if (answer.flags) addFlags(answer.flags); }
                stage.dark += dt;
                if (stage.dark > .6) {
                    fallBack(night); press.answer = null; stage.dark = 0; stage.lens.set = false; lens.turn = course.face;
                    show({ caught: false, dark: false, line: answer.reply, used: [...view.used, answer.id] });
                }
            }
        }
        if (night.over) {
            stage.ended += dt;
            const words = course.goals.length && scene.goals[scene.goals.length - 1].done?.text.length || 0;
            if (stage.ended > 2.2 + Math.min(4.5, words * .045) && !view.over) { show({ over: true }); slip(night.times ? undefined : scene.unseen); }
        }
        const goal = course.goals[night.goal];
        press.done = goal?.work ? night.done / goal.work : 0;
        show({
            goal: night.goal, beside: !!goal?.work && !night.caught && Math.hypot(goal.at[0] - me.x, goal.at[1] - me.z) < (goal.reach ?? 1.25), hush: press.hush, clock: Math.floor(night.clock),
            ...(me.speed > .5 && !view.moved && { moved: true }),
        });
        // ── the sounds ──
        b.stride += me.speed * dt;
        if (b.stride > (me.low ? .5 : hands.hush ? .62 : .8)) { b.stride = 0; sound.step(look.floor, me.low ? 0 : hands.hush ? .08 : .55); }
        let nearest: Guard | null = null, gap = 13;
        for (const g of night.guards) { const d = Math.hypot(g.x - me.x, g.z - me.z); if (g.speed > .1 && d < gap) { gap = d; nearest = g; } }
        if (nearest) { b.near += nearest.speed * dt; if (b.near > .76) { b.near = 0; const f = (1 - gap / 13); if (nearest.round.light === 'rider') sound.hoof(look.floor, f * .6); else sound.step(look.floor, f * .5); } }

        // ── the lens ──
        const follow = (rate: number) => lens.set ? 1 - Math.exp(-dt * rate) : 1;
        lens.own += dt;
        let wide = 50;
        if (night.caught) {
            const g = night.caught, away = Math.atan2(me.x - g.x, me.z - g.z), rider = g.round.light === 'rider', tall = rider ? 2.35 : 1.6;
            // over his shoulder, on the side where there is room
            const side = [1, -1].find(s => clear(course.ground, g.x, g.z, me.x + Math.sin(away) * 1 + Math.cos(away) * .62 * s, me.z + Math.cos(away) * 1 - Math.sin(away) * .62 * s, 1.7)) ?? 1;
            const push = stage.still ? 0 : Math.min(1, stage.held / 9) * .12, back = 1.05 - push;
            eye.set(me.x + Math.sin(away) * back + Math.cos(away) * .62 * side, rider ? 1.5 : 1.66, me.z + Math.cos(away) * back - Math.sin(away) * .62 * side);
            aim.set(g.x, tall - (rider ? .35 : .3), g.z);
            wide = rider ? 44 : 38; lens.set = false; b.side = side;
        } else if (inside && look.nook) {
            eye.set(...look.nook.eye); aim.set(...look.nook.aim); wide = look.nook.fov; lens.set = false; lens.turn = me.face;
        } else {
            const quiet = lens.own > 1.6 && me.speed > .3, off = wrap(me.face - lens.turn);
            // it swings round behind him, but never fights whoever walks towards it
            if (quiet && Math.abs(off) < 2.3) lens.turn += off * (1 - Math.exp(-dt * (kx && !kz ? .22 : .85) * Math.min(1, me.speed / 1.5)));
            const [back, up] = look.boom, low = me.low ? .8 : 1, high = up * low + lens.lift * 2.2, far = roomBehind(night, lens.turn, back * (me.low ? .86 : 1), high);
            b.side += (far - b.side) * (far < b.side ? 1 : follow(2.4));
            if (!lens.set) b.side = far;
            const sin = Math.sin(lens.turn), cos = Math.cos(lens.turn), short = b.side / back;
            V.set(me.x - sin * b.side - cos * .34, MathUtils.lerp(1.75, high, Math.min(1, short)), me.z - cos * b.side + sin * .34);
            if (look.room) { const [l, r, t, bottom] = look.room; V.x = MathUtils.clamp(V.x, l, r); V.z = MathUtils.clamp(V.z, t, bottom); }
            wide = MathUtils.lerp(64, 50, Math.min(1, short));
            A.set(me.x + sin * 1.7 - cos * .2, me.low ? .95 : 1.3, me.z + cos * 1.7 + sin * .2);
            eye.lerp(V, follow(8)); aim.lerp(A, follow(9));
            lens.set = true;
        }
        camera.position.copy(eye).multiplyScalar(m);
        camera.lookAt(V.copy(aim).multiplyScalar(m));
        if (camera instanceof PerspectiveCamera && Math.abs(camera.fov - wide) > .01) { camera.fov = wide; camera.updateProjectionMatrix(); }
        if (!stage.still) shake(camera, dt);
        camera.updateMatrixWorld();
    }, -5);
    return null;
}

function Player({ look }: { look: Look }) {
    const stage = useStage(), root = useRef<Group>(null), gait = useRef<Gait>({ speed: 0 }), low = useRef(0), grip = useRef<Grip>({ weight: 0, half: .11, up: -.34, ahead: .48 });
    useFrame((_, delta) => {
        const { me, working, done } = stage.night, k = 1 - Math.exp(-Math.min(delta, .1) * 9);
        root.current?.position.set(me.x, 0, me.z);
        root.current?.rotation.set(0, me.face, 0);
        gait.current.speed = me.speed;
        low.current += ((me.low ? 1 : 0) - low.current) * k;
        grip.current.weight += ((working ? 1 : 0) - grip.current.weight) * k;
        grip.current.up = -.34 + Math.sin(done * 9) * .04;
    }, -4);
    return <>
        <Person key={look.player} model={look.player} gait={gait} rootRef={root} grip={grip} clip="breathe" />
        <Bend root={root} metre={stage.night.course.metre} pose={() => [low.current, 0]} />
        {look.player === 'lenin-hidden' && <><Bandage root={root} /><Follower model="c-cap-man" tint="#4a4640" /></>}
    </>;
}

/** The lantern in a hand, and the light it throws where he looks. */
function Watcher({ i, look, fine }: { i: number; look: Look; fine: boolean }) {
    const stage = useStage(), { round } = stage.night.guards[i], own = look.guards[round.id], m = stage.night.course.metre;
    const root = useRef<Group>(null), gait = useRef<Gait>({ speed: 0 }), aim = useMemo(() => new Object3D(), []), beam = useRef<SpotLight>(null), glow = useRef<PointLight>(null), flame = useRef<Group>(null);
    const torch = round.light === 'torch', post = round.light === 'post', { long, half } = SIGHT[round.light], tall = round.light === 'rider' ? 1.62 : .98, wide = torch ? .24 : .4;
    const grip = useRef<Grip>({ weight: post ? 0 : .92, half: torch ? .24 : .38, up: torch ? -.3 : -.36, ahead: .34, left: { x: 0, y: 0, z: 0, weight: 0 }, right: { x: 0, y: 0, z: 0, weight: 1 } });
    useFrame(({ clock }) => {
        const g = stage.night.guards[i], way = g.face + g.head, ease = 1 - stage.night.ease * .16, sin = Math.sin(way), cos = Math.cos(way);
        root.current?.position.set(g.x, 0, g.z);
        root.current?.rotation.set(0, g.face, 0);
        gait.current.speed = g.speed;
        const px = g.x + Math.sin(g.face) * .36 - Math.cos(g.face) * wide, pz = g.z + Math.cos(g.face) * .36 + Math.sin(g.face) * wide, held = stage.night.caught === g;
        const flicker = torch ? 1 : .94 + Math.sin(clock.elapsedTime * 9 + i * 2) * .04 + Math.sin(clock.elapsedTime * 23 + i) * .03;
        if (beam.current) {
            beam.current.position.set(px, held ? 1.2 : tall + .12, pz);
            // held up to a face when he has stopped somebody
            aim.position.set(g.x + sin * long * .62, held ? 1.25 : torch ? .35 : 0, g.z + cos * long * .62);
            beam.current.intensity = (torch ? held ? 11 : 150 : post ? 0 : held ? 3 : 44) * ease * flicker * m ** 1.4;
        }
        if (glow.current) { glow.current.position.set(px + sin * (held ? .12 : .5), tall + (held ? .42 : -.1), pz + cos * (held ? .12 : .5)); glow.current.intensity = (torch ? held ? 3.4 : 2.4 : post ? .01 : held ? 3.4 : round.light === 'rider' ? 3 : 6) * ease * flicker * m ** 1.45; }
        if (flame.current) { flame.current.position.set(px, held ? 1.2 : tall, pz); flame.current.rotation.set(held ? -.05 : torch ? .1 : .16, way, 0, 'YXZ'); }
    }, -4);
    return <>
        {own.model && <Person model={own.model} tint={own.tint} gait={gait} rootRef={root} grip={post ? undefined : grip} clip={own.clip ?? 'breathe'} phase={i * 1.7} />}
        <Bend root={root} metre={m} pose={() => [0, stage.night.guards[i].head, stage.night.guards[i].mode === 'seek' ? .12 : 0]} />
        <primitive object={aim} />
        {!post && <spotLight ref={beam} target={aim} color={torch ? '#fff0cc' : look.lamp} distance={long * m * 1.5} angle={torch ? .34 : half + .08} penumbra={torch ? .55 : .8} decay={1.4} castShadow={fine && torch} shadow-mapSize={[1024, 1024]} shadow-bias={-.0012} shadow-camera-near={.4} />}
        {!post && <pointLight ref={glow} color={look.lamp} distance={(torch ? 4 : 5.4) * m} decay={1.45} />}
        {!post && <group ref={flame} scale={torch ? 1 : 1.35}>
            <sprite scale={torch ? .5 : 1.15}><spriteMaterial map={softSprite()} color={torch ? '#fff0cc' : look.lamp} transparent opacity={.6} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite><mesh><sphereGeometry args={[torch ? .035 : .05, 12, 9]} /><meshBasicMaterial color={torch ? '#fff3d6' : '#ffd48a'} toneMapped={false} /></mesh>
            {fine && <Shaft long={torch ? long * .8 : long * .55} half={torch ? .27 : half * .9} colour={torch ? '#fff0cc' : look.lamp} power={torch ? .2 : .17} />}
            <mesh position-y={-.01} rotation-x={torch ? Math.PI / 2 : 0}>{torch ? <cylinderGeometry args={[.026, .03, .2, 10]} /> : <cylinderGeometry args={[.085, .1, .22, 8, 1, true]} />}<meshStandardMaterial color="#2a2622" roughness={.5} metalness={.6} transparent={!torch} opacity={torch ? 1 : .55} /></mesh></group>}
    </>;
}

/** One place to go to, always in sight: a small light over it, and its name, which waits at the edge of the picture when the place is beside or behind the lens. */
function Aim() {
    const stage = useStage(), n = useSneakView(s => s.goal), hidden = useSneakView(s => s.caught || s.over || s.dark || s.beside), gem = useRef<Mesh>(null);
    const goal = stage.night.course.goals[n], { metre } = stage.night.course;
    useFrame(({ clock, camera, size }) => {
        if (gem.current) { gem.current.position.y = 2.15 + (stage.still ? 0 : Math.sin(clock.elapsedTime * 2.2) * .07); gem.current.rotation.y = clock.elapsedTime * 1.4; }
        if (!mark.el || !goal) return;
        A.set(goal.at[0], 2.55, goal.at[1]).multiplyScalar(metre).applyMatrix4(camera.matrixWorldInverse);
        const behind = A.z > -.1, side = Math.sign(A.x || 1);
        V.copy(A).setZ(-Math.max(.1, Math.abs(A.z))).applyMatrix4(camera.projectionMatrix);
        const x = MathUtils.clamp(size.width / 2 * (1 + (behind ? side * 2 : V.x)), 92, size.width - 92), y = MathUtils.clamp(size.height / 2 * (1 - (behind ? .1 : V.y)), 84, size.height * .66);
        mark.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    });
    if (!goal) return null;
    return <group position={[goal.at[0], 0, goal.at[1]]} visible={!hidden}>
        <mesh ref={gem} position-y={2.15} renderOrder={5}><octahedronGeometry args={[.11, 0]} /><meshBasicMaterial color="#ffd98a" toneMapped={false} depthTest={false} transparent opacity={.95} fog={false} /></mesh>
    </group>;
}

/** Bare ground takes clicks: go there, round whatever is in the way. */
function Floor() {
    const stage = useStage(), { ground, metre } = stage.night.course, [l, r, t, b] = ground.bounds;
    return <mesh rotation-x={-Math.PI / 2} position={[(l + r) / 2, .02, (t + b) / 2]} visible={false} onClick={event => {
        if (event.delta > 6 || stage.night.caught) return;
        const { me } = stage.night, x = event.point.x / metre, z = event.point.z / metre;
        stage.path = walkAround({ player: '', start: [0, 0, 0], bounds: ground.bounds }, [me.x, me.z], [x, z], .3, (px, pz) => barred(stage.night, px, pz)) ?? [];
    }}><planeGeometry args={[r - l, b - t]} /><meshBasicMaterial /></mesh>;
}

export default function SneakScene({ beat, ready, fine }: { beat: SneakBeat; ready: boolean; fine: boolean }) {
    // the words may change with the language; the night goes on
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const stage = useMemo(() => startStage(beat), [beat.id]), look = LOOKS[beat.course], World = WORLDS[beat.course], { metre } = stage.night.course;
    stage.beat = beat;
    useLayoutEffect(() => { wear.value = look.wear; useSneakView.setState(FRESH); }, [look, stage]);
    return <StageContext.Provider value={stage}>
        <Going stage={stage} look={look} ready={ready} />
        <Breeze />
        <fogExp2 attach="fog" args={[look.haze, look.thick]} />
        <Sky look={look.sky} fine={fine} light={look.air} />
        {look.moon.power > 0 && <Sun from={look.sky.sunAt} colour={look.moon.colour} intensity={look.moon.power} shadow={fine} open={beat.course !== 'keller'} />}
        <hemisphereLight args={[look.fill.sky, look.fill.ground, look.fill.power]} />
        <Suspense fallback={null}>
            <World fine={fine} />
            <group scale={metre}>
                <Player look={look} />
                {stage.night.guards.map((g, i) => <Watcher key={g.round.id} i={i} look={look} fine={fine} />)}
                <Aim />
                <Floor />
            </group>
        </Suspense>
    </StageContext.Provider>;
}
