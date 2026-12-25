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
import { Airlift } from './Airlift';
import { Argonne, Champagne } from './Coach';
import { takeReins } from './controls';
import { arrivesWell } from './courses';
import { Delaware } from './Delaware';
import { Flour } from './Flour';
import { drive, type Blow } from './drive';
import { RunContext, startRun, useRideView, type Run } from './run';
import { Marne } from './Marne';
import { Mars } from './Mars';
import { Lagos } from './Lagos';
import { Omaha } from './Omaha';
import { Steppe } from './Steppe';
import { Troika } from './Troika';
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
        sky: { top: '#13213a', horizon: '#455874', ground: '#1c2430', sun: '#c9d8f2', sunAt: [-52, 50, -46], cover: .36, disc: 1.4, night: true },
        haze: '#31425e', thick: [.0029, .0029], sun: { colour: '#c3d6f6', power: 4.6 }, fill: { sky: '#7f98c4', ground: '#4a4d52', power: 1.7 }, air: 1.7, wear: .8,
    },
    mars: {
        sky: { top: '#8d6a55', horizon: '#dda57a', ground: '#9a5b3a', sun: '#fff0dc', sunAt: [66, 34, 60], cover: .15, disc: .9 },
        haze: '#c08a63', thick: [.0021, .0085], sun: { colour: '#ffe2c2', power: 3 }, fill: { sky: '#d9a57f', ground: '#8a4c2e', power: .4 }, air: .62, wear: .4,
    },
    // a bright morning above the cloud; the weather below it is made by `Airlift`
    airlift: {
        sky: { top: '#4f7fb4', horizon: '#dbe5ea', ground: '#c9d2d6', sun: '#fff1d6', sunAt: [-58, 40, -26], cover: .22, disc: .9 },
        haze: '#d3dbe0', thick: [.0009, .0009], sun: { colour: '#fff0d8', power: 3.4 }, fill: { sky: '#cddbe8', ground: '#a9a89c', power: .55 }, air: .85, wear: .75,
    },
    // half past six under low cloud, with the sun somewhere behind it
    omaha: {
        sky: { top: '#6f7d88', horizon: '#bcc3c4', ground: '#59666a', sun: '#e9dcc4', sunAt: [64, 20, 30], cover: .97, disc: 1.2 },
        haze: '#a5afb1', thick: [.0017, .0013], sun: { colour: '#e8dfce', power: 1.5 }, fill: { sky: '#b9c6cc', ground: '#5d6a6c', power: .8 }, air: 1, wear: .85,
    },
    // a storm at night, lit by the lamps of those who live there and by the wall
    lagoon: {
        sky: { top: '#101c26', horizon: '#3c505a', ground: '#1c272c', sun: '#c4d4e4', sunAt: [-52, 46, -30], cover: .93, disc: 1.1, night: true },
        haze: '#2a3a42', thick: [.0044, .0026], sun: { colour: '#bccfe2', power: 3.2 }, fill: { sky: '#7f98ac', ground: '#3c4648', power: 1.5 }, air: 1.5, wear: .6,
    },
    // the last hour of the longest day, with the sun low on the left behind the coach
    champagne: {
        sky: { top: '#4a6192', horizon: '#eeb98e', ground: '#b89f78', sun: '#ffc382', sunAt: [82, 15, 26], cover: .4, disc: 1.5 },
        haze: '#d9ad92', thick: [.0013, .0017], sun: { colour: '#ffbd7a', power: 3.9 }, fill: { sky: '#a7a6cf', ground: '#a08a64', power: .55 }, air: .74, wear: .6,
    },
    argonne: {
        sky: { top: '#0f1a30', horizon: '#3c4d6a', ground: '#171e2a', sun: '#c9d8f2', sunAt: [-48, 46, -30], cover: .3, disc: 1.4, night: true },
        haze: '#28374f', thick: [.0032, .0026], sun: { colour: '#bccff2', power: 4 }, fill: { sky: '#7890bd', ground: '#43464a', power: 1.5 }, air: 1.6, wear: .8,
    },
    // a clear night of hard frost, with the moon behind the left shoulder
    troika: {
        sky: { top: '#0d1a36', horizon: '#5a6f96', ground: '#6d7f9c', sun: '#dbe6fb', sunAt: [46, 40, -26], cover: .26, disc: 1.5, night: true },
        haze: '#4a5e84', thick: [.0024, .0021], sun: { colour: '#c9d9f8', power: 3.5 }, fill: { sky: '#7d95c6', ground: '#6b7a96', power: 1.05 }, air: 1.25, wear: .7,
    },
    delaware: {
        sky: { top: '#18222f', horizon: '#49586a', ground: '#1f2932', sun: '#c4d1e4', sunAt: [-40, 52, -34], cover: .88, disc: 1.2, night: true },
        haze: '#3a4857', thick: [.0052, .0046], sun: { colour: '#b9c9e2', power: 2.6 }, fill: { sky: '#8497b0', ground: '#59636c', power: 1.7 }, air: 1.7, wear: .8,
    },
    // five in the morning, a moon behind thin cloud, the snow giving back what light there is
    flour: {
        sky: { top: '#0f1b31', horizon: '#40536f', ground: '#1f2b3c', sun: '#cfdcf4', sunAt: [-46, 48, -34], cover: .42, disc: 1.4, night: true },
        haze: '#2f415c', thick: [.0036, .0032], sun: { colour: '#bdd0f2', power: 3.3 }, fill: { sky: '#7d95c2', ground: '#66758e', power: 1.25 }, air: 1.5, wear: .75,
    },
};

