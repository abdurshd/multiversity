/* Detailed low-poly figures built by merging vertex-colored primitives.
   Each figure (soldier + gear, horse + rider, citizen) becomes ONE geometry,
   so whole armies render as a single InstancedMesh draw call. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CharacterDef, Helmet, UnitType } from '../types';

const SKIN = '#d8a77a';
const STEEL = '#9aa3ad';
const STEEL_DARK = '#6e7680';
const WOOD = '#7a5a3a';
const WOOD_DARK = '#5e4426';

/** Paint a geometry with a flat vertex color (so merge keeps per-part colors). */
function tint(geom: THREE.BufferGeometry, color: string, exact = false): THREE.BufferGeometry {
    const c = new THREE.Color(color);
    // convert to match sRGB rendering of material colors
    // (THREE.Color already converts hex to linear, so this darkens again: the older
    //  figures were tuned with it; `exact` skips it so dark khaki and field grey survive)
    if (!exact) c.convertSRGBToLinear();
    const count = geom.attributes.position.count;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        arr[i * 3] = c.r;
        arr[i * 3 + 1] = c.g;
        arr[i * 3 + 2] = c.b;
    }
    geom.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return geom;
}

function part(
    geom: THREE.BufferGeometry,
    color: string,
    pos: [number, number, number],
    rot?: [number, number, number],
    scale?: [number, number, number]
): THREE.BufferGeometry {
    if (scale) geom.scale(...scale);
    if (rot) {
        geom.rotateX(rot[0]);
        geom.rotateY(rot[1]);
        geom.rotateZ(rot[2]);
    }
    geom.translate(...pos);
    return tint(geom, color);
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
    const indexed = parts.every((geometry) => geometry.index !== null);
    const compatible = indexed ? parts : parts.map((geometry) => {
        if (!geometry.index) return geometry;
        const converted = geometry.toNonIndexed();
        geometry.dispose();
        return converted;
    });
    const merged = mergeGeometries(compatible, false)!;
    compatible.forEach((geometry) => geometry.dispose());
    return merged;
}

const PROFILES: Record<string, { width: number; length: number; features?: 'beard' | 'chin' | 'moustache' | 'glasses' }> = {
    timur: { width: 0.94, length: 1.03, features: 'beard' },
    shahrukh: { width: 0.88, length: 1.09, features: 'moustache' },
    franklin: { width: 1.08, length: 0.95, features: 'glasses' },
    jefferson: { width: 0.88, length: 1.1 },
    danton: { width: 1.09, length: 1.03 },
    lincoln: { width: 0.86, length: 1.14, features: 'chin' },
    douglass: { width: 0.97, length: 1.04, features: 'chin' },
    grant: { width: 0.96, length: 1, features: 'beard' },
    lee: { width: 0.96, length: 1.02, features: 'beard' },
    'franz-ferdinand': { width: 0.96, length: 1.05, features: 'moustache' },
    wilson: { width: 0.9, length: 1.1, features: 'glasses' },
    churchill: { width: 1.09, length: 0.94 },
    chamberlain: { width: 0.87, length: 1.11, features: 'moustache' },
    rhee: { width: 0.93, length: 1.05 },
    truman: { width: 0.94, length: 1, features: 'glasses' },
    macarthur: { width: 0.91, length: 1.11 },
    lenin: { width: 0.98, length: 1, features: 'chin' },
};

export function buildCastHead(def: CharacterDef): THREE.BufferGeometry {
    const { width, length, features } = PROFILES[def.id] ?? { width: 1, length: 1 };
    const skin = def.skin ?? SKIN;
    const shade = (offset: number) => `#${new THREE.Color(skin).offsetHSL(0, 0, offset).getHexString()}`;
    const hair = def.hair ?? '#38291f';
    const pieces: THREE.BufferGeometry[] = [];
    const shape = (geo: THREE.BufferGeometry, color: string, position: [number, number, number]) => {
        pieces.push(tint(geo.translate(...position), color, true));
    };
    const oval = (color: string, position: [number, number, number], scale: [number, number, number], tilt = 0) =>
        shape(new THREE.SphereGeometry(1, 10, 6).scale(...scale).rotateZ(tilt), color, position);

    // Shape the cheeks, eye sockets and profile into one lit surface.
    const head = new THREE.SphereGeometry(1, 36, 26);
    const vertices = head.attributes.position;
    const contour = (x: number, y: number, atX: number, atY: number, w: number, h: number) =>
        Math.exp(-(((x - atX) / w) ** 2 + ((y - atY) / h) ** 2));
    for (let i = 0; i < vertices.count; i++) {
        const y = vertices.getY(i) * 0.39 + 0.027;
        const jaw = THREE.MathUtils.smoothstep(y, -0.37, -0.045);
        const x = vertices.getX(i) * (0.306 + jaw * 0.058);
        const z = vertices.getZ(i) * 0.344 - 0.025;
        const front = THREE.MathUtils.smoothstep(z, 0.08, 0.26);
        const cheek = (def.id === 'churchill' ? 0.092 : 0.062) * contour(Math.abs(x), y, 0.178, -0.085, 0.13, 0.149);
        const socket = 0.033 * contour(Math.abs(x), y, 0.132, 0.055, 0.082, 0.047);
        const nose = 0.101 * contour(x, y, 0, -0.071, 0.08, 0.067)
            + 0.047 * contour(x, y, 0, 0.012, 0.062, 0.147);
        const chin = 0.056 * contour(x, y, 0, -0.254, 0.167, 0.109);
        vertices.setXYZ(i, x, y, z + front * (cheek - socket + nose + chin));
    }
    head.computeVertexNormals();
    shape(head, skin, [0, 0, 0]);

    oval(shade(-0.25), [0, -0.183, 0.318], [0.098, 0.012, 0.014]);
    oval(shade(-0.08), [0, -0.198, 0.314], [0.072, 0.015, 0.016]);

    for (const side of [-1, 1]) {
        oval(shade(-0.044), [side * 0.336, -0.014, -0.002], [0.055, 0.085, 0.047], side * -0.14);
        oval(shade(-0.18), [side * 0.134, 0.05, 0.292], [0.066, 0.029, 0.027], side * -0.1);
        oval('#dfd6c8', [side * 0.132, 0.05, 0.308], [0.051, 0.017, 0.017], side * -0.1);
        oval('#30251f', [side * 0.126, 0.051, 0.323], [0.018, 0.018, 0.007]);
        oval(shade(-0.29), [side * 0.137, 0.113, 0.296], [0.075, 0.014, 0.024], side * 0.11);
        if (features === 'glasses') {
            shape(new THREE.TorusGeometry(0.081, 0.009, 5, 16).scale(1.1, 0.85, 1), '#72523a', [side * 0.134, 0.054, 0.35]);
        }
        if (features === 'moustache' || features === 'beard') {
            oval(hair, [side * 0.067, -0.143, 0.345], [0.081, 0.028, 0.03], side * -0.27);
        }
    }
    if (features === 'beard' || features === 'chin') {
        const beardWidth = def.id === 'lincoln' ? 0.245 : features === 'beard' ? 0.25 : 0.145;
        oval(hair, [0, -0.265, 0.205], [beardWidth, def.id === 'timur' ? 0.171 : 0.115, 0.128]);
    }
    if (features === 'glasses') {
        shape(new THREE.BoxGeometry(0.094, 0.012, 0.015), '#72523a', [0, 0.064, 0.355]);
    }
    return merge(pieces).scale(width, length, 1);
}

