/* Photographed stone, wood, brick and earth. The photos are fetched before an episode opens, so every set can ask for
   one while it is being built; where they are missing the drawn patterns stay. Packed by scripts/textures/pack.py. */
import { Color, DataArrayTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { develop, DETAILS, SIDE } from './develop';

const PHOTOS = ['setts', 'fans', 'paving', 'slabs', 'asphalt', 'gravel', 'boards', 'herringbone', 'brick', 'blocks', 'grass', 'dirt', 'mud', 'rock', 'sand', 'snow'] as const;
export type Photo = typeof PHOTOS[number];

/** How deep each surface is, in scene units from its lowest joint to its highest stone. */
const DEPTH: Record<Photo, number> = {
    setts: .16, fans: .07, paving: .05, slabs: .04, asphalt: .03, gravel: .07, boards: .025, herringbone: .015,
    brick: .06, blocks: .12, grass: .16, dirt: .12, mud: .3, rock: .14, sand: .08, snow: .12,
};

/** Developed photos, their height in the alpha channel. */
const prints = new Map<string, Uint8Array>();
const developed = new Map<string, DataTexture>();
let loading: Promise<unknown> | undefined;

/** Hands the names to a worker, so that the page stays free. */
function darkroom() {
    let worker: Worker | null = null;
    const waiting = new Map<string, (data: Uint8Array<ArrayBuffer> | null) => void>();
    const giveUp = () => {
        worker?.terminate();
        worker = null;
        for (const [name, done] of waiting) void develop(name).then(done);
        waiting.clear();
    };
    if (typeof OffscreenCanvas !== 'undefined') try {
        worker = new Worker(new URL('./darkroom.ts', import.meta.url), { type: 'module' });
        worker.onerror = giveUp;
        worker.onmessage = ({ data: { name, data } }: MessageEvent<{ name: string; data: Uint8Array<ArrayBuffer> | null }>) => {
            waiting.get(name)?.(data);
            waiting.delete(name);
            if (!waiting.size) worker?.terminate();
        };
    } catch { worker = null; }
    return (name: string) => worker ? new Promise<Uint8Array<ArrayBuffer> | null>(done => { waiting.set(name, done); worker?.postMessage(name); }) : develop(name);
}

/** Never fails, and never holds an episode back for more than a few seconds. */
export function loadPhotos() {
    if (!loading) {
        const ask = darkroom();
        loading = Promise.all([ask('detail').then(packDetail), ...PHOTOS.map(name => ask(name).then(data => { if (data) prints.set(name, data); }))]);
    }
    return Promise.race([loading, new Promise<void>(done => setTimeout(done, 9000))]);
}

function finish<T extends DataTexture | DataArrayTexture>(texture: T) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
}

/** Its pixels are only there while they are being sent: the card keeps them, and for another canvas they are made once more. */
function sheet(make: () => Uint8Array<ArrayBuffer>) {
    let made: Uint8Array<ArrayBuffer> | null = null;
    const texture = new DataTexture(null, SIDE, SIDE, RGBAFormat);
    texture.image = {
        width: SIDE, height: SIDE,
        get data() {
            if (!made) setTimeout(() => { made = null; });
            return made ??= make();
        },
    };
    return finish(texture);
}

// ─── Fine structure for everything painted in one colour ────────────────────
export const LAYER = { plaster: 0, wood: 1, stone: 2 } as const;

/** Three layers: slope to the right in red, slope up in green, brightness in blue. Shared by every material. */
export const detailPhotos = { value: new DataArrayTexture(new Uint8Array(DETAILS.length * 4).fill(128), 1, 1, DETAILS.length) };
detailPhotos.value.needsUpdate = true;

function packDetail(data: Uint8Array<ArrayBuffer> | null) {
    if (!data) return;
    const texture = new DataArrayTexture(data, SIDE, SIDE, DETAILS.length);
    texture.colorSpace = NoColorSpace;
    detailPhotos.value.dispose();
    detailPhotos.value = finish(texture);
}

// ─── Whole surfaces ─────────────────────────────────────────────────────────
interface Print {
    /** Quarter turn, for boards that should run the other way. */
    turned?: boolean;
    /** Below 1 evens out the photo's own light and dark. */
    contrast?: number;
    /** Leaves the relief out, for see-through edges and for materials with a bump map of their own. */
    flat?: boolean;
}

/** The photo with its average colour moved to `tint`; its height travels in the alpha channel. Null until the photos are here. */
export function photographed(name: Photo, tint: string, repeat: readonly [number, number] = [1, 1], { turned = false, contrast = 1, flat = false }: Print = {}): Texture | null {
    const key = [name, tint, turned, contrast, flat].join('|');
    let texture = developed.get(key);
    if (!texture) {
        const photo = prints.get(name);
        if (!photo) return null;
        const goal = new Color(tint).getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace), want = [goal.r * 255, goal.g * 255, goal.b * 255];
        const curves = want.map((aim, channel) => {
            let sum = 0;
            for (let i = channel; i < photo.length; i += 64) sum += photo[i];
            const mean = sum / (photo.length / 64);
            // a very pale tint is only there to be multiplied, so it leaves room for the bright grains
            return Uint8ClampedArray.from({ length: 256 }, (_, v) => Math.min(aim, 224) * (v / mean) ** contrast);
        });
        const [red, green, blue] = curves;
        texture = sheet(() => {
            const data = new Uint8Array(photo.length);
            for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
                const from = (turned ? (SIDE - 1 - x) * SIDE + y : y * SIDE + x) * 4, to = (y * SIDE + x) * 4;
                data[to] = red[photo[from]];
                data[to + 1] = green[photo[from + 1]];
                data[to + 2] = blue[photo[from + 2]];
                data[to + 3] = flat ? 255 : photo[from + 3];
            }
            return data;
        });
        texture.colorSpace = SRGBColorSpace;
        if (!flat) texture.userData.relief = DEPTH[name];
        if (name === 'grass') texture.userData.turf = tint;
        developed.set(key, texture);
    }
    const copy = texture.clone();
    copy.repeat.set(...repeat);
    return copy;
}

/** The height of a surface in greys, to go with a `flat` print of it. */
export function reliefOf(name: Photo, turned = false): Texture | null {
    const key = `relief|${name}|${turned}`;
    let texture = developed.get(key);
    if (!texture) {
        const photo = prints.get(name);
        if (!photo) return null;
        texture = sheet(() => {
            const data = new Uint8Array(photo.length);
            for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
                const from = (turned ? (SIDE - 1 - x) * SIDE + y : y * SIDE + x) * 4, to = (y * SIDE + x) * 4;
                data[to] = data[to + 1] = data[to + 2] = photo[from + 3];
                data[to + 3] = 255;
            }
            return data;
        });
        developed.set(key, texture);
    }
    return texture;
}

/** Which photo suits bare ground of this colour. */
export function groundPhoto(tint: string): Photo {
    const { h, s, l } = new Color(tint).getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace);
    if (h > .17 && h < .45 && s > .08) return 'grass';
    if (l > .8) return 'sand';
    if (s < .07) return 'rock';
    return l > .55 ? 'sand' : 'dirt';
}
