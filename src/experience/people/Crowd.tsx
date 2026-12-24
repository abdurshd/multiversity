import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    Color, DynamicDrawUsage, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial, MeshStandardMaterial, Quaternion, RGBADepthPacking, Vector3,
    MeshBasicMaterial, PlaneGeometry, type BufferGeometry, type WebGLProgramParametersWithUniforms,
} from 'three';
import { softSprite } from '../world/textures';
import { bakeFigure, isBeast, useFigures, type Bake, type Figure } from './models';
import type { ClipName } from './clips';
import { walker } from '../walk/walkState';
import { useTier, type Tier } from '../look/tier';
import { packPose, RESTLESS, scatter, secondPose } from './restless';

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
}

const HEAD = /* glsl */`
    attribute vec4 skinIndex;
    attribute vec4 skinWeight;
    attribute vec4 crowdClip;
    attribute vec3 crowdTime;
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
    mat4 crowdMotion(float row, float last, float fps) {
        float f = max(crowdClock - crowdTime.x, 0.) * abs(fps) * crowdTime.y;
        f = fps < 0. ? min(f, last) : mod(f, last);
        float whole = floor(f);
        return crowdPose(row + whole) * (1. - f + whole) + crowdPose(row + min(whole + 1., last)) * (f - whole);
    }
    ${RESTLESS}
    mat4 crowdSkin() {
        // someone who stands about changes his pose now and then; only while he changes are both read
        float second = crowdClip.w > 0. ? crowdSecond() : 0.;
        if (second <= 0.) return crowdMotion(crowdClip.x, crowdClip.y - 1., crowdClip.z);
        mat4 other = crowdMotion(mod(crowdClip.w, 8192.), floor(crowdClip.w / 8192.) - 1., crowdClip.z);
        return second >= 1. ? other : crowdMotion(crowdClip.x, crowdClip.y - 1., crowdClip.z) * (1. - second) + other * second;
    }
`;

/** Each member's own head and colouring, from one number: broad or long, fair or dark, brown or grey. Zero leaves the model as it is. */
const KIN = /* glsl */`
    attribute float crowdHead;
    uniform vec3 crowdNeck;
    varying vec4 vKin;
    vec3 crowdShape(vec3 p) {
        float s = crowdTime.z;
        vKin = vec4(step(.001, s), fract(s * 17.31), fract(s * 29.77), fract(s * 43.13));
        vec3 k = (fract(s * vec3(7.13, 11.71, 23.37)) - .5) * vec3(.15, .11, .12) * vKin.x;
        return p + (p - crowdNeck) * k * crowdHead;
    }
`;
const KIN_COLOUR = /* glsl */`
    {
        // the head has the upper right quarter of the picture, loose hair the lower left
        float head = step(.5, vMapUv.x) * step(vMapUv.y, .5), locks = step(vMapUv.x, .5) * step(.5, vMapUv.y);
        float light = dot(diffuseColor.rgb, vec3(.3, .55, .15));
        float hair = max(locks, head * (1. - smoothstep(.05, .16, light))) * vKin.x;
        float grey = smoothstep(.84, 1., vKin.w) * .8;
        vec3 strand = diffuseColor.rgb * mix(vec3(.55), vec3(2.1, 1.65, 1.25), vKin.z * vKin.z);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(strand, vec3(light * 1.5 + .1), grey), hair * .9);
        diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.84, .8, .77), vec3(1.08, 1.06, 1.05), vKin.y), head * (1. - hair) * vKin.x);
    }
`;

