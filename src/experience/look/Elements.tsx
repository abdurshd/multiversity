/* Rain, snow and dust round the lens, the crowns that drops throw up, and the water that runs off the eaves.
   Everything falls on the graphics card: a place in the rain costs three draws more than a dry one. */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector3, type FogExp2, type PerspectiveCamera } from 'three';
import { sound } from '../audio/sound';
import { useExperience } from '../store';
import type { EnvironmentId } from '../types';
import { metreOf } from '../walk/streets';
import { walker } from '../walk/walkState';
import { mulberry32 } from '../world/parts';
import { breeze, gustAt, setBreeze, wind } from './gust';
import { lookDown, REACH, type Lamp } from './overhead';
import { LAMPS, NOWHERE, ROOF, roofOver, ROOFS, roofs, skyClock, wet } from './soak';
import { picture } from './pace';
import { useTier } from './tier';
import { useToldWeather, weatherOf, type Weather } from './weather';

/** Metres a second straight down. */
const SINK = { rain: 8.6, snow: 1.05, motes: .02, ash: .4 };
const COUNT = { low: 800, high: 3600, ultra: 6400 };
const KIND = { rain: 0, snow: 1, motes: 2, ash: 3 };

function shape(count: number, seeds: Float32Array) {
    const quad = new PlaneGeometry(1, 1), g = new InstancedBufferGeometry();
    g.index = quad.index;
    g.setAttribute('position', quad.attributes.position);
    g.setAttribute('uv', quad.attributes.uv);
    g.setAttribute('seed', new InstancedBufferAttribute(seeds, 4));
    g.instanceCount = count;
    return g;
}
const chances = (count: number, seed: number) => { const random = mulberry32(seed); return Float32Array.from({ length: count * 4 }, random); };

const LIGHT = /* glsl */ `
    uniform vec4 lampAt[${LAMPS}]; uniform vec3 lampTone[${LAMPS}]; uniform vec3 skyTone; uniform float metre;
    /** Light of the sky on a drop, and of the lamps near it. */
    vec3 lampsAt(vec3 at) {
        vec3 sum = vec3(0.);
        for (int i = 0; i < ${LAMPS}; i++) { vec3 way = (at - lampAt[i].xyz) / metre; sum += lampTone[i] * lampAt[i].w / (dot(way, way) + .35); }
        return min(sum, vec3(1.7));
    }
`;

const common = () => ({
    lampAt: { value: wet.lampAt }, lampTone: { value: wet.lampTone }, skyTone: { value: new Color() }, metre: { value: 1 },
    skyArea: { value: wet.area }, skyRoofs: { value: roofs }, time: { value: 0 }, pixel: { value: .001 }, mid: { value: new Vector3() },
});
type Shared = ReturnType<typeof common>;

