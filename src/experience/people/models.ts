import {
    AnimationMixer, CanvasTexture, DataTexture, DoubleSide, FloatType, LinearFilter, LinearMipmapLinearFilter, LoopOnce, Matrix4, Mesh, MeshStandardMaterial,
    NearestFilter, NoColorSpace, RepeatWrapping, RGBAFormat, SkinnedMesh, Vector2, type BufferGeometry, type Object3D, type Texture,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { useEffect, useState } from 'react';
import { loadMotions, type ClipName, type Motions, type MotionSet } from './clips';

/** Women's models move with the female clips. Everything else uses the male set, which also has the drill. */
const WOMEN = new Set(['marie-antoinette', 'josephine', 'c-court-lady', 'linmei', 'chen', 'rossi', 'anna', 'anna-gown', 'whitman', 'maya', 'rosa', 'ada', 'steward', 'tanaka', 'aura', 'envoy', 'captain', 'isaac-family', 'local-covid-hospital', 'witness-london-1940', 'witness-southwick-1944', 'witness-reykjavik-1986',
    'c-timurid-woman', 'c-colonial-woman', 'c-victorian-woman', 'c-coat-woman', 'c-headscarf-woman', 'c-hanbok-woman', 'c-suit-woman', 'c-nurse', 'c-doctor-woman', 'c-future-woman',
    'c-modern-woman-1', 'c-modern-woman-2', 'c-modern-woman-3', 'c-modern-woman-4', 'c-modern-woman-5', 'c-modern-woman-6', 'c-modern-woman-7', 'c-modern-girl', 'c-girl',
    'c-colonial-woman-2', 'c-colonial-woman-3', 'c-victorian-woman-2', 'c-victorian-woman-3', 'c-tailored-woman', 'c-skirt-woman', 'c-cloche-woman', 'c-blouse-woman', 'c-winter-woman']);

const BEASTS: Record<string, MotionSet> = {
    'c-horse': 'horse', 'c-horse-light': 'horse', 'c-horse-dark': 'horse', 'c-horse-grey': 'horse', 'c-draught': 'horse',
    'c-camel': 'camel', 'c-donkey': 'donkey', 'c-sheep': 'sheep', 'c-dog': 'dog',
};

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
        return twill * .22 + folds * 2.4;
    }, .75);
}

function hairRelief() {
    return strands ??= relief(256, (x, y) => {
        const column = Math.floor(x * 128);
        const a = seeded(column), b = seeded(column + 71);
        return a * 1.3 + Math.sin(y * TAU * (1 + Math.floor(b * 3)) + a * TAU) * .5 + Math.sin(x * TAU * 18) * .5;
    }, 1.1);
}

const CLOTH = new Set(['cloth', 'cloth2', 'trim', 'sash', 'hat', 'hat2', 'linen', 'pack', 'pack2', 'strap']);
const HAIR = new Set(['hair', 'beard', 'fur', 'plume']);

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
        } else if (HAIR.has(name)) {
            material.normalMap = hairRelief();
            material.normalScale = new Vector2(1.3, 1.3);
        }
    }
    if (material.map) material.map.anisotropy = 8;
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
    const [loaded, setLoaded] = useState<{ key: string; list: Figure[] } | null>(null);
    useEffect(() => {
        let live = true;
        const names = key ? key.split('|') : [];
        void Promise.allSettled(names.map(loadFigure)).then(all => {
            if (live) setLoaded({ key, list: all.flatMap(r => r.status === 'fulfilled' ? [r.value] : []) });
        });
        return () => { live = false; };
    }, [key]);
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

export function bakeFigure(figure: Figure, names: ClipName[]): Bake {
    const wanted = [...new Set<ClipName>(['idle', ...names])].filter(n => figure.motions[n]).sort();
    const key = `${figure.model}:${wanted.join()}`;
    const known = bakes.get(key);
    if (known) return known;

    const levels: SkinnedMesh[] = [];
    figure.scene.traverse(node => { if (node instanceof SkinnedMesh) levels.push(node); });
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
    const mixer = new AnimationMixer(figure.scene);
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
