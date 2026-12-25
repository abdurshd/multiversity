/* Street houses modelled in metres, front to +z: shopfronts, framed windows, shutters, balconies, cornices and mansard roofs.
   The masonry carries its colours in the vertices. Panes are a second mesh so that rooms can show behind the glass. */
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Euler, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { join, piece, type Triple } from '../battle/machines';
import { mulberry32 } from './parts';

export interface House {
    at: Triple;
    /** Direction of the front, as a turn about the vertical. */
    turn?: number;
    wide: number;
    deep: number;
    /** Storeys above the ground floor. */
    floors: number;
    wall: string;
    trim?: string;
    roof?: string;
    shutters?: string;
    balconies?: boolean;
    /** Ground floor: shops with this woodwork, or plain windows and a door. */
    shop?: string;
    awning?: string;
    flat?: boolean;
    /** A plain tiled roof with its ridge along the street, in place of the broken slate one. */
    pitched?: boolean;
    /** The base course, where it should not be a darker shade of the wall. */
    plinth?: string;
    seed?: number;
}

const GROUND = 4.1, STOREY = 3.35;
const shade = (colour: string, by: number) => `#${new Color(colour).offsetHSL(0, 0, by).getHexString()}`;

/** One sheet of glass: its middle, size and the way it faces. */
export interface Pane { x: number; y: number; z: number; w: number; h: number; turn: number; shop?: boolean; /** Glazed on into the half circle above it. */ arched?: boolean }

function pane({ x, y, z, w, h, turn, shop, arched }: Pane, id: number) {
    const g = new BufferGeometry(), c = Math.cos(turn), s = Math.sin(turn), all = arched ? h + w / 2 : h, top = h / all;
    const corner = (u: number, v: number) => [x + c * (u - .5) * w, y - h / 2 + v * all, z - s * (u - .5) * w];
    const spots = [[0, 0], [1, 0], [1, top], [0, 0], [1, top], [0, top]];
    if (arched) for (let i = 0, n = 12; i < n; i++) spots.push([.5, top], ...[i, i + 1].map(k => [.5 + Math.cos(Math.PI * k / n) / 2, top + Math.sin(Math.PI * k / n) * w / 2 / all]));
    g.setAttribute('position', new BufferAttribute(new Float32Array(spots.flatMap(([u, v]) => corner(u, v))), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(spots.flatMap(() => [s, 0, c])), 3));
    g.setAttribute('paneAt', new BufferAttribute(new Float32Array(spots.flatMap(([u, v]) => [u, v, shop ? -id : id, w / all])), 4));
    return g;
}