const WORLDS: Record<RideId, ComponentType> = { steppe: Steppe, marne: Marne, mars: Mars, airlift: Airlift, omaha: Omaha, lagoon: Lagos, champagne: Champagne, argonne: Argonne, troika: Troika, delaware: Delaware, flour: Flour };

const STEP = 1 / 60, SHAKE: Record<Blow, number> = { cart: .6, stone: .6, ice: .5, reeds: .06, drift: .12, shy: .34, gust: .55, wave: .42, mine: 1, tyres: .5 };

/** What the lens does with the mount: how far it leans with it, how much the way trembles at full speed, and where it goes at the goal (round, back, up; how high it looks and how near). */
const LENS: Record<RideId, { lean: number; tremble: number; end: [round: number, back: number, up: number, look: number, near: number] }> = {
    steppe: { lean: .22, tremble: .1, end: [.82, .22, -.24, 0, .3] },
    marne: { lean: -.3, tremble: .13, end: [.82, .22, -.24, 0, .3] },
    mars: { lean: -.25, tremble: .12, end: [.82, .22, -.24, 0, .3] },
    airlift: { lean: .42, tremble: .05, end: [2.45, -.08, -.6, 3.4, .94] },
    omaha: { lean: .5, tremble: .05, end: [0, -.9, -.47, -.1, .3] },
    lagoon: { lean: .5, tremble: .06, end: [0, -.5, -.3, .5, .3] },
    champagne: { lean: .2, tremble: .1, end: [.7, .12, -.2, .2, .3] },
    argonne: { lean: .2, tremble: .1, end: [.34, .05, -.24, .6, .6] },
    troika: { lean: .25, tremble: .09, end: [.62, .1, -.3, .3, .35] },
    delaware: { lean: .4, tremble: .04, end: [.5, .1, -.2, .2, .3] },
    flour: { lean: -.25, tremble: .12, end: [.62, .3, -.2, .4, .35] },
};

