/* Trees grown in code: a branching trunk with leaf cards, a few variants of each species. */
import {
    BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, LinearMipmapLinearFilter, MeshDepthMaterial, MeshStandardMaterial, Quaternion,
    RGBADepthPacking, SRGBColorSpace, Vector3, type Texture, type WebGLProgramParametersWithUniforms,
} from 'three';
import { breeze, GUST, wind } from './gust';

export type Species = 'oak' | 'linden' | 'poplar' | 'cypress' | 'pine' | 'spruce' | 'palm' | 'bare' | 'bush';

/** Needles under snow. */
export const SNOWED = ['#a9b9ba', '#c3cfd0', '#879c97'];
/** Dark needles under rime: a violet tint takes the green out of the needle sheet. */
export const RIME = ['#aa94c4', '#b8a4cf', '#9783b3'];

function random(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// ─── Leaf sheets ────────────────────────────────────────────────────────────
type Sheet = 'broad' | 'needle' | 'frond';
const sheets = new Map<Sheet, Texture>();

function leafSheet(kind: Sheet) {
    const known = sheets.get(kind);
    if (known) return known;
    const size = 256, canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const c = canvas.getContext('2d')!, rand = random(kind === 'broad' ? 5 : 9);
    // the clear part of the sheet carries leaf colour, so distant leaves do not turn black at the edge
    c.fillStyle = 'rgba(150,165,120,.004)';
    c.fillRect(0, 0, size, size);
    if (kind === 'broad') {
        for (let i = 0; i < 150; i++) {
            const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 104;
            const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = 9 + rand() * 10;
            const l = 52 + rand() * 40;
            c.save();
            c.translate(x, y);
            c.rotate(rand() * 6.3);
            c.fillStyle = `hsl(${82 + rand() * 24} ${22 + rand() * 16}% ${l}%)`;
            c.beginPath();
            c.moveTo(-s, 0);
            c.quadraticCurveTo(0, -s * .72, s, 0);
            c.quadraticCurveTo(0, s * .72, -s, 0);
            c.fill();
            c.strokeStyle = `hsl(80 25% ${l - 16}%)`;
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(-s, 0);
            c.lineTo(s, 0);
            c.stroke();
            c.restore();
        }
    } else if (kind === 'needle') {
        c.lineCap = 'round';
        for (let twig = 0; twig < 17; twig++) {
            const y = 8 + twig * 14, side = twig % 2 ? 1 : -1;
            for (let i = 0; i < 74; i++) {
                const t = i / 74, x = 128 + side * (t * 112), yy = y + t * 24 + Math.sin(t * 5 + twig) * 3;
                c.strokeStyle = `hsl(${105 + rand() * 30} ${16 + rand() * 14}% ${46 + rand() * 34}%)`;
                c.lineWidth = 3.6;
                c.beginPath();
                c.moveTo(x, yy);
                c.lineTo(x + side * (5 + rand() * 9), yy + (i % 2 ? 1 : -1) * (7 + rand() * 9) * (1.15 - t * .7));
                c.stroke();
            }
        }
    } else {
        c.lineCap = 'round';
        for (let i = 0; i < 60; i++) for (const s of [-1, 1]) {
            const x = 8 + i * 4, w = Math.sin((i + 4) / 64 * Math.PI) * 104;
            c.strokeStyle = `hsl(${84 + rand() * 18} ${26 + rand() * 12}% ${48 + rand() * 28}%)`;
            c.lineWidth = 3.4;
            c.beginPath();
            c.moveTo(x, 128);
            c.lineTo(x + w * .34, 128 + s * w);
            c.stroke();
        }
    }
    const sheet = new CanvasTexture(canvas);
    sheet.colorSpace = SRGBColorSpace;
    sheet.minFilter = LinearMipmapLinearFilter;
    sheet.anisotropy = 4;
    sheets.set(kind, sheet);
    return sheet;
}

// ─── Growing ────────────────────────────────────────────────────────────────
class Growth {
    at: number[] = [];
    normal: number[] = [];
    uv: number[] = [];
    index: number[] = [];
    private y = new Vector3(0, 1, 0);

    limb(from: Vector3, to: Vector3, r0: number, r1: number, sides: number) {
        const along = to.clone().sub(from), long = along.length();
        const tube = new CylinderGeometry(r1, r0, long, sides, 1, true);
        tube.applyQuaternion(new Quaternion().setFromUnitVectors(this.y, along.normalize()));
        tube.translate((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
        const base = this.at.length / 3;
        this.at.push(...tube.attributes.position.array);
        this.normal.push(...tube.attributes.normal.array);
        this.uv.push(...tube.attributes.uv.array);
        for (const i of tube.index!.array) this.index.push(i + base);
        tube.dispose();
    }

    /** One flat card. Its shading follows `out`, the direction away from the middle of the crown. */
    card(middle: Vector3, right: Vector3, up: Vector3, out: Vector3) {
        const base = this.at.length / 3;
        for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
            this.at.push(middle.x + right.x * (u - .5) + up.x * (v - .5), middle.y + right.y * (u - .5) + up.y * (v - .5), middle.z + right.z * (u - .5) + up.z * (v - .5));
            this.normal.push(out.x, out.y, out.z);
            this.uv.push(u, v);
        }
        this.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }

    finish() {
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(new Float32Array(this.at), 3));
        g.setAttribute('normal', new BufferAttribute(new Float32Array(this.normal), 3));
        g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2));
        g.setIndex(this.index);
        return g;
    }
}

