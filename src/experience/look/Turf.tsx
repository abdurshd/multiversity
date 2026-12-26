/* Standing grass on every open patch of ground. The scene is looked at once from above to learn where bare soil lies
   under the open sky and which colour it has; the graphics card then grows a field that follows the player. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
    Box3, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Frustum, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, MathUtils, Matrix4, Mesh, MeshStandardMaterial, NearestFilter,
    NoBlending, OrthographicCamera, SRGBColorSpace, ShaderMaterial, Vector3, Vector4, WebGLRenderTarget, type Material, type Object3D, type PerspectiveCamera, type Scene, type WebGLRenderer,
} from 'three';
import { useExperience } from '../store';
import type { EnvironmentId } from '../types';
import { mulberry32 } from '../world/parts';
import { breeze, GUST, wind } from './gust';
import { picture } from './pace';
import { useTier } from './tier';
import { TREAD, tread } from './tread';

interface Growth {
    tall: number;
    /** Share of the ground that is covered, 0 to 1. */
    thick: number;
    /** Dry straw mixed among the green, 0 to 1. */
    dry?: number;
    /** Flower heads, one in this many tufts. */
    flowers?: { one: number; colours: string[] };
    /** Only where the soil itself is painted green, not on trodden earth. */
    green?: boolean;
}

const POPPIES = ['#c43a2c', '#d1452f', '#4d68b8', '#efe9d6'], MEADOW = ['#efe9d6', '#e2c24a', '#c9b6d8'];

const GROWTH: Partial<Record<EnvironmentId, Growth>> = {
    'marne-1914': { tall: .72, thick: 1, dry: .3, flowers: { one: 14, colours: POPPIES } },
    gettysburg: { tall: .8, thick: 1, dry: .45, flowers: { one: 24, colours: MEADOW } },
    antietam: { tall: .74, thick: 1, dry: .35, flowers: { one: 22, colours: MEADOW } },
    valmy: { tall: .56, thick: .95, dry: .25, flowers: { one: 34, colours: MEADOW } },
    marengo: { tall: .52, thick: .95, dry: .25, flowers: { one: 20, colours: POPPIES } },
    varennes: { tall: .56, thick: .8, dry: .1 },
    yorktown: { tall: .56, thick: .85, dry: .4 },
    versailles: { tall: .2, thick: 1, dry: .05 },
    philadelphia: { tall: .28, thick: .85, dry: .1, flowers: { one: 60, colours: MEADOW } },
    london: { tall: .26, thick: .6, dry: .1 },
    springfield: { tall: .4, thick: .5, dry: .5 },
    'washington-1861': { tall: .3, thick: .7, dry: .2 },
    'washington-1917': { tall: .3, thick: .7, dry: .2 },
    compiegne: { tall: .46, thick: .7, dry: .3 },
    'berlin-1933': { tall: .24, thick: .7, dry: .15 },
    'berlin-1948': { tall: .32, thick: .8, dry: .3 },
    'london-1940': { tall: .17, thick: 1, dry: .06 },
    'sudeten-1938': { tall: .62, thick: 1, dry: .2, flowers: { one: 20, colours: MEADOW } },
    'southwick-1944': { tall: .5, thick: .9, dry: .1, flowers: { one: 40, colours: MEADOW } },
    'busan-1950': { tall: .6, thick: .75, dry: .35 },
    'seoul-1945': { tall: .3, thick: .4, dry: .4 },
    'panmunjom-1953': { tall: .5, thick: .8, dry: .3 },
    'reykjavik-1986': { tall: .46, thick: .95, dry: .5, flowers: { one: 40, colours: MEADOW } },
    'cuba-1962': { tall: .7, thick: .9, dry: .1 },
    'wolfsschanze-1944': { tall: .36, thick: .6, dry: .2 },
    anatolia: { tall: .46, thick: .42, dry: .9 },
    'great-wall': { tall: .4, thick: .3, dry: .95 },
    'observatory-1405': { tall: .34, thick: .95, dry: .08, green: true, flowers: { one: 18, colours: ['#c43a2c', '#d1452f', '#e2c24a', '#efe9d6', '#d98a3a'] } },
};

// ─── The look from above ────────────────────────────────────────────────────
const REACH = 280, CEILING = 45;

/** Colour of the soil a mesh shows, or null where nothing grows. */
function soilOf(material: Material): Color | null {
    if (!(material instanceof MeshStandardMaterial)) return null;
    const tint = material.map?.userData.turf as string | undefined;
    if (tint) return new Color().setStyle(tint, SRGBColorSpace).multiply(material.color);
    return material.userData.grain === 'ground' ? material.color.clone() : null;
}

