import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { EnvironmentId, Vec3 } from '../types';
import type { Destination } from './model';

export type CovidEnvironment = Extract<EnvironmentId, `covid-${string}`>;

const finishes = {
    asphalt: '#212832', curb: '#4f5962', grout: '#495764', vinyl: '#6e8187', vinylLight: '#83959a',
    rubber: '#38474c', line: '#a99562', paint: '#697d81', plaster: '#b4b9af', enamel: '#ddd8c3',
    steel: '#456073', chrome: '#aeb9b9', midnight: '#182737', black: '#101920', glass: '#304f60',
    window: '#54798a', lead: '#243747', brick: '#394754', facade: '#2a3746', zinc: '#52636d',
    aqua: '#4ba8b1', ice: '#77c5cc', ivory: '#dcd6be', linen: '#b9cdd1', mutedBlue: '#668eaa',
    sage: '#7b9c8b', olive: '#65805b', gold: '#c29454', rust: '#c7795d', wood: '#8b6350',
    paper: '#f0e3c3', cardboard: '#9d714f', kraft: '#c6a279', tape: '#dfc39a',
    fluorescent: '#c8eeed', tungsten: '#ffe1a7', poolBlue: '#6fa4ac', redLamp: '#ff5360',
    greenLamp: '#55e4bf', blueLamp: '#7de1ff', warmLamp: '#ffbc69',
    ink: '#233d4d', nurse: '#358d9c', denim: '#344865', vest: '#d9a459', blazer: '#4a4a61',
    lightSkin: '#c69878', darkSkin: '#835945', hair: '#392e31',
};
type Finish = keyof typeof finishes;
type Rotation = [number, number, number];
const noRotation: Rotation = [0, 0, 0];
const luminous: Partial<Record<Finish, number>> = { fluorescent: 1.6, tungsten: 1.3, poolBlue: .22, redLamp: 1.5, greenLamp: 1.1, blueLamp: .9, warmLamp: .8 };

function surfaceGrain(id: Finish) {
    const edge = 64, pixels = new Uint8Array(edge * edge);
    for (let y = 0; y < edge; y++) for (let x = 0; x < edge; x++) {
        const index = y * edge + x;
        const noise = Math.imul(index ^ 3281, 1597334677) >>> 25;
        const grain = id === 'wood' ? Math.sin(y * .8 + Math.sin(x * .14) * .8) * 18 : 0;
        pixels[index] = 113 + noise + grain;
    }
    const texture = new THREE.DataTexture(pixels, edge, edge, THREE.RedFormat);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
}

export function createProps() {
    const batches = new Map<Finish, THREE.BufferGeometry[]>();
    function place(geometry: THREE.BufferGeometry, finish: Finish, position: Vec3, rotation: Rotation) {
        geometry.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]).translate(...position);
        const batch = batches.get(finish) ?? [];
        batch.push(geometry);
        batches.set(finish, batch);
    }
    const box = (finish: Finish, pos: Vec3, dims: Vec3, rot: Rotation = noRotation) => place(new THREE.BoxGeometry(...dims), finish, pos, rot);
    function cylinder(finish: Finish, pos: Vec3, radius: number, height: number, rot: Rotation = noRotation, top = radius) {
        place(new THREE.CylinderGeometry(top, radius, height, 12), finish, pos, rot);
    }
    function oval(finish: Finish, pos: Vec3, dims: Vec3) {
        place(new THREE.SphereGeometry(.5, 12, 8).scale(...dims), finish, pos, noRotation);
    }
    function beam(finish: Finish, from: Vec3, to: Vec3, width: number) {
        const start = new THREE.Vector3(...from), end = new THREE.Vector3(...to);
        const direction = end.clone().sub(start);
        const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
        const geometry = new THREE.BoxGeometry(width, direction.length(), width).applyQuaternion(rotation).translate(...start.lerp(end, .5).toArray());
        place(geometry, finish, [0, 0, 0], noRotation);
    }
    function finish() {
        return [...batches].map(([id, parts]) => {
            const geometry = mergeGeometries(parts)!;
            parts.forEach(part => part.dispose());
            const reflective = id === 'glass' || id === 'steel' || id === 'chrome' || id === 'asphalt';
            const light = luminous[id];
            const grain = ['vinyl', 'vinylLight', 'asphalt', 'rubber', 'wood'].includes(id) ? surfaceGrain(id) : null;
            const material = new THREE.MeshStandardMaterial({
                color: finishes[id], roughness: reflective ? .34 : .83, metalness: id === 'chrome' ? .45 : .06,
                ...(grain ? { bumpMap: grain, bumpScale: id === 'asphalt' ? .08 : .025 } : {}),
                ...(light ? { emissive: finishes[id], emissiveIntensity: light } : {}),
            });
            return { id, geometry, material };
        });
    }
    return { box, cylinder, oval, beam, finish };
}