/** Folds and a woollen grain for the sewn-on garments, which have no picture of their own. */
const WEAVE = /* glsl */`
    varying vec3 vCrowdTint;
    varying vec4 vCloth;
    float clothHash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float clothNoise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(mix(clothHash(i), clothHash(i + vec3(1, 0, 0)), f.x), mix(clothHash(i + vec3(0, 1, 0)), clothHash(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(clothHash(i + vec3(0, 0, 1)), clothHash(i + vec3(1, 0, 1)), f.x), mix(clothHash(i + vec3(0, 1, 1)), clothHash(i + vec3(1, 1, 1)), f.x), f.y), f.z) - .5;
    }
    float clothHeight(vec3 p) {
        float folds = clothNoise(p * 9. + clothNoise(p * 5.) * 2.) * 1.2 + clothNoise(p * 21.) * .5;
        return folds + clothNoise(p * 240.) * .5 * (1. - smoothstep(.0008, .003, length(fwidth(vCloth.xyz))));
    }
    vec3 clothNormal(vec3 n, float h) {
        vec3 at = -vViewPosition, dx = dFdx(at), dy = dFdy(at);
        vec3 r1 = cross(dy, n), r2 = cross(n, dx);
        float det = dot(dx, r1);
        // sampled one pixel along, because differences inside a block of four pixels would show as squares
        vec2 slope = vec2(clothHeight(vCloth.xyz + dFdx(vCloth.xyz)) - h, clothHeight(vCloth.xyz + dFdy(vCloth.xyz)) - h) * .02;
        vec3 grad = sign(det) * (slope.x * r1 + slope.y * r2);
        // a sliver seen exactly edge-on has no slope at all; one undefined normal would spread through the glow and blacken the whole picture
        vec3 bent = abs(det) * n - grad;
        float size = dot(bent, bent);
        return size > 1e-30 ? bent * inversesqrt(size) : n;
    }
`;

const clock = { value: 0 };
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function inject(shader: WebGLProgramParametersWithUniforms, bake: Bake, lit: boolean, neck?: Vector3) {
    shader.uniforms.crowdBones = { value: bake.texture };
    shader.uniforms.crowdClock = clock;
    let vertex = shader.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\n${lit ? 'attribute vec2 uv1; attribute vec3 crowdTint; varying vec3 vCrowdTint; varying vec4 vCloth;' : ''}`);
    if (lit) {
        shader.uniforms.crowdNeck = { value: neck };
        vertex = vertex.replace('void main() {', `${KIN}\nvoid main() {`);
        vertex = vertex.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n mat4 crowdM = crowdSkin(); objectNormal = mat3(crowdM) * objectNormal;')
            .replace('#include <begin_vertex>', 'vec3 transformed = crowdSway((crowdM * vec4(crowdShape(position), 1.)).xyz); vCrowdTint = mix(vec3(1.), crowdTint, uv1.x); vCloth = vec4(position, step(.9, uv1.x));');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vKin;\n${WEAVE}`)
            .replace('#include <color_fragment>', '#include <color_fragment>\n' + KIN_COLOUR + ' diffuseColor.rgb *= vCrowdTint; float crowdFold = vCloth.w > .5 ? clothHeight(vCloth.xyz) : 0.; diffuseColor.rgb *= 1. + crowdFold * .13;')
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (!(dot(normal, normal) > .5)) normal = normalize(vViewPosition); if (vCloth.w > .5) normal = clothNormal(normal, crowdFold);');
    } else {
        vertex = vertex.replace('#include <begin_vertex>', 'vec3 transformed = crowdSway((crowdSkin() * vec4(position, 1.)).xyz);');
    }
    shader.vertexShader = vertex;
}

function build(bake: Bake, geometry: BufferGeometry, count: number) {
    const shape = geometry.clone();
    const clip = new InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(DynamicDrawUsage);
    const time = new InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    const tint = new InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3).setUsage(DynamicDrawUsage);
    shape.setAttribute('crowdClip', clip);
    shape.setAttribute('crowdTime', time);
    shape.setAttribute('crowdTint', tint);
    const material = bake.material.clone();
    material.onBeforeCompile = shader => inject(shader, bake, true, geometry.userData.neck as Vector3);
    material.customProgramCacheKey = () => 'crowd';
    const mesh = new InstancedMesh(shape, material, count);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: bake.material.map, alphaTest: .42 });
    depth.onBeforeCompile = shader => inject(shader, bake, false);
    depth.customProgramCacheKey = () => 'crowd-depth';
    mesh.customDepthMaterial = depth;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.count = 0;
    return { mesh, clip, time, tint };
}