const flat = (vertexColors: boolean) => new ShaderMaterial({
    vertexColors, side: DoubleSide, blending: NoBlending, uniforms: { soil: { value: new Color() } },
    vertexShader: /* glsl */ `
        varying vec3 vSoil; varying float vUp;
        void main() {
            vSoil = vec3(1.);
            #ifdef USE_COLOR
                vSoil = color.rgb;
            #endif
            #include <begin_vertex>
            #include <project_vertex>
            vUp = (modelMatrix * vec4(transformed, 1.)).y;
        }`,
    fragmentShader: 'uniform vec3 soil; varying vec3 vSoil; varying float vUp; void main() { gl_FragColor = vec4(vSoil * soil, vUp); }',
});

/** Draws soil in its own colour with its height in alpha, and everything that covers it in black. */
function survey(gl: WebGLRenderer, scene: Scene, camera: OrthographicCamera, target: WebGLRenderTarget, paint: { cover: ShaderMaterial; plain: ShaderMaterial; tinted: ShaderMaterial }) {
    const hidden: Object3D[] = [], ground: { mesh: Mesh; own: Mesh['material']; soil: Color }[] = [];
    const hide = (object: Object3D) => { if (object.visible) { object.visible = false; hidden.push(object); } };
    const walk = (object: Object3D) => {
        if (!object.visible) return;
        const mesh = object as Mesh;
        if (object.userData.airy || 'isPoints' in object || 'isSprite' in object || 'isLine' in object || 'isSkinnedMesh' in object) { hide(object); return; }
        if (mesh.isMesh) {
            const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, soil = soilOf(material);
            if (soil && !('isInstancedMesh' in mesh)) { ground.push({ mesh, own: mesh.material, soil }); hide(mesh); }
            else if (!material.visible || !material.depthWrite || material.transparent && material.opacity < .9) hide(mesh);
        }
        object.children.forEach(walk);
    };
    walk(scene);
    const { autoClear } = gl, shadows = gl.shadowMap.autoUpdate, previous = gl.getRenderTarget(), { background, overrideMaterial } = scene;
    const clear = gl.getClearColor(new Color()), alpha = gl.getClearAlpha();
    scene.background = null;
    gl.shadowMap.autoUpdate = false;
    gl.autoClear = false;
    gl.setRenderTarget(target);
    gl.setClearColor(0x000000, 0);
    gl.clear();
    scene.overrideMaterial = paint.cover;
    gl.render(scene, camera);
    scene.overrideMaterial = null;
    const world = scene.matrixWorldAutoUpdate;
    scene.matrixWorldAutoUpdate = false;
    for (const { mesh, soil } of ground) {
        const brush = mesh.geometry.getAttribute('color') ? paint.tinted : paint.plain;
        brush.uniforms.soil.value.copy(soil);
        brush.uniformsNeedUpdate = true;
        const stroke = new Mesh(mesh.geometry, brush);
        stroke.matrixAutoUpdate = false;
        stroke.matrixWorldAutoUpdate = false;
        stroke.matrixWorld.copy(mesh.matrixWorld);
        gl.render(stroke, camera);
    }
    scene.matrixWorldAutoUpdate = world;
    hidden.forEach(object => { object.visible = true; });
    scene.background = background;
    scene.overrideMaterial = overrideMaterial;
    gl.setClearColor(clear, alpha);
    gl.setRenderTarget(previous);
    gl.shadowMap.autoUpdate = shadows;
    gl.autoClear = autoClear;
}

// ─── Blades ─────────────────────────────────────────────────────────────────
/** `plain`: each blade is one straight triangle, for tufts so far off that nobody sees them bend. Its foot is wider, so that it covers as much ground as a bent one. */
function tuft(blades: number, plain = false) {
    const at: number[] = [], normal: number[] = [], tone: number[] = [], index: number[] = [];
    for (let i = 0; i < blades; i++) {
        const a = i * 2.4, r = .06 + (i % 5) * .13, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .5 + (i * 37 % 10) / 17, bend = .16 + (i % 4) * .08;
        const dx = Math.cos(a + 1.2) * .026, dz = Math.sin(a + 1.2) * .026, b = at.length / 3, u = Math.cos(a) * bend, v = Math.sin(a) * bend;
        if (plain) {
            at.push(x - dx * 1.3, 0, z - dz * 1.3, x + dx * 1.3, 0, z + dz * 1.3, x + u, h, z + v);
            for (let k = 0; k < 3; k++) normal.push(Math.cos(a) * .3, .95, Math.sin(a) * .3);
            for (const k of [.55, .55, 1.45]) tone.push(k, k, k);
            index.push(b, b + 1, b + 2);
            continue;
        }
        at.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x - dx * .7 + u * .4, h * .6, z - dz * .7 + v * .4, x + dx * .7 + u * .4, h * .6, z + dz * .7 + v * .4, x + u, h, z + v);
        for (let k = 0; k < 5; k++) normal.push(Math.cos(a) * .3, .95, Math.sin(a) * .3);
        for (const k of [.55, .55, 1, 1, 1.45]) tone.push(k, k, k);
        index.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
    return { at, normal, tone, index };
}