/** Moves the ride on and shows it: runs before everything that is drawn. */
function Ride({ run, ready }: { run: Run; ready: boolean }) {
    const { camera, gl } = useThree(), arrive = useExperience(s => s.arrive);
    const hands = useMemo(() => ({ read: () => ({ steer: 0, gas: 0 }), release: () => { } }) as ReturnType<typeof takeReins>, []);
    const lens = useRef({ swing: 1, turn: 0, up: 0, roll: 0, near: 0, side: 1, set: false, shown: -1, told: false, hoof: 0 });
    const eye = useMemo(() => new Vector3(), []), aim = useMemo(() => new Vector3(), []);
    useEffect(() => {
        const reins = takeReins(gl.domElement, run.course.mount.craft === 'plane');
        Object.assign(hands, reins);
        calm();
        return () => { reins.release(); calm(); sound.motor(null); sound.wind(0); };
    }, [gl, hands, run]);
    useFrame((state, delta) => {
        const { going: go, track, course } = run, { mount, metre } = course, l = lens.current, lensing = LENS[run.id], [round, away, lift, gaze, near] = lensing.end, dt = Math.min(delta, .1);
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
            // the craft make their own spray and vapour
            if (mount.craft && hit.blow !== 'tyres') continue;
            const dry = hit.blow === 'tyres';
            for (let i = 0; i < (hit.blow === 'shy' ? 6 : 16); i++) {
                const a = run.random() * 6.28, r = .3 + run.random() * .8, fast = hit.force * 2.6;
                run.puff({ x: hit.x + Math.cos(a) * r, y: track.ground(hit.x, hit.z) + .1 + run.random() * .4, z: hit.z + Math.sin(a) * r, vx: Math.cos(a) * fast + Math.sin(go.way) * go.speed * .5, vy: .8 + run.random() * 2.6 * (.4 + hit.force), vz: Math.sin(a) * fast + Math.cos(go.way) * go.speed * .5, size: dry ? .9 : .22, grow: dry ? 3.4 : 1.5, life: .7 + run.random() * .6, dense: dry ? .3 : .4, light: hit.blow === 'ice' ? .75 : 1 });
            }
        }
        // sounds of the way
        if (run.id === 'steppe') {
            sound.wind(go.over ? .25 : .2 + pace * .5);
            const beat = Math.floor(go.gone / (go.speed > 5 ? 1.05 : .62));
            if (beat !== l.hoof && go.speed > .5 && !go.air) { l.hoof = beat; if (beat % 4 !== 3 || go.speed < 5) sound.hoof(track.bed(go.x, go.z) > .5 ? 'ice' : 'snow', pace); }
        } else if (run.id === 'delaware') sound.wind(.5 + Math.sin(run.clock * .4) * .12);
        else if (run.id === 'champagne' || run.id === 'argonne' || run.id === 'troika') sound.wind(.1 + pace * .22);
        else if (mount.craft) {
            const flies = mount.craft === 'plane', revs = go.speed / mount.cruise;
            // engines are throttled back on the way down, opened wide to go round again, and cut at the stand
            if (flies) sound.motor(go.rest > 5 ? null : 'props', go.over ? .1 : go.air ? MathUtils.clamp(.45 + go.rise * .045 + (revs - 1) * 1.4, .14, 1) : .3);
            else sound.motor(go.rest > 6 ? null : 'diesel', go.over ? .12 : MathUtils.clamp(revs * .62 - go.pitch * .9 + Math.abs(go.steer) * .08, .1, 1));
            sound.wind(flies ? go.air ? .45 + pace * .3 : pace * .5 : .42 + Math.max(0, go.rise) * .22);
        } else {
            sound.motor(run.id === 'marne' || run.id === 'flour' ? 'cab' : 'rover', go.over ? .06 : Math.min(1, pace * .9 + Math.abs(go.steer) * .06 + Math.max(-.12, Math.min(.2, go.pitch * 1.6))));
            sound.wind(run.id === 'mars' ? .3 + go.done * .5 : pace * .25);
        }
        if (go.over && !l.told && go.rest > 1.5) { l.told = true; arrive(arrivesWell(course, go) ? 'early' : 'late'); }

        // the lens: behind the mount, a little late in everything
        const follow = (rate: number) => l.set ? 1 - Math.exp(-dt * rate) : 1, [back, up, ahead] = course.boom;
        l.turn += Math.atan2(Math.sin(go.head * .55 + go.way * .45 - l.turn), Math.cos(go.head * .55 + go.way * .45 - l.turn)) * follow(3.4);
        // it opens on the mount from the front and swings round behind it; at the goal it comes round again
        const opening = run.still || !ready || l.swing === 0 ? 0 : 1 - smooth(run.clock, .4, 3.4);
        if (ready && opening === 0) l.swing = 0;
        l.side += ((go.over ? smooth(go.rest, .3, 5) : 0) - l.side) * follow(1.6);
        const angle = l.turn + Math.PI + (course.aside ?? 0) * (1 - l.side) + opening * 2.2 + l.side * round, far = back * (1 - opening * .12 + l.side * away + (run.still ? 0 : pace * .1)), high = up * (1 - opening * .42 + l.side * lift);
        const z = go.z + Math.cos(angle) * far, room = course.room ?? Infinity, x = MathUtils.clamp(go.x + Math.sin(angle) * far, track.x(z) - room, track.x(z) + room);
        l.up += (go.y - l.up) * follow(go.air ? 3 : 7);
        eye.set(x, Math.max(l.up + high, track.ground(x, z) + .75), z);
        const look = ahead * (1 - opening * .92) * (1 - l.side * near);
        // it looks into the turn before the mount has got there
        aim.set(go.x + Math.sin(l.turn + go.steer * .07) * look, l.up + 1.25 + opening * (mount.craft === 'plane' ? 2.4 : .1) + l.side * gaze + (track.y(go.z + look) - track.y(go.z)) * .55 * (1 - opening), go.z + Math.cos(l.turn + go.steer * .07) * look);
        const shot = run.view;
        if (shot) { eye.set(...shot.eye); aim.set(...shot.aim); }
        camera.position.copy(eye).multiplyScalar(metre);
        camera.lookAt(aim.multiplyScalar(metre));
        l.roll += ((run.still ? 0 : go.lean * lensing.lean) - l.roll) * follow(4);
        camera.rotateZ(shot ? 0 : l.roll * (1 - l.side));
        if (camera instanceof PerspectiveCamera) {
            const wide = shot ? shot.fov : run.still ? 58 : 54 + smooth(pace, .35, 1) * 12 - l.side * 9 - opening * 6;
            if (Math.abs(camera.fov - wide) > .01) { camera.fov = MathUtils.lerp(camera.fov, wide, l.set && !shot ? follow(3) : 1); camera.updateProjectionMatrix(); }
        }
        if (!run.still) {
            // the way is felt all the time, and more off it
            if (ready && !go.over && !go.air) jolt(lensing.tremble * pace * pace * (.7 + go.wild) * dt * 6);
            shake(camera, dt);
        }
        camera.updateMatrixWorld();
        l.set = true;
        const fog = state.scene.fog;
        if (fog && 'density' in fog && run.id !== 'airlift') { const [a, b] = LIGHTS[run.id].thick; fog.density = run.air * (a === b ? a : MathUtils.lerp(a, b, smooth(go.done, .3, .6) - smooth(go.done, .78, .95) * .45)); }
    }, -5);
    return null;
}

export default function RideScene({ beat, ready, fine }: { beat: RideBeat; ready: boolean; fine: boolean }) {
    const run = useMemo(() => startRun(beat.course, useExperience.getState().flags.includes('light-carriages')), [beat.course]), light = LIGHTS[beat.course], World = WORLDS[beat.course];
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