function house(h: House, metre: number, id: number) {
    const { wide, deep, floors, wall, trim = shade(wall, .1), roof = '#575b63', shutters, balconies = false, shop, awning, flat = false, pitched = false } = h;
    const random = mulberry32((h.seed ?? 1) * 97 + 13), stone: BufferGeometry[] = [], panes: Pane[] = [];
    const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => stone.push(piece(new BoxGeometry(...size), colour, at, turn));
    const high = GROUND + floors * STOREY, front = deep / 2;
    box([wide, high, deep], [0, high / 2, 0], wall);
    box([wide + .08, .7, deep + .1], [0, .35, 0], h.plinth ?? shade(wall, -.13));
    box([wide + .3, .3, deep + .3], [0, GROUND - .1, 0], trim);
    // cornice in three steps with a row of blocks under it
    box([wide + .24, .22, deep + .24], [0, high - .42, 0], trim);
    box([wide + .7, .2, deep + .7], [0, high + .02, 0], trim);
    box([wide + .46, .2, deep + .46], [0, high - .16, 0], shade(trim, -.05));
    if (!flat) for (let i = 0, n = Math.floor(wide / .55); i < n; i++) box([.2, .18, .3], [-wide / 2 + (i + .5) * wide / n, high - .28, front + .26], shade(trim, -.03));
    if (!flat) for (const s of [-1, 1]) for (let y = 1; y < high - .8; y += .62) box([.5, .54, .1], [s * (wide / 2 - .27), y, front + .02], shade(trim, -.03));

    const bays = Math.max(2, Math.round(wide / 2.7)), step = (wide - 1) / bays;
    const window = (x: number, y: number, w: number, tall: number, dressed: boolean) => {
        const z = front;
        if (flat) {
            // plain metal windows in a concrete wall
            const broad = Math.min(step - .5, 1.9);
            panes.push({ x, y: y - .1, z: z + .015, w: broad, h: 1.55, turn: 0 });
            for (const s of [-1, 0, 1]) box([.06, 1.6, .07], [x + s * broad / 2, y - .1, z + .04], '#a9b0b2');
            for (const s of [-1, 1]) box([broad + .08, .06, .07], [x, y - .1 + s * .79, z + .04], '#a9b0b2');
            box([broad + .2, .08, .2], [x, y - .95, z + .08], trim);
            if (random() > .55) { box([.8, .55, .3], [x + .3, y - 1.35, z + .2], '#d3d5d2'); box([.42, .42, .02], [x + .2, y - 1.35, z + .36], '#7e8588'); }
            return;
        }
        panes.push({ x, y, z: z + .015, w, h: tall, turn: 0 });
        box([.13, tall + .24, .16], [x - w / 2 - .06, y, z + .05], trim);
        box([.13, tall + .24, .16], [x + w / 2 + .06, y, z + .05], trim);
        box([w + .5, .22, .24], [x, y + tall / 2 + .13, z + .08], trim);
        box([w + .46, .12, .32], [x, y - tall / 2 - .08, z + .12], trim);
        box([.055, tall, .05], [x, y, z + .04], '#ece7dc');
        for (const v of [-.17, .2]) box([w, .045, .045], [x, y + tall * v, z + .04], '#ece7dc');
        if (dressed && shutters) for (const s of [-1, 1]) {
            const open = random() > .12 ? s * (w / 2 + .42) : s * w * .26;
            box([w * .52, tall + .06, .055], [x + open, y, z + .12], shutters);
            for (let k = 0; k < 9; k++) box([w * .42, .035, .03], [x + open, y - tall * .42 + k * tall * .105, z + .155], shade(shutters, .05), [.5, 0, 0]);
        }
    };
    const railing = (x: number, y: number, w: number) => {
        box([w, .14, .8], [x, y, front + .42], trim);
        for (const s of [-1, 1]) box([.16, .3, .5], [x + s * w * .36, y - .2, front + .26], trim);
        box([w, .045, .045], [x, y + .98, front + .78], '#23272b');
        for (const s of [-1, 1]) box([.04, .045, .76], [x + s * w / 2, y + .98, front + .4], '#23272b');
        for (let k = 0, n = Math.round(w / .16); k <= n; k++) box([.022, .92, .022], [x - w / 2 + k * w / n, y + .52, front + .78], '#23272b');
    };
    for (let f = 0; f < floors; f++) {
        const y = GROUND + f * STOREY + 1.72;
        for (let i = 0; i < bays; i++) window((i - (bays - 1) / 2) * step, y, 1.12, f === floors - 1 && !flat ? 1.6 : 2.05, true);
        if (balconies && (f === 0 || f === floors - 1)) railing(0, y - 1.2, wide - 1.4);
        else if (balconies) for (let i = 0; i < bays; i += 2) railing((i - (bays - 1) / 2) * step, y - 1.2, 1.7);
        if (f) box([wide + .1, .1, .1], [0, GROUND + f * STOREY, front + .03], trim);
    }
    if (shop) {
        const doors = Math.floor(random() * bays), wood = shop;
        box([wide - .7, 3.3, .14], [0, 1.72, front + .04], wood);
        box([wide - .5, .62, .3], [0, 3.42, front + .13], shade(wood, -.04));
        box([wide - .4, .1, .42], [0, 3.77, front + .16], shade(wood, .06));
        for (let i = 0; i < bays; i++) {
            const x = (i - (bays - 1) / 2) * step, door = i === doors, w = door ? .95 : step - .42;
            panes.push({ x, y: door ? 1.8 : 1.86, z: front + .125, w, h: door ? 2.2 : 2.1, turn: 0, shop: true });
            if (door) box([1.15, .55, .1], [x, .4, front + .12], shade(wood, .04));
            box([.16, 3, .1], [x - step / 2, 1.6, front + .14], shade(wood, .07));
        }
        box([.16, 3, .1], [bays / 2 * step, 1.6, front + .14], shade(wood, .07));
        if (awning) {
            const n = Math.round((wide - .8) / .42);
            for (let i = 0; i < n; i++) {
                const x = -(wide - .8) / 2 + (i + .5) * (wide - .8) / n, colour = i % 2 ? '#efe8d8' : awning;
                box([(wide - .8) / n, .045, 1.75], [x, 2.88, front + 1], colour, [.36, 0, 0]);
                box([(wide - .8) / n, .24, .03], [x, 2.47, front + 1.81], colour);
            }
        }
    } else {
        const door = Math.floor(random() * bays);
        for (let i = 0; i < bays; i++) {
            const x = (i - (bays - 1) / 2) * step;
            if (i !== door) { window(x, 2.05, 1.15, 1.95, false); continue; }
            box([1.7, 3.3, .3], [x, 1.65, front + .06], trim);
            box([1.24, 2.5, .1], [x, 1.35, front + .2], '#3b2c22');
            for (const [u, v] of [[-.3, .8], [.3, .8], [-.3, 1.9], [.3, 1.9]]) box([.44, .8, .05], [x + u, v, front + .26], '#4a382b');
            box([1.9, .16, .7], [x, .08, front + .4], shade(trim, -.08));
            box([2, .16, .8], [x, 3.38, front + .3], trim);
        }
    }
    if (flat) {
        box([wide, .9, .3], [0, high + .5, front - .1], wall);
        box([wide - 1, .2, deep - 1], [0, high + .14, 0], shade(roof, -.05));
        for (let i = 0; i < 3; i++) box([1.4 + random(), 1.1 + random() * .8, 1.3], [(random() - .5) * (wide - 3), high + .8, (random() - .5) * (deep - 3)], '#8b9092');
    } else if (pitched) {
        const up = deep * .36, run = deep / 2 + .5, lean = Math.atan2(up, run), long = Math.hypot(up, run), rows = Math.round(long / .3);
        for (const s of [-1, 1]) {
            box([wide + .5, .16, long], [0, high + up / 2 + .1, s * run / 2], roof, [s * lean, 0, 0]);
            for (let i = 0; i < rows; i++) { const t = i / rows; box([wide + .5, .05, .07], [0, high + .19 + up * t, s * run * (1 - t)], shade(roof, i % 3 ? 0 : -.03), [s * lean, 0, 0]); }
        }
        box([wide + .54, .16, .3], [0, high + up + .2, 0], shade(roof, .05));
        for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = (i + .5) / 9; box([.24, up / 9, deep * (1 - t)], [s * (wide / 2 - .12), high + up * t, 0], wall); }
        for (let i = 0; i < bays; i += 2) {
            const x = (i - (bays - 1) / 2) * step, z = front - .8, y = high + .95;
            box([1.15, 1.2, 1.6], [x, y, z - .5], wall); panes.push({ x, y: y + .05, z: z + .312, w: .7, h: .8, turn: 0 }); box([.05, .8, .04], [x, y + .05, z + .33], '#ece7dc');
            for (const s of [-1, 1]) box([.95, .09, 2.1], [x + s * .35, y + .82, z - .4], roof, [0, 0, -s * .62]);
        }
        for (const s of [-1, 1]) if (random() > .2) {
            const x = s * wide * .3, z = (random() - .5) * 1.6;
            box([.9, 2.1, .8], [x, high + up + .6, z], shade(wall, -.1)); box([1.08, .14, .98], [x, high + up + 1.68, z], trim);
            for (const k of [-.22, .22]) stone.push(piece(new CylinderGeometry(.12, .15, .5, 8), '#a4583c', [x + k, high + up + 1.95, z]));
        }
    } else {
        // steep slate below, a shallow cap above
        const up = 2.7, slope = Math.min(1.25, deep * .16);
        for (const s of [-1, 1]) box([wide + .1, Math.hypot(up, slope), .16], [0, high + up / 2 + .1, s * (front - slope / 2)], roof, [-s * Math.atan2(slope, up), 0, 0]);
        box([wide, up, deep - slope * 2], [0, high + up / 2 + .1, 0], shade(roof, -.05));
        box([wide + .16, .18, deep - slope * 2 + .3], [0, high + up + .16, 0], shade(roof, .06));
        for (let i = 0; i < bays; i++) {
            const x = (i - (bays - 1) / 2) * step, y = high + 1.35, z = front - .28;
            box([1.3, 1.9, 1.2], [x, y, z - .35], trim);
            panes.push({ x, y: y - .06, z: z + .262, w: .82, h: 1.35, turn: 0 });
            box([1.55, .15, 1.5], [x, y + 1.02, z - .25], roof);
            box([.05, 1.35, .04], [x, y - .06, z + .28], '#ece7dc');
        }
        for (const s of [-1, 1]) {
            if (random() < .25) continue;
            const x = s * (wide / 2 - .55), z = (random() - .5) * deep * .4;
            box([.8, 2.6, 1.9], [x, high + up + .9, z], shade(wall, -.12));
            box([.95, .16, 2.05], [x, high + up + 2.2, z], trim);
            for (let k = 0; k < 4; k++) stone.push(piece(new CylinderGeometry(.13, .16, .5, 8), '#a4583c', [x, high + up + 2.5, z - .66 + k * .44]));
        }
    }
    for (const s of [-1, 1]) stone.push(piece(new CylinderGeometry(.06, .06, high - .6, 8), '#5a5f60', [s * (wide / 2 - .08), high / 2, front + .1]));
    // the flanks are seen where a street ends
    for (const s of [-1, 1]) for (let f = 0; f < floors; f++) for (const z of [-deep * .22, deep * .2]) {
        const y = GROUND + f * STOREY + 1.72;
        panes.push({ x: s * (wide / 2 + .012), y, z, w: 1, h: 1.7, turn: s * Math.PI / 2 });
        box([.1, 1.94, .1], [s * (wide / 2 + .03), y, z - .55], trim); box([.1, 1.94, .1], [s * (wide / 2 + .03), y, z + .55], trim);
        box([.24, .1, 1.35], [s * (wide / 2 + .06), y - .93, z], trim); box([.16, .16, 1.3], [s * (wide / 2 + .04), y + .95, z], trim);
    }
    const put = new Matrix4().compose(new Vector3(...h.at), new Quaternion().setFromEuler(new Euler(0, h.turn ?? 0, 0)), new Vector3(metre, metre, metre));
    return { stone: join(stone).applyMatrix4(put), glass: mergeGeometries(panes.map((p, i) => pane(p, id * 131 + i)))!.applyMatrix4(put) };
}

