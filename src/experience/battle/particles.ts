/* One pool of puffs, sparks and clods. A particle is written once, when it is born; the graphics card moves it from then on. */
import * as THREE from 'three';
import { softSprite } from '../world/textures';

export interface Puff {
    x: number; y: number; z: number;
    /** Starting speed, slowed by the air. */
    vx?: number; vy?: number; vz?: number;
    /** Seconds it lasts. */
    life: number;
    /** Width at birth and at the end, in scene units. */
    from: number; to: number;
    opacity: number;
    color: THREE.Color;
    /** How strongly the air slows it. */
    drag?: number;
    /** Pull of the ground; negative rises. */
    fall?: number;
}

const VERTEX = /* glsl */`
    attribute vec4 born;
    attribute vec4 push;
    attribute vec4 grow;
    attribute vec4 paint;
    uniform float now;
    uniform vec2 wind;
    varying vec2 at;
    varying vec4 tint;
    varying float seed;
    varying float young;
    void main() {
        float age = now - born.w, life = push.w, k = age / life;
        seed = fract(born.x * 7.13 + born.z * 3.77 + born.w);
        at = position.xy + .5;
        young = k;
        if (k < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        float drag = grow.z;
        vec3 p = born.xyz + push.xyz * (1. - exp(-drag * age)) / drag;
        p.y -= grow.w * age * age * .5;
        p.xz += wind * age * smoothstep(0., 2.5, age);
        #ifdef CLOD
            p.y = max(p.y, born.y);
            float turn = p.y > born.y + .01 ? age * (5. + seed * 9.) : seed * 6.;
        #else
            float turn = seed * 6.283 + age * (seed - .5) * .35;
        #endif
        float size = mix(grow.x, grow.y, 1. - pow(1. - k, 2.2));
        vec2 c = position.xy * size;
        c = vec2(c.x * cos(turn) - c.y * sin(turn), c.x * sin(turn) + c.y * cos(turn));
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        #ifdef CLOD
            tint = vec4(paint.rgb, 1. - smoothstep(.85, 1., k));
        #else
            tint = vec4(paint.rgb, paint.a * min(1., age * 14.) * pow(1. - k, 1.4) * smoothstep(3., 16., -eye.z));
        #endif
        eye.xy += c;
        gl_Position = projectionMatrix * eye;
    }
`;

const FRAGMENT = /* glsl */`
    uniform sampler2D sprite;
    varying vec2 at;
    varying vec4 tint;
    varying float seed;
    varying float young;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
    }
    void main() {
        #ifdef CLOD
            vec2 d = at - .5;
            float r = length(d * vec2(1., 1.3)) + (noise(at * 5. + seed * 40.) - .5) * .22;
            if (r > .34 || tint.a < .5) discard;
            gl_FragColor = vec4(tint.rgb * (.65 + at.y * .7), 1.);
        #else
            #ifdef GLOW
                float soft = texture2D(sprite, at).a;
                gl_FragColor = vec4(tint.rgb, soft * tint.a);
            #else
                // billows: the edge is eaten away as the puff thins, and the top catches the light
                vec2 q = at * 3.2 + seed * 50.;
                float n = noise(q + young) * .6 + noise(q * 2.3) * .28 + noise(q * 5.1) * .12;
                // pushed about by the same turbulence, so that no puff is a ball
                vec2 bent = at + (vec2(noise(q * .7 + 3.7 + young * .6), noise(q * .7 + 19.1 - young * .6)) - .5) * .5;
                bent = (bent - .5) * (1.08 + seed * .3) + .5;
                float soft = texture2D(sprite, bent).a * smoothstep(.5, .34, length(at - .5));
                float body = smoothstep(.08 + young * .22, 1., soft * (.42 + n * 1.1));
                gl_FragColor = vec4(tint.rgb * (.7 + n * .42), body * tint.a);
            #endif
        #endif
        #include <colorspace_fragment>
    }
`;

export class Pool {
    readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
    private readonly born: THREE.InstancedBufferAttribute;
    private readonly push: THREE.InstancedBufferAttribute;
    private readonly grow: THREE.InstancedBufferAttribute;
    private readonly paint: THREE.InstancedBufferAttribute;
    private next = 0;
    private now = 0;

    constructor(readonly capacity: number, kind: 'smoke' | 'glow' | 'clod', wind: readonly [number, number] = [1.1, .35]) {
        const quad = new THREE.PlaneGeometry();
        const shape = new THREE.InstancedBufferGeometry();
        shape.index = quad.index;
        shape.setAttribute('position', quad.attributes.position);
        const make = (name: string) => {
            const a = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(THREE.DynamicDrawUsage);
            shape.setAttribute(name, a);
            return a;
        };
        this.born = make('born');
        this.push = make('push');
        this.grow = make('grow');
        this.paint = make('paint');
        // unborn: long over
        for (let i = 0; i < capacity; i++) { this.born.setW(i, -1e4); this.push.setW(i, 1); this.grow.setZ(i, 1); }
        shape.instanceCount = capacity;
        this.mesh = new THREE.Mesh(shape, new THREE.ShaderMaterial({
            uniforms: { sprite: { value: softSprite() }, now: { value: 0 }, wind: { value: new THREE.Vector2(...(kind === 'smoke' ? wind : [0, 0])) } },
            defines: kind === 'smoke' ? {} : { [kind.toUpperCase()]: 1 },
            vertexShader: VERTEX, fragmentShader: FRAGMENT,
            transparent: kind !== 'clod', depthWrite: kind === 'clod',
            blending: kind === 'glow' ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: kind !== 'glow',
        }));
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = kind === 'glow' ? 4 : 3;
    }

    /** Call once a frame before adding anything. */
    tick(now: number) {
        this.now = now;
        this.mesh.material.uniforms.now.value = now;
        for (const a of [this.born, this.push, this.grow, this.paint]) a.clearUpdateRanges();
    }

    add(p: Puff, delay = 0) {
        const i = this.next;
        this.next = (i + 1) % this.capacity;
        this.born.setXYZW(i, p.x, p.y, p.z, this.now + delay);
        this.push.setXYZW(i, p.vx ?? 0, p.vy ?? 0, p.vz ?? 0, p.life);
        this.grow.setXYZW(i, p.from, p.to, p.drag ?? 1.2, p.fall ?? 0);
        this.paint.setXYZW(i, p.color.r, p.color.g, p.color.b, p.opacity);
        for (const a of [this.born, this.push, this.grow, this.paint]) {
            a.addUpdateRange(i * 4, 4);
            a.needsUpdate = true;
        }
    }

    dispose() {
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}
