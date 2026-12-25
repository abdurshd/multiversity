/* One wind for a whole place. It comes in gusts: fronts that travel over the ground, so that grass, flags, washing and smoke
   move one after the other and not all at once. The graphics card and the script read the same wind. */

/** Seconds of wind so far. Stands still for whoever asks for reduced motion. */
export const wind = { value: 0 };
/** Where it blows to (x, z), how strong it is, 0 to about 1.5, and how much of it comes in gusts, 0 to 1. Handed over by reference. */
const air = new Float32Array([.92, .39, .5, .6]);
export const breeze = { value: air };

export function setBreeze(way: number, strength: number, gusty: number) {
    air[0] = Math.cos(way); air[1] = Math.sin(way); air[2] = strength; air[3] = gusty;
}

/** Scene units between two fronts, and how far they come in a second. */
const FRONT = 74, PACE = 13, K = Math.PI * 2 / FRONT;

/** How hard it blows at a place just now: 0 calm, 1 a fresh wind. */
export function gustAt(x: number, z: number) {
    const along = x * air[0] + z * air[1], side = z * air[0] - x * air[1], t = wind.value * (.6 + air[2] * .5);
    const front = Math.sin((along - t * PACE) * K + Math.sin(side * .05 + t * .21) * 1.3), ripple = Math.sin((along - t * PACE * 1.5) * K * 2.7 + side * .09);
    return air[2] * Math.max(.04, 1 - air[3] * .62 + air[3] * (front * .62 + ripple * .3));
}
/** Which way it blows, in scene units a second for a wind of strength 1. */
export const windWay = () => air as ArrayLike<number>;

/** The same for shaders, in scene units. */
export const GUST = /* glsl */ `
    uniform float wind;
    uniform vec4 breeze;
    float gustAt(vec2 p) {
        float along = dot(p, breeze.xy), side = p.y * breeze.x - p.x * breeze.y, t = wind * (.6 + breeze.z * .5);
        float front = sin((along - t * ${PACE.toFixed(1)}) * ${K.toFixed(5)} + sin(side * .05 + t * .21) * 1.3), ripple = sin((along - t * ${(PACE * 1.5).toFixed(2)}) * ${(K * 2.7).toFixed(5)} + side * .09);
        return breeze.z * max(.04, 1. - breeze.w * .62 + breeze.w * (front * .62 + ripple * .3));
    }
`;