/** Glass for `windowGlass`, every pane with a room of its own. */
export function glazing(panes: Pane[], from = 0) {
    const sheets = panes.map((p, i) => pane(p, from + i + 1)), all = mergeGeometries(sheets)!;
    sheets.forEach(g => g.dispose());
    return all;
}

/** One wall mesh and one window mesh for a whole row of houses. */
export function buildHouses(list: House[], metre: number) {
    const built = list.map((h, i) => house({ seed: i + 1, ...h }, metre, i + 1));
    const glass = mergeGeometries(built.map(b => b.glass))!;
    built.forEach(b => b.glass.dispose());
    return { stone: join(built.map(b => b.stone)), glass };
}

/** Glass with a furnished room drawn behind every pane, some with a lamp on. `day` adds lace curtains and the bright sky mirrored in the panes;
    `goods` fills the shop windows with shelves of bottles, jars and tins. */
export function windowGlass(lit: number, day = 0, goods = false) {
    const material = new MeshStandardMaterial({ color: '#0b0f13', roughness: .06, metalness: 0, envMapIntensity: 1.25 });
    material.userData.grain = 'none';
    const share = { value: lit }, sunny = { value: day }, stock = { value: goods ? 1 : 0 };
    material.onBeforeCompile = shader => {
        shader.uniforms.roomsLit = share; shader.uniforms.roomsDay = sunny; shader.uniforms.roomsGoods = stock;
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 paneAt; varying vec4 vPane; varying vec3 vInto;')
            .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
                vPane = paneAt;
                vec3 paneN = normalize(mat3(modelMatrix) * normal), paneT = normalize(cross(vec3(0., 1., 0.), paneN));
                vec3 paneRay = (modelMatrix * vec4(position, 1.)).xyz - cameraPosition;
                vInto = vec3(dot(paneRay, paneT), paneRay.y, -dot(paneRay, paneN));`);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
            uniform float roomsLit, roomsDay, roomsGoods;
            varying vec4 vPane; varying vec3 vInto;
            float roomHash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
            // shelves of wares on one plane: colour, and how much of it is there
            vec4 roomGoods(vec2 q, float seed) {
                float row = floor((q.y + .5) / .24), h = fract((q.y + .5) / .24), cell = floor(q.x / .08), u = fract(q.x / .08) - .5;
                if (h < .07) return vec4(.34, .21, .11, 1.);
                float k = roomHash(cell + row * 17.3 + seed), tone = roomHash(cell * 3.1 + row + seed);
                float up = (h - .07) / .93, wide = .4, top = .56;
                vec3 ware = mix(vec3(.62, .2, .12), vec3(.75, .6, .3), tone);
                if (k < .42) { wide = up < .5 ? .3 : mix(.3, .1, smoothstep(.5, .66, up)); top = .94; ware = mix(vec3(.08, .2, .1), vec3(.3, .13, .05), step(.6, tone)); }
                else if (k < .68) { wide = up > .5 ? .27 : .37; top = .62; ware = mix(vec3(.7, .42, .14), vec3(.45, .1, .12), step(.55, tone)); }
                else if (k > .93) return vec4(0.);
                float here = step(abs(u), wide) * step(up, top);
                if (up > .14 && up < .36 && k < .82) ware = vec3(.82, .76, .6);
                return vec4(ware * (1.12 - 1.9 * u * u / (wide * wide) * .45), here);
            }`)
            .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
            {
                // the room is a box behind the pane: find the wall this ray meets
                float id = floor(abs(vPane.z) + .5), a = roomHash(id), b = roomHash(id + 3.7), c = roomHash(id + 9.1);
                vec3 way = normalize(vInto); way.z = max(way.z, .04);
                vec3 from = vec3((vPane.x - .5) * vPane.w, vPane.y - .5, 0.);
                vec3 half3 = vec3(max(vPane.w, 1.) * .95, .62, 1.7);
                vec3 hit = (vec3(sign(way.x) * half3.x, sign(way.y) * half3.y, half3.z) - from) / way;
                float t = min(hit.x, min(hit.y, hit.z));
                vec3 p = from + way * t;
                vec3 paper = mix(vec3(.62, .5, .36), mix(vec3(.4, .5, .5), vec3(.6, .36, .28), b), a) * .8;
                vec3 seen = t == hit.y ? (way.y > 0. ? vec3(.75, .72, .66) : vec3(.3, .19, .11)) : paper * (t == hit.x ? .75 : 1.);
                if (t == hit.z) {
                    vec2 q = p.xy;
                    vec2 art = abs(q - vec2((c - .5) * .7, .12)) - vec2(.17, .13);
                    seen = max(art.x, art.y) < 0. ? mix(vec3(.12, .1, .08), vec3(.5, .4, .25), roomHash(id + 21.)) : seen;
                    if (q.y < -.2 - c * .15 && abs(q.x - (a - .5) * .8) < .34) seen = vec3(.2, .12, .07);
                }
                float ware = 0.;
                if (roomsGoods > .5 && vPane.z < -.5) {
                    // the display close behind the glass hides the shelves on the back wall
                    vec3 near = from + way * (.2 / way.z), far = from + way * (1.5 / way.z);
                    vec4 back = step(.2, t * way.z) * step(far.y, .4) * step(abs(far.x), half3.x) * step(abs(far.y), .5) * roomGoods(far.xy, id);
                    vec4 show = step(near.y, -.03) * step(-.5, near.y) * roomGoods(near.xy + vec2(.03, 0.), id + 40.);
                    seen = mix(seen, back.rgb * .8, back.a);
                    if (show.a > .5) { seen = show.rgb; p = near; ware = 1.; }
                }
                float shopLit = step(vPane.z, -.5) * step(.02, roomsLit) * .8;
                float lamp = max(shopLit, step(1. - roomsLit, roomHash(id + 31.)));
                float fall = 1.2 / (1. + dot(p - vec3(0., .5, .9), p - vec3(0., .5, .9)) * 2.2);
                vec3 room = seen * (lamp * fall * vec3(1.9, 1.25, .62) + (.055 + ware * .3 * roomsDay) / (1. + p.z * 1.6));
                // curtains drawn to the sides, a blind now and then
                float edge = abs(vPane.x - .5) * 2., drape = step(1. - (.16 + b * .3), edge) * step(.3, c);
                float blind = step(vPane.y, 1.) * step(1. - fract(c * 7.) * .45, vPane.y) * step(.55, a);
                vec3 cloth = mix(vec3(.75, .7, .6), vec3(.6, .32, .26), step(.7, b)) * (.72 + .28 * sin(vPane.x * 90.));
                room = mix(room, cloth * (.09 + lamp * .5), max(drape, blind) * step(-.5, vPane.z));
                if (roomsDay > 0. && vPane.z > -.5) {
                    float lace = step(.25, fract(a * 5.3 + c)) * smoothstep(.98, .9, vPane.y) * (.62 + .38 * smoothstep(.1, .3, abs(vPane.x - .5)));
                    room = mix(room * 1.6, vec3(.74, .72, .66) * (.26 + .07 * sin(vPane.x * 62.) + .05 * sin(vPane.x * 141.)), lace * roomsDay);
                    room += vec3(.3, .4, .52) * roomsDay * (.1 + .26 * vPane.y * smoothstep(-.35, .5, vPane.x - .5 + (vPane.y - .5) * .6 + (b - .5) * .8));
                }
                totalEmissiveRadiance += room;
            }`);
    };
    material.customProgramCacheKey = () => 'window-rooms';
    return material;
}