function flower() {
    const at: number[] = [], normal: number[] = [], tone: number[] = [], index: number[] = [];
    for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2, n = i * 4;
        for (const [r, turn, y] of [[.015, 0, 1.04], [.12, -.5, 1.09], [.155, 0, 1.12], [.12, .5, 1.09]]) { at.push(Math.cos(a + turn) * r, y, Math.sin(a + turn) * r); normal.push(0, 1, 0); tone.push(1, 1, 1); }
        index.push(n, n + 2, n + 1, n, n + 3, n + 2);
    }
    return { at, normal, tone, index };
}

/** The field is sown in beds, so that only those before the lens are drawn. */
const BEDS = 16;

interface Sown { count: number; seeds: Float32Array; petals: Float32Array | null; /** Where each bed begins. */ from: Uint32Array }

function sow(count: number, seed: number, colours?: string[]): Sown {
    const random = mulberry32(seed), c = new Color(), beds: number[][][] = Array.from({ length: BEDS * BEDS }, () => []);
    for (let i = 0; i < count; i++) {
        const one = [random(), random(), random(), random()];
        if (colours) one.push(...c.set(colours[Math.floor(random() * colours.length)]).toArray());
        beds[Math.floor(one[1] * BEDS) * BEDS + Math.floor(one[0] * BEDS)].push(one);
    }
    const seeds = new Float32Array(count * 4), petals = colours ? new Float32Array(count * 3) : null, from = new Uint32Array(beds.length + 1);
    for (const [bed, all] of beds.entries()) {
        from[bed + 1] = from[bed] + all.length;
        for (const [i, one] of all.entries()) {
            seeds.set(one.slice(0, 4), (from[bed] + i) * 4);
            petals?.set(one.slice(4), (from[bed] + i) * 3);
        }
    }
    return { count, seeds, petals, from };
}

/** One kind of blade and the beds in which it is drawn now. */
class Stand {
    readonly geometry = new InstancedBufferGeometry();
    private readonly copies: { from: Float32Array; to: InstancedBufferAttribute }[];
    private shown = '';

    constructor({ at, normal, tone, index }: ReturnType<typeof tuft>, private readonly sown: Sown) {
        const { geometry: g } = this;
        g.setAttribute('position', new Float32BufferAttribute(at, 3));
        g.setAttribute('normal', new Float32BufferAttribute(normal, 3));
        g.setAttribute('color', new Float32BufferAttribute(tone, 3));
        g.setIndex(index);
        const copy = (name: string, from: Float32Array, size: number) => {
            const to = new InstancedBufferAttribute(new Float32Array(from.length), size).setUsage(DynamicDrawUsage);
            g.setAttribute(name, to);
            return { from, to };
        };
        this.copies = [copy('seed', sown.seeds, 4)];
        if (sown.petals) this.copies.push(copy('petal', sown.petals, 3));
        g.instanceCount = 0;
    }

    show(beds: number[]) {
        const key = beds.join();
        if (key === this.shown) return;
        this.shown = key;
        const { from } = this.sown;
        let count = 0;
        for (const bed of beds) {
            for (const { from: seeds, to } of this.copies) (to.array as Float32Array).set(seeds.subarray(from[bed] * to.itemSize, from[bed + 1] * to.itemSize), count * to.itemSize);
            count += from[bed + 1] - from[bed];
        }
        for (const { to } of this.copies) {
            to.clearUpdateRanges();
            to.addUpdateRange(0, count * to.itemSize);
            to.needsUpdate = true;
        }
        this.geometry.instanceCount = count;
    }
}

const lens = new Frustum(), both = new Matrix4(), bed = new Box3();

