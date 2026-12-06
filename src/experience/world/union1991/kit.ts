import * as THREE from 'three';
import type { Vec3 } from '../../types';

export const ink = '#252f32';
export const stone = '#89968e';
export const brass = '#997a4c';
export const cream = '#d1c5a7';
export const teal = '#376967';
export const wood = '#584035';
export const paper = '#e5d3a6';
export const oxblood = '#813f35';

export type Shape = 'box' | 'round' | 'cylinder' | 'wheel';
export type Piece = { center: Vec3; size: Vec3; color: string; shape: Shape; rotate: Vec3 };
export type Set = Piece[];

export function piece(set: Set, color: string, center: Vec3, size: Vec3, shape: Shape = 'box', rotate: Vec3 = [0, 0, 0]) {
    set.push({ color, center, size, shape, rotate });
}

export function box(set: Set, color: string, center: Vec3, size: Vec3, yaw = 0) {
    piece(set, color, center, size, 'box', [0, yaw, 0]);
}

export function desk(b: Set, x: number, z: number, w: number, d: number, h: number) {
    box(b, ink, [x, h - .14, z], [w - .04, .11, d - .02]);
    box(b, wood, [x, h - .05, z], [w, .10, d]);
    box(b, '#87644b', [x, h - .015, z], [w - .045, .03, d - .05]);
    for (const side of [-1, 1]) {
        const end = x + side * (w / 2 - .23);
        for (const dz of [-1, 1]) box(b, '#423534', [end, h / 2, z + dz * (d / 2 - .17)], [.12, h - .16, .12]);
        box(b, wood, [end, .32, z], [.096, .085, d - .25]);
    }
    box(b, wood, [x, h - .22, z - d / 2 + .17], [w - .54, .16, .12]);
}

export function metalLine(set: Set, color: string, start: Vec3, end: Vec3, caliber: number) {
    const span = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
    const rotation = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), span.clone().normalize()),
    );
    piece(set, color, [start[0] + span.x / 2, start[1] + span.y / 2, start[2] + span.z / 2],
        [caliber, span.length(), caliber], 'cylinder', [rotation.x, rotation.y, rotation.z]);
}

export function page(b: Set, x: number, y: number, z: number, width: number, depth: number, yaw: number, accent: string, ruled = false) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const mark = (color: string, u: number, v: number, w: number, d: number) =>
        box(b, color, [x + u * c + v * s, y + .009, z + v * c - u * s], [w, .003, d], yaw);
    box(b, paper, [x, y, z], [width, .014, depth], yaw);
    mark(accent, -width * .15, -depth * .33, width * .49, depth * .04);
    for (let i = 0; i < 6; i++) {
        mark('#776a59', ruled ? -.14 * width : -.06 * width, (-.21 + i * .091) * depth,
            width * (.71 - (i % 3) * .09), depth * .013);
        if (ruled) mark('#918974', width * .28, (-.21 + i * .091) * depth, width * .18, depth * .014);
    }
    mark(accent, width * .29, depth * .3, width * .17, depth * .13);
}

export function folder(b: Set, x: number, y: number, z: number, w: number, d: number, yaw: number, cover: string) {
    box(b, cover, [x, y, z], [w, .04, d], yaw);
    box(b, paper, [x, y + .022, z], [w * .9, .02, d * .9], yaw);
    box(b, cover, [x, y + .041, z], [w, .017, d], yaw);
    box(b, cream, [x - d * .23 * Math.sin(yaw), y + .052, z - d * .23 * Math.cos(yaw)], [w * .55, .004, d * .13], yaw);
}

export function cup(b: Set, x: number, y: number, z: number) {
    piece(b, cream, [x, y + .015, z], [.24, .024, .24], 'cylinder');
    piece(b, '#ded1b4', [x, y + .104, z], [.154, .15, .154], 'cylinder');
    piece(b, '#563c2e', [x, y + .179, z], [.122, .006, .122], 'cylinder');
    piece(b, '#ebe0c5', [x, y + .18, z], [.144, .144, .105], 'wheel', [Math.PI / 2, 0, 0]);
    piece(b, cream, [x + .085, y + .11, z], [.07, .083, .048], 'wheel');
}
