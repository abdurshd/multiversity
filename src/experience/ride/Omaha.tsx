/* The run in to Omaha Beach, 6 June 1944: grey water, thirty men who would rather be anywhere else, the guns of the fleet over their heads, and a beach that has been made ready for them. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Mesh, MeshBasicMaterial, MeshStandardMaterial, Sphere, Sprite, SpriteMaterial, Vector3, Vector4, type Group } from 'three';
import { photographed } from '../look/photo';
import { detailTexture } from '../look/relief';
import { sound } from '../audio/sound';
import { jolt } from '../director/shake';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { Model } from '../world/Model';
import { buildDestroyer, buildLandingCraft, buildLandingRamp } from '../world/ships';
import { softSprite } from '../world/textures';
import { buildApron, buildBurntTank, buildHedgehog } from '../world/ww2/army';
import { buildCasemate, buildGate, buildRamp, buildStake } from '../world/ww2/beachKit';
import { Drift, Puffs, Smoke } from './Air';
import { COURSES, HOGS, SHELLS, STAKES, STEEL, WAVE, WRECKS } from './courses';
import { SHORE } from './craft';
import { place, type Thing } from './drive';
import { Land, type Soil } from './Land';
import { buildAboard, buildBattleship, buildRocket, buildTracer, foam } from './omahaKit';
import { useRun, type Run } from './run';
import { Movers, Scatter, type Pose, type Spot } from './Scatter';
import { swell, SWELL } from './swell';
import { dice, mix, smooth } from './track';

const LONG = COURSES.omaha.lay.long, WATER = LONG + SHORE;
const tideTime = (run: Run) => run.going.time + run.going.rest;

// ─── The sea ───────────────────────────────────────────────────────────────
function sheet() {
    const n = 190, at = new Float32Array((n + 1) ** 2 * 3), index: number[] = [], far = (v: number) => Math.sign(v) * (Math.abs(v) * 46 + Math.abs(v) ** 4.2 * 1100);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) at.set([far(i / n * 2 - 1), 0, far(j / n * 2 - 1)], (j * (n + 1) + i) * 3);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(at, 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(at.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    g.setIndex(index); g.boundingSphere = new Sphere(new Vector3(), 3000);
    return g;
}

export function Swell({ shore = WATER, colour = '#4d5c59' }: { shore?: number; colour?: string }) {
    const run = useRun(), mesh = useRef<Mesh>(null), shape = useMemo(sheet, []);
    const [paint, live] = useMemo(() => {
        const live = { swellTime: { value: 0 }, swellShore: { value: shore }, middle: { value: new Vector3() }, hull: { value: new Vector4() }, chop: { value: detailTexture() } };
        const paint = new MeshStandardMaterial({ color: colour, roughness: .16, metalness: 0, envMapIntensity: 1.05 });
        paint.userData.grain = 'none';
        paint.onBeforeCompile = shader => {
            Object.assign(shader.uniforms, live);
            shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 middle; varying vec3 vWet;\n${SWELL}`).replace('#include <begin_vertex>', /* glsl */`
                vec3 transformed = position + middle; float away = length(position.xz);
                transformed.y = swell(transformed.xz).x * (1. - smoothstep(90., 420., away) * .72); vWet = transformed;`);
            shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D chop; uniform vec4 hull; varying vec3 vWet;\n${SWELL}`)
                .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
                    vec2 wetAside = vWet.xz - hull.xy; vec2 wetIn = vec2(wetAside.x * hull.w - wetAside.y * hull.z, wetAside.x * hull.z + wetAside.y * hull.w);
                    // no water inside the boat
                    if (abs(wetIn.x) < 1.5 && wetIn.y > -4.9 && wetIn.y < 4.8) discard;
                    vec3 wetWave = swell(vWet.xz); float wetBlur = length(fwidth(vWet.xz)), wetKeep = 1. - smoothstep(1.2, 7., wetBlur), wetFar = length(wetAside);
                    vec4 wetPatch = texture2D(chop, vWet.xz * .0065 + swellTime * .0016);
                    float wetSpeck = texture2D(chop, vWet.xz * .23 + vec2(swellTime * .03, 0.)).b * .7 + texture2D(chop, vWet.zx * .071 - swellTime * .01).b * .6;
                    diffuseColor.rgb *= .62 + wetPatch.a * .3 + wetWave.x * .26;
                    // light comes through the thin top of a wave
                    diffuseColor.rgb += vec3(.02, .07, .06) * smoothstep(.35, 1.1, wetWave.x);
                    float wetFoam = smoothstep(1.06, 1.5, wetWave.x * .86 + wetSpeck * .5) * smoothstep(.36, .6, wetPatch.a) * (1. - smoothstep(200., 700., wetFar));
                    // the boat pushes a collar of white water along
                    float wetCollar = 1. - smoothstep(0., 1.3, max(abs(wetIn.x) - 1.55, abs(wetIn.y + .1) - 4.95));
                    wetFoam = max(wetFoam, wetCollar * smoothstep(.35, .75, wetSpeck));
                    // breakers over the sand bars, then the wash at the edge
                    float wetIns = swellShore - vWet.z - 1.6 * sin(swellTime * .7 + vWet.x * .06) - 1.1 * sin(swellTime * .5 + vWet.x * .17);
                    float wetShallow = 1. - smoothstep(4., 90., wetIns); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .35, .28), wetShallow * .5);
                    float wetRoller = sin(wetIns * .21 + swellTime * .95 + sin(vWet.x * .07) * 1.3 + wetSpeck);
                    float wetBroken = smoothstep(.5, .98, wetRoller + (wetSpeck - .65) * .6) * (1. - smoothstep(8., 62., wetIns)) * step(0., wetIns) * smoothstep(.3, .62, wetPatch.a);
                    float wetWash = 1. - smoothstep(0., 9. + 4. * sin(vWet.x * .2 + swellTime * .3), abs(wetIns));
                    wetFoam = max(wetFoam, max(wetBroken * .72, wetWash * smoothstep(.4, .7, wetSpeck + wetWash * .3)));
                    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.74, .79, .79), clamp(wetFoam, 0., .93));`)
                .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor + smoothstep(30., 600., wetFar) * .3, .9, clamp(wetFoam, 0., 1.));')
                .replace('#include <normal_fragment_maps>', /* glsl */`
                    vec2 wetDrift = vec2(swellTime * .021, swellTime * .013);
                    vec2 wetSlope = wetWave.yz * 1.15 * wetKeep + (texture2D(chop, vWet.xz * .026 + wetDrift).rg - .5) * .62 + (texture2D(chop, vWet.zx * .11 - wetDrift * 1.7).rg - .5) * .42;
                    wetSlope *= mix(1., .5, smoothstep(60., 600., wetFar));
                    normal = normalize((viewMatrix * vec4(normalize(vec3(-wetSlope.x, 1., -wetSlope.y)), 0.)).xyz);`);
        };
        paint.customProgramCacheKey = () => 'ride-swell';
        return [paint, live] as const;
    }, [shore, colour]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame(() => {
        const { going: go } = run;
        live.swellTime.value = tideTime(run);
        live.middle.value.set(go.x, 0, go.z + 10);
        live.hull.value.set(go.x, go.z, Math.sin(go.head), Math.cos(go.head));
    });
    return <mesh ref={mesh} geometry={shape} material={paint} frustumCulled={false} receiveShadow />;
}