export interface ArmyPalette {
    /** Robe / tunic color. */
    cloth: string;
    /** Accent: sash, shield face, turban. */
    accent: string;
}

// ─── Infantry: tunic, lamellar chest, helmet with spike, shield, spear ─────
export function buildInfantry(p: ArmyPalette): THREE.BufferGeometry {
    return merge([
        // Split hem over boots, with a contrasting tunic beneath the armour.
        part(new THREE.CylinderGeometry(0.31, 0.42, 0.62, 8), p.cloth, [0, 0.61, 0]),
        ...[-0.15, 0.15].map((x) => part(new THREE.BoxGeometry(0.16, 0.33, 0.25), WOOD_DARK, [x, 0.165, 0.04])),
        // belt
        part(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 8), p.accent, [0, 0.92, 0]),
        // lamellar chest
        part(new THREE.CylinderGeometry(0.33, 0.3, 0.5, 8), STEEL_DARK, [0, 1.2, 0]),
        ...[1.05, 1.19, 1.33].map((y) =>
            part(new THREE.BoxGeometry(0.49, 0.085, 0.09), STEEL, [0, y, 0.28])),
        // shoulders
        part(new THREE.SphereGeometry(0.13, 6, 5), p.cloth, [-0.3, 1.36, 0]),
        part(new THREE.SphereGeometry(0.13, 6, 5), p.cloth, [0.3, 1.36, 0]),
        // head + helmet + spike
        part(new THREE.SphereGeometry(0.17, 8, 7), SKIN, [0, 1.56, 0]),
        part(new THREE.ConeGeometry(0.2, 0.3, 8), STEEL, [0, 1.78, 0]),
        part(new THREE.CylinderGeometry(0.015, 0.03, 0.16, 5), STEEL, [0, 1.98, 0]),
        // round shield on the left arm (boss in the middle)
        mpart(new THREE.CylinderGeometry(0.54, 0.54, 0.09, 10), '#c8b591', [-0.45, 1.12, 0.21], [Math.PI / 2, -0.22, 0]),
        mpart(new THREE.SphereGeometry(0.48, 10, 6), p.accent, [-0.45, 1.12, 0.26], [0, -0.22, 0], [1, 1, 0.22]),
        mpart(new THREE.SphereGeometry(0.15, 7, 5), STEEL, [-0.45, 1.12, 0.39], undefined, [1, 1, 0.65]),
        // spear in the right hand
        mpart(new THREE.CylinderGeometry(0.042, 0.042, 2.45, 5), WOOD, [0.49, 1.28, 0.22], [0.19, 0, 0]),
        mpart(new THREE.ConeGeometry(0.08, 0.31, 6), STEEL, [0.49, 2.64, 0.48], [0.19, 0, 0]),
    ]);
}

// ─── Archer: tunic, sash, turban, bow, quiver ──────────────────────────────
export function buildArcher(p: ArmyPalette): THREE.BufferGeometry {
    const bow = new THREE.TorusGeometry(0.69, 0.073, 5, 10, Math.PI);
    return merge([
        mpart(new THREE.CylinderGeometry(0.26, 0.36, 0.73, 8), p.cloth, [0, 0.58, 0]),
        ...[-1, 1].map((side) => part(new THREE.BoxGeometry(0.18, 0.3, 0.23), WOOD_DARK, [side * 0.18, 0.15, side * 0.11])),
        // crossed sash
        part(new THREE.CylinderGeometry(0.3, 0.34, 0.12, 8), p.accent, [0, 0.95, 0]),
        part(new THREE.CylinderGeometry(0.3, 0.28, 0.46, 8), p.cloth, [0, 1.18, 0]),
        // head + turban
        part(new THREE.SphereGeometry(0.16, 8, 7), SKIN, [0, 1.52, 0]),
        part(new THREE.SphereGeometry(0.2, 8, 5), p.accent, [0, 1.65, 0], undefined, [1, 0.62, 1]),
        part(new THREE.SphereGeometry(0.06, 5, 4), '#f1e4c8', [0, 1.78, 0]),
        // The bow projects from the front shoulder so the curve reads from above.
        mpart(new THREE.CylinderGeometry(0.09, 0.1, 0.62, 5), p.cloth, [-0.35, 1.28, 0.26], [1.23, 0, -0.32]),
        mpart(bow, '#d39c59', [-0.53, 1.24, 0.58], [0.12, 0.55, Math.PI / 2]),
        mpart(new THREE.CylinderGeometry(0.018, 0.018, 1.37, 4), '#e4d1a4', [-0.53, 1.24, 0.58], [0.12, 0, 0]),
        // quiver on the back
        part(new THREE.CylinderGeometry(0.08, 0.06, 0.55, 6), WOOD, [0.12, 1.25, -0.26], [0.35, 0, 0.25]),
        part(new THREE.CylinderGeometry(0.05, 0.01, 0.18, 5), '#d9c8a4', [0.21, 1.55, -0.33], [0.35, 0, 0.25]),
    ]);
}

// ─── Cavalry: full horse (head, neck, legs, tail, saddle) + armored rider ──
function horseParts(p: ArmyPalette, horseColor: string): THREE.BufferGeometry[] {
    const horseDark = `#${new THREE.Color(horseColor).offsetHSL(0, 0, -0.08).getHexString()}`;
    return [
        // body (capsule lying along z)
        part(new THREE.CapsuleGeometry(0.34, 1.0, 4, 8), horseColor, [0, 1.05, 0], [Math.PI / 2, 0, 0]),
        // chest + rump bulges
        part(new THREE.SphereGeometry(0.32, 7, 6), horseColor, [0, 1.08, 0.5]),
        part(new THREE.SphereGeometry(0.33, 7, 6), horseColor, [0, 1.1, -0.5]),
        // neck + head + ears + muzzle
        part(new THREE.CylinderGeometry(0.14, 0.2, 0.62, 7), horseColor, [0, 1.45, 0.72], [0.7, 0, 0]),
        part(new THREE.SphereGeometry(0.16, 7, 6), horseColor, [0, 1.72, 0.98], [0.38, 0, 0], [0.8, 0.85, 1.9]),
        part(new THREE.SphereGeometry(0.106, 7, 5), horseDark, [0, 1.62, 1.2], [0.25, 0, 0], [0.85, 0.65, 1.05]),
        part(new THREE.ConeGeometry(0.045, 0.14, 4), horseDark, [-0.08, 1.88, 0.88]),
        part(new THREE.ConeGeometry(0.045, 0.14, 4), horseDark, [0.08, 1.88, 0.88]),
        part(new THREE.BoxGeometry(0.255, 0.035, 0.09), '#3c2c25', [0, 1.72, 1.08], [0.38, 0, 0]),
        // mane ridge
        part(new THREE.BoxGeometry(0.06, 0.34, 0.5), '#3a2a1c', [0, 1.62, 0.7], [0.55, 0, 0]),
        // tail
        part(new THREE.ConeGeometry(0.09, 0.7, 6), '#3a2a1c', [0, 0.85, -0.92], [-2.6, 0, 0]),
        // saddle blanket (accent) + saddle
        mpart(new THREE.BoxGeometry(0.91, 0.19, 0.99), p.accent, [0, 1.27, -0.09]),
        ...[-1, 1].map((side) =>
            mpart(new THREE.BoxGeometry(0.06, 0.28, 0.76), p.accent, [side * 0.39, 1.13, -0.14], [0, 0, side * 0.18])),
        part(new THREE.BoxGeometry(0.4, 0.12, 0.5), WOOD_DARK, [0, 1.42, -0.05]),
    ];
}