type Props = ReturnType<typeof createProps>;
export type PropBatch = ReturnType<Props['finish']>;

const side: Rotation = [Math.PI / 2, 0, 0];
const towardX: Rotation = [0, 0, Math.PI / 2];

function book({ box }: Props, [x, y, z]: Vec3, color: Finish, angle = 0) {
    const rotation: Rotation = [0, angle, 0];
    box(color, [x, y, z], [.79, .04, 1.04], rotation);
    box('paper', [x, y + .05, z], [.72, .075, .96], rotation);
    box(color, [x, y + .101, z], [.79, .032, 1.04], rotation);
    box('ivory', [x, y + .121, z - .2], [.42, .015, .21], rotation);
}

function chair({ box, beam }: Props, x: number, z: number, angle = 0, finish: Finish = 'aqua') {
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const point = (dx: number, y: number, dz: number): Vec3 => [x + dx * cos + dz * sin, y, z - dx * sin + dz * cos];
    const rotation: Rotation = [0, angle, 0];
    box('ink', point(0, .88, 0), [.98, .14, .94], rotation);
    box(finish, point(0, .99, 0), [.94, .12, .92], rotation);
    box('steel', point(0, 1.54, -.42), [.93, .67, .13], rotation);
    box(finish, point(0, 1.55, -.347), [.86, .62, .08], rotation);
    for (const dx of [-.4, .4]) {
        beam('chrome', point(dx, .1, .43), point(dx, .86, .34), .065);
        beam('chrome', point(dx, .1, -.49), point(dx, 1.55, -.43), .065);
        beam('steel', point(dx, .28, -.43), point(dx, .28, .43), .052);
    }
}

