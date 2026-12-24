import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    Color, DynamicDrawUsage, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial, MeshStandardMaterial, Quaternion, RGBADepthPacking, Vector3,
    MeshBasicMaterial, PlaneGeometry, type BufferGeometry, type WebGLProgramParametersWithUniforms,
} from 'three';
import { softSprite } from '../world/textures';
import { bakeFigure, useFigures, type Bake, type Figure } from './models';
import type { ClipName } from './clips';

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
    mat4 crowdSkin() {
        float fps = abs(crowdClip.z), last = crowdClip.y - 1.;
        float f = max(crowdClock - crowdTime.x, 0.) * fps * crowdTime.y;
        f = crowdClip.z < 0. ? min(f, last) : mod(f, last);
        float whole = floor(f);
        return crowdPose(crowdClip.x + whole) * (1. - f + whole) + crowdPose(crowdClip.x + min(whole + 1., last)) * (f - whole);
    }
`;

const clock = { value: 0 };
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function inject(shader: WebGLProgramParametersWithUniforms, bake: Bake, lit: boolean) {
    shader.uniforms.crowdBones = { value: bake.texture };
    shader.uniforms.crowdClock = clock;
    let vertex = shader.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\n${lit ? 'attribute vec2 uv1; attribute vec3 crowdTint; varying vec3 vCrowdTint;' : ''}`);
    if (lit) {
        vertex = vertex.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n mat4 crowdM = crowdSkin(); objectNormal = mat3(crowdM) * objectNormal;')
            .replace('#include <begin_vertex>', 'vec3 transformed = (crowdM * vec4(position, 1.)).xyz; vCrowdTint = mix(vec3(1.), crowdTint, uv1.x);');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCrowdTint;')
            .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vCrowdTint;');
    } else {
        vertex = vertex.replace('#include <begin_vertex>', 'vec3 transformed = (crowdSkin() * vec4(position, 1.)).xyz;');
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
    material.onBeforeCompile = shader => inject(shader, bake, true);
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

interface Squad {
    bake: Bake;
    ids: number[];
    near: ReturnType<typeof build>;
    far: ReturnType<typeof build>;
}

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

/** People drawn by the hundred: skinned on the graphics card, in one or two draw calls for each kind. */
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
    const members = useMemo(() => JSON.parse(text) as Member[], [text]);
    const frozen = useMemo(still, []);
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
            const names = [...ids.map(i => members[i].clip ?? 'idle'), ...(extra ? extra.split(',') as ClipName[] : [])];
            const bake = bakeFigure(figure, names);
            return [{ bake, ids, near: build(bake, bake.near, ids.length), far: build(bake, bake.far, ids.length) }];
        });
    }, [figures, kinds, members, extra]);
    useEffect(() => () => {
        for (const s of squads) for (const part of [s.near, s.far]) {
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
    useEffect(() => { tick.current = 0; }, [squads, shadow, detail]);

    useFrame(({ camera, clock: c }, delta) => {
        const now = frozen ? 0 : c.elapsedTime;
        clock.value = now;
        drive?.(state, now, frozen ? 0 : delta);
        // standing crowds only need sorting into near and far now and then
        if (!drive && tick.current++ % 20) return;
        let steps = 0;
        for (const { bake, ids, near, far } of squads) {
            const parent = near.mesh.parent;
            if (!parent) continue;
            let n = 0, f = 0;
            world.copy(parent.matrixWorld).invert();
            eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(world);
            for (const i of ids) {
                const l = state[i];
                if (l.hidden) continue;
                at.set(l.x, l.y, l.z);
                const close = at.distanceTo(eye) < detail * metre;
                const part = close ? near : far;
                const slot = close ? n++ : f++;
                turn.setFromEuler(angles.set(l.pitch, l.facing, 0));
                matrix.compose(at, turn, scale.setScalar(l.size * metre));
                part.mesh.setMatrixAt(slot, matrix);
                if (!l.pitch) {
                    matrix.elements[13] += .025 * metre;
                    feet.setMatrixAt(steps++, matrix);
                }
                const row = bake.clips[l.clip] ?? bake.clips.idle!;
                part.clip.setXYZW(slot, row[0], row[1], row[2], 0);
                part.time.setXYZ(slot, l.since, l.rate, 0);
                part.tint.setXYZ(slot, l.tint.r, l.tint.g, l.tint.b);
            }
            for (const [part, count] of [[near, n], [far, f]] as const) {
                part.mesh.count = count;
                part.mesh.visible = count > 0;
                part.mesh.castShadow = shadow;
                part.mesh.instanceMatrix.needsUpdate = part.clip.needsUpdate = part.time.needsUpdate = part.tint.needsUpdate = true;
            }
        }
        feet.count = steps;
        feet.instanceMatrix.needsUpdate = true;
    });

    return <group><primitive object={feet} />{squads.map(s => <group key={s.near.mesh.uuid}><primitive object={s.near.mesh} /><primitive object={s.far.mesh} /></group>)}</group>;
}
