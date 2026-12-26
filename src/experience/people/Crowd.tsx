import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
    Color, DynamicDrawUsage, Euler, InstancedInterleavedBuffer, InstancedMesh, InterleavedBufferAttribute, Layers, Matrix4, MeshDepthMaterial, Quaternion, RGBADepthPacking, Vector3,
    MeshBasicMaterial, PlaneGeometry, BufferGeometry, DoubleSide, type InstancedBufferAttribute, type WebGLProgramParametersWithUniforms, type WebGLRenderer,
} from 'three';
import { softSprite } from '../world/textures';
import { bakeFigure, isBeast, useFigures, type Bake, type Figure } from './models';
import type { ClipName } from './clips';
import { walker, type Mover } from '../walk/walkState';
import { breeze, wind } from '../look/gust';
import { picture } from '../look/pace';
import { useTier, type Tier } from '../look/tier';
import { packPose, RESTLESS, scatter, secondPose } from './restless';
import { CLOTH_PLACE, clothFrame, crowdShine } from './skin';
import { STEP } from './casting';
import { company, guestOf, offer } from './company';
import { faces } from './face';
import { Person } from './Person';
import { clothOf } from './cloth';
import { blow } from '../director/shake';
import { cut } from '../director/cut';
import { inView, openEyes, shadeInView, sunlit } from '../look/sight';

export interface Member {
    /** Model name without the leading "c-". */
    kind: string;
    position: readonly [number, number, number];
    facing?: number;
    /** Relative height: 1 is an average adult. */
    size?: number;
    clip?: ClipName;
    /** Seconds into the motion, so neighbours do not move together. */
    phase?: number;
    tint?: string;
}

/** What a moving crowd may change about one member each frame. */
export interface Live {
    x: number;
    y: number;
    z: number;
    facing: number;
    size: number;
    pitch: number;
    clip: ClipName;
    /** Clock time at which the motion started. Set it when a one-shot motion such as "fall" begins. */
    since: number;
    /** Playback rate. */
    rate: number;
    hidden: boolean;
    tint: Color;
    /** Where the head is turned while nothing else draws the eye, in radians to his left. */
    look?: number;
    /** Keeps his place whoever comes: in harness, on a box seat, holding a cart. */
    fixed?: boolean;
}

const HEAD = /* glsl */`
    attribute vec4 skinIndex;
    attribute vec4 skinWeight;
    attribute vec4 crowdClip;
    attribute vec3 crowdTime;
    /** Turn and nod of the head, how far he ducks, and how much is left of the pose he comes from. */
    attribute vec4 crowdLook;
    attribute vec2 uv1;
    uniform vec4 clothEye;
    attribute vec4 visage;
    uniform vec3 crowdNeck;
    uniform highp sampler2D crowdBones;
    uniform float crowdClock;
    mat4 crowdBone(float index, float row) {
        int x = int(index + .5) * 3, y = int(row);
        vec4 a = texelFetch(crowdBones, ivec2(x, y), 0), b = texelFetch(crowdBones, ivec2(x + 1, y), 0), c = texelFetch(crowdBones, ivec2(x + 2, y), 0);
        return mat4(a.x, b.x, c.x, 0., a.y, b.y, c.y, 0., a.z, b.z, c.z, 0., a.w, b.w, c.w, 1.);
    }
    mat4 crowdPose(float row) {
        return crowdBone(skinIndex.x, row) * skinWeight.x + crowdBone(skinIndex.y, row) * skinWeight.y
            + crowdBone(skinIndex.z, row) * skinWeight.z + crowdBone(skinIndex.w, row) * skinWeight.w;
    }
    /** How far below the hip a coat or skirt hangs here, 0 to 1. */
    float crowdHem() { return step(.9, uv1.x) * step(.001, crowdTime.z) * smoothstep(1., .25, ${CLOTH_PLACE}.y); }
    /** Seconds by which loose cloth is behind the legs that push it. */
    float crowdLag;
    mat4 crowdMotion(float row, float last, float fps) {
        float f = max(crowdClock - crowdTime.x - crowdLag, 0.) * abs(fps) * crowdTime.y;
        f = fps < 0. ? min(f, last) : mod(f, last);
        float whole = floor(f);
        return crowdPose(row + whole) * (1. - f + whole) + crowdPose(row + min(whole + 1., last)) * (f - whole);
    }
    ${RESTLESS}
    mat4 crowdSkin() {
        crowdLag = crowdHem() * .085;
        // on the way from one motion to the next
        if (crowdClip.w < 0.) return crowdMotion(crowdClip.x, crowdClip.y - 1., crowdClip.z) * (1. - crowdLook.w) + crowdPose(-crowdClip.w - 1.) * crowdLook.w;
        // someone who stands about changes his pose now and then; only while he changes are both read
        float second = crowdClip.w > 0. ? crowdSecond() : 0.;
        if (second <= 0.) return crowdMotion(crowdClip.x, crowdClip.y - 1., crowdClip.z);
        mat4 other = crowdMotion(mod(crowdClip.w, 8192.), floor(crowdClip.w / 8192.) - 1., crowdClip.z);
        return second >= 1. ? other : crowdMotion(crowdClip.x, crowdClip.y - 1., crowdClip.z) * (1. - second) + other * second;
    }
`;