function room(p: Props, environment: CovidEnvironment) {
    const { box, beam } = p;
    const depot = environment === 'covid-depot';
    const press = environment === 'covid-briefing';
    box('asphalt', [0, -.34, -6], [102, .45, 92]);
    box('curb', [0, -.12, .2], [25.2, .28, 17.8]);
    box(depot ? 'rubber' : 'grout', [0, .025, 0], [24.4, .12, 17.1]);
    if (depot) {
        for (let i = 0; i < 8; i++) box(i % 3 ? 'rubber' : 'grout', [-10.5 + i * 3, .091, 0], [2.97, .018, 17]);
    } else {
        for (let x = 0; x < 14; x++) for (let z = 0; z < 10; z++) {
            const tile = press ? (x * 3 + z) % 11 === 0 ? 'vinyl' : 'rubber' : (x * 7 + z * 3) % 13 < 3 ? 'vinylLight' : 'vinyl';
            box(tile, [-11.18 + x * 1.72, .087, -7.65 + z * 1.7], [1.699, .016, 1.68]);
        }
    }
    // The open curb reveals the cutaway. Service lane and drains continue outside it.
    box('zinc', [0, -.065, 8.98], [25.2, .15, .22]);
    for (let i = 0; i < 13; i++) {
        box('line', [-18 + i * 3, -.105, 11.8], [1.55, .016, .09]);
        box('asphalt', [-11.8 + i * 1.96, -.076, 9.03], [.12, .022, .15]);
    }
    box('zinc', [0, 2.7, -8.6], [24.5, 5.4, .34]);
    box('lead', [-12.2, 2.7, -3.25], [.35, 5.4, 10.8]);
    box('paint', [0, 1.19, -8.38], [24.4, 2.3, .16]);
    box(press ? 'wood' : 'plaster', [0, 3.8, -8.39], [24.4, 2.9, .14]);
    box('midnight', [0, 5.41, -8.55], [24.9, .18, .59]);
    box('midnight', [-12.2, 5.41, -3.25], [.58, .18, 11]);
    box('zinc', [-12.2, 2.69, 2.22], [.45, 5.36, .25]);
    box(depot ? 'line' : 'ice', [0, 2.38, -8.25], [24.4, .085, .08]);
    box('lead', [0, .24, -8.23], [24.4, .25, .12]);
    for (const x of depot ? [-10, -5.2, -.4, 4.4, 9.2] : [-9.5, -4.9, -.3, 4.3, 8.9]) {
        // Deep reveals and narrow reflection strips keep the glazed openings legible under side light.
        box('lead', [x, 3.81, -8.225], [3.75, 2.24, .23]);
        box('glass', [x, 3.81, -8.08], [3.47, 1.99, .055]);
        box('window', [x - .52, 4.14, -8.04], [1.98, .06, .015], [0, 0, -.32]);
        box('window', [x + .38, 3.68, -8.04], [1.67, .032, .015], [0, 0, -.32]);
        box('zinc', [x, 2.76, -8.03], [3.9, .15, .46]);
        for (const dx of [-1.72, 0, 1.72]) box('steel', [x + dx, 3.81, -8.02], [.088, 2.07, .11]);
        box('steel', [x, 3.32, -8.02], [3.48, .07, .11]);
    }
    for (const x of depot ? [-8.4, -1, 6.7] : press ? [-9.45, 9.45] : [-8, .3, 10.3]) {
        const z = press ? -6.9 : -5.8;
        for (const dx of [-1.5, 1.5]) beam('steel', [x + dx, 5.32, -8.3], [x + dx, 4.99, z], .075);
        box('lead', [x, 4.99, z], [3.44, .24, .64]);
        box('steel', [x, 4.85, z], [3.24, .12, .53]);
        box(press ? 'tungsten' : 'fluorescent', [x, 4.77, z], [3.02, .047, .4]);
    }
    for (let i = 0; i < 13; i++) {
        const x = -40 + i * 6.5 + Math.sin(i * 9) * 1.7;
        const z = -18 - (i * 7 % 5) * 2.35;
        const h = 5.5 + (i * 17 % 9) * .88;
        const w = 3.6 + (i * 13 % 7) * .37;
        box(i % 3 ? 'facade' : 'brick', [x, h / 2, z], [w, h, 4]);
        box('zinc', [x, h, z], [w + .22, .21, 4.2]);
        box('lead', [x + w * .27, h + .32, z - .36], [w * .28, .68, 1.48]);
        for (let y = 1.7; y < h - .32; y += 1.48) for (let n = 0; n < 3; n++) {
            const hash = (Math.round(y * 13) + 7 * n + 19 * i) % 17;
            const wx = x + (n - 1) * w * .29;
            box(hash < 4 ? 'tungsten' : hash < 8 ? 'poolBlue' : 'lead', [wx, y, z + 2.018], [.49, .78, .045]);
            if (hash < 8) box('steel', [wx, y + .05, z + 2.05], [.51, .065, .035]);
        }
    }
    for (const x of [-17, 16]) {
        box('lead', [x, 1.7, -6], [.17, 3.7, .17]);
        box('steel', [x, 3.58, -5.65], [.26, .22, .95]);
        box('tungsten', [x, 3.442, -5.54], [.21, .04, .58]);
    }
}

