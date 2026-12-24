import {
    AnimationMixer, CanvasTexture, DataTexture, DoubleSide, FloatType, LinearFilter, LinearMipmapLinearFilter, LoopOnce, Matrix4, Mesh, MeshStandardMaterial,
    Float32BufferAttribute, NearestFilter, NoColorSpace, RepeatWrapping, RGBAFormat, SkinnedMesh, SRGBColorSpace, Vector2, Vector3, type BufferGeometry, type Object3D, type Texture,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { useEffect, useState } from 'react';
import { crowdFace } from './face';
import { boneName, loadMotions, type ClipName, type Motions, type MotionSet } from './clips';

/** Women's models move with the female clips. Everything else uses the male set, which also has the drill. */
const WOMEN = new Set(['marie-antoinette', 'josephine', 'c-court-lady', 'linmei', 'chen', 'rossi', 'anna', 'anna-gown', 'whitman', 'maya', 'rosa', 'ada', 'steward', 'tanaka', 'aura', 'envoy', 'captain', 'isaac-family', 'local-covid-hospital', 'witness-london-1940', 'witness-southwick-1944', 'witness-reykjavik-1986',
    'c-timurid-woman', 'c-timurid-woman-b', 'c-hanbok-woman-b', 'c-colonial-woman', 'c-victorian-woman', 'c-coat-woman', 'c-headscarf-woman', 'c-hanbok-woman', 'c-suit-woman', 'c-nurse', 'c-doctor-woman', 'ngozi', 'c-wuhan-nurse', 'c-wuhan-doctor-woman', 'c-wuhan-woman', 'c-wuhan-woman-2', 'c-korea-woman', 'c-lagos-woman', 'c-lagos-woman-2', 'c-future-woman',
    'c-modern-woman-1', 'c-modern-woman-2', 'c-modern-woman-3', 'c-modern-woman-4', 'c-modern-woman-5', 'c-modern-woman-6', 'c-modern-woman-7', 'c-modern-girl', 'c-girl',
    'c-colonial-woman-2', 'c-colonial-woman-3', 'c-colonial-free-woman', 'c-victorian-woman-2', 'c-victorian-woman-3', 'c-tailored-woman', 'c-skirt-woman', 'c-cloche-woman', 'c-blouse-woman', 'c-winter-woman', 'c-soviet-signals', 'c-seoul-woman', 'c-seoul-woman-2', 'c-seoul-mother']);

const BEASTS: Record<string, MotionSet> = {
    'c-horse': 'horse', 'c-horse-light': 'horse', 'c-horse-dark': 'horse', 'c-horse-grey': 'horse', 'c-draught': 'horse',
    'c-camel': 'camel', 'c-donkey': 'donkey', 'c-sheep': 'sheep', 'c-dog': 'dog',
};

export const isBeast = (model: string) => model in BEASTS;
export const motionsOf = (model: string): MotionSet => BEASTS[model] ?? (WOMEN.has(model) ? 'female' : 'male');

export interface Figure {
    model: string;
    scene: Object3D;
    motions: Motions;
}

// ─── Cloth, fur and hair: one small tiling relief each ──────────────────────
function relief(size: number, height: (x: number, y: number) => number, depth: number) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(size, size);
    const h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = height(x / size, y / size);
    const at = (x: number, y: number) => h[((y + size) % size) * size + (x + size) % size];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const nx = (at(x - 1, y) - at(x + 1, y)) * depth, ny = (at(x, y - 1) - at(x, y + 1)) * depth;
        const k = 1 / Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
        image.data[i] = (nx * k * .5 + .5) * 255;
        image.data[i + 1] = (ny * k * .5 + .5) * 255;
        image.data[i + 2] = (k * .5 + .5) * 255;
        image.data[i + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    const texture = new CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 8;
    return texture;
}

const TAU = Math.PI * 2;
let weave: Texture | undefined;
let strands: Texture | undefined;
const seeded = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

function clothRelief() {
    return weave ??= relief(256, (x, y) => {
        const twill = Math.sin((x * 32 + y * 32) * TAU) * .5 + Math.sin(x * 64 * TAU) * .22 + Math.sin(y * 64 * TAU) * .22;
        const folds = Math.sin(x * TAU * 3 + Math.sin(y * TAU) * 1.3) * 1.1 + Math.sin(x * TAU * 2 + y * TAU * 2 + 1) * .7;
        return twill * .05 + folds * 2.4;
    }, .75);
}

function hairRelief() {
    return strands ??= relief(256, (x, y) => {
        const column = Math.floor(x * 128);
        const a = seeded(column), b = seeded(column + 71);
        return a * 1.3 + Math.sin(y * TAU * (1 + Math.floor(b * 3)) + a * TAU) * .5 + Math.sin(x * TAU * 18) * .5;
    }, 1.1);
}

let tufts: Texture | undefined;

/** Fur, and tightly curled hair: small tufts that point every way. */
function curlRelief() {
    return tufts ??= relief(256, (x, y) => {
        let near = 1;
        const gx = Math.floor(x * 26), gy = Math.floor(y * 26);
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
            const cell = ((gx + i + 26) % 26) * 31 + (gy + j + 26) % 26;
            near = Math.min(near, Math.hypot(x * 26 - gx - i - seeded(cell), y * 26 - gy - j - seeded(cell + 977)));
        }
        return (1 - near) * 2.2 + seeded(Math.floor(x * 256) * 3 + Math.floor(y * 256) * 7) * .5;
    }, .9);
}

