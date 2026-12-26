/* What a battle does to the ground it is fought on: grass trodden into mud where men and horses pass, ruts, and scorched earth round
   every burst. One sheet over the whole field reads the same map as the grass does. */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { TREAD, tread } from '../look/tread';
import type { BattleDeployment } from '../types';

const WIDE = 212;
const SKIP = { airy: true };

const HEAD = /* glsl */ `
    varying vec2 vField; varying float vEven;
    uniform vec3 mudTone, charTone; uniform vec4 mudWays; uniform vec3 mudRiver;
    ${TREAD}
    float mudHash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
    float mudNoise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mudHash(i), mudHash(i + vec2(1., 0.)), f.x), mix(mudHash(i + vec2(0., 1.)), mudHash(i + 1.), f.x), f.y);
    }
    float mudWet;`;

const PAINT = /* glsl */ `
    {
        float broad = mudNoise(vField * .33), fine = mudNoise(vField * 1.7 + 9.), grit = mudNoise(vField * 5.3 + 3.);
        // the edge of a trodden patch is ragged
        vec2 spot = vField + (vec2(broad, mudNoise(vField * .37 + 40.)) - .5) * 3.2 + (fine - .5) * .9;
        vec2 at = spot / 220. + .5;
        vec2 worn = textureLod(treadMap, at, 0.).rg;
        float mud = smoothstep(.16, .78, worn.r + (fine - .5) * .42 + (grit - .5) * .2) * mudWays.x;
        float burnt = smoothstep(.08, .74, worn.g + (fine - .5) * .34 + (grit - .5) * .2) * mudWays.y;
        // where water runs there is nothing to tread
        mud *= smoothstep(mudRiver.y, mudRiver.y + 4., abs(vField.y - mudRiver.x) + (1. - mudRiver.z) * 99.);
        // after rain the puddles spread
        mudWet = min(1., mud * smoothstep(.56, .72, broad + (1. - grit) * .1 + (mudWays.z - 1.) * .2) * mudWays.z);
        vec3 soil = mudTone * (.72 + fine * .34 + grit * .26) * (1. - mudWet * .36);
        diffuseColor.rgb = mix(soil, charTone * (.6 + grit * .8), burnt);
        vec2 edge = 1. - smoothstep(vec2(${(WIDE / 2 - 14).toFixed(1)}), vec2(${(WIDE / 2).toFixed(1)}), abs(vField));
        diffuseColor.a = max(mud * mudWays.w, burnt * .84) * vEven * edge.x * edge.y;
        if (diffuseColor.a < .01) discard;
    }`;

const RELIEF = /* glsl */ `
    {
        // clods and footprints
        const float e = .16;
        float here = mudNoise(vField * 2.6) + mudNoise(vField * 5.9) * .45;
        vec2 fall = vec2(mudNoise((vField + vec2(e, 0.)) * 2.6) + mudNoise((vField + vec2(e, 0.)) * 5.9) * .45, mudNoise((vField + vec2(0., e)) * 2.6) + mudNoise((vField + vec2(0., e)) * 5.9) * .45) - here;
        normal = normalize(normal - (viewMatrix * vec4(fall.x, 0., fall.y, 0.)).xyz * 1.5 * (1. - mudWet * .85));
    }`;

/** `street` ground only burns; sand and snow are scuffed rather than muddy. */
export function Ground({ field, tone, kind, compact, wet = false }: { wet?: boolean; field: BattleDeployment; tone: THREE.Color; kind: 'soil' | 'loose' | 'street'; compact: boolean }) {
    const shape = useMemo(() => {
        const height = field.elevation, cells = height ? compact ? 70 : 140 : 1;
        const g = new THREE.PlaneGeometry(WIDE, WIDE, cells, cells).rotateX(-Math.PI / 2), at = g.attributes.position, even = new Float32Array(at.count).fill(1);
        if (height) {
            for (let i = 0; i < at.count; i++) {
                const x = at.getX(i), z = at.getZ(i), y = height(x, z), d = 1.2;
                at.setY(i, y);
                // a bridge, a wall or a step in the ground carries no mud
                const steep = Math.max(Math.abs(height(x + d, z) - y), Math.abs(height(x - d, z) - y), Math.abs(height(x, z + d) - y), Math.abs(height(x, z - d) - y)) / d;
                even[i] = 1 - THREE.MathUtils.smoothstep(steep, .4, .62);
            }
            g.computeVertexNormals();
        }
        g.setAttribute('even', new THREE.BufferAttribute(even, 1));
        return g;
    }, [field, compact]);
    const material = useMemo(() => {
        const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
        m.userData.grain = 'none';
        const river = field.objective.terrain === 'river';
        const uniforms = {
            ...tread, mudTone: { value: tone.clone() }, charTone: { value: new THREE.Color('#1d1813') },
            mudWays: { value: new THREE.Vector4(kind === 'street' ? 0 : 1, kind === 'street' ? .8 : 1, kind === 'soil' ? wet ? 1.9 : 1 : 0, kind === 'soil' ? wet ? .93 : .84 : .6) },
            mudRiver: { value: new THREE.Vector3(field.objective.at[1], 7, river ? 1 : 0) },
        };
        m.onBeforeCompile = shader => {
            Object.assign(shader.uniforms, uniforms);
            shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float even; varying vec2 vField; varying float vEven;')
                .replace('#include <begin_vertex>', '#include <begin_vertex>\nvField = position.xz; vEven = even; transformed.y += .07;');
            shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${HEAD}`)
                .replace('#include <color_fragment>', `#include <color_fragment>${PAINT}`)
                .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .42, mudWet);')
                .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${compact ? '' : RELIEF}`);
        };
        m.customProgramCacheKey = () => compact ? 'battle-ground-plain' : 'battle-ground';
        return m;
    }, [field, tone, kind, compact, wet]);
    useEffect(() => () => shape.dispose(), [shape]);
    useEffect(() => () => material.dispose(), [material]);
    return <mesh geometry={shape} material={material} receiveShadow renderOrder={-1} userData={SKIP} dispose={null} />;
}