/** Kinds that come with more than one face. Members take turns, so that neighbours differ. */
const TWINS: Record<string, readonly string[]> = Object.fromEntries([
    'brodie', 'adrian', 'stahlhelm', 'soldier-1914', 'm1', 'pva', 'civilwar', 'greatcoat-1917', 'musketeer', 'grenadier', 'timurid-man', 'timurid-spear', 'timurid-woman', 'hanbok-man', 'hanbok-woman', 'east-officer', 'east-general', 'guard-1825', 'officer-1825-bare', 'victorian-gent', 'victorian-free', 'general', 'suit-man',
].map(kind => [kind, [kind, `${kind}-b`]]));

interface Squad {
    bake: Bake;
    /** Animals keep the coat they were given. */
    beast: boolean;
    ids: number[];
    /** Finest shape first, as in the bake. */
    parts: ReturnType<typeof build>[];
}

/** Metres from the eye within which a person gets the finest shape. */
const AIRY = { airy: true };
const FINE: Record<Tier, number> = { low: 0, high: 7, ultra: 16 };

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
        since: -(m.phase ?? (i * 7.31) % 9), rate: 1, hidden: false, tint: new Color(m.tint ?? '#ffffff'),
    }));
}

/** Motions that leave a person free to step aside or to look round. */
const FREE = new Set<ClipName>(['idle', 'breathe', 'look', 'wait', 'talk', 'talk2', 'listen', 'nod', 'think', 'walk', 'stroll', 'argue', 'cheer', 'clap']);
const GOING = new Set<ClipName>(['walk', 'stroll']);
const player = new Vector3(), lens = new Vector3();