let shades: Texture | undefined;

/** Light and dark strands, multiplied with the hair's own colour. */
function hairShades() {
    if (shades) return shades;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d')!;
    for (let x = 0; x < 256; x++) {
        const lock = .5 + .5 * Math.sin(x * TAU / 256 * 9 + Math.sin(x * TAU / 256 * 4) * 2);
        const v = Math.round(255 * Math.min(1, .6 + seeded(x + 9) * .3 + lock * .1)), shine = context.createLinearGradient(0, 0, 0, 256);
        for (const [at, k] of [[0, .82], [.3 + seeded(x) * .1, 1], [.55, .8], [1, .82]]) shine.addColorStop(at, `rgb(${v * k},${v * k},${v * k})`);
        context.fillStyle = shine;
        context.fillRect(x, 0, 1, 256);
    }
    shades = new CanvasTexture(canvas);
    shades.wrapS = shades.wrapT = RepeatWrapping;
    shades.colorSpace = SRGBColorSpace;
    shades.minFilter = LinearMipmapLinearFilter;
    return shades;
}

const CLOTH = new Set(['cloth', 'cloth2', 'shirt', 'vest', 'lapel', 'trim', 'sash', 'hat', 'hat2', 'linen', 'tie', 'pack', 'pack2', 'strap']);
const HAIR = new Set(['hair', 'beard', 'plume']);

function finish(material: MeshStandardMaterial) {
    if (material.userData.finished) return;
    material.userData.finished = true;
    const name = material.name.split('.')[0];
    if (name === 'opacity' || name === 'crowd') {
        material.transparent = false;
        material.depthWrite = true;
        material.alphaTest = .42;
        material.side = DoubleSide;
        if (name === 'opacity') material.roughness = .6;
    } else if (!material.map) {
        material.side = DoubleSide;
        if (CLOTH.has(name)) {
            material.normalMap = clothRelief();
            material.normalScale = new Vector2(.5, .5);
        } else if (name === 'curls' || name === 'fur') {
            material.normalMap = curlRelief();
            material.normalScale = new Vector2(1.1, 1.1);
        } else if (HAIR.has(name)) {
            material.normalMap = hairRelief();
            material.normalScale = new Vector2(.8, .8);
            if (name === 'hair' || name === 'beard') {
                material.map = hairShades();
                material.color.multiplyScalar(1.45);
                material.roughness = .5;
            }
        }
    }
    if (material.map) material.map.anisotropy = 8;
}