/** One articulated leg beginning at the shoulder or haunch pivot. */
export function buildHorseLeg(): THREE.BufferGeometry {
    return merge([
        mpart(new THREE.CylinderGeometry(0.105, 0.065, 0.5, 5), '#fff4db', [0, -0.23, -0.025], [-0.12, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.064, 0.05, 0.39, 5), '#d9c3a8', [0, -0.64, -0.025], [0.14, 0, 0]),
        mpart(new THREE.BoxGeometry(0.14, 0.12, 0.2), '#524437', [0, -0.88, 0.025]),
    ]);
}

export function buildGunWheel(radius: number): THREE.BufferGeometry {
    return merge([
        part(new THREE.TorusGeometry(radius * 0.92, radius * 0.092, 5, 16), '#332c22', [0, 0, 0]),
        ...[0, Math.PI / 3, Math.PI * 2 / 3].map(angle =>
            part(new THREE.BoxGeometry(radius * 0.09, radius * 1.76, radius * 0.13), '#896441', [0, 0, 0], [0, 0, angle])),
        mpart(new THREE.CylinderGeometry(radius * 0.21, radius * 0.21, 0.22, 9), '#49423b', [0, 0, 0], [Math.PI / 2, 0, 0]),
    ]);
}

export function buildCatapultFrame(): THREE.BufferGeometry {
    return merge([
        ...[-1, 1].flatMap(side => [
            part(new THREE.BoxGeometry(0.42, 0.48, 5.5), WOOD_DARK, [side * 1.38, 0.68, 0]),
            part(new THREE.BoxGeometry(0.38, 3.04, 0.46), '#88623d', [side * 1.38, 2.08, 0.42]),
            part(new THREE.BoxGeometry(0.32, 3.7, 0.39), '#755735', [side * 1.38, 1.94, -0.65], [0.62, 0, 0]),
            part(new THREE.BoxGeometry(0.32, 3.35, 0.39), '#a07847', [side * 1.38, 1.76, 1.24], [-0.56, 0, 0]),
            part(new THREE.BoxGeometry(0.42, 0.19, 0.51), STEEL_DARK, [side * 1.38, 3.18, 0.42]),
        ]),
        ...[-1.9, -0.52, 1.85].map(z =>
            part(new THREE.BoxGeometry(3.15, 0.32, 0.52), WOOD, [0, 0.93, z])),
        mpart(new THREE.CylinderGeometry(0.14, 0.14, 3.28, 9), STEEL_DARK, [0, 2.85, 0.42], [0, 0, Math.PI / 2]),
        mpart(new THREE.CylinderGeometry(0.41, 0.41, 1.1, 12), '#a2895f', [0, 2.85, 0.42], [0, 0, Math.PI / 2]),
    ]);
}

export function buildCavalry(p: ArmyPalette, horseColor = '#6b4a2f'): THREE.BufferGeometry {
    return merge([
        ...horseParts(p, horseColor),
        // rider: legs hidden by horse — torso, chest, head, helmet
        part(new THREE.CylinderGeometry(0.24, 0.3, 0.55, 8), p.cloth, [0, 1.72, -0.05]),
        part(new THREE.CylinderGeometry(0.26, 0.24, 0.34, 8), STEEL_DARK, [0, 2.0, -0.05]),
        part(new THREE.SphereGeometry(0.15, 8, 7), SKIN, [0, 2.26, -0.05]),
        part(new THREE.ConeGeometry(0.18, 0.26, 8), STEEL, [0, 2.45, -0.05]),
        part(new THREE.CylinderGeometry(0.012, 0.026, 0.14, 5), STEEL, [0, 2.62, -0.05]),
        // lance with pennon
        part(new THREE.CylinderGeometry(0.022, 0.022, 2.6, 5), WOOD, [0.4, 1.95, 0], [0.18, 0, 0]),
        part(new THREE.ConeGeometry(0.045, 0.2, 6), STEEL, [0.45, 3.22, 0.23]),
        part(new THREE.BoxGeometry(0.02, 0.12, 0.34), p.accent, [0.42, 3.0, 0.32]),
    ]);
}

// ─── Citizen: robe, sash, head, turban — tinted per-instance via instanceColor
//     (robe painted white so instanceColor multiplies into the real hue). ───
export function buildCitizenRobe(): THREE.BufferGeometry {
    return merge([
        part(new THREE.CylinderGeometry(0.26, 0.44, 1.0, 8), '#ffffff', [0, 0.5, 0]),
        part(new THREE.CylinderGeometry(0.27, 0.26, 0.36, 8), '#e6e6e6', [0, 1.12, 0]),
        part(new THREE.CylinderGeometry(0.27, 0.29, 0.09, 8), '#99928b', [0, 0.93, 0]),
        part(new THREE.CylinderGeometry(0.078, 0.072, 0.35, 6), '#f2f2f2', [-0.265, 1.0, 0.105], [-0.38, 0, -0.11]),
        part(new THREE.CylinderGeometry(0.074, 0.07, 0.36, 6), '#dad2c2', [0.28, 1.02, 0.135], [-0.62, 0, 0.34]),
        part(new THREE.SphereGeometry(0.12, 6, 5), '#e6e6e6', [-0.26, 1.18, 0.05]),
        part(new THREE.SphereGeometry(0.12, 6, 5), '#e6e6e6', [0.26, 1.18, 0.05]),
    ]);
}

export function buildCitizenHead(): THREE.BufferGeometry {
    return merge([
        part(new THREE.SphereGeometry(0.17, 8, 7), SKIN, [0, 0, 0], undefined, [0.9, 1.08, 1]),
        part(new THREE.SphereGeometry(0.041, 5, 4), SKIN, [0, -0.013, 0.152]),
        part(new THREE.SphereGeometry(0.21, 8, 5), '#f1e4c8', [0, 0.13, 0], undefined, [1, 0.6, 1]),
        part(new THREE.SphereGeometry(0.055, 5, 4), '#c9b88a', [0, 0.27, 0]),
    ]);
}

// ─── Marching soldier with cloak (winter column) ───────────────────────────
export function buildMarcher(): THREE.BufferGeometry {
    return merge([
        part(new THREE.CylinderGeometry(0.3, 0.5, 1.05, 8), '#4a3a2e', [0, 0.52, 0]),
        part(new THREE.CylinderGeometry(0.31, 0.3, 0.4, 8), '#3c2f25', [0, 1.22, 0]),
        // fur collar
        part(new THREE.TorusGeometry(0.24, 0.09, 6, 10), '#7a6a55', [0, 1.42, 0], [Math.PI / 2, 0, 0]),
        part(new THREE.SphereGeometry(0.16, 8, 7), SKIN, [0, 1.56, 0]),
        // fur hat
        part(new THREE.SphereGeometry(0.19, 8, 5), '#5a4633', [0, 1.68, 0], undefined, [1, 0.7, 1]),
        // slung spear over the shoulder
        part(new THREE.CylinderGeometry(0.022, 0.022, 2.1, 5), WOOD, [0.3, 1.5, -0.1], [0.5, 0, 0.3]),
        part(new THREE.ConeGeometry(0.05, 0.2, 6), STEEL, [0.62, 2.42, -0.62]),
        // backpack roll
        part(new THREE.CapsuleGeometry(0.12, 0.4, 3, 6), '#6a5238', [0, 1.2, -0.32], [0, 0, Math.PI / 2]),
    ]);
}

