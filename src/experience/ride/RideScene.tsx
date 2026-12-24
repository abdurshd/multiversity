/* A ride: the player steers from behind. The rules are in `drive`, the roads in `courses`; this file holds the reins, the lens and the sounds together. */
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type ComponentType } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { sound } from '../audio/sound';
import { calm, jolt, shake } from '../director/shake';
import { Sky, type SkyLook } from '../look/Sky';
import { Sun } from '../look/Sun';
import { Breeze } from '../look/Wood';
import { wear } from '../look/surfaces';
import { useExperience } from '../store';
import type { RideBeat, RideId } from '../types';
import { takeReins } from './controls';
import { drive } from './drive';
import { RunContext, startRun, useRideView, type Run } from './run';
import { Marne } from './Marne';
import { Mars } from './Mars';
import { Steppe } from './Steppe';
import { smooth } from './track';

interface Light {
    sky: SkyLook;
    haze: string;
    /** How thick the air is, and how thick it has become at the goal. */
    thick: [number, number];
    sun: { colour: string; power: number };
    fill: { sky: string; ground: string; power: number };
    /** Light that comes from the sky itself. */
    air: number;
    wear: number;
}

const LIGHTS: Record<RideId, Light> = {
    steppe: {
        sky: { top: '#5d7da6', horizon: '#f0cfae', ground: '#dfe6ee', sun: '#ffd9a8', sunAt: [-74, 21, 66], cover: .46, disc: 1.3 },
        haze: '#ddd0c8', thick: [.0011, .0011], sun: { colour: '#ffd2a0', power: 3.3 }, fill: { sky: '#a9c3e6', ground: '#dfe6f0', power: .42 }, air: .72, wear: .7,
    },
    marne: {
        sky: { top: '#0c1628', horizon: '#33435c', ground: '#1c2430', sun: '#c9d8f2', sunAt: [-52, 50, -46], cover: .36, disc: 1.4, night: true },
        haze: '#25324a', thick: [.0036, .0036], sun: { colour: '#b4caf0', power: 2.5 }, fill: { sky: '#5b739d', ground: '#2a3240', power: 1 }, air: 1.25, wear: .8,
    },
    mars: {
        sky: { top: '#8d6a55', horizon: '#dda57a', ground: '#9a5b3a', sun: '#fff0dc', sunAt: [66, 34, 60], cover: .15, disc: .9 },
        haze: '#c08a63', thick: [.0021, .0085], sun: { colour: '#ffe2c2', power: 3 }, fill: { sky: '#d9a57f', ground: '#8a4c2e', power: .4 }, air: .62, wear: .4,
    },
};

const WORLDS: Record<RideId, ComponentType> = { steppe: Steppe, marne: Marne, mars: Mars };

const STEP = 1 / 60, SHAKE = { cart: .6, stone: .6, ice: .5, reeds: .06, drift: .12, shy: .34 };