// ─── Eyes and skin ──────────────────────────────────────────────────────────
/** Wet eyes with a window's light in them, and skin that glows a little where light passes its edge. */
function enliven(mesh: SkinnedMesh) {
    const material = mesh.material as MeshStandardMaterial;
    if (material.name.split('.')[0] !== 'head') return;
    const { geometry } = mesh, { position, skinIndex, skinWeight } = geometry.attributes;
    const eyes = new Set(mesh.skeleton.bones.flatMap((bone, i) => /[LR]Eye$/.test(bone.name) ? [i] : []));
    const wet = new Float32Array(position.count);
    if (eyes.size) for (let i = 0; i < position.count; i++) for (let k = 0; k < 4; k++)
        if (eyes.has(skinIndex.getComponent(i, k)) && skinWeight.getComponent(i, k) > .9) wet[i] = 1;
    geometry.setAttribute('wet', new Float32BufferAttribute(wet, 1));
    material.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float wet; varying float vWet;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n vWet = wet;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWet;')
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .14, vWet);')
            .replace('#include <opaque_fragment>', `
                {
                    vec3 toEye = normalize(vViewPosition), lit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
                    float edge = pow(1. - clamp(dot(normal, toEye), 0., 1.), 3.);
                    outgoingLight += lit * vec3(.5, .16, .08) * edge * (1. - vWet);
                    float window = smoothstep(.955, .985, dot(reflect(-toEye, normal), normalize(vec3(-.32, .52, .79))));
                    outgoingLight += vWet * window * (.12 + min(1.2, dot(lit, vec3(2.4))));
                }
                #include <opaque_fragment>`);
    };
    material.customProgramCacheKey = () => 'face';
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const figures = new Map<string, Promise<Figure>>();
const ready = new Map<string, Figure>();

export function loadFigure(model: string) {
    let figure = figures.get(model);
    if (!figure) {
        const read = () => Promise.all([loader.loadAsync(`/people/${model}.glb`), loadMotions(motionsOf(model))]);
        figure = read().catch(() => new Promise(done => setTimeout(done, 1500)).then(read)).then(([gltf, motions]) => {
            gltf.scene.traverse(node => {
                if (!(node instanceof Mesh)) return;
                node.castShadow = node.receiveShadow = true;
                node.frustumCulled = false;
                for (const material of Array.isArray(node.material) ? node.material : [node.material]) finish(material as MeshStandardMaterial);
                if (node instanceof SkinnedMesh) enliven(node);
            });
            const value = { model, scene: gltf.scene, motions };
            ready.set(model, value);
            return value;
        });
        figures.set(model, figure);
        figure.catch(() => figures.delete(model));
    }
    return figure;
}

/** Null until the model has arrived. The scene is drawn without waiting for it. */
export function useFigure(model: string) {
    const [figure, setFigure] = useState<Figure | null>(() => ready.get(model) ?? null);
    useEffect(() => {
        let live = true;
        if (figure?.model !== model) loadFigure(model).then(value => live && setFigure(value), () => undefined);
        return () => { live = false; };
    }, [model, figure]);
    return figure?.model === model ? figure : null;
}

export function useFigures(models: string[]) {
    const key = models.join('|');
    // those who have been on screen before are there from the first frame
    const [loaded, setLoaded] = useState<{ key: string; list: Figure[] } | null>(() => {
        const list = models.flatMap(m => ready.get(m) ?? []);
        return list.length === models.length ? { key, list } : null;
    });
    useEffect(() => {
        if (loaded?.key === key) return;
        let live = true;
        const names = key ? key.split('|') : [];
        void Promise.allSettled(names.map(loadFigure)).then(all => {
            if (live) setLoaded({ key, list: all.flatMap(r => r.status === 'fulfilled' ? [r.value] : []) });
        });
        return () => { live = false; };
    }, [key, loaded]);
    // the last set stays on screen while a new one loads
    return loaded?.list ?? null;
}

// ─── Baked motion for crowds ────────────────────────────────────────────────
export interface Bake {
    texture: DataTexture;
    /** First row, frame count, frames per second (negative when it plays once). */
    clips: Partial<Record<ClipName, [number, number, number]>>;
    /** From the finest shape to the simplest. */
    levels: [fine: BufferGeometry, near: BufferGeometry, far: BufferGeometry];
    material: MeshStandardMaterial;
}