export interface Tree {
    wood: BufferGeometry;
    leaves: BufferGeometry | null;
    sheet: Sheet;
}

const grown = new Map<string, Tree>();

/** A tree one unit tall. `far` is a light version for the middle distance. */
export function growTree(species: Species, variant: number, far: boolean): Tree {
    const key = `${species}-${variant}-${far}`;
    const known = grown.get(key);
    if (known) return known;
    const rand = random(variant * 977 + species.length * 131 + species.charCodeAt(0) + 3);
    const wood = new Growth(), leaves = new Growth();
    const sides = far ? 4 : 7;
    const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
    const spin = () => rand() * Math.PI * 2;

    if (species === 'pine' || species === 'spruce') {
        const lean = (rand() - .5) * .04, bare = species === 'pine' ? .42 : .08, wide = species === 'pine' ? .2 : .23;
        wood.limb(v(0, 0, 0), v(lean, .97, 0), .021, .003, sides);
        const tiers = far ? species === 'pine' ? 6 : 9 : species === 'pine' ? 11 : 21, arms = far ? 5 : 7;
        for (let t = 0; t < tiers; t++) {
            const k = t / (tiers - 1), y = bare + (1 - bare) * k * .97;
            const reach = wide * (species === 'pine' ? Math.sin((k * .82 + .18) * Math.PI) * .95 + .12 : (1 - k) * 1.02 + .05) * (.85 + rand() * .3);
            const start = spin();
            for (let i = 0; i < arms; i++) {
                const a = start + i / arms * Math.PI * 2 + (rand() - .5) * .3, dx = Math.cos(a), dz = Math.sin(a);
                const droop = species === 'spruce' ? -.5 + k * .3 : .16;
                const along = v(dx, droop, dz).normalize(), across = v(-dz, 0, dx);
                leaves.card(v(dx * reach * .5, y + droop * reach * .5, dz * reach * .5), across.multiplyScalar(reach * (far ? 1.75 : 1.4)), along.multiplyScalar(-reach * 1.18), v(dx * .8, .62, dz * .8).normalize());
            }
        }
        return keep({ wood: wood.finish(), leaves: leaves.finish(), sheet: 'needle' });
    }
    if (species === 'palm') {
        let from = v(0, 0, 0);
        const bend = (rand() - .5) * .3, steps = far ? 2 : 5;
        for (let i = 1; i <= steps; i++) {
            const k = i / steps, to = v(bend * k * k, .84 * k, bend * .4 * k * k);
            wood.limb(from, to, .024 - .008 * (k - 1 / steps), .024 - .008 * k, sides);
            from = to;
        }
        const count = far ? 8 : 15;
        for (let i = 0; i < count; i++) {
            const a = i / count * Math.PI * 2 * 1.6 + rand() * .3, lift = .5 - i / count * .95, dx = Math.cos(a), dz = Math.sin(a);
            const out = v(dx, lift, dz).normalize(), long = .3 + rand() * .06;
            leaves.card(from.clone().addScaledVector(out, long * .5), out.clone().multiplyScalar(long), v(-dz * .13, .03, dx * .13), v(dx * .4, .9, dz * .4).normalize());
        }
        return keep({ wood: wood.finish(), leaves: leaves.finish(), sheet: 'frond' });
    }

    // Broadleaved trees: branch, then hang leaves on the outer twigs.
    const shape = {
        oak: { fork: .3, wide: .4, low: .3, cards: 150, size: .15 },
        linden: { fork: .3, wide: .3, low: .26, cards: 150, size: .13 },
        poplar: { fork: .16, wide: .105, low: .1, cards: 130, size: .095 },
        cypress: { fork: .06, wide: .085, low: .04, cards: 130, size: .08 },
        bare: { fork: .3, wide: .34, low: .3, cards: 0, size: 0 },
        bush: { fork: .05, wide: .62, low: .02, cards: 70, size: .36 },
    }[species];
    const middle = v(0, (shape.low + 1) / 2, 0), tall = (1 - shape.low) / 2;
    const inside = (p: Vector3) => ((p.x * p.x + p.z * p.z) / (shape.wide * shape.wide) + (p.y - middle.y) ** 2 / (tall * tall));
    const tips: Vector3[] = [];
    const grow = (from: Vector3, way: Vector3, long: number, r: number, depth: number) => {
        const to = from.clone().addScaledVector(way, long);
        const over = inside(to);
        if (over > 1 && depth < 4) to.lerp(middle, (1 - 1 / Math.sqrt(over)) * .8);
        if (r > .0018) wood.limb(from, to, r, r * .68, Math.max(3, sides - (4 - depth) * 2 + (far ? 2 : 0)));
        tips.push(to);
        if (depth === 0) return;
        const kids = depth > 2 ? 4 : 3;
        const start = spin();
        for (let i = 0; i < kids; i++) {
            const a = start + i / kids * Math.PI * 2 + (rand() - .5) * .8, spread = (species === 'poplar' ? .32 : .72) + rand() * .35;
            const next = v(Math.cos(a) * spread, .62 + rand() * .3, Math.sin(a) * spread).add(way.clone().multiplyScalar(.55)).normalize();
            grow(to, next, long * (.6 + rand() * .16), r * .6, depth - 1);
        }
    };
    if (species === 'cypress' || species === 'poplar') {
        wood.limb(v(0, 0, 0), v(0, .9, 0), .018, .004, sides);
    } else if (species !== 'bush') {
        const lean = v((rand() - .5) * .12, 1, (rand() - .5) * .12).normalize();
        grow(v(0, 0, 0), lean, shape.fork, .026, far ? (species === 'bare' ? 3 : 1) : species === 'bare' ? 4 : 3);
    }
    const cards = far ? Math.round(shape.cards * .2) : shape.cards;
    const size = shape.size * (far ? 1.95 : 1);
    for (let i = 0; i < cards; i++) {
        const a = spin(), up = rand() * 2 - 1, ring = Math.sqrt(1 - up * up), deep = .62 + Math.cbrt(rand()) * .42;
        // lumps in the crown, so that light catches separate masses of leaf
        const lump = 1 + .2 * Math.sin(a * 3 + variant * 2) * Math.sin(up * 5 + variant) + .1 * Math.sin(a * 5 + up * 6);
        const out = v(Math.cos(a) * ring, up, Math.sin(a) * ring);
        const taper = species === 'cypress' || species === 'poplar' ? Math.sqrt(Math.max(.05, 1 - Math.max(0, up) ** 1.4)) : 1;
        const spot = v(out.x * shape.wide * deep * lump * taper, middle.y + out.y * tall * deep * (species === 'bush' ? 1 : lump), out.z * shape.wide * deep * lump * taper);
        if (tips.length && rand() < .3) spot.lerp(tips[Math.floor(rand() * tips.length)], .5);
        const face = v(rand() - .5, rand() - .5, rand() - .5).normalize().add(out.clone().multiplyScalar(.7)).normalize();
        const right = v(rand() - .5, rand() - .5, rand() - .5).cross(face).normalize(), top = face.clone().cross(right);
        const s = size * (.75 + rand() * .55);
        const light = v(out.x, out.y * .8 + .34, out.z).normalize();
        leaves.card(spot, right.multiplyScalar(s), top.multiplyScalar(s), light);
    }
    return keep({ wood: wood.finish(), leaves: cards ? leaves.finish() : null, sheet: 'broad' });

    function keep(tree: Tree) {
        grown.set(key, tree);
        return tree;
    }
}