/** Each member's own head and colouring, from one number: broad or long, fair or dark, brown or grey. Zero leaves the model as it is. */
const KIN = /* glsl */`
    varying vec4 vKin, vVisage;
    vec3 crowdShape(vec3 p) {
        float s = crowdTime.z;
        vKin = vec4(step(.001, s), fract(s * 17.31), fract(s * 29.77), fract(s * 43.13));
        vec3 k = (fract(s * vec3(7.13, 11.71, 23.37)) - .5) * vec3(.15, .11, .12) * vKin.x;
        return p + (p - crowdNeck) * k * visage.x;
    }
`;
const KIN_COLOUR = /* glsl */`
    {
        // animals have neither
        fleshShare *= vKin.x; hairShare *= vKin.x;
        float light = dot(diffuseColor.rgb, vec3(.3, .55, .15)), grey = smoothstep(.84, 1., vKin.w) * .8;
        vec3 strandTone = diffuseColor.rgb * mix(vec3(.55), vec3(2.1, 1.65, 1.25), vKin.z * vKin.z);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(strandTone, vec3(light * 1.5 + .1), grey), hairShare * .9 * vKin.x);
        diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.86, .81, .77), vec3(1.09, 1.06, 1.04), vKin.y), fleshShare * vKin.x);
        diffuseColor.rgb *= vCrowdTint;
    }
`;

