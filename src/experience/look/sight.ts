/* What the lens has before it. Whoever stands outside, and throws no shadow into the picture either, is not drawn at all. */
import { Frustum, Matrix4, Vector3, type Camera } from 'three';

/** The patch of ground on which the sun's shadows are drawn, kept up to date by Sun. */
export const sunlit = { lens: null as Camera | null, from: new Vector3(0, 1, 0), focus: new Vector3(), side: new Vector3(1, 0, 0), up: new Vector3(0, 0, 1), half: 0 };
/** Levels of still water that show the scene once more, upside down. */
export const waters = new Set<number>();

const frustum = new Frustum(), both = new Matrix4();
/** For each side of the picture: its normal, its distance, and how far a step towards the sun leads away from it. */
const sides = new Float64Array(30);

/** To be called before inView and shadeInView, whenever the lens may have moved. */
export function openEyes(camera: Camera) {
    frustum.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const [i, { normal, constant }] of frustum.planes.entries()) sides.set([normal.x, normal.y, normal.z, constant, normal.dot(sunlit.from)], i * 5);
}

function within(x: number, y: number, z: number, r: number) {
    for (let i = 0; i < 30; i += 5) if (sides[i] * x + sides[i + 1] * y + sides[i + 2] * z + sides[i + 3] < -r) return false;
    return true;
}

/** Whether something of radius r at x, y, z can be seen, be it only in the water. */
export function inView(x: number, y: number, z: number, r: number) {
    if (within(x, y, z, r)) return true;
    for (const level of waters) if (within(x, 2 * level - y, z, r)) return true;
    return false;
}

/** Whether its shadow can fall into the picture. `tall` is how high its top stands above the lowest ground. */
export function shadeInView(x: number, y: number, z: number, r: number, tall: number) {
    const { from, focus, side, up, half } = sunlit, dx = x - focus.x, dy = y - focus.y, dz = z - focus.z;
    if (Math.abs(dx * side.x + dy * side.y + dz * side.z) > half + r || Math.abs(dx * up.x + dy * up.y + dz * up.z) > half + r) return false;
    const long = Math.min(220, tall / Math.max(.06, from.y));
    for (let i = 0; i < 30; i += 5) {
        const off = sides[i] * x + sides[i + 1] * y + sides[i + 2] * z + sides[i + 3];
        if (off < -r && off - sides[i + 4] * long < -r) return false;
    }
    return true;
}