// ─── Materials ──────────────────────────────────────────────────────────────
export { wind };

const SWAY = /* glsl */ `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
    {
        vec3 rootAt = instanceMatrix[3].xyz;
        float blow = gustAt(rootAt.xz), swing = sin(wind * 1.7 + rootAt.x * .31 + rootAt.z * .23) * .5 + sin(wind * 3.1 + rootAt.x * .21 + position.y * 5.) * .3;
        float flutter = sin(wind * (4. + blow * 3.) + position.x * 41. + position.z * 37.) * (.002 + blow * .004);
        // the tree itself is turned; the wind is not
        vec2 lee = normalize(vec2(dot(instanceMatrix[0].xz, breeze.xy), dot(instanceMatrix[2].xz, breeze.xy)) + 1e-5);
        transformed.xz += (lee * blow * (.026 + swing * .017) * position.y * position.y + flutter) * SWAYING;
    }
    #endif
`;

export function sway(shader: WebGLProgramParametersWithUniforms, amount: string) {
    Object.assign(shader.uniforms, { wind, breeze });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${GUST}\n#define SWAYING ${amount}`)
        .replace('#include <begin_vertex>', SWAY);
}

let bark: MeshStandardMaterial | undefined;
export function barkMaterial() {
    if (bark) return bark;
    bark = new MeshStandardMaterial({ color: '#ffffff', roughness: .95 });
    bark.onBeforeCompile = shader => sway(shader, '1.');
    bark.customProgramCacheKey = () => 'bark';
    return bark;
}

