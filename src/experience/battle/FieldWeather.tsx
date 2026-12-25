/* The weather over a field, seen from the hill and from among the men: rain in the wind, flakes, sheets of sand, and a mist that lifts as the sun climbs. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useTier } from '../look/tier';
import type { BattleState } from './battleSim';
import { Pool } from './particles';
import { mist, weatherOf, type Weather } from './weather';

const AIRY = { airy: true };
/** Breadth and height of the box of air around the lens that is filled with drops or flakes. */
const BOX = { rain: [46, 30], snow: [58, 34], dust: [40, 16] } as const;
type Falls = keyof typeof BOX;

const VERTEX = /* glsl */ `
    attribute vec4 seat;
    uniform float now; uniform vec3 way; uniform vec2 box; uniform float size, long;
    varying float vSeen; varying vec2 vAt;
    void main() {
        vec3 wide = vec3(box.x, box.y, box.x), own = way * (.82 + seat.w * .36);
        vec3 p = seat.xyz * wide + own * now;
        #ifdef FLAKE
            p.xz += vec2(sin(now * (.7 + seat.w) + seat.x * 40.), cos(now * (.6 + seat.w * .8) + seat.z * 40.)) * .7;
        #endif
        // the box goes with the lens, whatever leaves it comes in again on the other side
        p = mod(p - cameraPosition + wide * .5, wide) - wide * .5 + cameraPosition;
        vec4 eye = viewMatrix * vec4(p, 1.);
        vAt = position.xy;
        float far = -eye.z;
        #ifdef FLAKE
            eye.xy += position.xy * size * (.6 + seat.w * .8);
        #else
            vec3 on = (viewMatrix * vec4(normalize(way), 0.)).xyz;
            vec2 flat2 = length(on.xy) > .001 ? normalize(on.xy) : vec2(0., 1.);
            eye.xyz += on * position.y * long + vec3(vec2(flat2.y, -flat2.x) * position.x * size * (1. + far * .035), 0.);
        #endif
        vec2 rim = abs(p.xz - cameraPosition.xz) / (box.x * .5);
        vSeen = smoothstep(.6, 2.6, far) * (1. - smoothstep(.72, 1., max(rim.x, rim.y)));
        gl_Position = projectionMatrix * eye;
    }`;
const FRAGMENT = /* glsl */ `
    uniform vec3 tone; uniform float seen;
    varying float vSeen; varying vec2 vAt;
    void main() {
        #ifdef FLAKE
            float a = smoothstep(.5, .12, length(vAt));
        #else
            float a = (1. - abs(vAt.x) * 2.) * (1. - abs(vAt.y) * 2.) * 1.5;
        #endif
        a *= vSeen * seen;
        if (a < .004) discard;
        gl_FragColor = vec4(tone, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }`;

/** Drops, flakes or grains that fill the air round the lens. One draw call; the graphics card moves them. */
function Falling({ sim, what, wind }: { sim: BattleState; what: Falls; wind: Weather['wind'] }) {
    const strong = useTier(t => t.tier), count = Math.round((what === 'rain' ? 3400 : what === 'snow' ? 3000 : 900) * (strong === 'low' ? .3 : strong === 'ultra' ? 1.6 : 1));
    const mesh = useMemo(() => {
        const quad = new THREE.PlaneGeometry(), shape = new THREE.InstancedBufferGeometry(), seats = new Float32Array(count * 4);
        let a = 9301;
        for (let i = 0; i < seats.length; i++) { a = (a * 16807) % 2147483647; seats[i] = a / 2147483647; }
        shape.index = quad.index;
        shape.setAttribute('position', quad.attributes.position);
        shape.setAttribute('seat', new THREE.InstancedBufferAttribute(seats, 4));
        shape.instanceCount = count;
        const fall = what === 'rain' ? -34 : what === 'snow' ? -4.2 : -.6, speed = what === 'dust' ? 3.4 : what === 'snow' ? 1.7 : 1.9;
        const m = new THREE.Mesh(shape, new THREE.ShaderMaterial({
            uniforms: {
                now: { value: 0 }, way: { value: new THREE.Vector3(wind[0] * speed, fall, wind[1] * speed) }, box: { value: new THREE.Vector2(...BOX[what]) },
                size: { value: what === 'rain' ? .022 : what === 'snow' ? .15 : .06 }, long: { value: what === 'rain' ? 1.25 : .5 },
                tone: { value: new THREE.Color(what === 'rain' ? '#c9d3db' : what === 'snow' ? '#ffffff' : '#e6cfa0') }, seen: { value: what === 'rain' ? .5 : what === 'snow' ? .92 : .55 },
            },
            defines: what === 'rain' ? {} : { FLAKE: 1 }, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        }));
        m.frustumCulled = false;
        m.renderOrder = 5;
        m.userData = AIRY;
        return m;
    }, [count, what, wind]);
    useEffect(() => () => { mesh.geometry.dispose(); mesh.material.dispose(); }, [mesh]);
    useFrame(({ clock }) => { mesh.material.uniforms.now.value = clock.elapsedTime % 600; if (sim.outcome) mesh.material.uniforms.seen.value *= .9995; });
    return <primitive object={mesh} dispose={null} />;
}