// ─── Shared materials ──────────────────────────────────────────────────────
export function figureMaterial(): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.08 });
}

// ─── Detailed arrow (shaft + head + fletching) ────────────────────────────
export function buildArrow(fletch: string): THREE.BufferGeometry {
    return merge([
        part(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 4), '#d9c8a4', [0, 0, 0]),
        part(new THREE.ConeGeometry(0.05, 0.16, 5), STEEL_DARK, [0, 0.72, 0]),
        part(new THREE.ConeGeometry(0.09, 0.26, 4), fletch, [0, -0.62, 0]),
    ]);
}

// ─── 18th-century line infantry: long coat, crossbelts, tricorne, musket ───
const TRICORN = '#1e1a17';
const BELT = '#efe9dc';

function tricorne(y: number): THREE.BufferGeometry[] {
    return [
        // brim folded into three points: a squat 3-sided cone + crown
        part(new THREE.ConeGeometry(0.3, 0.12, 3), TRICORN, [0, y, 0], [0, Math.PI / 6, 0], [1, 1, 1]),
        part(new THREE.CylinderGeometry(0.15, 0.17, 0.13, 8), TRICORN, [0, y + 0.08, 0]),
    ];
}

type Dress = 'colonial' | 'republic' | 'civil';
function campaignHat(p: ArmyPalette, dress: Dress, y: number) {
    if (dress === 'civil') return [
        mpart(new THREE.CylinderGeometry(.17, .19, .145, 8), p.cloth, [0, y + .04, 0], [.21, 0, 0]),
        mpart(new THREE.BoxGeometry(.27, .034, .16), TRICORN, [0, y - .025, .17], [.11, 0, 0]),
    ];
    if (dress === 'republic') return [
        mpart(new THREE.SphereGeometry(.22, 7, 4), TRICORN, [0, y + .05, 0], undefined, [1.52, .69, .66]),
        mpart(new THREE.BoxGeometry(.54, .15, .05), TRICORN, [0, y + .06, .115]),
        mpart(new THREE.SphereGeometry(.054, 5, 3), p.accent, [.14, y + .1, .15]),
    ];
    return tricorne(y);
}

export function buildMusketeer(p: ArmyPalette, dress: Dress = 'colonial'): THREE.BufferGeometry {
    return merge([
        // breeches/gaiters + coat skirt
        mpart(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8), dress === 'civil' ? '#637083' : BELT, [0, 0.28, 0]),
        mpart(new THREE.CylinderGeometry(0.28, 0.4, 0.55, 8), p.cloth, [0, 0.72, 0]),
        // coat body with facings
        mpart(new THREE.CylinderGeometry(0.3, 0.29, 0.55, 8), p.cloth, [0, 1.18, 0]),
        mpart(new THREE.BoxGeometry(0.18, 0.5, 0.06), p.accent, [0, 1.18, 0.27]),
        // white crossbelts
        mpart(new THREE.BoxGeometry(0.07, 0.72, 0.04), dress === 'civil' ? '#382d26' : BELT, [0, 1.12, 0.29], [0, 0, 0.6]),
        mpart(new THREE.BoxGeometry(0.07, 0.72, 0.04), dress === 'civil' ? '#382d26' : BELT, [0, 1.12, 0.29], [0, 0, -0.6]),
        mpart(new THREE.SphereGeometry(0.12, 6, 5), p.cloth, [-0.3, 1.36, 0]),
        mpart(new THREE.SphereGeometry(0.12, 6, 5), p.cloth, [0.3, 1.36, 0]),
        mpart(new THREE.BoxGeometry(0.27, 0.34, 0.17), '#574737', [0, 1.2, -0.31]),
        mpart(new THREE.CapsuleGeometry(0.074, 0.29, 2, 6), p.accent, [0, 1.4, -0.31], [0, 0, Math.PI / 2]),
        // head + powdered queue + tricorne
        mpart(new THREE.SphereGeometry(0.16, 8, 7), SKIN, [0, 1.56, 0]),
        mpart(new THREE.SphereGeometry(0.1, 6, 5), dress === 'colonial' ? '#e8e2d4' : '#573e31', [0, 1.55, -0.12]),
        ...campaignHat(p, dress, 1.7),
        // shouldered musket with bayonet
        mpart(new THREE.CylinderGeometry(0.03, 0.035, 1.5, 5), WOOD, [0.34, 1.35, 0.02], [0.12, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 4), STEEL, [0.34, 2.3, 0.14], [0.12, 0, 0]),
        // cartridge box
        mpart(new THREE.BoxGeometry(0.22, 0.16, 0.1), '#2a1d14', [0.2, 0.92, -0.26]),
    ]);
}

// ─── Rifleman / skirmisher: hunting shirt, round hat, long rifle ───────────
export function buildRifleman(p: ArmyPalette): THREE.BufferGeometry {
    return merge([
        part(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8), '#5b4a36', [0, 0.28, 0]),
        part(new THREE.CylinderGeometry(0.27, 0.36, 0.6, 8), p.accent, [0, 0.76, 0]),
        part(new THREE.CylinderGeometry(0.28, 0.27, 0.5, 8), p.accent, [0, 1.2, 0]),
        // fringed cape collar
        part(new THREE.CylinderGeometry(0.2, 0.36, 0.16, 8), '#cdbb93', [0, 1.38, 0]),
        part(new THREE.SphereGeometry(0.16, 8, 7), SKIN, [0, 1.56, 0]),
        // round slouch hat
        part(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 10), '#3b2f22', [0, 1.68, 0]),
        part(new THREE.CylinderGeometry(0.15, 0.17, 0.16, 8), '#3b2f22', [0, 1.77, 0]),
        // long rifle held at the ready
        mpart(new THREE.BoxGeometry(0.16, 0.17, 0.64), '#704830', [0.29, 1.15, 0.12], [-0.22, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.051, 0.057, 1.32, 5), STEEL_DARK, [0.29, 1.31, 0.94], [1.39, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.085, 0.08, 0.53, 5), p.cloth, [-0.09, 1.26, 0.33], [1.0, 0, 0.78]),
        // powder horn
        part(new THREE.ConeGeometry(0.06, 0.28, 6), '#e9dcc0', [-0.24, 0.95, 0.1], [0, 0, 1.2]),
    ]);
}

/** Gold braid, epaulettes, sash and trimmed saddlecloth. These accents share
 * the transform of an existing rider, including the fall and gait. */
export function buildOfficerTrim(): THREE.BufferGeometry {
    return merge([
        mpart(new THREE.BoxGeometry(.115,.73,.067), '#efddaa', [0,1.88,.27], [0,0,.61]),
        mpart(new THREE.CylinderGeometry(.296,.31,.095,9), '#ae3221', [0,1.68,0]),
        ...[-1,1].flatMap(side=>[
            mpart(new THREE.BoxGeometry(.212,.093,.3), '#f7be54', [side*.276,2.139,.032]),
            mpart(new THREE.BoxGeometry(.081,.395,1.12), '#412f2e', [side*.435,1.12,-.14]),
            mpart(new THREE.BoxGeometry(.084,.072,1.14), '#f2b34e', [side*.439,.932,-.14]),
            mpart(new THREE.BoxGeometry(.093,.1,.79), '#e2af55', [side*.141,1.74,.698], [.05,side*.12,0]),
        ]),
    ]);
}