const clock = { value: 0 };
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function inject(shader: WebGLProgramParametersWithUniforms, bake: Bake, lit: boolean, { neck, cheek, eye, metre }: { neck?: Vector3; cheek?: Color; eye?: Vector3; metre?: number }) {
    shader.uniforms.crowdBones = { value: bake.texture };
    shader.uniforms.crowdClock = clock;
    Object.assign(shader.uniforms, { wind, breeze });
    shader.uniforms.crowdNeck = { value: neck ?? new Vector3() };
    clothFrame(shader, { eye, metre });
    let vertex = shader.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\n${lit ? `attribute vec3 crowdTint; varying vec3 vCrowdTint; varying vec4 vCloth;\n${KIN}` : ''}`);
    const turned = 'crowdNeck + crowdNod() * (';
    if (lit) {
        vertex = vertex.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n mat4 crowdM = crowdSkin(); objectNormal = mat3(crowdM) * (crowdNod() * objectNormal);')
            .replace('#include <begin_vertex>', `vec3 transformed = crowdDuck(crowdWave(crowdSway((crowdM * vec4(${turned}crowdShape(position) - crowdNeck), 1.)).xyz))); vVisage = visage;
                vCrowdTint = mix(vec3(1.), crowdTint, uv1.x); vCloth = vec4(${CLOTH_PLACE}, step(.9, uv1.x));`);
        crowdShine(shader, cheek, KIN_COLOUR);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vKin; varying vec3 vCrowdTint;');
    } else {
        vertex = vertex.replace('#include <begin_vertex>', `vec3 transformed = crowdDuck(crowdWave(crowdSway((crowdSkin() * vec4(${turned}position - crowdNeck), 1.)).xyz)));`);
    }
    shader.vertexShader = vertex;
}

/** What each copy of a figure needs to know, and how many numbers that takes: place, motion, its clock, the turn of the head, the dye. */
const KNOWS = [16, 4, 3, 4, 3] as const, CARD = KNOWS.reduce((sum, size) => sum + size, 0);

/** Copies of one shape. The points themselves are shared by all crowds. All that one copy knows lies side by side, so that it goes to the card in one piece. */
function copies(shapes: readonly BufferGeometry[], count: number) {
    const cards = new InstancedInterleavedBuffer(new Float32Array(count * CARD), CARD).setUsage(DynamicDrawUsage);
    const [place, clip, time, look, tint] = KNOWS.map((size, k) => new InterleavedBufferAttribute(cards, size, KNOWS.slice(0, k).reduce((sum, before) => sum + before, 0)));
    const own = shapes.map(shape => {
        const geometry = new BufferGeometry();
        for (const [name, attribute] of Object.entries(shape.attributes)) geometry.setAttribute(name, attribute);
        geometry.setIndex(shape.index);
        geometry.setAttribute('crowdClip', clip);
        geometry.setAttribute('crowdTime', time);
        geometry.setAttribute('crowdTint', tint);
        geometry.setAttribute('crowdLook', look);
        return geometry;
    });
    const mesh = new InstancedMesh(own[0], undefined, count);
    // the renderer takes either kind of list
    mesh.instanceMatrix = place as unknown as InstancedBufferAttribute;
    mesh.frustumCulled = false;
    mesh.count = 0;
    return { mesh, cards, shapes: own };
}

type Copies = ReturnType<typeof copies>;

/** Copies one member's numbers from the list of his kind into place `to`. */
function enlist({ cards: { array } }: Copies, cards: Float32Array[], from: number, to: number) {
    let j = to * CARD;
    for (let k = 0; k < KNOWS.length; k++) {
        const size = KNOWS[k], source = cards[k];
        for (let i = from * size, end = i + size; i < end; i++, j++) array[j] = source[i];
    }
}

/** Only what is in use goes to the graphics card. */
function send({ cards }: Copies, count: number) {
    if (!count) return;
    cards.clearUpdateRanges();
    cards.addUpdateRange(0, count * CARD);
    cards.needsUpdate = true;
}

/** Seen by the lamps and the sun, and passed over when the picture itself is drawn. */
class ShadeOnly extends Layers {
    constructor(private gl: WebGLRenderer) { super(); }
    test(eye: Layers) { return !!this.gl.getRenderTarget()?.texture.name.endsWith('.shadowMap') && super.test(eye); }
}

/** What all crowds of one kind wear: the card then dresses them once and not crowd by crowd. */
interface Wear { material: Bake['material']; depth: MeshDepthMaterial; unseen: MeshBasicMaterial; crowds: number }
const wardrobe = new Map<Bake, Wear>();

function wear(bake: Bake) {
    const known = wardrobe.get(bake);
    if (known) return known;
    const finest = bake.levels[0].userData, material = bake.material.clone();
    material.onBeforeCompile = shader => inject(shader, bake, true, finest);
    material.customProgramCacheKey = () => 'crowd';
    const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: bake.material.map, alphaTest: .42 });
    depth.onBeforeCompile = shader => inject(shader, bake, false, finest);
    depth.customProgramCacheKey = () => 'crowd-depth';
    const made: Wear = { material, depth, unseen: new MeshBasicMaterial({ map: bake.material.map, alphaTest: .42, side: DoubleSide, colorWrite: false, depthWrite: false }), crowds: 0 };
    wardrobe.set(bake, made);
    return made;
}

/** The last crowd to leave clears the wardrobe, unless another comes at the same moment. */
function takeOff(bake: Bake, worn: Wear) {
    worn.crowds--;
    queueMicrotask(() => {
        if (worn.crowds || wardrobe.get(bake) !== worn) return;
        wardrobe.delete(bake);
        for (const material of [worn.material, worn.depth, worn.unseen]) material.dispose();
    });
}

function build(bake: Bake, count: number, gl: WebGLRenderer) {
    const worn = wear(bake);
    const parts = bake.levels.map(shape => {
        const part = copies([shape], count);
        part.mesh.material = worn.material;
        part.mesh.receiveShadow = true;
        return part;
    });
    // the shapes that throw the shadows are only drawn from where the light stands, never from where we look
    const caster = copies(bake.levels.slice(1), count), { mesh } = caster, lit = { sun: 0, all: 0, lamps: false, news: false };
    mesh.material = worn.unseen;
    mesh.customDepthMaterial = worn.depth;
    mesh.castShadow = true;
    mesh.layers = new ShadeOnly(gl);
    // those whose shadow the sun throws into the picture come first in the list; a lamp may light anybody
    mesh.onBeforeShadow = (...[, , , eye]: unknown[]) => {
        const sun = eye === sunlit.lens;
        if (!sun && !lit.lamps) lit.lamps = lit.news = true;
        mesh.count = sun ? lit.sun : lit.all;
    };
    mesh.onAfterShadow = () => { mesh.count = 0; };
    return { worn, parts, caster, lit };
}

/** Kinds that come with more than one face. Members take turns, so that neighbours differ. */
const TWINS: Record<string, readonly string[]> = Object.fromEntries(Object.entries({
    '-b': ['adrian', 'musketeer', 'grenadier', 'hessian', 'timurid-woman', 'hanbok-man', 'hanbok-woman', 'east-officer', 'east-general', 'guard-1825', 'officer-1825-bare', 'victorian-gent', 'victorian-free', 'general', 'suit-man',
        'timurid-elder', 'fez-man', 'korea-man', 'colonial-man', 'colonial-worker', 'sansculotte', 'victorian-man', 'worker', 'coat-man', 'cap-worker', 'suit-hat', 'nurse', 'coat-woman', 'civilwar-freed',
        'gunner-m1', 'gunner-brodie', 'gunner-stahlhelm', 'gunner-adrian', 'gunner-blue', 'gunner-union'],
    '-b -c': ['pva', 'civilwar', 'timurid-man', 'timurid-spear', 'brodie', 'm1', 'stahlhelm', 'soldier-1914', 'greatcoat-1917'],
}).flatMap(([more, kinds]) => kinds.map(kind => [kind, [kind, ...more.split(' ').map(suffix => kind + suffix)]])));

/** Members of one kind take turns with their faces, so that nobody stands next to his own double. */
function castTwins(members: Member[]) {
    const placed: { kind: string; face: number; x: number; z: number }[] = [];
    return members.map(m => {
        const faces = TWINS[m.kind], [x, , z] = m.position;
        if (!faces) return m;
        const near = placed.filter(p => p.kind === m.kind).map(p => [Math.hypot(p.x - x, p.z - z), p.face] as const).sort((a, b) => a[0] - b[0]);
        // someone who stands alone gets a face by his place
        const face = near.length ? (near[0][1] + 1) % faces.length : Math.floor(scatter(x * 1.3 + z * .7) * 9) % faces.length;
        placed.push({ kind: m.kind, face, x, z });
        return { ...m, kind: faces[face] };
    });
}

interface Squad {
    bake: Bake;
    /** Animals keep the coat they were given. */
    beast: boolean;
    /** How much faster than recorded each gait must be played so that the feet keep to the ground: women and men step differently. */
    pace: Partial<Record<ClipName, number>>;
    ids: number[];
    /** The four shapes, finest first, and the one that throws the shadows. */
    drawn: ReturnType<typeof build>;
    /** What is known of everybody who is there, one after another, and who that is. */
    cards: Float32Array[];
    who: Int32Array;
    present: number;
    /** For each of them the height, in the units of the crowd. */
    tall: Float32Array;
    /** The shape each had last, so that nobody wavers between two. */
    held: Int8Array;
}

const AIRY = { airy: true };
/** How tall a grown person would stand there in the picture, in pixels, down to which each shape is drawn. A lens that brings him near needs the finer one. */
const TALL: Record<Tier, readonly [number, number, number]> = { low: [Infinity, 72, 32], high: [210, 58, 28], ultra: [112, 50, 24] };
/** The height of a grown person in metres. */
const HEIGHT = 1.75;

const at = new Vector3();
const eye = new Vector3();
const turn = new Quaternion();
const angles = new Euler(0, 0, 0, 'YXZ');
const scale = new Vector3();
const matrix = new Matrix4();
const world = new Matrix4();

function lives(members: Member[]): Live[] {
    return members.map((m, i) => ({
        x: m.position[0], y: m.position[1], z: m.position[2], facing: m.facing ?? 0, size: m.size ?? 1, pitch: 0, clip: m.clip ?? 'idle',
        since: -(m.phase ?? (i * 7.31) % 9), rate: 1, hidden: false, tint: new Color(m.tint ?? clothOf(m.kind, i)),
    }));
}

type Row = readonly [number, number, number];
/** What a member did last, so that he can come out of it. */
interface Before { clip: ClipName | undefined; row: Row | undefined; second: Row | undefined; since: number; rate: number; /** Row he is leaving, and when he left it. */ from: number; at: number }
const FADE = .32;

/** Nobody jumps from one motion into the next: returns how much of the old pose is left, 1 to 0. */
function leave(b: Before, clip: ClipName, row: Row, second: Row | undefined, since: number, rate: number, now: number, kin: number) {
    if (b.clip !== clip) {
        if (b.clip && b.row) {
            const was = b.second && Math.sin(now * (.15 + .1 * (kin * 3.7 % 1)) + kin * 91) > .62 && now - b.since > 1.5 ? b.second : b.row;
            const f = Math.max(0, now - b.since) * Math.abs(was[2]) * b.rate, last = was[1] - 1;
            b.from = was[0] + Math.round(was[2] < 0 ? Math.min(f, last) : f % Math.max(1, last));
            b.at = now;
        }
        b.clip = clip;
    }
    b.row = row; b.second = second; b.since = since; b.rate = rate;
    // whoever is hit does not wait
    const k = (now - b.at) / (clip === 'fall' || clip === 'fall2' || clip === 'blast' || clip === 'tumble' || clip === 'fire' ? .1 : FADE);
    return k < 0 || k >= 1 ? 0 : 1 - k * k * (3 - 2 * k);
}

/** Motions that leave a person free to step aside or to look round. */
const FREE = new Set<ClipName>(['idle', 'breathe', 'look', 'wait', 'talk', 'talk2', 'listen', 'nod', 'think', 'walk', 'stroll', 'argue', 'cheer', 'clap']);
const GOING = new Set<ClipName>(['walk', 'stroll', 'chat', 'errand']);
/** Those who have something in their hands stay where they are, but look up all the same. */
const HEEDING = new Set<ClipName>([...FREE, 'folded', 'nape', 'smoke', 'warm', 'chat', 'errand']);
/** Walks with something to do for the hands are as long as any other. */
const WALKS: Partial<Record<ClipName, ClipName>> = { chat: 'walk', errand: 'walk' };
const player = new Vector3(), lens = new Vector3(), mover = new Vector3();
/** What drives through the street, in the crowd's own space: x, z and reach of each. */
const movers: number[] = [];
/** Those of them that come along at some speed: x and z of each. */
const rushing: number[] = [];
/** People with a place of their own near the player: x and z of each. */
const posts: number[] = [];
/** The lens of a conversation and the face it looks at. */
const vantage = new Vector3(), gaze = new Vector3();
const drives = new WeakMap<Mover, { x: number; z: number; at: number; fast: boolean }>();
/** A cart that stands still is no news. */
function drivesPast(m: Mover, now: number) {
    const was = drives.get(m);
    if (!was || now < was.at || now - was.at > 1) drives.set(m, { x: m.x, z: m.z, at: now, fast: false });
    else if (now - was.at > .12) { was.fast = Math.hypot(m.x - was.x, m.z - was.z) > (now - was.at) * walker.metre * .7; was.x = m.x; was.z = m.z; was.at = now; }
    return drives.get(m)!.fast;
}

/** Heads turn before bodies do: to the player who comes near, or down when something bursts. Writes [turn, nod, duck] for each; false when all are back at rest. */
function lookUp(state: Live[], ways: Float32Array, looks: Float32Array, kin: number[], metre: number, now: number, dt: number) {
    const since = performance.now() / 1000 - blow.at, k = 1 - Math.exp(-dt * 4.2), quick = 1 - Math.exp(-dt * 14);
    let stirred = false;
    for (let i = 0; i < state.length; i++) {
        const l = state[i], a = i * 3;
        let turn = 0, nod = 0, duck = 0;
        if (!l.hidden && HEEDING.has(l.clip)) {
            // each has his own nerves, and straightens up again in his own time
            const late = .06 + kin[i] * .3, held = .7 + kin[i] * 1.5;
            if (since < 5 && since > late) duck = blow.force * (.55 + kin[i] * .45) * Math.min(1, Math.max(0, 1 - (since - late - held) / 1.1));
            if (walker.active) {
                const dx = player.x - l.x, dz = player.z - l.z, gap = Math.hypot(dx, dz) / metre;
                // a passer-by gets a glance, not a stare
                const minds = gap < 2.6 || scatter(Math.floor(now / 3.1 + kin[i] * 7) + i * 3.7) < .5;
                if (gap < 6.5 && gap > .3 && minds && Math.abs(l.y - player.y) < metre * 2) {
                    const off = Math.atan2(dx, dz) - l.facing - ways[a + 2], near = Math.atan2(Math.sin(off), Math.cos(off));
                    if (Math.abs(near) < 1.9) { turn = Math.max(-1.05, Math.min(1.05, near)); nod = .03; }
                }
                // a tram or a horseman turns heads, though not every head
                if (!turn && !GOING.has(l.clip)) for (let j = 0, best = 8; j < rushing.length; j += 2) {
                    const mx = rushing[j] - l.x, mz = rushing[j + 1] - l.z, far = Math.hypot(mx, mz) / metre;
                    if (far > best || scatter(i * 2.3 + Math.floor(now / 11 + kin[i] * 5)) < .4) continue;
                    const off = Math.atan2(mx, mz) - l.facing - ways[a + 2], near = Math.atan2(Math.sin(off), Math.cos(off));
                    if (Math.abs(near) < 1.5) { best = far; turn = Math.max(-1, Math.min(1, near)); }
                }
            }
        }
        if (!turn && !duck && l.look && !l.hidden) turn = l.look;
        if (!turn && !nod && !duck && !looks[a] && !looks[a + 1] && !looks[a + 2]) continue;
        looks[a] += (turn - looks[a]) * k;
        looks[a + 1] += (nod - looks[a + 1]) * k;
        looks[a + 2] += (duck - looks[a + 2]) * (duck > looks[a + 2] ? quick : k);
        if (!turn && !duck && Math.abs(looks[a]) + Math.abs(looks[a + 1]) + looks[a + 2] < .004) looks[a] = looks[a + 1] = looks[a + 2] = 0;
        stirred = true;
    }
    return stirred;
}

/** Whether somebody at x, z would come between the lens and the face it looks at. */
function inPicture(x: number, z: number, metre: number, wide: number) {
    const dx = gaze.x - vantage.x, dz = gaze.z - vantage.z, far = Math.hypot(dx, dz) || 1;
    const along = ((x - vantage.x) * dx + (z - vantage.z) * dz) / far;
    return along > -.15 * metre && along < far - .3 * metre && Math.abs((x - vantage.x) * dz - (z - vantage.z) * dx) / far < Math.max(0, along) * wide + .42 * metre;
}

/** People make way for the player and turn towards him as he comes near. Writes [aside x, aside z, turn] for each; false when nobody stirs. */
function makeWay(state: Live[], ways: Float32Array, metre: number, dt: number) {
    let stirred = false;
    const k = 1 - Math.exp(-dt * 6), slow = 1 - Math.exp(-dt * 3.2);
    for (let i = 0; i < state.length; i++) {
        const l = state[i], a = i * 3;
        let x = 0, z = 0, turned = 0;
        if (walker.active && !l.hidden && !l.fixed && FREE.has(l.clip)) {
            // nobody stands between the lens and the player
            const ex = player.x - lens.x, ez = player.z - lens.z, far = Math.hypot(ex, ez);
            const along = ((l.x - lens.x) * ex + (l.z - lens.z) * ez) / Math.max(.001, far * far);
            if (far < metre * 11 && along > -.05 && along < .9) {
                const aside = ((l.x - lens.x) * ez - (l.z - lens.z) * ex) / Math.max(.001, far), room = metre * (.95 - along * .3);
                if (Math.abs(aside) < room) {
                    const push = (aside < 0 ? -room - aside : room - aside) / Math.max(.001, far);
                    x = ez * push; z = -ex * push;
                }
            }
            const dx = l.x - player.x, dz = l.z - player.z, gap = Math.hypot(dx, dz) / metre;
            if (gap < 3.4 && Math.abs(l.y - player.y) < metre * 2) {
                const room = 1.05;
                if (gap < room) {
                    const push = (room - gap) * metre / Math.max(.05, gap * metre);
                    x += dx * push; z += dz * push;
                }
                if (!GOING.has(l.clip)) {
                    const off = Math.atan2(-dx, -dz) - l.facing, near = Math.atan2(Math.sin(off), Math.cos(off));
                    if (Math.abs(near) < 2.3) turned = Math.max(-1.1, Math.min(1.1, near)) * Math.min(1, (3.4 - gap) * .8);
                }
            }
        }
        if (walker.active && !l.fixed && !l.hidden && FREE.has(l.clip)) for (let j = 0; j < movers.length; j += 3) {
            const dx = l.x - movers[j], dz = l.z - movers[j + 1], room = movers[j + 2] + metre * .45, gap = Math.hypot(dx, dz);
            if (gap < room) { const push = (room - gap) / Math.max(.05, gap); x += dx * push; z += dz * push; }
        }
        // and whoever is going somewhere walks round people who stand
        if (walker.active && !l.fixed && !l.hidden && GOING.has(l.clip)) for (let j = 0; j < posts.length; j += 2) {
            const dx = l.x - posts[j], dz = l.z - posts[j + 1], room = metre * .85, gap = Math.hypot(dx, dz);
            if (gap < room) { const push = (room - gap) / Math.max(.05, gap); x += dx * push; z += dz * push; }
        }
        if (!x && !z && !turned && !ways[a] && !ways[a + 1] && !ways[a + 2]) continue;
        ways[a] += (x - ways[a]) * k;
        ways[a + 1] += (z - ways[a + 1]) * k;
        ways[a + 2] += (turned - ways[a + 2]) * slow;
        if (Math.abs(ways[a]) + Math.abs(ways[a + 1]) + Math.abs(ways[a + 2]) < .002 && !turned) ways[a] = ways[a + 1] = ways[a + 2] = 0;
        stirred = true;
    }
    return stirred;
}

/** Nobody is exactly as tall as his neighbour. */
const stature = (l: Live, kin: number, beast: boolean) => !beast && FREE.has(l.clip) ? .975 + scatter(kin * 53) * .05 : 1;

/** One of the crowd who speaks to the player. */
interface Guest { i: number; who: string; kind: string; at: [number, number, number]; facing: number; metre: number; clip: ClipName; tint: string }
/** Nobody can be spoken to in the middle of these. */
const AWAY = new Set<ClipName>(['walk', 'stroll', 'run', 'chat', 'errand', 'march', 'charge', 'fall', 'fall2', 'ride', 'ride-charge', 'lie', 'prone', 'prone-fire', 'blast', 'tumble', 'trudge', 'captive']);
const wanted = new Vector3();

/** People drawn by the hundred: skinned on the graphics card, in at most three draw calls for each kind. */
export function Crowd({ members: given, metre = 1, clips, drive, detail = 26, shadow = true, live: shared }: {
    members: Member[];
    /** Scene units in one metre. */
    metre?: number;
    /** Extra motions that drive() may switch to. */
    clips?: ClipName[];
    drive?: (live: Live[], time: number, delta: number) => void;
    /** Beyond this distance, in metres, the simpler model is drawn. */
    detail?: number;
    shadow?: boolean;
    live?: RefObject<Live[] | null>;
}) {
    // callers often write the list inline: compare what it says, not which array it is
    const text = JSON.stringify(given);
    const members = useMemo(() => castTwins(JSON.parse(text) as Member[]), [text]);
    /** What the scene asked for, before faces that came twice were changed. */
    const asked = useMemo(() => (JSON.parse(text) as Member[]).map(m => m.kind), [text]);
    const kin = useMemo(() => members.map((m, i) => .02 + scatter(i * 1.7 + m.position[0] * .31 + m.position[2] * .17) * .97), [members]);
    const frozen = useMemo(still, []);
    const gl = useThree(s => s.gl);
    const tier = useTier(s => s.tier);
    const kinds = useMemo(() => [...new Set(members.map(m => `c-${m.kind}`))].sort(), [members]);
    const figures = useFigures(kinds);
    const state = useMemo(() => lives(members), [members]);
    useEffect(() => { if (shared) shared.current = state; }, [shared, state]);
    const extra = clips?.join() ?? '';
    const squads = useMemo<Squad[]>(() => {
        if (!figures) return [];
        const by = new Map<string, Figure>(figures.map(f => [f.model, f]));
        return kinds.flatMap(kind => {
            const figure = by.get(kind);
            if (!figure) return [];
            const ids = members.flatMap((m, i) => `c-${m.kind}` === kind ? [i] : []);
            const names = [...ids.flatMap(i => { const clip = members[i].clip ?? 'idle', other = isBeast(kind) ? undefined : secondPose(clip, i); return other ? [clip, other] : [clip]; }), ...(extra ? extra.split(',') as ClipName[] : [])];
            const bake = bakeFigure(figure, names);
            const pace = isBeast(kind) ? {} : Object.fromEntries(Object.entries(STEP).flatMap(([clip, metres]) => { const speed = figure.motions[clip as ClipName]?.speed; return speed ? [[clip, metres / speed]] : []; }));
            return [{
                bake, beast: isBeast(kind), pace, ids, drawn: build(bake, ids.length, gl), present: 0,
                cards: KNOWS.map(size => new Float32Array(ids.length * size)), who: new Int32Array(ids.length), tall: new Float32Array(ids.length), held: new Int8Array(ids.length).fill(-1),
            }];
        });
    }, [figures, kinds, members, extra, gl]);
    useEffect(() => {
        for (const { drawn } of squads) drawn.worn.crowds++;
        return () => {
            for (const { drawn, bake } of squads) {
                for (const { mesh, shapes } of [...drawn.parts, drawn.caster]) {
                    for (const shape of shapes) {
                        // the points belong to everybody
                        for (const name of Object.keys(bake.levels[0].attributes)) shape.deleteAttribute(name);
                        shape.setIndex(null);
                        shape.dispose();
                    }
                    mesh.dispose();
                }
                takeOff(bake, drawn.worn);
            }
        };
    }, [squads]);
    // a soft contact shadow under every pair of feet, also where real shadows are switched off
    const feet = useMemo(() => {
        const ground = new PlaneGeometry(1.15, .95).rotateX(-Math.PI / 2);
        const mesh = new InstancedMesh(ground, new MeshBasicMaterial({ map: softSprite(), color: '#15131a', transparent: true, opacity: .5, depthWrite: false }), Math.max(1, members.length));
        mesh.frustumCulled = false;
        mesh.renderOrder = 1;
        mesh.count = 0;
        return mesh;
    }, [members.length]);
    useEffect(() => () => { feet.geometry.dispose(); (feet.material as MeshBasicMaterial).dispose(); feet.dispose(); }, [feet]);
    const tick = useRef(0), seen = useRef(company.view);
    const before = useMemo(() => members.map((): Before => ({ row: undefined, since: 0, rate: 1, second: undefined, from: 0, at: -9, clip: undefined })), [members]);
    // whoever the player speaks to steps out of the crowd: from then on he is a person of his own, with a face that speaks
    const [guests, setGuests] = useState<Guest[]>([]);
    useEffect(() => setGuests(old => old.length ? [] : old), [members]);
    const ways = useMemo(() => new Float32Array(members.length * 3), [members.length]), looks = useMemo(() => new Float32Array(members.length * 3), [members.length]);
    /** From where the crowd was last sorted, and whether somebody has moved since. */
    const sorted = useMemo(() => ({ lens: new Float64Array(49), stale: true }), []);
    useEffect(() => { tick.current = 0; sorted.stale = true; }, [squads, shadow, detail, tier, sorted]);

    useFrame(({ camera, clock: c }, delta) => {
        const now = frozen ? 0 : c.elapsedTime;
        clock.value = now;
        drive?.(state, now, frozen ? 0 : delta);
        // standing crowds only need sorting by distance now and then
        const home = squads[0]?.drawn.parts[0].mesh.parent;
        let stirred = false;
        // someone lying on a bed stays there, and has no shadow under the feet
        const e = home?.matrixWorld.elements, upright = !e || e[5] > .8 * Math.hypot(e[4], e[5], e[6]);
        if (home && !frozen && walker.active && upright) {
            player.copy(walker.position).applyMatrix4(world.copy(home.matrixWorld).invert());
            lens.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(world);
            movers.length = rushing.length = 0;
            for (const m of walker.movers) {
                mover.set(m.x, walker.position.y, m.z).applyMatrix4(world);
                movers.push(mover.x, mover.z, m.r / walker.metre * metre);
                if (drivesPast(m, now)) rushing.push(mover.x, mover.z);
            }
            posts.length = 0;
            for (const { place } of faces()) {
                const gap = Math.hypot(place.x - walker.position.x, place.z - walker.position.z) / walker.metre;
                if (gap < .32 || gap > 9) continue;
                mover.copy(place).applyMatrix4(world);
                posts.push(mover.x, mover.z);
            }
            stirred = makeWay(state, ways, metre, Math.min(delta, .1));
        }
        const { view } = company;
        // as the lens comes near, whoever stands right before it steps out of the picture
        if (view !== seen.current || view && tick.current % 5 === 0) { seen.current = view; stirred = true; }
        if (view) tick.current += 1;
        if (company.asking && company.stop && home && upright) {
            const { stop } = company;
            wanted.copy(stop.at).setY(stop.floor).applyMatrix4(world.copy(home.matrixWorld).invert());
            state.forEach((l, i) => {
                const kind = members[i].kind;
                if (l.hidden || isBeast(`c-${kind}`) || guests.some(g => g.i === i) || AWAY.has(l.clip) || l.pitch || Math.abs(l.y - wanted.y) > metre * 1.4) return;
                const x = l.x + ways[i * 3], z = l.z + ways[i * 3 + 1];
                offer(Math.hypot(x - wanted.x, z - wanted.z) / metre, asked[i], () => setGuests(old => [...old, {
                    i, who: guestOf(stop.id), kind, at: [x, l.y, z], facing: l.facing + ways[i * 3 + 2], metre: l.size * metre * stature(l, kin[i], false), clip: l.clip, tint: `#${l.tint.getHexString()}`,
                }]));
            });
        }
        const out = guests.length ? new Set(guests.filter(g => faces().some(f => f.who === g.who)).map(g => g.i)) : null;
        if (out?.size) stirred = true;
        if (home && !frozen && upright) stirred = lookUp(state, ways, looks, kin, metre, now, Math.min(delta, .1)) || stirred;
        if (!drive && !stirred && tick.current++ % 20) return;
        sorted.stale = true;
        for (const squad of squads) {
            const { bake, beast, ids, pace, cards, who, tall } = squad, [place, clips, times, turns, tints] = cards;
            let n = 0;
            for (const [slot, i] of ids.entries()) {
                const l = state[i];
                if (l.hidden || out?.has(i)) { before[i].clip = undefined; continue; }
                at.set(l.x + ways[i * 3], l.y, l.z + ways[i * 3 + 1]);
                turn.setFromEuler(angles.set(l.pitch, l.facing + ways[i * 3 + 2], 0));
                const height = l.size * metre * stature(l, kin[i], beast), girth = beast ? height : height * (.955 + kin[i] * .1);
                matrix.compose(at, turn, scale.set(girth, height, girth)).toArray(place, n * 16);
                const row = bake.clips[l.clip] ?? bake.clips.idle!;
                const other = beast ? undefined : secondPose(l.clip, i);
                const rate = beast ? l.rate : l.rate * (pace[WALKS[l.clip] ?? l.clip] ? pace[WALKS[l.clip] ?? l.clip]! / l.size : FREE.has(l.clip) ? .87 + kin[i] * .26 : 1);
                const left = leave(before[i], l.clip, row, other && bake.clips[other], l.since, rate, now, kin[i]);
                clips.set([row[0], row[1], row[2], left > 0 ? -before[i].from - 1 : other ? packPose(bake.clips[other]) : 0], n * 4);
                times.set([l.since, rate, beast ? 0 : kin[i]], n * 3);
                turns.set([beast ? 0 : looks[i * 3], beast ? 0 : looks[i * 3 + 1], beast ? 0 : looks[i * 3 + 2], left], n * 4);
                tints.set([l.tint.r, l.tint.g, l.tint.b], n * 3);
                tall[n] = height * HEIGHT;
                who[n++] = slot;
            }
            squad.present = n;
        }
    });

    // who is in the picture is only known once the lens has come to rest
    useFrame(({ camera, size }) => {
        const home = squads[0]?.drawn.parts[0].mesh.parent;
        if (!home) return;
        camera.updateMatrixWorld();
        home.updateWorldMatrix(true, false);
        const { lens } = sorted, { view } = company, e = home.matrixWorld.elements;
        let moved = sorted.stale || !cut.warm || squads.some(s => s.drawn.lit.news);
        for (const [k, m] of [camera.matrixWorld, camera.projectionMatrix, home.matrixWorld].entries()) for (let i = 0; i < 16; i++) {
            if (lens[k * 16 + i] === m.elements[i]) continue;
            lens[k * 16 + i] = m.elements[i];
            moved = true;
        }
        const lines = size.height * picture.share;
        if (lens[48] !== lines) moved = true;
        lens[48] = lines;
        if (!moved) return;
        sorted.stale = false;
        openEyes(camera);
        const upright = e[5] > .8 * Math.hypot(e[4], e[5], e[6]), large = home.matrixWorld.getMaxScaleOnAxis(), scaled = metre * large;
        const steps = TALL[tier], coarser = Math.min(1.25, Math.max(.7, 26 / detail)), zoom = camera.projectionMatrix.elements[5] * lines / 2;
        eye.setFromMatrixPosition(camera.matrixWorld);
        if (view) { vantage.copy(view.eye); gaze.copy(view.at); }
        let feetSeen = 0;
        for (const { drawn: { parts, caster, lit }, cards, who, present, tall: heights, held, beast } of squads) {
            const count = [0, 0, 0, 0];
            let sunny = 0, near = 0;
            const others: number[] = [], places = cards[0];
            lit.news = false;
            for (let n = 0; n < present; n++) {
                const c = n * 16, u = places[c + 12], v = places[c + 13], w = places[c + 14], tall = heights[n] * large, reach = tall * (beast ? 1.5 : 1.25), slot = who[n];
                const x = e[0] * u + e[4] * v + e[8] * w + e[12], foot = e[1] * u + e[5] * v + e[9] * w + e[13], y = foot + tall * .5, z = e[2] * u + e[6] * v + e[10] * w + e[14];
                // a body right against the lens is only a dark shape across the picture
                if (walker.active && Math.hypot(x - eye.x, z - eye.z) < scaled * (view ? 1.35 : .8)) continue;
                if (view && upright && inPicture(x, z, scaled, view.wide)) continue;
                const pixels = HEIGHT * scaled * zoom / Math.max(.01, Math.hypot(x - eye.x, y - eye.y, z - eye.z)), last = held[slot];
                let level = 3;
                for (let k = 0; k < 3; k++) if (pixels > steps[k] * (k ? coarser : 1) * (last < 0 || last === k ? .96 : last < k ? .96 : 1.04)) { level = k; break; }
                held[slot] = level;
                if (inView(x, y, z, reach)) {
                    enlist(parts[level], cards, n, count[level]++);
                    // someone lying on a bed or thrown over has no shadow under the feet
                    if (upright && Math.abs(places[c + 4]) + Math.abs(places[c + 6]) < .001 * places[c + 5]) {
                        for (let k = 0; k < 16; k++) feet.instanceMatrix.array[feetSeen * 16 + k] = places[c + k];
                        feet.instanceMatrix.array[feetSeen++ * 16 + 13] += .025 * metre;
                    }
                }
                if (!shadow || tier === 'low') continue;
                if (sunlit.lens && shadeInView(x, y, z, reach, Math.max(0, foot) + tall + 3 * scaled)) { enlist(caster, cards, n, sunny++); near = Math.max(near, pixels); } else if (lit.lamps) others.push(n);
            }
            for (const [level, part] of parts.entries()) {
                part.mesh.count = count[level];
                // everything is shown to the card once before the curtain rises
                part.mesh.visible = count[level] > 0 || !cut.warm;
                send(part, count[level]);
            }
            lit.sun = lit.all = sunny;
            // a lamp in the room may throw the shadow of somebody who stands behind the lens
            for (const n of others) enlist(caster, cards, n, lit.all++);
            // without a sun it stays in the list until the first lamp asks for it
            caster.mesh.visible = shadow && tier !== 'low' && (lit.all > 0 || !cut.warm || !sunlit.lens && !lit.lamps);
            // the finer the shadow, the finer the shape it needs
            caster.mesh.geometry = caster.shapes[lit.lamps || tier === 'ultra' && near > 150 ? 0 : near > steps[2] * coarser ? 1 : 2];
            send(caster, lit.all);
        }
        feet.count = feetSeen;
        feet.visible = feetSeen > 0 || !cut.warm;
        if (feetSeen) {
            feet.instanceMatrix.clearUpdateRanges();
            feet.instanceMatrix.addUpdateRange(0, feetSeen * 16);
            feet.instanceMatrix.needsUpdate = true;
        }
    }, .2);

    return <group userData={AIRY}><primitive object={feet} />{squads.map(({ drawn: { parts, caster } }) => <group key={caster.mesh.uuid}>{[...parts, caster].map(({ mesh }) => <primitive key={mesh.uuid} object={mesh} />)}</group>)}
        {guests.map(g => <Person key={g.who} model={`c-${g.kind}`} who={g.who} position={g.at} rotation={g.facing} metre={g.metre} clip={g.clip} phase={kin[g.i] * 9} tint={g.tint} watch>
            <mesh rotation-x={-Math.PI / 2} position-y={.025 * metre} renderOrder={1}><planeGeometry args={[1.15 * metre, .95 * metre]} /><meshBasicMaterial map={softSprite()} color="#15131a" transparent opacity={.5} depthWrite={false} /></mesh>
        </Person>)}</group>;
}