/** What hangs over the ground and drifts: banks of mist, or sheets of sand. */
const BANKS = { fog: ['#dcdedb', .3, 17, 34, 24], dust: ['#d9bd8a', .2, 11, 30, 15], snow: ['#eef2f6', .2, 9, 26, 13], rain: ['#b9c2c6', .1, 14, 30, 18] } as const;

export function FieldWeather({ sim, compact, reduced, elevation }: { sim: BattleState; compact: boolean; reduced: boolean; elevation: (x: number, z: number) => number }) {
    const { sky, wind } = weatherOf(sim.config), scene = useThree(s => s.scene), mars = sim.config.id === 'mars';
    const pool = useMemo(() => sky === 'clear' ? null : new Pool(compact ? 40 : 110, 'smoke', [wind[0] * .8, wind[1] * .8]), [sky, wind, compact]);
    useEffect(() => () => pool?.dispose(), [pool]);
    const own = useRef({ due: 0, first: true, was: -1, set: -1, roll: 17 });
    const tone = useMemo(() => sky === 'clear' ? null : new THREE.Color(mars ? '#c98a5e' : BANKS[sky][0]), [sky, mars]);
    // the light's own haze is lent, and given back
    useEffect(() => { const o = own.current; return () => { const { fog } = scene; if (fog && 'density' in fog && o.was >= 0 && fog.density === o.set) fog.density = o.was; o.was = -1; }; }, [scene]);
    useFrame(({ clock, camera }) => {
        if (!pool || !tone || sky === 'clear') return;
        const o = own.current, now = clock.elapsedTime, { fog } = scene, left = sky === 'fog' ? mist(sky, sim.time) : 1;
        if (fog && 'density' in fog) {
            if (fog.density !== o.set) o.was = fog.density;
            o.set = fog.density = o.was + (sky === 'fog' ? .0078 * left : sky === 'dust' ? .0028 : sky === 'snow' ? .0036 : .0022);
        }
        pool.tick(now, fog);
        if (reduced && !o.first) return;
        const [, solid, from, to, life] = BANKS[sky], r = () => { o.roll = (o.roll * 16807) % 2147483647; return o.roll / 2147483647; };
        const puff = (age: number) => {
            // round the lens when it is low, over the whole field when it looks down
            const near = sim.leader ? 62 : 104, x = (sim.leader ? camera.position.x : 0) + (r() - .5) * 2 * near - wind[0] * 5, z = (sim.leader ? camera.position.z : 0) + (r() - .5) * 2 * near - wind[1] * 5, floor = elevation(x, z);
            pool.add({ x, y: floor + (sky === 'fog' ? 1.6 + r() * 3 : 1 + r() * 4), z, vx: wind[0] * (sky === 'dust' ? 2.2 : .6), vz: wind[1] * (sky === 'dust' ? 2.2 : .6), life: life * (.7 + r() * .7), from, to, opacity: solid * (.6 + r() * .6) * (sky === 'fog' ? Math.max(.12, left) : 1), color: tone, drag: .3, floor }, age);
        };
        if (o.first) { o.first = false; for (let i = 0; i < (compact ? 20 : 60); i++) puff(-r() * life * .6); return; }
        const every = life / (compact ? 22 : 62);
        for (let n = 0; now > o.due && n < 4; n++) { o.due = Math.max(o.due, now - every * 4) + every; puff(0); }
    });
    if (sky === 'clear') return null;
    return <>
        {pool && <primitive object={pool.mesh} dispose={null} />}
        {!reduced && sky !== 'fog' && <Falling sim={sim} what={sky} wind={wind} />}
    </>;
}