/** The beds before the lens, those close by first and the rest after. `mid` and `wide` say where the field lies. */
function bedsInView(camera: PerspectiveCamera, mid: Vector3, wide: number, close: number) {
    lens.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, both.copy(camera.matrixWorld).invert()));
    const near: number[] = [], far: number[] = [], size = wide / BEDS, reach = wide * .675;
    // a bed on the rim of the field lies half on this side of it and half on the other
    const along = (i: number, at: number) => {
        const c = MathUtils.euclideanModulo((i + .5) * size - at + wide / 2, wide) - wide / 2 + at;
        return c - at < (size - wide) / 2 ? [c, c + wide] : c - at > (wide - size) / 2 ? [c, c - wide] : [c];
    };
    const xs = Array.from({ length: BEDS }, (_, i) => along(i, mid.x)), zs = Array.from({ length: BEDS }, (_, i) => along(i, mid.z));
    for (let j = 0; j < BEDS; j++) for (let i = 0; i < BEDS; i++) {
        let closest = Infinity;
        for (const x of xs[i]) for (const z of zs[j]) {
            // blades lean out of their bed, and the ground may be a hill
            bed.min.set(x - size / 2 - 1, -8, z - size / 2 - 1);
            bed.max.set(x + size / 2 + 1, CEILING, z + size / 2 + 1);
            const away = Math.hypot(Math.max(0, Math.abs(x - camera.position.x) - size / 2), Math.max(0, Math.abs(z - camera.position.z) - size / 2));
            if (away < Math.min(reach, closest) && lens.intersectsBox(bed)) closest = away;
        }
        if (closest < Infinity) (closest < close ? near : far).push(j * BEDS + i);
    }
    return [near, far];
}

const GROW_HEAD = /* glsl */ `#include <common>
    attribute vec4 seed;
    #ifdef PETALS
        attribute vec3 petal;
    #endif
    uniform vec3 turfMid; uniform float turfWide; uniform vec4 turfArea; uniform sampler2D turfMap; uniform vec3 turfGrowth; uniform float turfGreen;
    ${GUST}
    ${TREAD}
    vec2 turfTurn(vec2 p) { float a = seed.w * 6.283, c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }`;

const GROW = /* glsl */ `
    vec3 transformed;
    {
        vec2 spot = turfMid.xz + mod(seed.xy * turfWide - turfMid.xz + turfWide * .5, turfWide) - turfWide * .5;
        vec2 seen = (spot - turfArea.xy) / turfArea.zw;
        vec4 soil = textureLod(turfMap, vec2(seen.x, 1. - seen.y), 0.);
        float patchy = sin(spot.x * .21 + sin(spot.y * .13) * 2.) * sin(spot.y * .19 + sin(spot.x * .11) * 2.);
        float off = distance(spot, cameraPosition.xz) / (turfWide * .5);
        float grown = step(.003, soil.r + soil.g + soil.b) * step(min(soil.r, soil.b), .45) * step(seed.z, turfGrowth.y * (.8 + patchy * .35) * mix(1., smoothstep(-.04, .03, soil.g - soil.r), turfGreen)) * (1. - smoothstep(.75, 1.35, off));
        if (seen.x < 0. || seen.y < 0. || seen.x > 1. || seen.y > 1.) grown = 0.;
        float size = turfGrowth.x * (.6 + fract(seed.z * 37.) * .7 + patchy * .22) * grown;
        vec2 round = turfTurn(position.xz) * 1.25 * size;
        float up = position.y * size, gust = gustAt(spot), shiver = sin(wind * 3.3 + spot.x * .7 + spot.y * .5 + seed.x * 9.);
        // each front bows the grass before it and lets it up again
        round += (breeze.xy * gust * (.34 + shiver * .09) + sin(wind * 6. + position.x * 41. + spot.x) * (.006 + gust * .012)) * position.y * position.y * size;
        up *= 1. - min(.34, gust * gust * .2) * position.y;
        // trodden blades lie flat, and a burst bows them outward
        float under = trodden(spot);
        vec3 blown = blast(spot);
        up *= (1. - under * .84) * (1. - min(.7, blown.z * .75));
        round = round * (1. + under * .8) + blown.xy * position.y * size * 1.3;
        transformed = vec3(spot.x + round.x, soil.a + up - .02, spot.y + round.y);
        #ifdef PETALS
            vColor = petal;
        #else
            float straw = step(1. - turfGrowth.z * (.55 - patchy * .4), fract(seed.z * 91. + seed.x * 13.));
            vec3 green = soil.rgb * vec3(.92, 1.16, .72), dry = max(max(soil.r, soil.g), soil.b) * vec3(1.35, 1.12, .66);
            // blades stand in each other's way of the light, and are too thin for the contact shadows to find
            vColor *= mix(green, dry, max(straw, under * .55)) * (.6 + fract(seed.w * 17.) * .28) * (1. - under * .3);
        #endif
    }`;

