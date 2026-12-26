import {
    AnimationMixer, CanvasTexture, DataTexture, DoubleSide, FloatType, LinearMipmapLinearFilter, LoopOnce, Matrix4, Mesh, MeshStandardMaterial,
    NearestFilter, RepeatWrapping, RGBAFormat, SkinnedMesh, SRGBColorSpace, Vector2, type Vector3, type BufferGeometry, type Object3D, type Texture,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { useEffect, useState } from 'react';
import { useTier } from '../look/tier';
import { crowdFace } from './face';
import { bodyShine, cells, growHair, hairShine, headShine, layOn, loneShine, markFace, relief, seeded } from './skin';
import { frizz, softEdge, whiskers } from './strands';
import { withHabits } from './habits';
import { simpler, simplifier } from './simplify';
import { sew } from './tailor';
import { fitMotions, loadMotions, type ClipName, type Motions, type MotionSet } from './clips';

/** Women's models move with the female clips. Everything else uses the male set, which also has the drill. */
const WOMEN = new Set(['suni', 'linmei-coat-mask', 'chen-mask', 'wu-mask', 'c-wuhan-woman-mask', 'c-wuhan-woman-2-mask', 'c-modern-woman-2-mask', 'c-modern-woman-5-mask', 'marie-antoinette', 'josephine', 'c-court-lady', 'linmei', 'chen', 'rossi', 'anna', 'anna-gown', 'whitman', 'maya', 'maya-coat', 'rosa', 'rosa-coat', 'ada', 'steward', 'tanaka', 'aura', 'envoy', 'captain', 'isaac-family', 'local-covid-hospital', 'witness-london-1940', 'witness-southwick-1944', 'witness-reykjavik-1986', 'sophie', 'sophie-winter', 'rathbone', 'trubetskaya',
    'c-timurid-woman', 'c-timurid-woman-b', 'c-pontic-woman', 'c-pontic-woman-b', 'c-hanbok-woman-b', 'c-colonial-woman', 'c-victorian-woman', 'c-coat-woman', 'c-headscarf-woman', 'c-hanbok-woman', 'c-suit-woman', 'c-nurse', 'c-doctor-woman', 'ngozi', 'c-wuhan-nurse', 'c-wuhan-doctor-woman', 'c-wuhan-woman', 'c-wuhan-woman-2', 'c-korea-woman', 'c-lagos-woman', 'c-lagos-woman-2', 'c-future-woman', 'ife', 'ines', 'linmei-coat', 'wu', 'c-lagos-girl',
    'c-modern-woman-1', 'c-modern-woman-2', 'c-modern-woman-3', 'c-modern-woman-4', 'c-modern-woman-5', 'c-modern-woman-6', 'c-modern-woman-7', 'c-modern-girl', 'c-girl',
    'c-colonial-woman-2', 'c-colonial-woman-3', 'c-colonial-free-woman', 'c-victorian-woman-2', 'c-victorian-woman-3', 'c-tailored-woman', 'c-skirt-woman', 'c-cloche-woman', 'c-blouse-woman', 'c-winter-woman', 'c-soviet-signals', 'c-seoul-woman', 'c-seoul-woman-2', 'c-seoul-mother', 'c-nurse-b', 'c-coat-woman-b', 'c-utility-woman', 'c-scarf-woman', 'c-dress-woman']);

/** Men whose beard is only painted on the jaw. Whoever has one of its own shape is found by that. */
const BEARDED = new Set(['pir-muhammad', 'james', 'pope', 'montgomery', 'savitsky', 'sergeant', 'pensioner', 'papen', 'nkosi', 'okafor', 'admiral', 'echo', 'local-paris-1789', 'local-senate-1825', 'local-springfield', 'local-petrograd-1917',
    'witness', 'witness-senate-1825', 'witness-marne-1914', 'witness-white-house-1962', 'witness-petrograd-1917', 'witness-sudeten-1938', 'witness-sarajevo-1914']);

/** The painted moustache is too narrow for hair of its own: only the middle of it would grow. */
const PAINTED = new Set(['lenin']);

/** Their second cloth is an apron, tied over everything else. */
const APRONED = new Set(['local-philadelphia', 'local-paris-1789', 'local-munich-1923', 'local-berlin-1948', 'karl-1962', 'karl-1986', 'isaac-family']);

const BEASTS: Record<string, MotionSet> = {
    'c-horse': 'horse', 'c-horse-light': 'horse', 'c-horse-dark': 'horse', 'c-horse-grey': 'horse', 'c-draught': 'horse',
    'c-camel': 'camel', 'c-donkey': 'donkey', 'c-sheep': 'sheep', 'c-dog': 'dog',
};

/** Who carries a pack on the back: the lens stands beside such a shoulder, not behind it. */
const PACKED = new Set(['minsu', 'minsu-young', 'witness', 'courier-1825', 'witness-philadelphia', 'witness-paris-1789', 'witness-springfield', 'witness-marne-1914', 'witness-western-front', 'witness-sudeten-1938', 'witness-gettysburg', 'spacesuit']);
export const hasPack = (model: string) => PACKED.has(model);
export const isBeast = (model: string) => model in BEASTS;
export const motionsOf = (model: string): MotionSet => BEASTS[model] ?? (WOMEN.has(model) ? 'female' : 'male');

export interface Figure {
    model: string;
    scene: Object3D;
    motions: Motions;
}

// ─── Fur and hair: one small tiling relief each ──────────────────────────────
const TAU = Math.PI * 2;
let strands: Texture | undefined;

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
    return tufts ??= relief(256, (x, y) => (1 - cells(x, y, 26)) * 2.2 + seeded(Math.floor(x * 256) * 3 + Math.floor(y * 256) * 7) * .5, .9);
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
const HAIR = new Set(['hair', 'beard', 'plume', 'crown']);

function finish(material: MeshStandardMaterial) {
    if (material.userData.finished) return;
    material.userData.finished = true;
    const name = material.name.split('.')[0];
    if (name === 'opacity' || name === 'crowd') {
        material.transparent = false;
        material.depthWrite = true;
        material.alphaTest = .42;
        material.side = DoubleSide;
        if (name === 'opacity') hairShine(material, true);
    } else if (!material.map) {
        material.side = DoubleSide;
        if (name === 'curls' || name === 'fur') {
            material.normalMap = curlRelief();
            material.normalScale = new Vector2(1.1, 1.1);
            layOn(material);
        } else if (HAIR.has(name)) {
            material.normalMap = hairRelief();
            material.normalScale = new Vector2(.8, .8);
            if (name !== 'plume') {
                material.map = hairShades();
                material.color.multiplyScalar(1.45);
                hairShine(material);
            }
        }
    }
    if (material.map) material.map.anisotropy = 8;
}

/** Skin, hair and hands, and for the short hair of named people an edge of its own. */
function enliven(scene: Object3D, model: string) {
    const meshes: SkinnedMesh[] = [];
    scene.traverse(node => { if (node instanceof SkinnedMesh) meshes.push(node); });
    // strand by strand it is only drawn near the lens
    const wear = (hair: SkinnedMesh) => { hair.userData.strands = true; meshes[0].parent?.add(hair); };
    const called = (mesh: SkinnedMesh) => (mesh.material as MeshStandardMaterial).name.split('.')[0];
    for (const mesh of meshes) {
        const name = called(mesh);
        if (name === 'crowd') { markFace(mesh); if (!isBeast(model)) loneShine(mesh); }
        if (name === 'cloth2' && APRONED.has(model)) (mesh.material as MeshStandardMaterial).userData.over = 14;
        if (name === 'body') bodyShine(mesh);
        if (name === 'opacity') { const edge = softEdge(mesh); if (edge) wear(edge); }
        if (name !== 'head') continue;
        markFace(mesh);
        headShine(mesh);
        const { eye: place, metre: scale } = mesh.geometry.userData as { eye: Vector3; metre: number }, swing = { value: new Vector2() };
        scene.userData.swing = swing;
        for (const m of meshes) Object.assign((m.material as MeshStandardMaterial).userData, { eye: place, metre: scale, swing });
        if (useTier.getState().tier !== 'low') for (const m of meshes) {
            const part = called(m);
            if (part !== 'beard' && part !== 'hair') continue;
            const hair = frizz(m, mesh, part === 'hair' ? { tall: .0042, layers: 7, wig: true } : { tall: .0052, layers: 10 });
            if (hair) { wear(hair); m.visible = false; m.userData.below = true; }
        }
        const beard = meshes.find(m => called(m) === 'beard');
        const jaw = !beard && !BEARDED.has(model) || PAINTED.has(model) || useTier.getState().tier === 'low' ? null : whiskers(mesh, beard && (beard.material as MeshStandardMaterial).color.clone().multiplyScalar(1 / 1.45));
        if (jaw) wear(jaw);
        // women's hair is combed back or falls loose: it has no short edge
        if (model.startsWith('c-') || WOMEN.has(model) || useTier.getState().tier === 'low' || meshes.some(m => ['hair', 'curls'].includes(called(m)))) continue;
        // under a hat only a little shows at the temples and the nape
        const { eye, metre } = mesh.geometry.userData as { eye: Vector3; metre: number };
        const covered = meshes.some(m => {
            if (['head', 'opacity', 'body'].includes(called(m))) return false;
            const { position } = m.geometry.attributes;
            for (let i = 0; i < position.count; i++) if (position.getY(i) > eye.y + .085 * metre) return true;
            return false;
        });
        const hair = growHair(mesh, covered ? .003 : .0085);
        if (hair) wear(hair);
    }
    const plain = meshes.filter(m => !(m.material as MeshStandardMaterial).map && !(m.material as MeshStandardMaterial).normalMap);
    sew(plain.filter(m => CLOTH.has(called(m))), plain.filter(m => !CLOTH.has(called(m))));
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const figures = new Map<string, Promise<Figure>>();
const ready = new Map<string, Figure>();

export function loadFigure(model: string) {
    let figure = figures.get(model);
    if (!figure) {
        const read = () => Promise.all([loader.loadAsync(`/people/${model}.glb`), loadMotions(motionsOf(model)), model.startsWith('c-') ? simplifier() : undefined]);
        figure = read().catch(() => new Promise(done => setTimeout(done, 1500)).then(read)).then(([gltf, motions]) => {
            gltf.scene.traverse(node => {
                if (!(node instanceof Mesh)) return;
                node.castShadow = node.receiveShadow = true;
                node.frustumCulled = false;
                for (const material of Array.isArray(node.material) ? node.material : [node.material]) finish(material as MeshStandardMaterial);
            });
            // the children's skeletons are numbered on
            const hips = gltf.scene.getObjectByName('Bip01') ?? gltf.scene.getObjectByName('Bip02'), beast = isBeast(model);
            if (hips) hips.name = 'Bip01';
            enliven(gltf.scene, model);
            const value = { model, scene: gltf.scene, motions: withHabits(hips && !beast ? fitMotions(motions, hips.position.y) : motions, gltf.scene, beast) };
            ready.set(model, value);
            return value;
        });
        figures.set(model, figure);
        figure.catch(() => figures.delete(model));
    }
    return figure;
}

/** Fetches a crowd before it is on: a film whose people change with the line has them all from its first picture. */
export const callAhead = (kinds: readonly string[]) => { for (const kind of new Set(kinds)) loadFigure(`c-${kind}`).catch(() => undefined); };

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
    levels: [fine: BufferGeometry, near: BufferGeometry, far: BufferGeometry, speck: BufferGeometry];
    material: MeshStandardMaterial;
}

const bakes = new Map<string, Bake>();

/** Every kind is baked once. Motions that a later crowd asks for are written below those that are there, so that the rows of the others stay where they are. */
export function bakeFigure(figure: Figure, names: ClipName[]): Bake {
    const levels: SkinnedMesh[] = [];
    figure.scene.traverse(node => { if (node instanceof SkinnedMesh) levels.push(node); });
    levels.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
    const near = levels[0];
    let bake = bakes.get(figure.model);
    if (!bake) {
        levels.forEach(markFace);
        // animals carry two shapes, people three
        const far = levels[levels.length - 1], middle = levels.length > 2 ? levels[1] : near;
        const texture = new DataTexture(new Float32Array(0), near.skeleton.bones.length * 3, 0, RGBAFormat, FloatType);
        texture.minFilter = texture.magFilter = NearestFilter;
        bake = { texture, clips: {}, levels: [near.geometry, middle.geometry, far.geometry, simpler(far.geometry, .33)], material: near.material as MeshStandardMaterial };
        bakes.set(figure.model, bake);
    }
    const { texture, clips } = bake;
    const wanted = [...new Set<ClipName>(['idle', ...names])].filter(n => figure.motions[n] && !clips[n]).sort();
    if (!wanted.length) return bake;

    const bones = near.skeleton.bones, inverses = near.skeleton.boneInverses;
    const rest = bones.map(b => [b.position.clone(), b.quaternion.clone()] as const);
    const { width, height, data: before } = texture.image;
    const rows = wanted.reduce((n, name) => n + figure.motions[name]!.frames, height);
    const data = new Float32Array(width * rows * 4);
    data.set(before as Float32Array);
    const matrix = new Matrix4();
    const mixer = new AnimationMixer(figure.scene), face = crowdFace(figure.scene, bones);
    let row = height;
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
    texture.dispose();
    texture.image = { data, width, height: rows };
    texture.needsUpdate = true;
    return bake;
}