function hospital(p: Props) {
    const { box, cylinder, oval, beam } = p;
    box('vinylLight', [-6, .1, -2.25], [10.5, .032, 10.5]);
    for (let i = 0; i < 8; i++) box('vinyl', [-11.1 + i * 1.41, .12, -2.25], [.025, .012, 10.5]);
    for (const z of [-7.9, -6.15, -4.8]) {
        cylinder('chrome', [.48, 1.62, z], .055, 3.16);
        cylinder('steel', [.48, .17, z], .245, .12);
    }
    for (let i = 0; i < 19; i++) box(i % 2 === 0 ? 'sage' : 'olive', [.48 + Math.cos(i * Math.PI) * .045, 1.87, -7.87 + i * .17], [.12, 2.22, .19]);
    beam('chrome', [.48, 3.08, -8], [.48, 3.08, -4.7], .065);
    box('steel', [-5.8, 2.72, -7.99], [11.2, .3, .14]);
    for (const [i, x] of [-9.55, -5.88, -2.2].entries()) {
        const z = -4.45 + (i % 2) * .27;
        box('enamel', [x, .86, z], [2.07, .21, 3.65]);
        box('steel', [x, .57, z], [1.32, .23, 2.31]);
        box('ivory', [x, 1.06, z], [1.91, .25, 3.36]);
        box('linen', [x, 1.19, z - .2], [1.93, .085, 2.93]);
        box(i === 0 ? 'sage' : i === 1 ? 'mutedBlue' : 'ivory', [x, 1.28, z + .59], [1.96, .115, 1.96]);
        box(i === 0 ? 'olive' : 'linen', [x, 1.33, z + 1.31], [1.97, .053, .45]);
        oval('paper', [x + .02, 1.29, z - 1.13], [1.37, .32, .67]);
        box('enamel', [x, 1.35, z - 1.78], [2.05, .91, .115]);
        box('aqua', [x, 1.78, z - 1.78], [2.09, .1, .15]);
        box('steel', [x, 1.16, z + 1.77], [1.98, .45, .1]);
        if (i !== 1) for (const dx of [-1.01, 1.01]) {
            beam('chrome', [x + dx, 1.31, z - .64], [x + dx, 1.56, z + .53], .058);
            for (const dz of [-.61, .55]) cylinder('chrome', [x + dx, 1.22, z + dz], .035, .47);
        }
        for (const dx of [-.68, .68]) for (const dz of [-1.34, 1.34]) {
            cylinder('black', [x + dx, .245, z + dz], .145, .1, towardX);
            cylinder('chrome', [x + dx + .056, .245, z + dz], .058, .018, towardX);
            box('steel', [x + dx, .43, z + dz], [.09, .34, .13]);
        }
        const stand = x + 1.34;
        cylinder('chrome', [stand, .95, z - 1.13], .053, 1.59);
        cylinder('steel', [stand, .77, z - 1.13], .085, 1.17);
        for (const dx of [-.24, .24]) beam('chrome', [stand, .2, z - 1.13], [stand + dx, .2, z - .85], .052);
        box('steel', [stand, 1.76, z - 1.13], [.82, .1, .51]);
        box('ink', [stand, 2.02, z - 1.18], [.85, .58, .21]);
        box('glass', [stand, 2.04, z - 1.061], [.71, .43, .035]);
        const graph = [0, .035, -.026, .14 - i * .03, -.085 + i * .011, .03, 0];
        for (let j = 1; j < graph.length; j++) beam(i === 2 ? 'warmLamp' : 'greenLamp', [stand - .32 + (j - 1) * .09, 2.04 + graph[j - 1], z - 1.033], [stand - .32 + j * .09, 2.04 + graph[j], z - 1.033], .018);
        oval('blueLamp', [stand + .25, 1.799, z - 1.05], [.053, .053, .027]);
    }
    box('steel', [6.15, .9, -2.5], [6.28, 1.6, 1.9]);
    box('plaster', [6.15, 1.02, -1.52], [6.1, 1.29, .11]);
    box('aqua', [6.15, 1.74, -2.5], [6.56, .18, 2.14]);
    box('paper', [6.15, 1.84, -2.5], [6.28, .036, 1.93]);
    for (const x of [3.85, 5.4, 6.95, 8.5]) {
        box('enamel', [x, 1.11, -1.43], [1.45, .95, .08]);
        box('steel', [x, 1.34, -1.36], [.36, .047, .075]);
    }
    book(p, [5.66, 1.87, -1.94], 'rust', .13);
    book(p, [6.6, 1.88, -1.86], 'ink', -.16);
    box('midnight', [8.01, 2.29, -2.83], [1.26, .79, .15], [0, -.15, 0]);
    box('glass', [8.01, 2.29, -2.74], [1.12, .63, .04], [0, -.15, 0]);
    cylinder('steel', [8.01, 1.99, -2.78], .12, .35);
    for (const [i, x] of [2.65, 9.1, 10.42].entries()) {
        box(i ? 'plaster' : 'steel', [x, 1.38, -7.55], [1.28, 2.56, .9]);
        for (const dx of [-.31, .31]) {
            box(i === 1 ? 'zinc' : 'enamel', [x + dx, 1.38, -7.05], [.56, 2.38, .1]);
            box('ink', [x + dx, 2.17, -6.99], [.28, .12, .03]);
            box('chrome', [x + dx * .53, 1.38, -6.98], [.044, .39, .048]);
        }
    }
    chair(p, 4.32, -.35, Math.PI - .25, 'sage');
    chair(p, 8.58, -4.04, .24);
    const desk = -3.55;
    box('wood', [desk, 1.47, 4.54], [4.6, .18, 1.92]);
    box('steel', [desk - 1.62, .78, 4.54], [1.08, 1.39, 1.61]);
    box('midnight', [desk + 1.95, .78, 4.54], [.11, 1.39, 1.61]);
    for (const y of [.69, 1.19]) box('chrome', [desk - 1.62, y, 5.38], [.36, .04, .075]);
    box('ink', [desk - .82, 1.91, 4.23], [1.55, .7, .65]);
    box('steel', [desk - .82, 1.91, 4.594], [1.49, .58, .078]);
    box('black', [desk - 1.14, 1.91, 4.643], [.63, .46, .055]);
    for (let i = 0; i < 7; i++) box('zinc', [desk - 1.399 + i * .085, 1.91, 4.682], [.036, .36, .026]);
    cylinder('black', [desk - .31, 1.89, 4.722], .162, .13, side);
    cylinder('chrome', [desk - .31, 1.89, 4.797], .087, .031, side);
    box('greenLamp', [desk - .53, 2.087, 4.674], [.089, .051, .025]);
    beam('chrome', [desk - 1.43, 2.21, 4.03], [desk - 1.76, 3.35, 4.03], .033);
    book(p, [desk + .75, 1.59, 4.66], 'aqua', -.16);
    chair(p, desk + 1.36, 3.03, .3, 'aqua');
    for (const [i, x] of [3.9, 5.5, 7.1].entries()) chair(p, x, 5.9 + i * .14, Math.PI + (i - 1) * .13, i === 1 ? 'mutedBlue' : 'aqua');
    box('gold', [7.1, .117, 8.06], [5.7, .065, .71]);
    for (let x = 4.48; x < 9.86; x += .26) for (const z of [7.84, 8.04, 8.24]) cylinder('line', [x, .161, z], .057, .031);
}