/** Moves the ride on and shows it: runs before everything that is drawn. */
function Ride({ run, ready }: { run: Run; ready: boolean }) {
    const { camera, gl } = useThree(), arrive = useExperience(s => s.arrive);
    const hands = useMemo(() => ({ read: () => ({ steer: 0, gas: 0 }), release: () => { } }) as ReturnType<typeof takeReins>, []);
    const lens = useRef({ swing: 1, turn: 0, up: 0, roll: 0, near: 0, side: 1, set: false, shown: -1, told: false, hoof: 0 });
    const eye = useMemo(() => new Vector3(), []), aim = useMemo(() => new Vector3(), []);
    useEffect(() => {
        const reins = takeReins(gl.domElement);
        Object.assign(hands, reins);
        calm();
        return () => { reins.release(); calm(); sound.motor(null); sound.wind(0); };
    }, [gl, hands]);
    useFrame((state, delta) => {
        const { going: go, track, course } = run, { mount, metre } = course, l = lens.current, dt = Math.min(delta, .1);
        run.blows = [];
        if (ready) {
            const reins = hands.read();
            run.clock += dt;
            for (let left = dt; left > .0005; left -= STEP) run.blows.push(...drive(go, reins, Math.min(STEP, left), track, mount, course.things));
            const view = useRideView.getState(), done = Math.floor(go.done * 200) / 200;
            if (done !== view.done || (reins.steer && !view.steered)) useRideView.setState({ done, steered: view.steered || reins.steer !== 0 });
        }
        const pace = go.speed / mount.top;
        for (const hit of run.blows) {
            sound.bump(hit.blow, hit.force);
            if (!run.still) jolt(SHAKE[hit.blow] * (.4 + hit.force * .6));
            for (let i = 0; i < (hit.blow === 'shy' ? 6 : 16); i++) {
                const a = run.random() * 6.28, r = .3 + run.random() * .8, fast = hit.force * 2.6;
                run.puff({ x: hit.x + Math.cos(a) * r, y: track.ground(hit.x, hit.z) + .1 + run.random() * .4, z: hit.z + Math.sin(a) * r, vx: Math.cos(a) * fast + Math.sin(go.way) * go.speed * .5, vy: .8 + run.random() * 2.6 * (.4 + hit.force), vz: Math.sin(a) * fast + Math.cos(go.way) * go.speed * .5, size: .22, grow: 1.5, life: .7 + run.random() * .6, dense: .4, light: hit.blow === 'ice' ? .75 : 1 });
            }
        }
        // sounds of the way
        if (run.id === 'steppe') {
            sound.wind(go.over ? .25 : .2 + pace * .5);
            const beat = Math.floor(go.gone / (go.speed > 5 ? 1.05 : .62));
            if (beat !== l.hoof && go.speed > .5 && !go.air) { l.hoof = beat; if (beat % 4 !== 3 || go.speed < 5) sound.hoof(track.bed(go.x, go.z) > .5 ? 'ice' : 'snow', pace); }
        } else {
            sound.motor(run.id === 'marne' ? 'cab' : 'rover', go.over ? .06 : Math.min(1, pace * .9 + Math.abs(go.steer) * .06));
            sound.wind(run.id === 'mars' ? .3 + go.done * .5 : pace * .25);
        }
        if (go.over && !l.told && go.rest > 1.5) { l.told = true; arrive(go.time <= course.par ? 'early' : 'late'); }

        // the lens: behind the mount, a little late in everything
        const follow = (rate: number) => l.set ? 1 - Math.exp(-dt * rate) : 1, [back, up, ahead] = course.boom;
        l.turn += Math.atan2(Math.sin(go.head * .55 + go.way * .45 - l.turn), Math.cos(go.head * .55 + go.way * .45 - l.turn)) * follow(3.4);
        // it opens on the mount from the front and swings round behind it; at the goal it comes round again
        const opening = run.still || !ready || l.swing === 0 ? 0 : 1 - smooth(run.clock, .4, 3.4);
        if (ready && opening === 0) l.swing = 0;
        l.side += ((go.over ? smooth(go.rest, .3, 5) : 0) - l.side) * follow(1.6);
        const angle = l.turn + Math.PI + opening * 2.2 + l.side * .82, far = back * (1 - opening * .12 + l.side * .22 + (run.still ? 0 : pace * .1)), high = up * (1 - opening * .42 - l.side * .24);
        const z = go.z + Math.cos(angle) * far, room = course.room ?? Infinity, x = MathUtils.clamp(go.x + Math.sin(angle) * far, track.x(z) - room, track.x(z) + room);
        l.up += (go.y - l.up) * follow(go.air ? 3 : 7);
        eye.set(x, Math.max(l.up + high, track.ground(x, z) + .75), z);
        const look = ahead * (1 - opening * .92) * (1 - l.side * .3);
        aim.set(go.x + Math.sin(l.turn - go.steer * .12) * look, l.up + 1.25 + opening * .1 + (track.y(go.z + look) - track.y(go.z)) * .55 * (1 - opening), go.z + Math.cos(l.turn - go.steer * .12) * look);
        camera.position.copy(eye).multiplyScalar(metre);
        camera.lookAt(aim.multiplyScalar(metre));
        l.roll += ((run.still ? 0 : -go.steer * pace * .035 + go.lean * .12) - l.roll) * follow(4);
        camera.rotateZ(l.roll * (1 - l.side));
        if (camera instanceof PerspectiveCamera) {
            const wide = run.still ? 58 : 54 + smooth(pace, .35, 1) * 11 - l.side * 9 - opening * 6;
            if (Math.abs(camera.fov - wide) > .01) { camera.fov = MathUtils.lerp(camera.fov, wide, l.set ? follow(3) : 1); camera.updateProjectionMatrix(); }
        }
        if (!run.still) shake(camera, dt);
        camera.updateMatrixWorld();
        l.set = true;
        const fog = state.scene.fog;
        if (fog && 'density' in fog) { const [a, b] = LIGHTS[run.id].thick; fog.density = a === b ? a : MathUtils.lerp(a, b, smooth(go.done, .3, .6) - smooth(go.done, .78, .95) * .45); }
    }, -5);
    return null;
}

export default function RideScene({ beat, ready, fine }: { beat: RideBeat; ready: boolean; fine: boolean }) {
    const run = useMemo(() => startRun(beat.course), [beat.course]), light = LIGHTS[beat.course], World = WORLDS[beat.course];
    useLayoutEffect(() => { wear.value = light.wear; useRideView.setState({ done: 0, steered: false }); }, [light, run]);
    return <RunContext.Provider value={run}>
        <Ride run={run} ready={ready} />
        <Breeze />
        <fogExp2 attach="fog" args={[light.haze, light.thick[0]]} />
        <Sky look={light.sky} fine={fine} light={light.air} />
        <Sun from={light.sky.sunAt} colour={light.sun.colour} intensity={light.sun.power} shadow={fine} open={!light.sky.night} />
        <hemisphereLight args={[light.fill.sky, light.fill.ground, light.fill.power]} />
        <Suspense fallback={null}>
            <group scale={run.course.metre}><World /></group>
        </Suspense>
    </RunContext.Provider>;
}
