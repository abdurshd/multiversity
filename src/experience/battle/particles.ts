/* One pool of puffs, sparks, clods or ground rings. A particle is written once, when it is born; the graphics card moves it from then on. */
import * as THREE from 'three';
import { PUFF, PUFF_AT, puffSheet, smokeLight } from '../look/puffs';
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
    /** Fire inside a cloud that dies down within a second, 0 to 1. */
    heat?: number;
    /** Height of the ground below it, where the cloud softly ends. */
    floor?: number;
    /** A spark drawn as a streak along its way: its length over its width. */
    streak?: number;
}

const VERTEX = /* glsl */`
    attribute vec4 born;
    attribute vec4 push;
    attribute vec4 grow;
    attribute vec4 paint;
    attribute vec3 more;
    uniform float now;
    uniform vec2 wind;
    varying vec2 at;
    varying vec4 tint;
    varying float seed;
    varying float young;
    varying float hot;
    varying float clear;
    varying vec3 vEye;
    varying vec2 vTurn;
    void main() {
        float age = now - born.w, life = push.w, k = age / life;
        seed = fract(born.x * 7.13 + born.z * 3.77 + born.w);
        at = position.xy + .5;
        young = k;
        hot = more.x * exp(-age * 3.4);
        clear = 1.;
        if (k < 0. || k >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        float drag = grow.z, slow = exp(-drag * age);
        vec3 p = born.xyz + push.xyz * (1. - slow) / drag;
        p.y -= grow.w * age * age * .5;
        p.xz += wind * age * smoothstep(0., 2.5, age);
        #ifdef CLOD
            p.y = max(p.y, born.y);
            float turn = p.y > born.y + .01 ? age * (5. + seed * 9.) : seed * 6.;
        #else
            float turn = seed * 6.283 + age * (seed - .5) * .3;
        #endif
        float size = mix(grow.x, grow.y, 1. - pow(1. - k, 2.2));
        vec2 c = position.xy * size;
        #ifdef RING
            // lies on the ground and runs outward
            vec4 eye = modelViewMatrix * vec4(p + vec3(c.x, 0., -c.y), 1.);
            tint = vec4(paint.rgb, paint.a * pow(1. - k, 1.3));
            vTurn = vec2(1., 0.);
        #else
            vec4 eye = modelViewMatrix * vec4(p, 1.);
            #ifdef GLOW
                if (more.z > 0.) {
                    // drawn out along its way
                    vec3 way = (viewMatrix * vec4(push.xyz * slow - vec3(0., grow.w * age, 0.), 0.)).xyz;
                    vec2 on = length(way.xy) > .01 ? normalize(way.xy) : vec2(0., 1.);
                    c = vec2(on.y, -on.x) * c.x + on * c.y * more.z;
                    turn = 0.;
                }
            #endif
            vTurn = vec2(cos(turn), sin(turn));
            c = vec2(c.x * vTurn.x - c.y * vTurn.y, c.x * vTurn.y + c.y * vTurn.x);
            #ifdef CLOD
                tint = vec4(paint.rgb, 1. - smoothstep(.85, 1., k));
            #else
                // a cloud before the lens would hide everything
                tint = vec4(paint.rgb, paint.a * min(1., age * 14.) * pow(1. - k, 1.4) * smoothstep(size * .25 + 1., size * 1.1 + 5., -eye.z));
                #ifndef GLOW
                    // height of this corner above the ground, in widths of the cloud
                    clear = (p.y + c.y * viewMatrix[1][1] + c.x * viewMatrix[1][0] - more.y) / (size * .24 + .1);
                #endif
            #endif
            eye.xy += c;
        #endif
        vEye = eye.xyz;
        gl_Position = projectionMatrix * eye;
    }
`;

const FRAGMENT = /* glsl */`
    uniform sampler2D sprite;
    uniform vec4 haze;
    varying vec2 at;
    varying vec4 tint;
    varying float seed;
    varying float young;
    varying float hot;
    varying float clear;
    varying vec3 vEye;
    varying vec2 vTurn;
    ${PUFF}
    ${PUFF_AT}
    /** The thickness of a cloud read as noise: the sheet, folded back at its edges so that no seam shows. */
    float tongue(vec2 p, float pick) { return textureLod(puffs, puffAt(abs(fract(p * .5) * 2. - 1.), pick), 1.).b; }
    void main() {
        float far = haze.a * length(vEye);
        far = 1. - exp(-far * far);
        #ifdef CLOD
            vec4 lump = texture2D(puffs, puffAt(at, seed));
            if (lump.a < .5 || tint.a < .5) discard;
            gl_FragColor = vec4(mix(tint.rgb * puffLight(lump, vEye, vTurn, 0.), haze.rgb, far), 1.);
        #else
            #ifdef GLOW
                float soft = texture2D(sprite, at).a;
                gl_FragColor = vec4(tint.rgb, soft * soft * tint.a);
            #else
                #ifdef RING
                    vec2 d = at * 2. - 1.;
                    float r = length(d), grain = textureLod(puffs, puffAt(fract(d * 1.3 + seed), seed), 1.).b;
                    float rough = r + (grain - .5) * .34, band = smoothstep(.4, .8, rough) * smoothstep(1., .74, rough) * smoothstep(1., .93, r) * (.45 + grain * .9);
                    gl_FragColor = vec4(tint.rgb * (sunTone * .75 + skyTone), band * tint.a);
                #else
                    vec4 lump = texture2D(puffs, puffAt(at, seed));
                    // the edge is eaten away as the cloud thins
                    float rub = young * .72 - .3, body = lump.a * smoothstep(rub, rub + .42, lump.b) * smoothstep(0., 1., clear);
                    if (body * tint.a < .004) discard;
                    vec3 tone = tint.rgb * puffLight(lump, vEye, vTurn, 1. - body);
                    if (hot > .02) {
                        // it burns in the folds of the cloud, with soot round it: tongues of two sizes that roll outward
                        vec2 q = at - .5;
                        float big = tongue(q * (1.7 - young * 1.2) + seed * 5., seed * 3.7), small = tongue(q * (4.4 - young * 3.) - seed * 9., seed * 5.3);
                        float fire = clamp(hot * (lump.b * 1.25 + big * 1.35 + small * .8 - 1.32) + (hot - .8) * .3, 0., 1.);
                        vec3 flame = mix(vec3(.3, .03, .006), vec3(1.75, .4, .045), smoothstep(.05, .34, fire));
                        flame = mix(flame, vec3(3.3, 1.35, .24), smoothstep(.34, .68, fire));
                        flame = mix(flame, vec3(4.6, 3.2, 1.5), smoothstep(.74, 1., fire));
                        tone = mix(tone * (1. - .62 * min(1., hot * 1.4)), flame, smoothstep(.02, .24, fire));
                        body = mix(body, min(1., body * 1.7), fire);
                    }
                    gl_FragColor = vec4(mix(tone, haze.rgb, far), body * tint.a);
                #endif
            #endif
        #endif
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }
`;