/** People make way for the player and turn towards him as he comes near. Writes [aside x, aside z, turn] for each; false when nobody stirs. */
function makeWay(state: Live[], ways: Float32Array, metre: number, dt: number) {
    let stirred = false;
    const k = 1 - Math.exp(-dt * 6), slow = 1 - Math.exp(-dt * 3.2);
    for (let i = 0; i < state.length; i++) {
        const l = state[i], a = i * 3;
        let x = 0, z = 0, turned = 0;
        if (walker.active && !l.hidden && FREE.has(l.clip)) {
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
        if (!x && !z && !turned && !ways[a] && !ways[a + 1] && !ways[a + 2]) continue;
        ways[a] += (x - ways[a]) * k;
        ways[a + 1] += (z - ways[a + 1]) * k;
        ways[a + 2] += (turned - ways[a + 2]) * slow;
        if (Math.abs(ways[a]) + Math.abs(ways[a + 1]) + Math.abs(ways[a + 2]) < .002 && !turned) ways[a] = ways[a + 1] = ways[a + 2] = 0;
        stirred = true;
    }
    return stirred;
}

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
    const members = useMemo(() => (JSON.parse(text) as Member[]).map((m, i) => {
        const faces = TWINS[m.kind];
        // someone who stands alone gets a face by his place
        return faces ? { ...m, kind: faces[(i ? i + (i >> 1) + (i >> 3) : Math.floor(scatter(m.position[0] * 1.3 + m.position[2] * .7) * 9)) % faces.length] } : m;
    }), [text]);
    const kin = useMemo(() => members.map((m, i) => .02 + scatter(i * 1.7 + m.position[0] * .31 + m.position[2] * .17) * .97), [members]);
    const frozen = useMemo(still, []);
    const fine = FINE[useTier(s => s.tier)];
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
            return [{ bake, beast: isBeast(kind), ids, parts: bake.levels.map(shape => build(bake, shape, ids.length)) }];
        });
    }, [figures, kinds, members, extra]);
    useEffect(() => () => {
        for (const s of squads) for (const part of s.parts) {
            part.mesh.geometry.dispose();
            (part.mesh.material as MeshStandardMaterial).dispose();
            part.mesh.customDepthMaterial?.dispose();
            part.mesh.dispose();
        }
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
    const tick = useRef(0);
    const ways = useMemo(() => new Float32Array(members.length * 3), [members.length]);
    useEffect(() => { tick.current = 0; }, [squads, shadow, detail, fine]);

    useFrame(({ camera, clock: c }, delta) => {
        const now = frozen ? 0 : c.elapsedTime;
        clock.value = now;
        drive?.(state, now, frozen ? 0 : delta);
        // standing crowds only need sorting by distance now and then
        const home = squads[0]?.parts[0].mesh.parent;
        let stirred = false;
        // someone lying on a bed stays there, and has no shadow under the feet
        const e = home?.matrixWorld.elements, upright = !e || e[5] > .8 * Math.hypot(e[4], e[5], e[6]);
        if (home && !frozen && walker.active && upright) {
            player.copy(walker.position).applyMatrix4(world.copy(home.matrixWorld).invert());
            lens.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(world);
            stirred = makeWay(state, ways, metre, Math.min(delta, .1));
        }
        if (!drive && !stirred && tick.current++ % 20) return;
        let steps = 0;
        for (const { bake, beast, ids, parts } of squads) {
            const parent = parts[0].mesh.parent;
            if (!parent) continue;
            const count = [0, 0, 0];
            world.copy(parent.matrixWorld).invert();
            eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(world);
            for (const i of ids) {
                const l = state[i];
                if (l.hidden) continue;
                at.set(l.x + ways[i * 3], l.y, l.z + ways[i * 3 + 1]);
                const away = at.distanceTo(eye) / metre;
                // a body right against the lens is only a dark shape across the picture
                if (walker.active && Math.hypot(at.x - eye.x, at.z - eye.z) < metre * .8) continue;
                const level = away < Math.min(fine, detail) ? 0 : away < detail ? 1 : 2;
                const part = parts[level];
                const slot = count[level]++;
                turn.setFromEuler(angles.set(l.pitch, l.facing + ways[i * 3 + 2], 0));
                const height = l.size * metre, girth = beast ? height : height * (.955 + kin[i] * .1);
                matrix.compose(at, turn, scale.set(girth, height, girth));
                part.mesh.setMatrixAt(slot, matrix);
                if (!l.pitch && upright) {
                    matrix.elements[13] += .025 * metre;
                    feet.setMatrixAt(steps++, matrix);
                }
                const row = bake.clips[l.clip] ?? bake.clips.idle!;
                const other = beast ? undefined : secondPose(l.clip, i);
                part.clip.setXYZW(slot, row[0], row[1], row[2], other ? packPose(bake.clips[other]) : 0);
                part.time.setXYZ(slot, l.since, l.rate, beast ? 0 : kin[i]);
                part.tint.setXYZ(slot, l.tint.r, l.tint.g, l.tint.b);
            }
            for (const [level, part] of parts.entries()) {
                part.mesh.count = count[level];
                part.mesh.visible = count[level] > 0;
                part.mesh.castShadow = shadow;
                part.mesh.instanceMatrix.needsUpdate = part.clip.needsUpdate = part.time.needsUpdate = part.tint.needsUpdate = true;
            }
        }
        feet.count = steps;
        feet.instanceMatrix.needsUpdate = true;
    });

    return <group userData={AIRY}><primitive object={feet} />{squads.map(s => <group key={s.parts[0].mesh.uuid}>{s.parts.map(part => <primitive key={part.mesh.uuid} object={part.mesh} />)}</group>)}</group>;
}
