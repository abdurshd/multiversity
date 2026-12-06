import * as THREE from 'three';

function ridgeHeight(x: number, z: number) {
    const foot = -49 + Math.sin(x * .052) * 9 + Math.sin(x * .123) * 3;
    const distance = foot - z;
    const crest = 21 + 5 * Math.sin(x * .031) + 2 * Math.cos(x * .096);
    const gap = Math.max(Math.exp(-((x - 9) ** 2) / 210), Math.exp(-((x + 76) ** 2) / 125));
    return THREE.MathUtils.smoothstep(distance, 0, 57 + gap * 70) * crest * (1 - gap * .74);
}

export function coastHeight(x: number, z: number) {
    return ridgeHeight(x, z) + .12 + Math.sin(x * .34 + z * .21) * .08;
}