export const BAYS = [-8.4, -3.1, 2.2] as const;
export const BAY_Z = -1.9;
export const VAN_RAMP: Vec3 = [4.28, .16, 4.38];
export const VAN_CARGO: Vec3 = [7.2, 1.01, 4.38];

function depot(p: Props) {
    const { box, beam, cylinder } = p;
    for (const [section, x] of [-9.35, -3.2, 2.95, 9.02].entries()) {
        for (const dx of [-2.64, 2.64]) for (const z of [-7.92, -5.67]) {
            box('steel', [x + dx, 2.3, z], [.14, 4.4, .16]);
            box('chrome', [x + dx, .176, z], [.29, .13, .29]);
            for (let k = 0; k < 8; k++) box('ink', [x + dx, .52 + k * .5, z + .085], [.059, .08, .023]);
        }
        beam('steel', [x - 2.64, .3, -7.93], [x + 2.64, 4.25, -7.93], .086);
        beam('steel', [x + 2.64, .45, -5.67], [x + 2.64, 4.24, -7.92], .086);
        for (const [level, y] of [.55, 1.96, 3.49].entries()) {
            box('wood', [x, y, -6.84], [5.27, .12, 2.14]);
            box(level === 0 ? 'zinc' : 'rust', [x, y, -5.69], [5.26, .18, .125]);
            for (let i = 0; i < 4; i++) {
                const tag = (section * 7 + level * 3 + i) % 9;
                if (tag === 0 || tag === 6) continue;
                const px = x - 1.85 + i * 1.23;
                const height = .49 + tag * .065;
                const z = -7.2 + tag * .06;
                box(tag % 3 ? 'cardboard' : 'kraft', [px, y + .064 + height / 2, z], [1.08, height, 1.03]);
                box('tape', [px, y + .068 + height, z], [.15, .021, 1.06]);
                box(tag % 3 ? 'ivory' : 'sage', [px - .22, y + height * .64, z + .525], [.32, .18, .021]);
                if (tag === 2) box('kraft', [px, y + .2 + height, z - .05], [.83, .27, .81]);
            }
        }
    }
    for (const [i, x] of BAYS.entries()) {
        const color = (['ice', 'gold', 'sage'] as const)[i];
        for (const dx of [-2.35, 2.35]) box(color, [x + dx, .113, BAY_Z], [.10, .028, 4.16]);
        box(color, [x, .113, BAY_Z + 2.08], [4.8, .028, .12]);
        for (const dx of [-1.57, 1.57]) for (const dz of [-.91, .91]) {
            cylinder('black', [x + dx, .24, BAY_Z + dz], .167, .15, towardX);
            cylinder('chrome', [x + dx + .085, .24, BAY_Z + dz], .073, .028, towardX);
        }
        box('steel', [x, .425, BAY_Z], [3.9, .20, 2.53]);
        for (let j = 0; j < 8; j++) box('zinc', [x - 1.72 + j * .49, .539, BAY_Z], [.45, .065, 2.37]);
        for (const dx of [-1.7, 1.7]) beam('chrome', [x + dx, .54, BAY_Z - 1.36], [x + dx, 1.24, BAY_Z - 1.44], .095);
        beam('chrome', [x - 1.7, 1.24, BAY_Z - 1.44], [x + 1.7, 1.24, BAY_Z - 1.44], .095);
        box('midnight', [x, .39, BAY_Z + 1.29], [2.42, .47, .09]);
        box(color, [x, .19, BAY_Z + 1.35], [2.42, .055, .045]);
    }
    for (let i = 0; i < 11; i++) {
        box('line', [-10.58 + i * 1.78, .112, 1.14], [.9, .02, .09]);
        box(i % 2 ? 'line' : 'midnight', [-10.58 + i * .35, .112, 6.38], [.29, .027, .15], [0, .4, 0]);
    }
    // Vehicle faces right with its functional loading aperture toward the camera-side corner.
    const [vx, , vz] = VAN_CARGO;
    box('black', [vx + .72, .68, vz], [6.72, .37, 2.56]);
    box('steel', [vx + .3, 1.02, vz], [4.26, .33, 2.9]);
    box('enamel', [vx + .36, 3.27, vz], [4.45, .27, 2.91]);
    box('enamel', [vx + 2.47, 2.12, vz], [.21, 2.43, 2.91]);
    box('enamel', [vx + .35, 2.16, vz - 1.38], [4.39, 2.46, .22]);
    box('enamel', [vx + .35, 2.16, vz + 1.38], [4.39, 2.46, .22]);
    box('aqua', [vx + .35, 1.59, vz + 1.51], [4.39, .26, .05]);
    box('chrome', [vx + .33, 2.7, vz + 1.5], [3.75, .075, .046]);
    box('ink', [vx + .99, 2.18, vz + 1.51], [.035, 1.91, .035]);
    box('steel', [vx + .71, 2.19, vz + 1.55], [.23, .09, .077]);
    for (const dz of [-1.29, 1.29]) {
        box('zinc', [vx - 1.92, 2.18, vz + dz], [.16, 2.47, .19]);
        box('redLamp', [vx - 2.02, 1.43, vz + dz], [.1, .32, .16]);
    }
    for (let i = 0; i < 4; i++) box('steel', [vx - 1.91, 3.15 - .071 * i, vz], [.19, .047, 2.38]);
    box('warmLamp', [vx - 1.48, 3.11, vz], [.12, .06, 1.04]);
    for (const x of [6.07, 8.35]) {
        box('steel', [x, 2.53, 2.42], [.09, 4.75, .12]);
        box('zinc', [x, .17, 2.42], [.22, .15, .27]);
    }
    box('lead', [7.21, 3.94, 2.46], [2.77, 1.03, .1]);
    box('aqua', [vx + 3.36, 1.49, vz], [2.36, 1.17, 2.85]);
    box('enamel', [vx + 2.87, 2.91, vz], [1.24, .14, 2.7]);
    box('glass', [vx + 3.49, 2.42, vz], [.12, .96, 2.5], [0, 0, -.32]);
    for (const dz of [-1.38, 1.38]) {
        box('aqua', [vx + 2.81, 2.16, vz + dz], [.69, 1.57, .16]);
        box('glass', [vx + 2.96, 2.54, vz + dz * 1.017], [.88, .53, .07]);
        box('ink', [vx + 3.33, 2.2, vz + dz * 1.27], [.28, .2, .24]);
        box('black', [vx + 2.8, 1.88, vz + dz * 1.04], [.22, .08, .056]);
        box('warmLamp', [vx + 4.55, 1.55, vz + dz * .82], [.087, .29, .47]);
    }
    for (const x of [vx - 1.13, vx + 3.28]) for (const dz of [-1.39, 1.39]) {
        cylinder('black', [x, .645, vz + dz], .57, .32, side);
        cylinder('chrome', [x, .645, vz + dz * 1.128], .3, .062, side);
        cylinder('steel', [x, .645, vz + dz * 1.156], .106, .053, side);
    }
    const [rx, , rz] = VAN_RAMP;
    box('zinc', [rx, .563, rz], [2.41, .13, 2.14], [0, 0, .34]);
    for (let i = 0; i < 11; i++) box('steel', [rx - 1.04 + i * .208, .269 + i * .072, rz], [.04, .045, 2.16], [0, 0, .34]);
    for (const dz of [-1.05, 1.05]) beam('gold', [rx - 1.12, .21, rz + dz], [rx + 1.12, .985, rz + dz], .087);
}