export function Turf({ environment, fine }: { environment: EnvironmentId; fine: boolean }) {
    const growth = GROWTH[environment];
    return growth && fine ? <Grown key={environment} growth={growth} /> : null;
}

function Grown({ growth }: { growth: Growth }) {
    const ultra = useTier(s => s.tier) === 'ultra', beat = useExperience(s => `${s.beatId}|${s.phase}`);
    const kit = useMemo(() => {
        const wide = ultra ? 124 : 92, count = ultra ? 74000 : 30000;
        const target = new WebGLRenderTarget(ultra ? 2048 : 1400, ultra ? 2048 : 1400, { type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter });
        const uniforms = {
            turfMid: { value: new Vector3() }, turfWide: { value: wide }, turfArea: { value: new Vector4(-REACH / 2, -REACH / 2, REACH, REACH) }, turfMap: { value: target.texture },
            turfGrowth: { value: new Vector3(growth.tall, growth.thick, growth.dry ?? 0) }, turfGreen: { value: growth.green ? 1 : 0 }, wind, breeze, ...tread,
        };
        const material = (petals: boolean) => {
            const blades: MeshStandardMaterial & { defines?: Record<string, string> } = new MeshStandardMaterial({ vertexColors: true, roughness: petals ? .8 : .95, side: DoubleSide });
            if (petals) blades.defines = { STANDARD: '', PETALS: '' };
            blades.onBeforeCompile = shader => {
                Object.assign(shader.uniforms, uniforms);
                shader.vertexShader = shader.vertexShader.replace('#include <common>', GROW_HEAD).replace('#include <begin_vertex>', GROW)
                    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal; objectNormal.xz = turfTurn(objectNormal.xz);');
                // a blade is lit like the ground it stands on, whichever side is seen
                shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n#define SOAK_LEAF').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
            };
            blades.customProgramCacheKey = () => petals ? 'turf-petals' : 'turf';
            return blades;
        };
        const grass = sow(count, 5), blades = ultra ? 15 : 13, green = material(false);
        const near = new Stand(tuft(blades), grass), far = new Stand(tuft(blades, true), grass);
        const heads = growth.flowers ? new Stand(flower(), sow(Math.round(count / growth.flowers.one), 6, growth.flowers.colours)) : null;
        const meshes = [near, far].map(stand => new Mesh(stand.geometry, green));
        if (heads) meshes.push(new Mesh(heads.geometry, material(true)));
        for (const mesh of meshes) { mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData.airy = true; }
        const camera = new OrthographicCamera(-REACH / 2, REACH / 2, REACH / 2, -REACH / 2, .1, CEILING + 60);
        camera.up.set(0, 0, -1);
        camera.position.set(0, CEILING, 0);
        camera.lookAt(0, 0, 0);
        return { target, uniforms, near, far, heads, meshes, camera, paint: { cover: flat(false), plain: flat(false), tinted: flat(true) } };
    }, [growth, ultra]);
    useEffect(() => () => {
        kit.target.dispose();
        for (const mesh of kit.meshes) { mesh.geometry.dispose(); (mesh.material as Material).dispose(); }
        Object.values(kit.paint).forEach(material => material.dispose());
    }, [kit]);

    // sets arrive piece by piece, so the ground is looked at again a few times after every change of scene
    const age = useRef(0), looks = useRef<number[]>([]);
    useEffect(() => { age.current = 0; looks.current = [.1, .8, 2.5, 5.6]; }, [beat, kit]);
    useFrame(({ gl, scene, camera, size }, dt) => {
        age.current += Math.min(dt, .25);
        if (looks.current.length && age.current >= looks.current[0]) {
            looks.current.shift();
            survey(gl, scene, kit.camera, kit.target, kit.paint);
        }
        // most of the field lies ahead of the player
        const { turfMid, turfWide } = kit.uniforms, ahead = (camera as PerspectiveCamera).getWorldDirection(new Vector3()).setY(0).normalize();
        turfMid.value.copy(camera.position).addScaledVector(ahead, turfWide.value * .36);
        camera.updateMatrixWorld();
        // where a blade is thinner than a pixel and a half, its bend is not seen
        const [near, far] = bedsInView(camera as PerspectiveCamera, turfMid.value, turfWide.value, .015 * growth.tall / .8 * camera.projectionMatrix.elements[5] * size.height * picture.share + 2);
        kit.near.show(near);
        kit.far.show(far);
        kit.heads?.show([...near, ...far]);
    });
    return <>{kit.meshes.map(mesh => <primitive key={mesh.uuid} object={mesh} />)}</>;
}