function falling(shared: Shared) {
    return new ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { ...shared, drop: { value: new Vector3() }, kind: { value: 0 }, sunWay: { value: new Vector3(0, 1, 0) } },
        vertexShader: `attribute vec4 seed; uniform vec3 mid, drop, sunWay; uniform float time, pixel, kind; varying vec2 vUv; varying vec4 vTone; varying float vKind;\n${LIGHT}\n${ROOF}` + /* glsl */ `
            void main() {
                float far = step(.56, seed.w), own = fract(seed.w * 57.3), other = fract(seed.w * 213.7);
                vec3 size = metre * (far > .5 ? vec3(34., 17., 34.) : vec3(11., 7., 11.)), speed = drop * (.84 + .32 * own);
                vec3 at = seed.xyz * size + speed * time;
                if (kind > .5) { float t = time * (.7 + own * .8); at += metre * vec3(sin(t + other * 40.), sin(t * .7 + own * 30.) * .4, cos(t * .83 + other * 21.)) * mix(.2, .42, own); }
                vec3 low = mid - size * vec3(.5, .42, .5);
                at = low + mod(at - low, size);
                vUv = uv; vKind = kind; vTone = vec4(0.);
                vec4 eye = viewMatrix * vec4(at, 1.);
                float away = -eye.z, dotted = away * pixel;
                gl_Position = vec4(2., 2., 2., 1.);
                if (away < metre * .3 || at.y < roofAt(at.xz)) return;
                float veil;
                if (kind < .5) {
                    // a streak along the way it falls, never thinner than a pixel
                    vec3 way = normalize((viewMatrix * vec4(speed, 0.)).xyz), side = normalize(cross(eye.xyz, way));
                    float thin = metre * .0048, wide = max(thin, dotted * .9);
                    eye.xyz += way * position.y * metre * mix(.24, .8, far) * (.7 + own * .6) + side * position.x * wide * 2.;
                    veil = mix(.5, .4, far) * min(1., .5 + thin / wide);
                } else {
                    float wide = metre * (kind < 1.5 ? .019 + .022 * own : kind < 2.5 ? .006 + .008 * own : .012 + .03 * own * own);
                    wide = max(wide, dotted * (kind < 1.5 ? 2.3 : 1.5));
                    eye.xy += position.xy * wide * (kind > 2.5 ? vec2(1., .55 + .45 * sin(time * 3. + other * 40.)) : vec2(1.));
                    veil = kind < 1.5 ? .92 : kind < 2.5 ? .5 : .7;
                }
                vec3 lamp = lampsAt(at);
                float round = length(at.xz - mid.xz) / (size.x * .5);
                veil *= smoothstep(.3, kind < .5 ? 3.4 : 1.2, away / metre) * (1. - smoothstep(.72, 1., round));
                vec3 tone = skyTone;
                if (kind < .5) { tone = skyTone * 1.55 + vec3(.05) + lamp * .9; veil *= .62 + min(1., dot(lamp, vec3(.5))) * .75; }
                else if (kind < 1.5) tone = skyTone * 1.12 + vec3(.06) + lamp * .8;
                else if (kind < 2.5) { float behind = pow(max(dot(normalize(at - cameraPosition), sunWay), 0.), 3.); tone = skyTone * 1.2 + lamp; veil *= .2 + behind * 1.1 + min(1., dot(lamp, vec3(.4))); }
                else tone = mix(vec3(.05, .048, .046), vec3(1.5, .5, .12), step(.93, other)) + lamp * .06;
                vTone = vec4(tone, min(veil, 1.));
                gl_Position = projectionMatrix * eye;
            }`,
        fragmentShader: /* glsl */ `varying vec2 vUv; varying vec4 vTone; varying float vKind;
            void main() {
                vec2 p = vUv * 2. - 1.;
                float a = vKind < .5 ? (1. - p.x * p.x) * (1. - p.y * p.y) : 1. - smoothstep(.35, 1., length(p));
                a *= vTone.a;
                if (a < .004) discard;
                gl_FragColor = vec4(vTone.rgb, a);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    });
}

/** Little crowns where drops strike the ground, a step or a roof. */
function crowns(shared: Shared) {
    return new ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { ...shared, ground: { value: 0 } },
        vertexShader: `attribute vec4 seed; uniform vec3 mid; uniform float time, pixel; varying vec2 vUv; varying vec4 vTone; varying float vAge;\n${LIGHT}\n${ROOF}` + /* glsl */ `
            uniform float ground;
            void main() {
                float turn = time * (2.1 + seed.w) + seed.z * 37., n = turn - fract(turn); vAge = fract(turn);
                vec2 h = fract(sin(vec2(dot(seed.xy, vec2(127.1, 311.7)) + n * .731, dot(seed.yx, vec2(269.5, 183.3)) + n * 1.117)) * 43758.5453);
                float far = sqrt(h.x) * 15. * metre, a = h.y * 6.2832;
                vec2 at = mid.xz + vec2(cos(a), sin(a)) * far;
                float y = roofAt(at), size = metre * (.05 + .055 * seed.w) * (.45 + vAge);
                if (y < ${(NOWHERE + 100).toFixed(1)}) y = ground;
                vUv = uv; vTone = vec4(0.);
                gl_Position = vec4(2., 2., 2., 1.);
                vec4 eye = viewMatrix * vec4(at.x, y, at.y, 1.);
                if (y > cameraPosition.y || -eye.z < metre * .5) return;
                size = max(size, -eye.z * pixel * 2.6);
                eye.xyz += vec3(position.x * size * 1.5, 0., 0.) + (viewMatrix * vec4(0., 1., 0., 0.)).xyz * (position.y + .5) * size;
                vTone = vec4(skyTone * 1.3 + lampsAt(vec3(at.x, y, at.y)) * .7, (1. - far / (15. * metre)) * (1. - vAge) * .85);
                gl_Position = projectionMatrix * eye;
            }`,
        fragmentShader: /* glsl */ `varying vec2 vUv; varying vec4 vTone; varying float vAge;
            void main() {
                vec2 p = vec2(vUv.x * 2. - 1., vUv.y);
                float r = length(p * vec2(1., 1.15)), edge = .25 + vAge * .6, turn = atan(p.y, p.x) * 3.2;
                float a = smoothstep(.17, .02, abs(r - edge)) * (.35 + .65 * abs(sin(turn + vAge))) + smoothstep(.16, 0., length(vec2(p.x, (vUv.y - .5 * vAge) * .8))) * (1. - vAge);
                a *= vTone.a * smoothstep(0., .06, vUv.y);
                if (a < .01) discard;
                gl_FragColor = vec4(vTone.rgb, min(a, 1.));
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    });
}