// ─── Dragoon: horse and coated rider ─────────────────────────────────────
export function buildDragoon(p: ArmyPalette, horseColor: string, dress: Dress): THREE.BufferGeometry {
    return merge([
        ...horseParts(p, horseColor),
        mpart(new THREE.CylinderGeometry(.27, .3, .69, 7), p.cloth, [0, 1.86, 0]),
        mpart(new THREE.BoxGeometry(.16, .51, .05), p.accent, [0, 1.93, .26]),
        mpart(new THREE.SphereGeometry(.17, 7, 5), SKIN, [0, 2.32, 0]),
        ...campaignHat(p, dress, 2.45),
        ...[-1, 1].flatMap(side => [
            mpart(new THREE.BoxGeometry(.18, .64, .22), '#342922', [side * .39, 1.28, .07]),
            mpart(new THREE.BoxGeometry(.15, .56, .17), p.cloth, [side * .29, 1.92, .17], [-.86, 0, 0]),
        ]),
    ]);
}

// ─── Musket ball (projectile for the musket era) ───────────────────────────
export function buildMusketBall(): THREE.BufferGeometry {
    return merge([part(new THREE.SphereGeometry(0.09, 5, 4), '#2b2b2b', [0, 0, 0])]);
}

// ─── Colonist crowd (instanceColor tints the white coat) ───────────────────
export function buildColonistBody(): THREE.BufferGeometry {
    return merge([
        part(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8), '#d9d2c2', [0, 0.25, 0]),
        part(new THREE.CylinderGeometry(0.27, 0.38, 0.6, 8), '#ffffff', [0, 0.78, 0]),
        part(new THREE.CylinderGeometry(0.28, 0.27, 0.4, 8), '#f0f0f0', [0, 1.18, 0]),
        part(new THREE.BoxGeometry(0.16, 0.34, 0.05), '#f4efe4', [0, 1.18, 0.26]),
        part(new THREE.SphereGeometry(0.12, 6, 5), '#e6e6e6', [-0.27, 1.32, 0]),
        part(new THREE.SphereGeometry(0.12, 6, 5), '#e6e6e6', [0.27, 1.32, 0]),
    ]);
}

export function buildColonistHead(): THREE.BufferGeometry {
    return merge([
        part(new THREE.SphereGeometry(0.16, 8, 7), SKIN, [0, 0, 0]),
        ...tricorne(0.14),
    ]);
}

// ─── Modern era (1914 onward): helmets, puttees, bolt-action rifles ────────
const WEBBING = '#8a7a58';

/** Like part(), but with exact colors (see tint). */
function mpart(
    geom: THREE.BufferGeometry,
    color: string,
    pos: [number, number, number],
    rot?: [number, number, number],
    scale?: [number, number, number]
): THREE.BufferGeometry {
    if (scale) geom.scale(...scale);
    if (rot) {
        geom.rotateX(rot[0]);
        geom.rotateY(rot[1]);
        geom.rotateZ(rot[2]);
    }
    geom.translate(...pos);
    return tint(geom, color, true);
}


function helmetParts(kind: Helmet, y: number, cloth: string): THREE.BufferGeometry[] {
    switch (kind) {
        case 'brodie': {
            const c = '#5e6248';
            return [
                mpart(new THREE.CylinderGeometry(0.31, 0.31, 0.025, 12), c, [0, y, 0]),
                mpart(new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, [0, y, 0], undefined, [1, 0.75, 1]),
            ];
        }
        case 'adrian': {
            const c = '#6f7f92';
            return [
                mpart(new THREE.SphereGeometry(0.18, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, [0, y, 0]),
                mpart(new THREE.CylinderGeometry(0.24, 0.25, 0.025, 12), c, [0, y, 0], undefined, [1, 1, 1.15]),
                mpart(new THREE.BoxGeometry(0.035, 0.07, 0.3), c, [0, y + 0.18, 0]),
            ];
        }
        case 'stahlhelm': {
            const c = '#5b5f58';
            return [
                mpart(new THREE.SphereGeometry(0.2, 10, 7, 0, Math.PI * 2, 0, Math.PI / 2), c, [0, y - 0.02, -0.01], undefined, [1, 0.95, 1.05]),
                // the flared "coal scuttle" skirt over the ears and neck
                mpart(new THREE.CylinderGeometry(0.2, 0.25, 0.14, 12, 1, true), c, [0, y - 0.08, -0.02]),
                mpart(new THREE.BoxGeometry(0.3, 0.02, 0.08), c, [0, y - 0.02, 0.19], [0.3, 0, 0]),
            ];
        }
        case 'pickelhaube': {
            const c = '#1c1c1e';
            return [
                mpart(new THREE.SphereGeometry(0.18, 10, 7, 0, Math.PI * 2, 0, Math.PI / 2), c, [0, y - 0.02, 0], undefined, [1, 1.15, 1.05]),
                mpart(new THREE.BoxGeometry(0.26, 0.02, 0.1), c, [0, y - 0.02, 0.17]),
                mpart(new THREE.CylinderGeometry(0.035, 0.05, 0.05, 6), '#c8a24a', [0, y + 0.2, 0]),
                mpart(new THREE.ConeGeometry(0.03, 0.14, 6), '#c8a24a', [0, y + 0.29, 0]),
                mpart(new THREE.CircleGeometry(0.06, 6), '#c8a24a', [0, y + 0.06, 0.19]),
            ];
        }
        case 'm1': {
            // US M1 "steel pot": deep round dome, narrow even brim, chin strap
            const c = '#4b5233';
            return [
                mpart(new THREE.SphereGeometry(0.2, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2), c, [0, y - 0.04, 0], undefined, [1, 1.05, 1.08]),
                mpart(new THREE.CylinderGeometry(0.235, 0.235, 0.025, 12), c, [0, y - 0.04, 0], undefined, [1, 1, 1.1]),
                mpart(new THREE.BoxGeometry(0.32, 0.03, 0.02), '#6a6a52', [0, y - 0.16, 0.06], [0.4, 0, 0]),
            ];
        }
        default:
            return [
                mpart(new THREE.CylinderGeometry(0.15, 0.16, 0.16, 10), cloth, [0, y + 0.04, 0], [-0.15, 0, 0]),
                mpart(new THREE.BoxGeometry(0.22, 0.02, 0.12), '#1c1c1e', [0, y - 0.03, 0.14]),
            ];
    }
}

/** Infantryman: tunic, webbing, puttees, pack, helmet, rifle with bayonet held at the port. */
export function buildTrenchSoldier(p: ArmyPalette, helmet: Helmet = 'brodie'): THREE.BufferGeometry {
    const dark = `#${new THREE.Color(p.cloth).offsetHSL(0, 0, -0.08).getHexString()}`;
    return merge([
        // boots + wrapped puttees
        mpart(new THREE.BoxGeometry(0.14, 0.1, 0.24), '#2a1f16', [-0.1, 0.05, 0.04]),
        mpart(new THREE.BoxGeometry(0.14, 0.1, 0.24), '#2a1f16', [0.1, 0.05, 0.04]),
        mpart(new THREE.CylinderGeometry(0.075, 0.07, 0.4, 6), dark, [-0.1, 0.3, 0]),
        mpart(new THREE.CylinderGeometry(0.075, 0.07, 0.4, 6), dark, [0.1, 0.3, 0]),
        // breeches + tunic skirt + body
        mpart(new THREE.CylinderGeometry(0.24, 0.2, 0.3, 8), p.cloth, [0, 0.62, 0]),
        mpart(new THREE.CylinderGeometry(0.29, 0.3, 0.26, 8), p.cloth, [0, 0.86, 0]),
        mpart(new THREE.CylinderGeometry(0.28, 0.29, 0.5, 8), p.cloth, [0, 1.18, 0]),
        // belt, cross straps, ammunition pouches
        mpart(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 8), WEBBING, [0, 0.98, 0]),
        mpart(new THREE.BoxGeometry(0.06, 0.62, 0.03), WEBBING, [0.1, 1.2, 0.27], [0, 0, 0.2]),
        mpart(new THREE.BoxGeometry(0.06, 0.62, 0.03), WEBBING, [-0.1, 1.2, 0.27], [0, 0, -0.2]),
        mpart(new THREE.BoxGeometry(0.14, 0.12, 0.08), WEBBING, [-0.16, 1.0, 0.27]),
        mpart(new THREE.BoxGeometry(0.14, 0.12, 0.08), WEBBING, [0.16, 1.0, 0.27]),
        // collar badge (army accent)
        mpart(new THREE.BoxGeometry(0.2, 0.06, 0.04), p.accent, [0, 1.42, 0.2]),
        // pack + rolled groundsheet + entrenching tool
        mpart(new THREE.BoxGeometry(0.36, 0.34, 0.16), WEBBING, [0, 1.16, -0.3]),
        mpart(new THREE.BoxGeometry(0.28, 0.13, 0.046), p.accent, [0, 1.25, -0.39]),
        mpart(new THREE.CapsuleGeometry(0.07, 0.3, 3, 6), dark, [0, 1.38, -0.3], [0, 0, Math.PI / 2]),
        mpart(new THREE.BoxGeometry(0.1, 0.18, 0.03), '#4a3a28', [0.12, 0.86, -0.3]),
        // shoulders + arms angled forward to the rifle
        mpart(new THREE.SphereGeometry(0.11, 6, 5), p.cloth, [-0.29, 1.36, 0]),
        mpart(new THREE.SphereGeometry(0.11, 6, 5), p.cloth, [0.29, 1.36, 0]),
        mpart(new THREE.CylinderGeometry(0.065, 0.06, 0.48, 6), p.cloth, [-0.24, 1.18, 0.18], [0.9, 0, -0.35]),
        mpart(new THREE.CylinderGeometry(0.065, 0.06, 0.48, 6), p.cloth, [0.27, 1.12, 0.12], [0.6, 0, 0.2]),
        // head
        mpart(new THREE.SphereGeometry(0.15, 8, 7), SKIN, [0, 1.58, 0]),
        ...helmetParts(helmet, 1.66, p.cloth),
        // rifle carried across the body at the port, bayonet fixed
        mpart(new THREE.CylinderGeometry(0.03, 0.035, 1.25, 5), WOOD_DARK, [0, 1.22, 0.36], [0.35, 0, -0.9]),
        mpart(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 4), STEEL_DARK, [-0.5, 1.6, 0.48], [0.35, 0, -0.9]),
        mpart(new THREE.ConeGeometry(0.02, 0.36, 4), STEEL, [-0.8, 1.8, 0.56], [0.35, 0, -0.9]),
    ]);
}

