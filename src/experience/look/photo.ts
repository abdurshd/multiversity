/* Photographed stone, wood, brick and earth. The photos are fetched before an episode opens, so every set can ask for
   one while it is being built; where they are missing the drawn patterns stay. Packed by scripts/textures/pack.py. */
import { Color, DataArrayTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

const PHOTOS = ['setts', 'fans', 'paving', 'slabs', 'asphalt', 'gravel', 'boards', 'herringbone', 'brick', 'blocks', 'grass', 'dirt', 'mud', 'rock', 'sand', 'snow'] as const;
export type Photo = typeof PHOTOS[number];

/** How deep each surface is, in scene units from its lowest joint to its highest stone. */
const DEPTH: Record<Photo, number> = {
    setts: .16, fans: .07, paving: .05, slabs: .04, asphalt: .03, gravel: .07, boards: .025, herringbone: .015,
    brick: .06, blocks: .12, grass: .16, dirt: .12, mud: .3, rock: .14, sand: .08, snow: .12,
};
const SIDE = 1024;

const pictures = new Map<string, ImageBitmap>();
const developed = new Map<string, DataTexture>();
let loading: Promise<void> | undefined;

function pixels(name: string, width = SIDE): Uint8ClampedArray | null {
    const picture = pictures.get(name);
    if (!picture) return null;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = SIDE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(picture, 0, 0, width, SIDE);
    return ctx.getImageData(0, 0, width, SIDE).data;
}

async function fetchPicture(name: string) {
    try {
        const answer = await fetch(`/surfaces/${name}.webp`);
        if (!answer.ok || answer.headers.get('content-type')?.includes('html')) return;
        pictures.set(name, await createImageBitmap(await answer.blob()));
    } catch { /* the drawn pattern takes its place */ }
}

/** Never fails, and never holds an episode back for more than a few seconds. */
export function loadPhotos() {
    loading ??= Promise.all([...DETAILS.map(name => `detail-${name}`), ...PHOTOS.flatMap(name => [name, `${name}-height`])].map(fetchPicture)).then(packDetail);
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

// ─── Fine structure for everything painted in one colour ────────────────────
const DETAILS = ['plaster', 'wood', 'stone'] as const;
export const LAYER = { plaster: 0, wood: 1, stone: 2 } as const;

/** Three layers: slope to the right in red, slope up in green, brightness in blue. Shared by every material. */
export const detailPhotos = { value: new DataArrayTexture(new Uint8Array(DETAILS.length * 4).fill(128), 1, 1, DETAILS.length) };
detailPhotos.value.needsUpdate = true;

function packDetail() {
    const sheets = DETAILS.map(name => pixels(`detail-${name}`, SIDE * 3));
    if (sheets.some(sheet => !sheet)) return;
    const area = SIDE * SIDE, data = new Uint8Array(area * 4 * DETAILS.length);
    sheets.forEach((sheet, layer) => {
        for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
            // pictures start at the top, textures at the bottom
            const to = (layer * area + (SIDE - 1 - y) * SIDE + x) * 4, from = (y * SIDE * 3 + x) * 4;
            data[to] = sheet![from];
            data[to + 1] = sheet![from + SIDE * 4];
            data[to + 2] = sheet![from + SIDE * 8];
            data[to + 3] = 255;
        }
        pictures.get(`detail-${DETAILS[layer]}`)?.close();
    });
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
        const photo = pixels(name), height = flat ? null : pixels(`${name}-height`);
        if (!photo) return null;
        const goal = new Color(tint).getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace), want = [goal.r * 255, goal.g * 255, goal.b * 255];
        const curves = want.map((aim, channel) => {
            let sum = 0;
            for (let i = channel; i < photo.length; i += 64) sum += photo[i];
            const mean = sum / (photo.length / 64);
            // a very pale tint is only there to be multiplied, so it leaves room for the bright grains
            return Uint8ClampedArray.from({ length: 256 }, (_, v) => Math.min(aim, 224) * (v / mean) ** contrast);
        });
        const data = new Uint8Array(photo.length);
        for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
            const from = (turned ? x * SIDE + y : (SIDE - 1 - y) * SIDE + x) * 4, to = (y * SIDE + x) * 4;
            data[to] = curves[0][photo[from]];
            data[to + 1] = curves[1][photo[from + 1]];
            data[to + 2] = curves[2][photo[from + 2]];
            data[to + 3] = height ? height[from] : 255;
        }
        texture = finish(new DataTexture(data, SIDE, SIDE, RGBAFormat));
        texture.colorSpace = SRGBColorSpace;
        if (height) texture.userData.relief = DEPTH[name];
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
        const height = pixels(`${name}-height`);
        if (!height) return null;
        const data = new Uint8Array(height.length);
        for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
            const from = (turned ? x * SIDE + y : (SIDE - 1 - y) * SIDE + x) * 4, to = (y * SIDE + x) * 4;
            data[to] = data[to + 1] = data[to + 2] = height[from];
            data[to + 3] = 255;
        }
        texture = finish(new DataTexture(data, SIDE, SIDE, RGBAFormat));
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
