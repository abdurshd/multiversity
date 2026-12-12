/** The V at the Angle sits on a rounded plateau, falling to the road
 * and rising again toward the far orchard. Coordinates in scene units. */
export function cemeteryRidge(x: number, z: number) {
    const crest = 38 - 4 * Math.tanh((x + 6) / 5);
    const slope = Math.max(0, Math.abs(z - crest) - 6);
    const field = Math.exp(-((Math.max(0, Math.abs(x) - 74) / 38) ** 6));
    return field * (7.4 * Math.exp(-((slope / 20) ** 2))
        + 4.7 * Math.exp(-(((z + 70 - Math.sin(x * .04) * 7) / 27) ** 2))
        + .75 * (1 + Math.cos(x * .074 + z * .093)) * Math.min(1, slope / 17));
}