/** Low two-person crew and a long, dark equipment profile. */
export function buildMachineGunner(p: ArmyPalette, helmet: Helmet = 'brodie'): THREE.BufferGeometry {
    return merge([
        // kneeling legs
        mpart(new THREE.BoxGeometry(0.2, 0.18, 0.5), p.cloth, [-0.12, 0.09, -0.05]),
        mpart(new THREE.CylinderGeometry(0.075, 0.07, 0.38, 6), p.cloth, [0.12, 0.22, 0.12], [0.3, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.27, 0.27, 0.46, 8), p.cloth, [0, 0.62, -0.08], [0.25, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.29, 0.29, 0.07, 8), WEBBING, [0, 0.45, -0.1]),
        mpart(new THREE.BoxGeometry(0.37, 0.19, 0.11), p.accent, [0, 0.7, -0.31]),
        mpart(new THREE.SphereGeometry(0.15, 8, 7), SKIN, [0, 1.0, 0.04]),
        ...helmetParts(helmet, 1.08, p.cloth),
        mpart(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 6), p.cloth, [-0.2, 0.74, 0.22], [1.2, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 6), p.cloth, [0.2, 0.74, 0.22], [1.2, 0, 0]),
        // tripod
        mpart(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 4), STEEL_DARK, [0, 0.3, 0.75], [0.5, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), STEEL_DARK, [-0.2, 0.28, 0.5], [-0.3, 0, 0.5]),
        mpart(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), STEEL_DARK, [0.2, 0.28, 0.5], [-0.3, 0, -0.5]),
        // receiver, water jacket, muzzle, ammunition belt box
        mpart(new THREE.BoxGeometry(0.27, 0.23, 0.45), '#25282b', [0, 0.68, 0.57]),
        mpart(new THREE.CylinderGeometry(0.115, 0.115, 0.75, 7), '#404742', [0, 0.7, 1.11], [Math.PI / 2, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.06, 0.07, 0.26, 5), '#202322', [0, 0.7, 1.57], [Math.PI / 2, 0, 0]),
        mpart(new THREE.BoxGeometry(0.29, 0.24, 0.33), '#84734a', [0.54, 0.12, 0.57]),
        mpart(new THREE.BoxGeometry(0.55, 0.05, 0.13), '#b89458', [0.33, 0.64, 0.55], [0, 0, -0.27]),
        mpart(new THREE.CapsuleGeometry(0.17, 0.38, 2, 6), p.cloth, [0.74, 0.2, -0.17], [Math.PI / 2, 0, 0]),
        mpart(new THREE.BoxGeometry(0.4, 0.34, 0.43), p.cloth, [0.74, 0.47, 0.1], [0.4, 0, -0.16]),
        mpart(new THREE.SphereGeometry(0.15, 6, 5), SKIN, [0.7, 0.73, 0.26]),
        ...helmetParts(helmet, 0.84, p.cloth).map((geometry) => geometry.translate(0.7, 0, 0.26)),
    ]);
}

/** 1914 cavalry: horse and rider in field uniform with helmet, lance and carbine. */
export function buildModernCavalry(p: ArmyPalette, helmet: Helmet = 'brodie', horseColor = '#5a3e28'): THREE.BufferGeometry {
    return merge([
        ...horseParts(p, horseColor),
        mpart(new THREE.CylinderGeometry(0.24, 0.3, 0.55, 8), p.cloth, [0, 1.72, -0.05]),
        mpart(new THREE.CylinderGeometry(0.26, 0.24, 0.34, 8), p.cloth, [0, 2.0, -0.05]),
        mpart(new THREE.BoxGeometry(0.06, 0.5, 0.03), WEBBING, [0, 1.95, 0.2], [0, 0, 0.5]),
        mpart(new THREE.SphereGeometry(0.15, 8, 7), SKIN, [0, 2.26, -0.05]),
        ...helmetParts(helmet, 2.34, p.cloth),
        mpart(new THREE.CylinderGeometry(0.02, 0.02, 2.6, 5), '#6e6a5e', [0.4, 1.95, 0], [0.18, 0, 0]),
        mpart(new THREE.ConeGeometry(0.04, 0.2, 6), STEEL, [0.45, 3.22, 0.23]),
        mpart(new THREE.BoxGeometry(0.02, 0.12, 0.3), p.accent, [0.42, 3.0, 0.32]),
        mpart(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5), WOOD_DARK, [-0.36, 1.45, -0.2], [0.3, 0, 0]),
    ]);
}