/** Leaves nearer to the lens than this dissolve: a little in every shot, more round the walking camera. */
export const LENS_ROOM = 5;
export const lensRoom = { value: LENS_ROOM };

const leafy = new Map<Sheet, { leaf: MeshStandardMaterial; depth: MeshDepthMaterial }>();
export function leafMaterial(sheet: Sheet) {
    let pair = leafy.get(sheet);
    if (pair) return pair;
    const map = leafSheet(sheet);
    const leaf = new MeshStandardMaterial({ map, alphaTest: .38, side: DoubleSide, roughness: .82, color: new Color('#ffffff') });
    leaf.onBeforeCompile = shader => {
        sway(shader, '1.');
        shader.uniforms.lensRoom = lensRoom;
        // both faces share the crown's shading, and leaves let some light through
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\n#define SOAK_LEAF\n uniform float lensRoom;')
            .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
                if (lensRoom > 0. && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) >= smoothstep(.62, 1., length(vViewPosition) / lensRoom)) discard;`)
            .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);')
            .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
                #if NUM_DIR_LIGHTS > 0
                    float through = pow(saturate(dot(normalize(vViewPosition), -directionalLights[0].direction)), 3.);
                    reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * (.05 + through * .22) * vec3(1.1, 1.15, .6);
                #endif`);
    };
    leaf.customProgramCacheKey = () => 'leaf';
    const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map, alphaTest: .38, side: DoubleSide });
    depth.onBeforeCompile = shader => sway(shader, '1.');
    depth.customProgramCacheKey = () => 'leaf-depth';
    pair = { leaf, depth };
    leafy.set(sheet, pair);
    return pair;
}