/** Drops that let go of an eave: `seed` holds x, z, the height of the eave and the height below it. */
function drips(shared: Shared) {
    return new ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: shared,
        vertexShader: `attribute vec4 seed; uniform float time, pixel; varying vec2 vUv; varying vec4 vTone;\n${LIGHT}` + /* glsl */ `
            void main() {
                float own = fract(sin(dot(seed.xy, vec2(12.9, 78.2))) * 43758.5), high = max(seed.z - seed.w, .01) / metre, t = fract(time / (.9 + own * 1.7) + own * 9.) * (.9 + own * 1.7), down = 4.9 * t * t;
                vUv = uv; vTone = vec4(0.);
                gl_Position = vec4(2., 2., 2., 1.);
                if (down > high) return;
                vec4 eye = viewMatrix * vec4(seed.x, seed.z - down * metre, seed.y, 1.);
                float away = -eye.z, wide = max(metre * .007, away * pixel * 1.2);
                if (away < metre * .4) return;
                eye.xyz += vec3(position.x * wide * 2., 0., 0.) + (viewMatrix * vec4(0., 1., 0., 0.)).xyz * position.y * metre * (.03 + t * .22);
                vTone = vec4(skyTone * 1.4 + lampsAt(vec3(seed.x, seed.z, seed.y)), .62 * (1. - smoothstep(20., 34., away / metre)));
                gl_Position = projectionMatrix * eye;
            }`,
        fragmentShader: /* glsl */ `varying vec2 vUv; varying vec4 vTone;
            void main() { vec2 p = vUv * 2. - 1.; float a = (1. - p.x * p.x) * (1. - p.y * p.y) * vTone.a; if (a < .01) discard; gl_FragColor = vec4(vTone.rgb, a);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    });
}

const EAVES = 340, CELL = REACH / ROOFS;
/** Finds the edges of roofs and awnings: high here, and level ground a step further. */
function eaves(x: number, z: number, metre: number, seeds: Float32Array) {
    const random = mulberry32(19), span = Math.round(26 * metre / CELL), step = Math.max(1, Math.round(metre * .3 / CELL));
    let n = 0;
    for (let tries = 0; tries < 26000 && n < EAVES; tries++) {
        const at = [x + (random() * 2 - 1) * span * CELL, z + (random() * 2 - 1) * span * CELL], high = roofOver(at[0], at[1]);
        if (high === null || high < NOWHERE + 100) continue;
        const side = Math.floor(random() * 4), dx = [1, -1, 0, 0][side] * step * CELL, dz = [0, 0, 1, -1][side] * step * CELL, low = roofOver(at[0] + dx, at[1] + dz), further = roofOver(at[0] + dx * 2.5, at[1] + dz * 2.5);
        if (low === null || further === null || high - low < metre * 1.7 || high - low > metre * 13 || Math.abs(low - further) > metre * .3) continue;
        seeds.set([at[0] + dx * .9, at[1] + dz * .9, high - metre * .06, low], n++ * 4);
    }
    return n;
}

const ahead = new Vector3(), here = new Vector3();

export function Elements({ place, indoors = false }: { place: EnvironmentId; indoors?: boolean }) {
    const beat = useExperience(s => s.beatId), phase = useExperience(s => s.phase), tier = useTier(s => s.tier), told = useToldWeather(s => s.told);
    const weather = useMemo<Weather>(() => indoors ? { wind: .06, way: 20, gusty: 0 } : weatherOf(place, beat, told), [place, beat, told, indoors]);
    const metre = metreOf('witness', place), { fall, much = .5 } = weather;
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useLayoutEffect(() => {
        const { soak, area, bank } = wet;
        setBreeze((weather.way ?? 20) * Math.PI / 180, weather.wind ?? .4, weather.gusty ?? .6);
        soak[0] = weather.wet ?? 0; soak[1] = weather.lies ?? 0; soak[2] = tier === 'low' ? 0 : weather.pools ?? 0; soak[3] = fall === 'rain' && !still ? Math.min(1, much * 1.1) : 0;
        wet.rains = fall === 'rain';
        area[2] = 0; area[3] = metre;
        bank[2] = 0; bank[3] = weather.bank ?? 0;
        return () => { wet.rains = false; soak.fill(0); bank.fill(0); wet.lampAt.fill(0); area[2] = 0; };
    }, [weather, metre, tier, fall, much, still]);

    const kit = useMemo(() => {
        if (!fall) return null;
        const shared = common(), rain = fall === 'rain', count = Math.round(COUNT[tier] * (.25 + .75 * much) * (fall === 'motes' ? .34 : fall === 'ash' ? .3 : fall === 'snow' ? .85 : 1));
        const sky = new Mesh(shape(count, chances(count, 71)), falling(shared)), meshes = [sky];
        const fine = rain && tier !== 'low', edge = new Float32Array(EAVES * 4);
        const splash = fine ? new Mesh(shape(Math.round(520 * (.3 + much)), chances(Math.round(520 * (.3 + much)), 5)), crowns(shared)) : null, runs = fine ? new Mesh(shape(0, edge), drips(shared)) : null;
        if (splash) meshes.push(splash);
        if (runs) meshes.push(runs);
        for (const mesh of meshes) { mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.userData.airy = mesh.userData.passable = true; mesh.raycast = () => undefined; }
        return { shared, sky, splash, runs, edge, meshes };
    }, [fall, much, tier]);
    useEffect(() => () => kit?.meshes.forEach(m => { m.geometry.dispose(); (m.material as ShaderMaterial).dispose(); }), [kit]);

    const lamps = useRef<Lamp[]>([]), age = useRef(0), looks = useRef<number[]>([]), wait = useRef(0), sorted = useRef(0), drift = useRef(new Vector3());
    // sets arrive piece by piece, so the roofs are looked at again a few times after every change of scene
    useEffect(() => { age.current = 0; looks.current = [.12, .9, 3, 6.5]; }, [place, beat, phase, kit]);
    const maps = !indoors && (!!weather.wet || !!weather.lies || !!fall && fall !== 'motes');

    useEffect(() => {
        sound.weather(indoors ? null : { place, rain: fall === 'rain' ? much : 0, wind: weather.wind ?? .4, snow: !!weather.lies });
        return () => sound.weather(null);
    }, [place, indoors, fall, much, weather]);

    useFrame(({ gl, scene, camera, size }, delta) => {
        const dt = Math.min(delta, .1), lens = camera as PerspectiveCamera, floor = walker.active ? walker.position.y : 0;
        age.current += dt; wait.current -= dt;
        if (!still) skyClock[0] = (skyClock[0] + dt) % 500;
        lens.getWorldDirection(ahead);
        here.copy(lens.position).addScaledVector(ahead, 18);
        const [ax, az, scale] = wet.area;
        if (maps && (looks.current.length && age.current >= looks.current[0] || scale > 0 && wait.current < 0 && !looks.current.length && Math.hypot(here.x - ax, here.z - az) > REACH * .3)) {
            looks.current.shift();
            wait.current = 1;
            sorted.current = 0;
            lookDown(gl, scene, Math.round(here.x), Math.round(here.z), lens.position.y, metre, lamps.current);
            if (kit?.runs) { const g = kit.runs.geometry as InstancedBufferGeometry; g.instanceCount = eaves(here.x, here.z, metre, kit.edge); g.attributes.seed.needsUpdate = true; }
        }
        wet.bank[2] = floor;
        const pace = Math.min(1, breeze.value[2]) * metre * 1.7 * dt;
        if (!still) { wet.bank[0] += breeze.value[0] * pace; wet.bank[1] += breeze.value[1] * pace; }
        sound.blow(gustAt(lens.position.x, lens.position.z), maps && scale > 0 && (roofOver(lens.position.x, lens.position.z) ?? NOWHERE) > lens.position.y + metre * .3);
        // the lamps nearest to the lens light up what falls past them, and stand in the wet ground
        const { lampAt, lampTone } = wet, seen = lamps.current, sky = (scene.fog as FogExp2 | null)?.color, day = sky ? Math.min(1, Math.max(0, (sky.r * .2 + sky.g * .7 + sky.b * .1 - .06) / .3)) : 0;
        if (seen.length > LAMPS && (sorted.current -= dt) < 0) { sorted.current = .5; seen.sort((a, b) => a.at.distanceToSquared(here) - b.at.distanceToSquared(here)); }
        for (let i = 0; i < LAMPS; i++) {
            const lamp = seen[i];
            if (!lamp) { lampAt[i * 4 + 3] = 0; continue; }
            lamp.at.toArray(lampAt, i * 4);
            // by day a lamp hardly shows in the wet
            lampAt[i * 4 + 3] = Math.min(1.5, lamp.power / (metre * metre * 6)) * (1 - day * .82);
            lamp.tone.toArray(lampTone, i * 3);
        }
        if (!kit || !fall) return;
        const { shared, sky: drops } = kit, u = (drops.material as ShaderMaterial).uniforms, blow = (breeze.value[2] ?? 0) * metre;
        // the wind carries what falls; a gust more so, but never by a jump
        const rush = { rain: 2.5, snow: 1.5, motes: .45, ash: .8 }[fall];
        drift.current.set(breeze.value[0] * blow * rush, -SINK[fall] * metre, breeze.value[1] * blow * rush);
        u.drop.value.copy(drift.current);
        u.kind.value = KIND[fall];
        shared.time.value = still ? 40 : wind.value;
        shared.metre.value = metre;
        shared.pixel.value = 2 * Math.tan((lens.fov ?? 50) * Math.PI / 360) / (size.height * picture.share);
        shared.mid.value.copy(lens.position).addScaledVector(ahead.setY(ahead.y * .4), metre * 3.4);
        const fog = scene.fog as FogExp2 | null;
        if (fog) shared.skyTone.value.copy(fog.color);
        if (kit.splash) (kit.splash.material as ShaderMaterial).uniforms.ground.value = floor;
    });
    return <>{kit?.meshes.map(m => <primitive key={m.uuid} object={m} dispose={null} />)}</>;
}