const bakes = new Map<string, Bake>();

const HEAD_BONES = new Set(['Bip01 Head', 'Bip01 MJaw', 'Bip01 LEyeBlinkTop', 'Bip01 REyeBlinkTop'].map(boneName));

/** Marks what belongs to the head (hair and hat too), so that a crowd's heads can differ in shape. */
function markHead(mesh: SkinnedMesh) {
    const { geometry } = mesh, { position, skinIndex, skinWeight } = geometry.attributes;
    if (geometry.attributes.crowdHead) return;
    const head = new Set(mesh.skeleton.bones.flatMap((bone, i) => HEAD_BONES.has(bone.name) ? [i] : []));
    const share = new Float32Array(position.count), middle = new Vector3(), low = new Vector3(0, Infinity, 0);
    let n = 0;
    for (let i = 0; i < position.count; i++) {
        for (let k = 0; k < 4; k++) if (head.has(skinIndex.getComponent(i, k))) share[i] += skinWeight.getComponent(i, k);
        if (share[i] < .9) continue;
        middle.x += position.getX(i); middle.z += position.getZ(i); n++;
        low.y = Math.min(low.y, position.getY(i));
    }
    geometry.setAttribute('crowdHead', new Float32BufferAttribute(share, 1));
    geometry.userData.neck = n ? new Vector3(middle.x / n, low.y, middle.z / n) : new Vector3();
}

export function bakeFigure(figure: Figure, names: ClipName[]): Bake {
    const wanted = [...new Set<ClipName>(['idle', ...names])].filter(n => figure.motions[n]).sort();
    const key = `${figure.model}:${wanted.join()}`;
    const known = bakes.get(key);
    if (known) return known;

    const levels: SkinnedMesh[] = [];
    figure.scene.traverse(node => { if (node instanceof SkinnedMesh) levels.push(node); });
    levels.forEach(markHead);
    levels.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
    // animals carry two shapes, people three
    const near = levels[0], far = levels[levels.length - 1], middle = levels.length > 2 ? levels[1] : near;
    const bones = near.skeleton.bones, inverses = near.skeleton.boneInverses;
    const rest = bones.map(b => [b.position.clone(), b.quaternion.clone()] as const);
    const rows = wanted.reduce((n, name) => n + figure.motions[name]!.frames, 0);
    const width = bones.length * 3;
    const data = new Float32Array(width * rows * 4);
    const clips: Bake['clips'] = {};
    const matrix = new Matrix4();
    const mixer = new AnimationMixer(figure.scene), face = crowdFace(figure.scene, bones);
    let row = 0;
    for (const name of wanted) {
        const motion = figure.motions[name]!;
        const action = mixer.clipAction(motion.clip);
        action.reset().setLoop(LoopOnce, 1);
        action.clampWhenFinished = true;
        action.play();
        clips[name] = [row, motion.frames, motion.loop ? motion.fps : -motion.fps];
        for (let f = 0; f < motion.frames; f++) {
            mixer.setTime(Math.min(f / motion.fps, motion.clip.duration - 1e-4));
            face.pose(name, f / motion.fps, motion.clip.duration);
            figure.scene.updateMatrixWorld(true);
            for (let b = 0; b < bones.length; b++) {
                const e = matrix.multiplyMatrices(bones[b].matrixWorld, inverses[b]).multiply(near.bindMatrix).elements;
                const o = (row * width + b * 3) * 4;
                for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[o + r * 4 + c] = e[c * 4 + r];
            }
            row++;
        }
        action.stop();
    }
    mixer.uncacheRoot(figure.scene);
    bones.forEach((b, i) => { b.position.copy(rest[i][0]); b.quaternion.copy(rest[i][1]); });
    figure.scene.updateMatrixWorld(true);
    const texture = new DataTexture(data, width, rows, RGBAFormat, FloatType);
    texture.minFilter = texture.magFilter = NearestFilter;
    texture.needsUpdate = true;
    const bake = { texture, clips, levels: [near.geometry, middle.geometry, far.geometry] as Bake['levels'], material: near.material as MeshStandardMaterial };
    bakes.set(key, bake);
    return bake;
}