/** The distant field keeps team colours, stance and equipment in its silhouette. */
export function buildFieldSilhouette(
    palette: ArmyPalette, helmet: Helmet, type: UnitType, armour: boolean,
): THREE.BufferGeometry {
    if (type === 'cavalry') {
        if (!armour) return buildModernCavalry(palette, helmet);
        const slabTurret = helmet === 'stahlhelm' || helmet === 'kepi';
        const turret = slabTurret
            ? new THREE.CylinderGeometry(0.86, 0.91, 0.59, 6, 1, false, Math.PI / 6)
            : new THREE.CylinderGeometry(0.74, 0.90, 0.81, 9);
        const turretHeight = slabTurret ? 1.64 : 1.78;
        return merge([
            ...[-1, 1].flatMap((side) => [
                mpart(new THREE.BoxGeometry(0.63, 0.83, 4.12), '#272924', [side * 1.04, 0.43, 0]),
                ...[-1.35, 0, 1.35].map((z) =>
                    mpart(new THREE.BoxGeometry(0.63, 0.055, 0.14), '#5d5b4c', [side * 1.04, 0.865, z])),
            ]),
            mpart(new THREE.BoxGeometry(2.32, 0.66, 3.59), palette.cloth, [0, 1.01, -0.18]),
            mpart(new THREE.BoxGeometry(1.99, 0.52, 0.94), palette.cloth, [0, 0.97, 1.74], [0.59, 0, 0]),
            mpart(turret, palette.cloth, [0, turretHeight, -0.21]),
            mpart(new THREE.BoxGeometry(0.72, 0.09, 0.46), palette.accent, [0, slabTurret ? 1.965 : 2.21, -0.29]),
            mpart(new THREE.CylinderGeometry(0.112, 0.138, 2.33, 6), '#4a4c43', [0, turretHeight, 1.78], [Math.PI / 2, 0, 0]),
            mpart(new THREE.BoxGeometry(0.31, 0.26, 0.25), '#323630', [0, turretHeight, 2.96]),
        ]);
    }
    if (type === 'archer') return buildMachineGunner(palette, helmet);
    const height = 1.61;
    const helmetWide = helmet === 'brodie' || helmet === 'adrian';
    return merge([
        ...[-1, 1].map((side) =>
            mpart(new THREE.BoxGeometry(0.19, 0.8, 0.28), palette.cloth, [side * 0.15, 0.4, side * 0.12], [side * 0.15, 0, 0])),
        mpart(new THREE.CylinderGeometry(0.28, 0.22, 0.59, 6), palette.cloth, [0, height - 0.46, 0]),
        mpart(new THREE.BoxGeometry(0.38, 0.35, 0.16), palette.accent, [0, height - 0.48, -0.229]),
        mpart(new THREE.SphereGeometry(0.153, 6, 4), SKIN, [0, height, 0]),
        mpart(new THREE.CylinderGeometry(0.137, helmetWide ? 0.225 : 0.185, 0.15, 7), palette.cloth, [0, height + 0.09, 0]),
        mpart(new THREE.BoxGeometry(0.1, 1.29, 0.106), '#594536', [0, 1.21, 0.258], [0.29, 0, -0.87]),
        mpart(new THREE.BoxGeometry(0.065, 0.51, 0.07), '#434d4b', [-0.48, 1.65, 0.389], [0.29, 0, -0.87]),
    ]);
}

/** Rifle bullet / shell fragment (modern projectiles are tiny and fast). */
export function buildBullet(): THREE.BufferGeometry {
    return merge([mpart(new THREE.CapsuleGeometry(0.04, 0.12, 2, 4), '#c9a24a', [0, 0, 0])]);
}

/** WWII tank (fills the cavalry slot in the 'ww2' era): hull, tracks, turret, gun pointing +z.
    The national marking is picked from the crew's helmet so no extra config is needed. */