/** The white road behind every boat. Ours is remembered, the others' can be worked out. */
const MINE = 46, THEIRS = 16, ACROSS = 5;
export function Wakes({ shore = WATER, others = WAVE }: { shore?: number; others?: Thing[] }) {
    const run = useRun(), past = useRef<{ x: number; z: number; way: number; fast: number }[]>([]), since = useRef(0);
    const mesh = useMemo(() => {
        const nodes = MINE + others.length * THEIRS, g = new BufferGeometry(), index: number[] = [], uv = new Float32Array(nodes * ACROSS * 2);
        g.setAttribute('position', new BufferAttribute(new Float32Array(nodes * ACROSS * 3), 3).setUsage(DynamicDrawUsage));
        g.setAttribute('color', new BufferAttribute(new Float32Array(nodes * ACROSS * 4).fill(1), 4).setUsage(DynamicDrawUsage));
        for (const [first, count] of [[0, MINE], ...others.map((_, i) => [MINE + i * THEIRS, THEIRS])]) for (let k = 0; k < count; k++) for (let i = 0; i < ACROSS; i++) {
            const a = (first + k) * ACROSS + i;
            uv.set([i / (ACROSS - 1), k * .14], a * 2);
            if (k < count - 1 && i < ACROSS - 1) index.push(a, a + 1, a + ACROSS, a + 1, a + ACROSS + 1, a + ACROSS);
        }
        g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(index);
        const mesh = new Mesh(g, new MeshBasicMaterial({ map: foam(), color: '#c9d1d0', vertexColors: true, transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
        mesh.frustumCulled = false; mesh.renderOrder = 1;
        return mesh;
    }, [others]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshBasicMaterial).dispose(); }, [mesh]);
    useFrame((_, delta) => {
        const { going: go, track } = run, t = tideTime(run), at = mesh.geometry.attributes.position as BufferAttribute, tone = mesh.geometry.attributes.color as BufferAttribute, list = past.current;
        const stern = () => ({ x: go.x - Math.sin(go.head) * 4.4, z: go.z - Math.cos(go.head) * 4.4, way: go.way, fast: go.speed });
        since.current += Math.min(delta, .1);
        if (!list.length) for (let k = 0; k < MINE; k++) { const z = go.z - 4.4 - k * 1.6; list.push({ x: track.x(z), z, way: Math.atan(track.turn(z)), fast: go.speed }); }
        while (since.current > .25) { since.current -= .25; list.unshift(stern()); list.length = MINE; }
        Object.assign(list[0], stern());
        const node = (n: number, x: number, z: number, way: number, wide: number, dense: number) => {
            for (let i = 0; i < ACROSS; i++) { const s = (i / (ACROSS - 1) * 2 - 1) * wide, px = x + Math.cos(way) * s, pz = z - Math.sin(way) * s; at.setXYZ(n * ACROSS + i, px, swell(px, pz, t, shore) + .05, pz); tone.setW(n * ACROSS + i, dense); }
        };
        list.forEach((p, k) => node(k, p.x, p.z, p.way, 1.35 + k * .15, Math.min(1, p.fast / 5) * .95 * (1 - k / (MINE - 1)) ** 1.2));
        others.forEach((boat, b) => { for (let k = 0; k < THEIRS; k++) { const [x, z] = place(boat, go.time - k * .5, track), landed = boat.until && z >= boat.until; node(MINE + b * THEIRS + k, x, z - 4.4, Math.atan(track.turn(z)), 1.5 + k * .3, landed ? 0 : .8 * (1 - k / (THEIRS - 1))); } });
        at.needsUpdate = tone.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}

/** A column of water thrown up by a shell or a mine. */
function spout(run: Run, x: number, z: number, size: number) {
    const y = swell(x, z, tideTime(run), WATER);
    for (let i = 0; i < 20 * size; i++) { const a = run.random() * 6.28, up = run.random(), out = (1 - up) * 5; run.puff({ x: x + Math.cos(a) * .7, y: y + .3, z: z + Math.sin(a) * .7, vx: Math.cos(a) * out, vz: Math.sin(a) * out, vy: (6 + up * 24) * size, size: (1 + run.random()) * size, grow: 2.2 * size, life: 1.3 + up * 1.3, dense: .85, light: .8 + run.random() * .2 }); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; run.puff({ x, y: y + .2, z, vx: Math.cos(a) * 9 * size, vz: Math.sin(a) * 9 * size, vy: 1.6, size: 1.1 * size, grow: 3, life: 1.1, dense: .5, light: 1 }); }
}

// ─── Our boat ──────────────────────────────────────────────────────────────
const ROWS = 9, BOW = 4.8, DRAB = ['#8a8b68', '#97946e', '#7d8061', '#a09a78'];
/** Three files between the engine box and the ramp; some look over the side, some would rather not look at all. */
const MEN: Member[] = (() => {
    const random = dice(606), out: Member[] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < 3; c++) {
        const ill = c !== 1 && (r * 3 + c) % 5 === 2;
        out.push({ kind: 'm1', position: [(c - 1) * -.88 + (random() - .5) * .12, .78, 3.85 - r * .67 + (random() - .5) * .14], facing: ill ? (c - 1) * -1.35 : (random() - .5) * .5, clip: ill ? 'crouch' : (['idle', 'wait', 'look', 'breathe'] as const)[(r + c * 2) % 4], phase: random() * 6, size: .96 + random() * .08, tint: DRAB[(r + c) % 4] });
    }
    return out;
})();
const CREW: Member[] = [{ kind: 'sailor', position: [-.88, 1.62, -2.98], facing: 0, clip: 'desk', tint: '#6f8292' }, { kind: 'm1', position: [.55, 2.2, -3.1], facing: .3, clip: 'crouch', phase: 2, tint: '#6b7c88' }];
/** Seconds after the halt at which each man leaves: from the ramp backwards. */
const leaves = (i: number) => 1.7 + Math.floor(i / 3) * .72 + (i % 3) * .19;

function Boat() {
    const run = useRun(), boat = useRef<Group>(null), ramp = useRef<Group>(null), fallen = useRef(false);
    const aboard = (live: Live[]) => { for (const [i, l] of live.entries()) l.hidden = run.going.rest > leaves(i); };
    const wade = (live: Live[]) => {
        const { going: go, track } = run, sin = Math.sin(go.head), cos = Math.cos(go.head);
        for (const [i, l] of live.entries()) {
            const t = go.rest - leaves(i);
            l.hidden = t < 0;
            if (t < 0) continue;
            const [lx, , lz] = MEN[i].position, fast = (t: number) => t < 1.4 ? t * 2.4 : 3.36 + (t - 1.4) * 1.25 + Math.max(0, t - 9) * .9, gone = fast(t), ahead = lz + gone, out = smooth(ahead, BOW + 1, BOW + 34), aside = lx * (1 - .15 * smooth(ahead, 2, BOW)) + ((i * 7) % 11 - 5) * 1.5 * out;
            l.x = go.x + cos * aside + sin * ahead; l.z = go.z - sin * aside + cos * ahead;
            const bed = track.ground(l.x, l.z), deck = go.y + .78 + ahead * go.pitch, sill = smooth(ahead, BOW, BOW + 2.2);
            l.y = mix(deck, bed, sill); l.facing = go.head + ((i * 7) % 11 - 5) * .06 * out; l.clip = 'run'; l.rate = l.y < -.15 ? .55 : .85;
            // the water closes round their legs
            if (sill > .6 && bed < -.1 && run.random() < .12) run.puff({ x: l.x, y: .1, z: l.z, vy: 1.4, vx: (run.random() - .5) * 2, vz: .6, size: .3, grow: 1, life: .5, dense: .5, light: 1 });
        }
    };
    useFrame(() => {
        const { going: go, random } = run, g = boat.current;
        if (!g) return;
        g.position.set(go.x, go.y, go.z);
        g.rotation.set(-go.pitch, go.head, -go.lean, 'YXZ');
        if (ramp.current) ramp.current.rotation.x = mix(-.12, 1.93, Math.min(1, smooth(go.rest, .55, 1.5)) ** 1.6);
        if (go.rest > 1.35 && !fallen.current) { fallen.current = true; sound.bump('cart', .7); jolt(.4); for (let i = 0; i < 22; i++) run.puff({ x: go.x + Math.sin(go.head) * 7 + (random() - .5) * 3.4, y: .2, z: go.z + Math.cos(go.head) * 7 + random(), vy: 2 + random() * 4, vx: (random() - .5) * 5, vz: random() * 4, size: .6, grow: 2, life: .9, dense: .6, light: 1 }); }
        const sin = Math.sin(go.head), cos = Math.cos(go.head), throwUp = (side: number, force: number) => run.puff({
            x: go.x + cos * side * 1.5 + sin * 4.9, y: go.y + .3 + random() * .5, z: go.z - sin * side * 1.5 + cos * 4.9, vx: cos * side * (1.6 + random() * 3) * force + sin * go.speed * .5, vy: (1.6 + random() * 3.2) * force, vz: -sin * side * 2 + cos * go.speed * (.75 - force * .16), size: .35 + force * .28, grow: 1.6 + force, life: .55 + random() * .5 * force, dense: .5, light: 1 });
        if (!go.over && go.speed > 3) for (const side of [-1, 1]) if (random() < .4 + go.pitch * -2) throwUp(side, .8);
        for (const hit of run.blows) {
            if (hit.blow === 'wave' && !hit.id) { for (let i = 0; i < 34; i++) throwUp(random() * 2 - 1, 1 + hit.force * 3.4); }
            else if (hit.blow === 'mine') spout(run, hit.x, hit.z, 1);
            else if (hit.blow !== 'wave') for (let i = 0; i < 14; i++) throwUp(random() * 2 - 1, 1);
        }
    });
    return <>
        <group ref={boat}>
            <Model build={hull} roughness={.75} metalness={.1} />
            <group ref={ramp} position={[0, .55, 4.86]}><Model build={buildLandingRamp} roughness={.6} metalness={.25} /></group>
            <Crowd members={MEN} drive={aboard} detail={26} />
            <Crowd members={CREW} detail={40} />
        </group>
        <Crowd members={MEN} drive={wade} detail={26} />
    </>;
}
const hull = () => buildLandingCraft('no ramp');

// ─── The others on the water ───────────────────────────────────────────────
function Company() {
    const run = useRun(), afloat = (i: number, p: Pose) => {
        const { going: go, track } = run, [x, z] = place(WAVE[i], go.time, track), t = tideTime(run), at = (dx: number, dz: number) => swell(x + dx, z + dz, t, WATER);
        p.x = x; p.z = z; p.turn = Math.atan(track.turn(z)); p.y = (at(0, 3.6) + at(0, -3.6) + at(1.4, 0) + at(-1.4, 0)) / 4; p.pitch = Math.atan((at(0, 4) - at(0, -4)) / 8); p.roll = Math.atan((at(1.6, 0) - at(-1.6, 0)) / 3.2);
        return Math.abs(z - go.z) < 420;
    };
    return <>
        <Movers build={buildLandingCraft} count={WAVE.length} pose={afloat} roughness={.75} metalness={.1} grain="none" />
        <Movers build={buildAboard} count={WAVE.length} pose={afloat} roughness={.95} metalness={0} grain="none" />
    </>;
}

/** Muzzles: x and z beside the way, height, seconds between two shots, size of the flash. Those on the bluff fire back. */
const GUNS = [[-152, 296, 9, 3.1, 7], [-128, 296, 9, 4.3, 7], [196, 352, 9, 3.7, 7], [168, 352, 9, 5.1, 7], [-176, -118, 15, 7.3, 24], [-132, -118, 15, 9.1, 24], [-60, 792, 9, 4.7, 5], [74, 790, 9, 5.9, 5]] as const, AWAY = 806;
function Guns() {
    const run = useRun(), { track } = run, fired = useRef(GUNS.map(() => -1)), flash = useMemo(() => GUNS.map(() => { const s = new Sprite(new SpriteMaterial({ map: softSprite(), color: '#ffc27a', blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false })); s.visible = false; return s; }), []);
    useEffect(() => () => { for (const s of flash) s.material.dispose(); }, [flash]);
    const flight = (i: number) => { const [, , , every] = GUNS[i], t = run.clock + i * 1.7; return [Math.floor(t / every), t % every] as const; };
    const aim = (i: number, n: number) => { const x = track.x(AWAY) + (((n * 53 + i * 29) % 17) / 17 - .5) * 330, z = AWAY - 20 + ((n * 31 + i * 7) % 60); return [x, z] as const; };
    useFrame(() => {
        GUNS.forEach(([off, z, y, , size], i) => {
            const [n, t] = flight(i), x = track.x(z) + off, s = flash[i], theirs = z > LONG;
            s.visible = t < .16; s.position.set(x, y, z); s.scale.setScalar(size * (1.6 - t * 5));
            if (fired.current[i] === n) return;
            fired.current[i] = n;
            const near = Math.hypot(x - run.going.x, z - run.going.z);
            if (near < 330) sound.bump(theirs ? 'stone' : 'mine', theirs ? .1 : Math.max(.05, .5 - near / 700));
            for (let k = 0; k < (size > 9 ? 9 : 4); k++) run.puff({ x: x + (run.random() - .5) * size, y: y + run.random() * 2, z: z + (theirs ? -4 : 4) + run.random() * size * .4, vx: 2, vz: (theirs ? -1 : 1) * size * (.5 + run.random()), vy: 1.6, size: size * .5, grow: size * .3, life: 3.2, dense: .4, light: .55 });
            // where the last one came down
            if (theirs) { if (run.going.z > 60 && !run.going.over) spout(run, run.going.x + (run.random() < .5 ? -1 : 1) * (16 + run.random() * 34), Math.min(LONG - 4, run.going.z + 20 + run.random() * 70), .75); }
            else { const [hx, hz] = aim(i, n - 1), hy = track.ground(hx, hz); for (let k = 0; k < 7; k++) run.puff({ x: hx + (run.random() - .5) * 6, y: hy + 1, z: hz + (run.random() - .5) * 5, vy: 8 + run.random() * 14, vx: 2, size: 4, grow: 4, life: 3, dense: .7, light: run.random() * .3 }); }
        });
    });
    const shells = (i: number, p: Pose) => {
        const [off, z, y] = GUNS[i], [n, t] = flight(i), k = t / 2.2;
        if (k > 1 || z > LONG) return false;
        const x = track.x(z) + off, [hx, hz] = aim(i, n), high = GUNS[i][4] > 9 ? 46 : 26, rise = (k: number) => y + (20 - y) * k + Math.sin(k * Math.PI) * high;
        p.x = mix(x, hx, k); p.z = mix(z, hz, k); p.y = rise(k); p.turn = Math.atan2(hx - x, hz - z); p.pitch = Math.atan2(rise(k + .02) - rise(k), Math.hypot(hx - x, hz - z) * .02); p.size = GUNS[i][4] > 9 ? 2.4 : 1.5;
        return true;
    };
    // two salvos of rockets from flat-bottomed boats off to the left
    const rockets = (i: number, p: Pose) => {
        const t = run.going.time - (i < 34 ? 17 : 38) - (i % 34) * .11, k = t / 4.6;
        if (k < 0 || k > 1) return false;
        const x = track.x(300) + 118 + (i % 5) * 3, hx = track.x(AWAY) + ((i * 37) % 100 - 50) * 1.7, z = mix(150 + (i < 34 ? 0 : 130), 770 + (i * 13) % 26, k), rise = (k: number) => 5 + Math.sin(k * Math.PI) * 88;
        p.x = mix(x, hx, k); p.z = z; p.y = rise(k); p.turn = Math.atan2(hx - x, 560); p.pitch = Math.atan2(rise(k + .02) - rise(k), 11.6);
        return true;
    };
    return <>
        {flash.map(s => <primitive key={s.uuid} object={s} />)}
        <Movers build={buildTracer} count={GUNS.length} pose={shells} glow />
        <Movers build={buildRocket} count={68} pose={rockets} roughness={1} metalness={0} grain="none" />
    </>;
}

/** Bullets walk across the water, and shells fall where the course has set them. */
function Fire() {
    const run = useRun(), burst = useRef(new Set<string>()), row = useRef({ next: 3, x: 0, z: 0, k: 9 });
    useFrame(() => {
        const { going: go, track, random } = run, r = row.current;
        for (const shell of SHELLS) if (!burst.current.has(shell.id) && shell.z - go.z < 40) { burst.current.add(shell.id); if (shell.z - go.z > 6) { const [x, z] = place(shell, 0, track); spout(run, x, z, 1); sound.bump('mine', .3); if (!run.still) jolt(.3); } }
        if (go.z > 420 && !go.over && go.time > r.next) { r.next = go.time + 1.5 + random(); r.k = 0; r.x = go.x + (random() - .5) * 22; r.z = Math.min(LONG + 8, go.z + 13 + random() * 14); }
        if (r.k < 9) { r.k += .5; if (r.k % 1 === 0) run.puff({ x: r.x + r.k * 1.1 * (r.z % 2 > 1 ? 1 : -1), y: .2, z: r.z + r.k * .5, vy: 4.5, size: .2, grow: .8, life: .5, dense: .9, light: 1 }); }
    });
    return null;
}

function Fleet() {
    const { track } = useRun(), run = useRun(), mid = track.x(0);
    const ships = (list: readonly (readonly [number, number, number, number])[]) => (i: number, p: Pose) => { const [x, z, turn, size] = list[i], t = tideTime(run); p.x = mid + x; p.z = z; p.turn = turn; p.size = size; p.y = Math.sin(t * .5 + i * 2) * .5; p.roll = Math.sin(t * .4 + i) * .02; return true; };
    return <>
        <Movers build={buildDestroyer} count={3} pose={ships([[-140, 290, 1.62, 1], [182, 346, 1.5, 1], [330, 40, 1.7, 1]])} roughness={.7} metalness={.15} />
        <Movers build={buildBattleship} count={2} pose={ships([[-154, -134, 1.64, 1], [210, -330, 1.5, 1]])} roughness={.7} metalness={.15} />
    </>;
}

// ─── The beach ─────────────────────────────────────────────────────────────
const SAND = new Color('#b7a688'), WETSAND = new Color('#7f7462'), STONES = new Color('#9b958a'), TURF = new Color('#6f7450'), BURNT = new Color('#4a4238'), CLAY = new Color('#94805f');
const SOIL: Soil = {
    patch: 6, roughness: .92, print: () => photographed('sand', '#ffffff', [1, 1], { contrast: .8 }),
    paint: (out, x, z, _off, slope, track) => {
        const d = z - WATER, rough = track.rough(x / 13, z / 13, 3);
        out.copy(WETSAND).lerp(SAND, smooth(d + rough * 26, 20, 74)).lerp(STONES, smooth(d, 94, 98) * (1 - smooth(d, 112, 117)));
        out.lerp(TURF, smooth(d + rough * 20, 118, 136)).lerp(CLAY, smooth(slope, .13, .3) * .6).lerp(BURNT, smooth(track.rough(x / 21 + 7, z / 21, 2), .14, .3) * .7 * smooth(d, 60, 130));
    },
    road: { paint: out => { out.copy(SAND); return 0; }, print: () => null, patch: 6, roughness: 1 },
};
const casemate = () => buildCasemate(false), burntTank = () => buildBurntTank('m1'), wrecked = () => buildLandingCraft(true);

function Beach() {
    const run = useRun(), { track } = run;
    const spots = useMemo(() => {
        const random = dice(44), wrap = (z: number, off: number, deep: number, more: Partial<Spot> = {}): Spot => { const x = track.x(z) + off; return { x, y: Math.max(track.ground(x, z) - .1, deep), z, turn: Math.PI + (random() - .5) * .4, ...more }; };
        const own = (list: typeof STEEL, deep: number) => list.map(t => { const [x, z] = place(t, 0, track); return { x, y: Math.max(track.ground(x, z) - .1, deep), z, turn: Math.PI + (random() - .5) * .3 }; });
        const gates: Spot[] = own(STEEL, -1.15), stakes: Spot[] = own(STAKES, -1), hogs: Spot[] = own(HOGS, -.3), ramps: Spot[] = [], wire: Spot[] = [];
        for (let i = 0; i < 26; i++) gates.push(wrap(i % 2 ? 466 : 488, (i < 13 ? -1 : 1) * (22 + (i % 13) * 13 + random() * 5), -1.15));
        for (let i = 0; i < 66; i++) stakes.push(wrap([504, 522, 537, 554][i % 4], (i % 2 ? -1 : 1) * (17 + Math.floor(i / 2) * 5.2 + random() * 4), -1, { size: .9 + random() * .3 }));
        for (let i = 0; i < 24; i++) ramps.push(wrap(562 + random() * 14, (i % 2 ? -1 : 1) * (18 + i * 6.4 + random() * 5), -.9));
        for (let i = 0; i < 96; i++) { const z = 572 + random() * 138, off = (random() - .5) * 330; if (z < 640 && Math.abs(off) < 15) continue; hogs.push(wrap(z, off, -.3, { turn: random() * 6, size: .9 + random() * .3 })); }
        for (let i = 0; i < 34; i++) wire.push(wrap(WATER + 112 + Math.sin(i) * 2, -170 + i * 10.3, 0, { size: 1.3 }));
        const wrecks = [...WRECKS.map(w => { const [x, z] = place(w, 0, track); return { x, y: -.7, z, turn: 2.4, lean: .28 }; }), { x: track.x(570) + 46, y: -.8, z: 588, turn: 3.6, lean: .2 }, { x: track.x(590) - 72, y: -.6, z: 604, turn: .5, lean: -.12 }];
        const tanks = [[672, -27, 2.7], [694, 39, .4], [660, 84, 3.5], [716, -94, 2.2]].map(([z, off, turn]) => wrap(z, off, -1, { turn, size: 1 }));
        const posts = [[-60, 796], [74, 794], [-168, 800], [186, 804]].map(([off, z]) => { const x = track.x(z) + off; return { x, y: Math.min(track.ground(x - 5, z - 3), track.ground(x + 5, z - 3)) + .9, z, turn: Math.PI + (off > 0 ? .25 : -.25), size: 1.25 }; });
        return { gates, stakes, hogs, ramps, wire, wrecks, tanks, posts, fires: tanks.map(t => ({ x: t.x, y: t.y + 2, z: t.z })), haze: [[-190, 800], [-110, 826], [-30, 836], [44, 824], [116, 804], [190, 836], [262, 810]].map(([off, z]) => ({ x: track.x(z) + off, y: track.ground(track.x(z) + off, z), z })) };
    }, [track]);
    const people = useMemo(() => {
        const random = dice(16), out: Member[] = [];
        // behind every piece of steel there are men; others have reached the stones
        for (const h of spots.hogs.filter(h => h.z > 656 && Math.abs(h.x - track.x(h.z)) < 90).slice(0, 15)) for (let k = 0; k < 2; k++) { const x = h.x + (k - .5) * 1.1, z = h.z - 1.3 - random() * .8; out.push({ kind: 'm1', position: [x, track.ground(x, z), z], facing: (random() - .5) * .5, clip: (['crouch', 'kneel', 'aim'] as const)[(out.length + k) % 3], phase: random() * 5, tint: DRAB[out.length % 4] }); }
        for (let i = 0; i < 26; i++) { const x = track.x(730) - 80 + i * 6.3 + random() * 3, z = WATER + 96 + random() * 4; out.push({ kind: 'm1', position: [x, track.ground(x, z), z], facing: (random() - .5) * .9, clip: i % 3 ? 'crouch' : 'kneel', phase: random() * 5, tint: DRAB[i % 4] }); }
        return out;
    }, [spots, track]);
    const runners = useMemo<Member[]>(() => Array.from({ length: 14 }, (_, i) => ({ kind: 'm1', position: [0, 0, 640], clip: 'run', phase: i * .7, tint: DRAB[i % 4] })), []);
    const cross = (live: Live[]) => { for (const [i, l] of live.entries()) { const t = (run.clock * 2.1 + i * 23) % 100; l.x = track.x(640) + ((i * 41) % 120 - 60) + (i % 2 ? 1 : -1) * 8; l.z = WATER - 6 + t; l.y = track.ground(l.x, l.z); l.facing = 0; } };
    return <>
        <Land soil={SOIL} />
        <Scatter build={buildGate} spots={spots.gates} ahead={420} grain="metal" metalness={.2} />
        <Scatter build={buildStake} spots={spots.stakes} ahead={420} />
        <Scatter build={buildRamp} spots={spots.ramps} ahead={420} />
        <Scatter build={buildHedgehog} spots={spots.hogs} ahead={420} grain="metal" metalness={.2} />
        <Scatter build={wrecked} spots={spots.wrecks} ahead={420} both />
        <Scatter build={burntTank} spots={spots.tanks} ahead={420} />
        <Scatter build={buildApron} spots={spots.wire} ahead={420} shadow={false} />
        <Scatter build={casemate} spots={spots.posts} ahead={900} />
        <Crowd members={people} detail={14} />
        <Crowd members={runners} drive={cross} detail={14} />
        <Smoke from={spots.fires} colour="#4d4a47" dark="#191817" tall={52} size={13} lean={DRIFT} dense={.95} count={26} />
        <Smoke from={spots.haze} colour="#94908a" dark="#3f3a34" tall={74} size={46} lean={DRIFT} dense={.8} count={18} />
    </>;
}
const DRIFT: [number, number] = [1.1, .15], SPRAY: [number, number, number] = [3.4, -1.6, -5];

export function Omaha() {
    return <>
        <Beach />
        <Swell />
        <Wakes />
        <Fleet />
        <Company />
        <Boat />
        <Guns />
        <Fire />
        <Drift count={520} colour="#e4eaea" size={.022} wind={SPRAY} dense={.5} />
        <Puffs colour="#e6ebea" dark="#4b443c" />
    </>;
}
