/* Cloud that is flown through: soft billows sorted from far to near, a white-out inside, a grey ceiling from below. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, RepeatWrapping, ShaderMaterial, type MeshBasicMaterial } from 'three';
import { canvasTexture } from '../world/textures';
import { useRun } from './run';
import { dice } from './track';

export interface Billow { x: number; y: number; z: number; size: number; /** 1 is white, 0 a thundercloud. */ pale: number; flat?: number }

/** Four different heaps of cloud, light above and grey below: a few round lumps, eaten away at the edge by noise. */
const billows = () => canvasTexture('ride-billows', 768, (ctx, s) => {
    const random = dice(99), half = s / 2, image = ctx.createImageData(s, s), grid = Float32Array.from({ length: 4096 }, () => random());
    const noise = (x: number, y: number) => {
        const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), at = (p: number, q: number) => grid[((q & 63) << 6) + (p & 63)];
        return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
    };
    const cloudy = (x: number, y: number) => { let sum = 0, share = .5; for (let k = 0; k < 5; k++) { sum += noise(x, y) * share; x = x * 2.07 + 11.3; y = y * 2.07 + 5.9; share *= .5; } return sum; };
    for (let c = 0; c < 4; c++) {
        const lumps = Array.from({ length: 9 }, (_, k) => { const x = (k / 8 - .5) * 1.16 + (random() - .5) * .14, tall = (1 - Math.abs(x) * 1.35) * (.55 + random() * .5); return [x, .2 - tall * .42, .2 + tall * .24]; });
        for (let py = 0; py < half; py++) for (let px = 0; px < half; px++) {
            const x = px / half * 2 - 1, y = py / half * 2 - 1, wander = cloudy(px / 26 + c * 17, py / 26), wx = x + (wander - .48) * .26, wy = y + (cloudy(px / 26 + 40, py / 26 + c * 23) - .48) * .26;
            let body = 0, height = 0;
            for (const [lx, ly, r] of lumps) { const d = 1 - ((wx - lx) ** 2 + (wy - ly) ** 2) / (r * r); if (d > 0) { body += d * d; height = Math.max(height, d * .5 + .5 * Math.min(1, Math.max(0, (ly - wy) / r * .5 + .5))); } }
            // the lower side is flat and frays out
            body *= 1 - Math.min(1, Math.max(0, (wy - .2) / .42));
            const edge = Math.min(1, Math.max(0, (1 - Math.max(Math.abs(x), Math.abs(y))) * 7)), dense = Math.min(1, Math.max(0, (body - .05 - (.5 - wander) * .5) * 2.1)), a = dense * dense * (3 - 2 * dense) * edge;
            const light = Math.min(1, Math.max(0, .34 + height * .62 - (y + .1) * .62 + (wander - .48) * 1.1)), k = ((py + Math.floor(c / 2) * half) * s + px + (c % 2) * half) * 4;
            image.data[k] = image.data[k + 1] = image.data[k + 2] = 150 + light * 105; image.data[k + 3] = a * 255;
        }
    }
    ctx.putImageData(image, 0, 0);
});

export function Clouds({ heaps, warm, shade, haze, thin }: { heaps: Billow[]; warm: string; shade: string; haze: string; /** How quickly far ones fade into the air. */ thin: number }) {
    const run = useRun();
    const mesh = useMemo(() => {
        const sorted = [...heaps].sort((a, b) => b.z - a.z), g = new InstancedBufferGeometry(), quad = new PlaneGeometry(1, 1), n = sorted.length, random = dice(7);
        g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv);
        g.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(sorted.flatMap(h => [h.x, h.y, h.z, h.size])), 4));
        g.setAttribute('look', new InstancedBufferAttribute(new Float32Array(sorted.flatMap(h => [Math.floor(random() * 4), h.pale, (random() - .5) * .22, h.flat ?? .62])), 4));
        g.instanceCount = n;
        const m = new ShaderMaterial({
            transparent: true, depthWrite: false,
            uniforms: { map: { value: billows() }, warm: { value: new Color(warm) }, shade: { value: new Color(shade) }, haze: { value: new Color(haze) }, thin: { value: thin }, metre: { value: 1 } },
            vertexShader: /* glsl */`attribute vec4 spot, look; uniform float metre; varying vec2 at; varying vec3 v;
                void main() {
                    vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.); float away = -seen.z / metre, near = smoothstep(4., spot.w * .75 + 14., away);
                    float s = sin(look.z), c = cos(look.z); vec2 p = position.xy * spot.w * metre * 1.25; p.y *= look.w * 1.1; p = mat2(c, s, -s, c) * p;
                    seen.xy += p; seen = near < .01 || away > 1500. ? vec4(0., 0., 9., 1.) : seen;
                    gl_Position = projectionMatrix * seen; at = (uv + vec2(mod(look.x, 2.), floor(look.x / 2.))) * .5; v = vec3(look.y, away, near);
                }`,
            fragmentShader: /* glsl */`uniform sampler2D map; uniform vec3 warm, shade, haze; uniform float thin; varying vec2 at; varying vec3 v;
                void main() {
                    vec4 c = texture2D(map, at); float a = c.a * v.z * (1. - smoothstep(1100., 1450., v.y)); if (a < .004) discard;
                    float lit = smoothstep(.62, 1., c.r); vec3 tone = mix(shade, warm, lit) * mix(.42, 1., v.x);
                    tone = mix(haze, tone, exp(-v.y * v.y * thin * thin)); gl_FragColor = vec4(tone, a);
                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>
                }`,
        });
        const mesh = new Mesh(g, m);
        mesh.frustumCulled = false; mesh.renderOrder = 3;
        return mesh;
    }, [heaps, warm, shade, haze, thin]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as ShaderMaterial).dispose(); }, [mesh]);
    useFrame(() => { (mesh.material as ShaderMaterial).uniforms.metre.value = run.course.metre; });
    return <primitive object={mesh} />;
}

const lid = () => canvasTexture('ride-lid', 512, (ctx, s) => {
    const random = dice(5);
    ctx.fillStyle = '#b4b6b7'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
        const x = random() * s, y = random() * s, r = 14 + random() * 70, v = random() < .56 ? 128 + random() * 24 : 196 + random() * 40;
        // drawn nine times, so that the sheet can be repeated
        for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { if (x + dx < -r || x + dx > s + r || y + dy < -r || y + dy > s + r) continue; const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgba(${v},${v + 2},${v + 4},.2)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); ctx.fillStyle = g; ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); }
    }
});

/** The underside of the cloud, over the whole country. */
export function Ceiling({ high, below, colour }: { high: number; below: (y: number) => number; colour: string }) {
    const run = useRun(), mesh = useRef<Mesh>(null), camera = useThree(s => s.camera);
    const map = useMemo(() => { const t = lid().clone(); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(9, 9); t.needsUpdate = true; return t; }, []);
    useEffect(() => () => map.dispose(), [map]);
    useFrame(() => {
        const m = mesh.current;
        if (!m) return;
        const x = camera.position.x / run.course.metre, z = camera.position.z / run.course.metre;
        m.position.set(x, high, z);
        map.offset.set(x / 5200 * 9, -z / 5200 * 9);
        (m.material as MeshBasicMaterial).opacity = below(run.going.y);
        m.visible = below(run.going.y) > .01;
    });
    return <mesh ref={mesh} rotation={[Math.PI / 2, 0, 0]} renderOrder={1}><planeGeometry args={[5200, 5200]} /><meshBasicMaterial map={map} color={colour} transparent side={DoubleSide} depthWrite={false} /></mesh>;
}
