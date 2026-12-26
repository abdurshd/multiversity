/* Turns the packed photos into pixels. Runs beside the page in a worker, where there is one. */

export const SIDE = 1024;
/** Each picture of fine structure holds three greys side by side: slope to the right, slope up, brightness. */
export const DETAILS = ['plaster', 'wood', 'stone'] as const;

async function pixels(name: string, width: number) {
    const answer = await fetch(`/surfaces/${name}.webp`);
    if (!answer.ok || answer.headers.get('content-type')?.includes('html')) throw new Error(`No photo of ${name}`);
    const picture = await createImageBitmap(await answer.blob());
    const canvas = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width, height: SIDE }) : new OffscreenCanvas(width, SIDE);
    const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
    if (!ctx) throw new Error('No canvas');
    ctx.drawImage(picture, 0, 0, width, SIDE);
    picture.close();
    return ctx.getImageData(0, 0, width, SIDE).data;
}

/** A photo with its height in the alpha channel. Pictures start at the top, textures at the bottom. */
async function print(name: string) {
    const [photo, height] = await Promise.all([pixels(name, SIDE), pixels(`${name}-height`, SIDE)]), data = new Uint8Array(photo.length), row = SIDE * 4;
    for (let y = 0; y < SIDE; y++) data.set(photo.subarray((SIDE - 1 - y) * row, (SIDE - y) * row), y * row);
    for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) data[(y * SIDE + x) * 4 + 3] = height[((SIDE - 1 - y) * SIDE + x) * 4];
    return data;
}

/** All fine structure in one block, a layer for each kind. */
async function structure() {
    const sheets = await Promise.all(DETAILS.map(name => pixels(`detail-${name}`, SIDE * 3)));
    const area = SIDE * SIDE, data = new Uint8Array(area * 4 * DETAILS.length);
    for (const [layer, sheet] of sheets.entries()) for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
        const to = (layer * area + (SIDE - 1 - y) * SIDE + x) * 4, from = (y * SIDE * 3 + x) * 4;
        data[to] = sheet[from];
        data[to + 1] = sheet[from + SIDE * 4];
        data[to + 2] = sheet[from + SIDE * 8];
        data[to + 3] = 255;
    }
    return data;
}

/** `name` is a photo, or `detail` for the fine structure. Null when it can't be had. */
export const develop = (name: string): Promise<Uint8Array<ArrayBuffer> | null> => (name === 'detail' ? structure() : print(name)).catch(() => null);