export function buildTank(p: ArmyPalette, helmet: Helmet = 'm1'): THREE.BufferGeometry {
    const german = helmet === 'stahlhelm';
    const turret = german || helmet === 'kepi'
        ? new THREE.CylinderGeometry(0.86, 0.94, 0.62, 6, 1, false, Math.PI / 6)
        : new THREE.CylinderGeometry(0.78, 0.9, 0.62, 10);
    // hull paint follows the army's uniform colour: olive drab, desert sand or field grey
    const hull = `#${new THREE.Color(p.cloth).offsetHSL(0, -0.04, -0.03).getHexString()}`;
    const dark = `#${new THREE.Color(hull).offsetHSL(0, 0, -0.07).getHexString()}`;
    const track = '#2b2a27';
    const parts: THREE.BufferGeometry[] = [
        // tracks with road wheels
        mpart(new THREE.BoxGeometry(0.55, 0.75, 4.1), track, [-1.05, 0.4, 0]),
        mpart(new THREE.BoxGeometry(0.55, 0.75, 4.1), track, [1.05, 0.4, 0]),
        // lower hull, sloped glacis, upper hull
        mpart(new THREE.BoxGeometry(1.6, 0.6, 3.9), dark, [0, 0.75, 0]),
        mpart(new THREE.BoxGeometry(2.6, 0.18, 3.7), hull, [0, 1.12, -0.1]),
        mpart(new THREE.BoxGeometry(2.0, 0.7, 0.9), hull, [0, 0.95, 1.85], [0.7, 0, 0]),
        mpart(new THREE.BoxGeometry(2.0, 0.45, 3.0), hull, [0, 1.42, -0.25]),
        // Track fenders, rear tow brackets and the raised engine deck.
        ...[-1, 1].flatMap((side) => [
            mpart(new THREE.BoxGeometry(0.32, 0.07, 3.8), hull, [side * 1.23, 0.98, 0.06]),
            mpart(new THREE.BoxGeometry(0.22, 0.21, 0.12), dark, [side * 0.71, 0.74, -2.02]),
            mpart(new THREE.BoxGeometry(0.14, 0.14, 0.19), WEBBING, [side * 0.82, 1.21, 1.56]),
        ]),
        // engine deck grille and exhausts
        mpart(new THREE.BoxGeometry(1.4, 0.04, 0.9), '#33352c', [0, 1.66, -1.2]),
        mpart(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), '#3a2e26', [-0.6, 1.2, -2.05], [Math.PI / 2, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), '#3a2e26', [0.6, 1.2, -2.05], [Math.PI / 2, 0, 0]),
        // turret, mantlet, gun, commander's hatch
        mpart(turret, hull, [0, 1.95, -0.15]),
        mpart(new THREE.BoxGeometry(0.7, 0.42, 0.35), dark, [0, 1.95, 0.75]),
        mpart(new THREE.CylinderGeometry(0.08, 0.1, 2.0, 8), '#3b3f36', [0, 1.98, 1.85], [Math.PI / 2, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 8), '#3b3f36', [0, 1.98, 2.8], [Math.PI / 2, 0, 0]),
        mpart(new THREE.CylinderGeometry(0.28, 0.3, 0.16, 8), dark, [-0.25, 2.33, -0.35]),
        // commander head out of the hatch
        mpart(new THREE.SphereGeometry(0.15, 8, 7), SKIN, [-0.25, 2.55, -0.35]),
        ...helmetParts(helmet === 'stahlhelm' ? 'kepi' : helmet, 2.63, '#2a2a28'),
        // stowage box at the turret rear
        mpart(new THREE.BoxGeometry(1.1, 0.35, 0.4), WEBBING, [0, 1.9, -1.05]),
        // crew tarp rolled on the stowage box
        mpart(new THREE.CapsuleGeometry(0.12, 0.8, 3, 6), '#6a6450', [0, 2.12, -1.05], [0, 0, Math.PI / 2]),
    ];
    for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
            parts.push(mpart(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 10), '#3f3d36', [side * 1.34, 0.36, -1.6 + i * 0.8], [0, 0, Math.PI / 2]));
        }
        for (let i = 0; i < 7; i++) {
            parts.push(mpart(new THREE.BoxGeometry(0.58, 0.026, 0.048), '#504d42', [side * 1.05, 0.788, -1.63 + i * 0.54]));
        }
        // national marking on both turret sides
        const x = side * 0.86;
        if (german) {
            parts.push(mpart(new THREE.BoxGeometry(0.03, 0.42, 0.14), '#f2f2ee', [x, 1.98, -0.15]));
            parts.push(mpart(new THREE.BoxGeometry(0.03, 0.14, 0.42), '#f2f2ee', [x, 1.98, -0.15]));
            parts.push(mpart(new THREE.BoxGeometry(0.035, 0.3, 0.07), '#151515', [x, 1.98, -0.15]));
            parts.push(mpart(new THREE.BoxGeometry(0.035, 0.07, 0.3), '#151515', [x, 1.98, -0.15]));
        } else if (helmet === 'brodie') {
            parts.push(mpart(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 12), '#1f3c8a', [x, 1.98, -0.15], [0, 0, Math.PI / 2]));
            parts.push(mpart(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 12), '#f2f2ee', [x, 1.98, -0.15], [0, 0, Math.PI / 2]));
            parts.push(mpart(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), '#b3262d', [x, 1.98, -0.15], [0, 0, Math.PI / 2]));
        } else {
            // five-pointed star
            const star = new THREE.Shape();
            for (let k = 0; k < 10; k++) {
                const r = k % 2 === 0 ? 0.24 : 0.1;
                const a = (k / 10) * Math.PI * 2;
                if (k === 0) star.moveTo(Math.sin(a) * r, Math.cos(a) * r);
                else star.lineTo(Math.sin(a) * r, Math.cos(a) * r);
            }
            const g = new THREE.ShapeGeometry(star);
            // white star for the US, red star for armies in soft caps (Korean People's Army)
            parts.push(mpart(g, helmet === 'kepi' ? '#c8202c' : '#f2f2ee', [x + side * 0.02, 1.98, -0.15], [0, side * Math.PI / 2, 0]));
        }
    }
    return merge(parts);
}

/** The second file of each infantry section. A low-poly silhouette keeps a
 * whole extra rank below the cost of a few close-up figures. */
export function buildRank(cloth: string, trim: string, cap: 'folded' | 'conical' | 'round') {
    return merge([
        ...[-1, 1].map(side => mpart(new THREE.BoxGeometry(.16, .69, .2), '#382e2a',
            [side * .14, .35, side * .09], [side * .2, 0, 0])),
        mpart(new THREE.CylinderGeometry(.28, .34, .82, 6), cloth, [0, 1, 0]),
        mpart(new THREE.BoxGeometry(.76, .25, .34), cloth, [0, 1.24, 0]),
        mpart(new THREE.BoxGeometry(.4, .38, .2), '#594839', [0, 1.11, -.26]),
        mpart(new THREE.BoxGeometry(.45, .09, .24), trim, [0, 1.32, -.26]),
        mpart(new THREE.BoxGeometry(.29, .3, .32), SKIN, [0, 1.53, 0]),
        mpart(new THREE.CylinderGeometry(cap === 'conical' ? .02 : .14, cap === 'folded' ? .34 : .23,
            cap === 'conical' ? .36 : .16, cap === 'folded' ? 3 : 7),
        cap === 'folded' ? TRICORN : cap === 'conical' ? STEEL : cloth, [0, cap === 'conical' ? 1.78 : 1.7, 0]),
    ]);
}

export function buildDrummer(cloth: string, civil: boolean) {
    return merge([
        buildRank(cloth, '#ecd797', civil ? 'round' : 'folded'),
        mpart(new THREE.BoxGeometry(.09,.82,.04),'#f4e3bf',[0,1.14,.28],[0,0,.68]),
        mpart(new THREE.CylinderGeometry(.34,.34,.54,10),'#a93927',[0,.83,.5]),
        ...[.55,1.11].map(y => mpart(new THREE.CylinderGeometry(.36,.36,.065,10),'#ffdf95',[0,y,.5])),
        ...[-1,1].map(s => mpart(new THREE.BoxGeometry(.04,.04,.5),'#dcb27e',[s*.19,1.24,.5],[.4,s*.4,0])),
    ]);
}

/** Caparisoned elephants in the alternate western campaign. */
export function buildElephant() {
    const hide = '#706b67', shade = '#514e4a';
    return merge([
        mpart(new THREE.SphereGeometry(1,12,9),hide,[0,2.1,0],undefined,[1.15,1.34,1.93]),
        mpart(new THREE.SphereGeometry(1,10,7),hide,[0,2.6,1.6],undefined,[.91,1,.91]),
        ...[-1,1].flatMap(s => [
            ...[-1,1].map(z => mpart(new THREE.CylinderGeometry(.39,.29,1.86,7),hide,[s*.63,.93,z*1.04],[z*.09,0,0])),
            mpart(new THREE.SphereGeometry(1,7,5),shade,[s*.82,2.41,1.51],[0,s*.49,0],[.55,.91,.23]),
            mpart(new THREE.SphereGeometry(.09,6,4),'#201d1c',[s*.53,2.64,2.26]),
            mpart(new THREE.ConeGeometry(.15,1.22,7),'#fff3d4',[s*.43,1.98,2.63],[1.77,0,0]),
        ]),
        ...Array.from({ length: 10 },(_,i)=>mpart(new THREE.SphereGeometry(.34-i*.019,7,5),hide,
            [0,2.53-i*.245+Math.max(0,i-7)*.32,2.26+i*.064+Math.max(0,i-6)*.12])),
        mpart(new THREE.BoxGeometry(2.42,1.2,2.26),'#872833',[0,2.67,-.23]),
        ...[2.12,3.27].map(y=>mpart(new THREE.BoxGeometry(2.48,.13,2.3),'#e7b554',[0,y,-.23])),
        mpart(new THREE.BoxGeometry(1.71,.82,1.49),'#86552c',[0,3.69,-.23]),
        buildRank('#922c29','#edb649','conical').translate(0,3.47,-.24),
    ]);
}