type Kind = 'smoke' | 'glow' | 'clod' | 'ring';

export class Pool {
    readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
    private readonly born: THREE.InstancedBufferAttribute;
    private readonly push: THREE.InstancedBufferAttribute;
    private readonly grow: THREE.InstancedBufferAttribute;
    private readonly paint: THREE.InstancedBufferAttribute;
    private readonly more: THREE.InstancedBufferAttribute;
    private readonly all: THREE.InstancedBufferAttribute[];
    private next = 0;
    private now = 0;

    constructor(readonly capacity: number, kind: Kind, wind: readonly [number, number] = [1.1, .35]) {
        const quad = new THREE.PlaneGeometry();
        const shape = new THREE.InstancedBufferGeometry();
        shape.index = quad.index;
        shape.setAttribute('position', quad.attributes.position);
        const make = (name: string, size = 4) => {
            const a = new THREE.InstancedBufferAttribute(new Float32Array(capacity * size), size).setUsage(THREE.DynamicDrawUsage);
            shape.setAttribute(name, a);
            return a;
        };
        this.born = make('born');
        this.push = make('push');
        this.grow = make('grow');
        this.paint = make('paint');
        this.more = make('more', 3);
        this.all = [this.born, this.push, this.grow, this.paint, this.more];
        // unborn: long over
        for (let i = 0; i < capacity; i++) { this.born.setW(i, -1e4); this.push.setW(i, 1); this.grow.setZ(i, 1); }
        shape.instanceCount = capacity;
        const drifts = kind === 'smoke' ? wind : [0, 0];
        this.mesh = new THREE.Mesh(shape, new THREE.ShaderMaterial({
            uniforms: { sprite: { value: softSprite() }, puffs: { value: puffSheet() }, now: { value: 0 }, wind: { value: new THREE.Vector2(drifts[0], drifts[1]) }, haze: { value: new THREE.Vector4(.7, .7, .7, 0) }, ...smokeLight },
            defines: kind === 'smoke' ? {} : { [kind.toUpperCase()]: 1 },
            vertexShader: VERTEX, fragmentShader: FRAGMENT,
            transparent: kind !== 'clod', depthWrite: kind === 'clod',
            blending: kind === 'glow' ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: kind !== 'glow',
            ...(kind === 'ring' && { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
        }));
        this.mesh.frustumCulled = false;
        this.mesh.userData.airy = true;
        this.mesh.renderOrder = kind === 'glow' ? 4 : kind === 'ring' ? 2 : 3;
    }

    /** Call once a frame before adding anything. */
    tick(now: number, fog?: THREE.Fog | THREE.FogExp2 | null) {
        this.now = now;
        const { uniforms } = this.mesh.material;
        uniforms.now.value = now;
        if (fog) uniforms.haze.value.set(fog.color.r, fog.color.g, fog.color.b, 'density' in fog ? fog.density * .8 : 0);
        for (const a of this.all) a.clearUpdateRanges();
    }

    add(p: Puff, delay = 0) {
        const i = this.next;
        this.next = (i + 1) % this.capacity;
        this.born.setXYZW(i, p.x, p.y, p.z, this.now + delay);
        this.push.setXYZW(i, p.vx ?? 0, p.vy ?? 0, p.vz ?? 0, p.life);
        this.grow.setXYZW(i, p.from, p.to, p.drag ?? 1.2, p.fall ?? 0);
        this.paint.setXYZW(i, p.color.r, p.color.g, p.color.b, p.opacity);
        this.more.setXYZ(i, p.heat ?? 0, p.floor ?? p.y - 90, p.streak ?? 0);
        for (const a of this.all) {
            a.addUpdateRange(i * a.itemSize, a.itemSize);
            a.needsUpdate = true;
        }
    }

    dispose() {
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}