function briefing(p: Props) {
    const { box, beam, cylinder, oval } = p;
    box('midnight', [0, 2.86, -7.75], [19.8, 4.8, .53]);
    for (let i = 0; i < 32; i++) box(i % 2 ? 'wood' : 'steel', [-9.48 + i * .61, 2.95, -7.45], [.12, 4.45, .17]);
    box('lead', [0, 3.23, -7.26], [14.59, 3.59, .28]);
    for (const x of [-4.78, 0, 4.78]) {
        box('steel', [x, 3.23, -7.088], [4.67, 3.38, .095]);
        box('glass', [x, 3.23, -7.015], [4.51, 3.17, .076]);
    }
    box('wood', [0, 1.38, .07], [10.9, .31, 3.2]);
    box('gold', [0, 1.316, 1.7], [10.72, .056, .075]);
    box('ink', [0, .88, -.5], [9.59, .81, .18]);
    for (const x of [-4.4, 4.4]) box('lead', [x, .71, .03], [.39, 1.23, 2.24]);
    for (const [i, x] of [-3.9, -1.78, .5, 3.16].entries()) {
        if (i !== 2) chair(p, x, -2.04, (i - 1) * .06, i % 2 ? 'aqua' : 'sage');
        cylinder('ink', [x, 1.586, -.58], .205, .092);
        beam('chrome', [x, 1.63, -.58], [x + .04, 1.94, -.65], .038);
        beam('chrome', [x + .04, 1.94, -.65], [x + .07, 2.08, -.46], .035);
        oval('ink', [x + .07, 2.082, -.46], [.17, .12, .24]);
        if (i !== 2) {
            cylinder(i === 1 ? 'aqua' : 'ivory', [x + .54, 1.71, .24], .123, .31, noRotation, .16);
            cylinder('chrome', [x + .54, 1.867, .24], .167, .028);
            cylinder('wood', [x + .54, 1.888, .24], .136, .013);
        }
    }
    book(p, [-3.17, 1.57, .56], 'ink', .13);
    book(p, [3.65, 1.57, -.12], 'olive', -.15);
    box('lead', [-8.37, 1.21, -3.89], [1.55, 2.18, 1.18]);
    box('aqua', [-8.37, 1.31, -3.254], [1.42, 1.88, .12]);
    box('wood', [-8.37, 2.38, -3.8], [1.92, .17, 1.69], [.17, 0, 0]);
    cylinder('gold', [-8.37, 1.77, -3.167], .258, .044, side);
    cylinder('aqua', [-8.37, 1.77, -3.14], .201, .025, side);
    beam('ivory', [-8.5, 1.77, -3.12], [-8.23, 1.77, -3.12], .043);
    beam('ivory', [-8.37, 1.64, -3.12], [-8.37, 1.9, -3.12], .043);
    beam('chrome', [-8.48, 2.5, -3.7], [-8.41, 2.91, -3.6], .039);
    oval('ink', [-8.41, 2.91, -3.6], [.16, .14, .25]);
    for (const [i, x] of [-7.5, -5.85, -4.1, 4.9, 6.69, 8.35].entries()) {
        for (const z of [4.21, 6.45]) chair(p, x, z + Math.sin(i * 4.2) * .16, Math.PI + Math.sin(i * 12) * .19, i % 4 === 0 ? 'sage' : 'aqua');
    }
    // Desk phone and dim task lamp for the correction and late-night record.
    box('ink', [2.04, 1.63, -.53], [.74, .18, .63], [.1, -.11, 0]);
    box('glass', [2.0, 1.744, -.44], [.41, .044, .23]);
    for (let i = 0; i < 3; i++) box('chrome', [1.85 + i * .13, 1.729, -.68], [.08, .028, .095]);
    box('lead', [2.29, 1.768, -.55], [.17, .17, .67]);
    cylinder('steel', [4.62, 1.59, .71], .298, .09);
    beam('chrome', [4.62, 1.62, .71], [4.57, 2.84, .61], .06);
    beam('chrome', [4.57, 2.84, .61], [4.08, 2.93, .69], .057);
    cylinder('lead', [4.08, 2.8, .69], .37, .27, noRotation, .17);
    cylinder('tungsten', [4.08, 2.662, .69], .319, .033);
}

export function pressChairModel() {
    const props = createProps();
    chair(props, 0, 0, 0, 'sage');
    return props.finish();
}

export function buildArchitecture(environment: CovidEnvironment) {
    const props = createProps();
    room(props, environment);
    if (environment === 'covid-hospital') hospital(props);
    else if (environment === 'covid-depot') depot(props);
    else briefing(props);
    return props.finish();
}

export function cratePosition(bay: number, n: number): Vec3 {
    return [BAYS[bay] - 1.03 + n % 3 * 1.02, .91 + Math.floor(n / 3) * .67, BAY_Z + (n % 2 ? .08 : -.04)];
}
export function crateModel(destination: Destination) {
    const p = createProps();
    p.box('cardboard', [0, 0, 0], [.94, .65, 1.02]);
    for (const y of [-.3, .3]) p.box('kraft', [0, y, 0], [.965, .065, 1.032]);
    p.box('tape', [0, .34, 0], [.146, .024, 1.035]);
    p.box('tape', [0, .16, .518], [.146, .35, .016]);
    p.box('ivory', [-.254, -.045, .524], [.268, .218, .015]);
    p.box(destination === 'hospital' ? 'aqua' : destination === 'clinic' ? 'gold' : 'olive', [-.253, .017, .535], [.268, .087, .016]);
    for (let i = 0; i < 5; i++) p.box('ink', [-.355 + i * .04, -.088, .535], [.012 + i % 2 * .01, .072, .009]);
    p.box('ink', [.351, .055, .519], [.098, .031, .023]);
    return p.finish();
}
