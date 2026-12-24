/* The buildings standing around a place today, raised from their mapped outlines. */
import { Cartesian3, Color, ColorGeometryInstanceAttribute, EllipsoidGeometry, GeometryInstance, Matrix4, PolygonGeometry, PolygonHierarchy } from '@cesium/core';
import { PerInstanceColorAppearance, Primitive, ShadowMode, Transforms } from '@cesium/engine';
import type { RealPlace } from './places';

const CELLS = 161, SPAN = 16000;

interface Building { outline: number[]; height: number; landmark: boolean }

/** Metres east and north of a place, as degrees. */
export function away(place: RealPlace, east: number, north: number): [number, number] {
    return [place.lon + east / (111320 * Math.cos(place.lat * Math.PI / 180)), place.lat + north / 111132];
}

async function file(name: string) {
    const reply = await fetch(`/geo/${name}`);
    return reply.ok && !reply.headers.get('content-type')?.includes('html') ? reply : null;
}

async function outlines(place: RealPlace) {
    const list: Building[] = [], [city, centre] = await Promise.all([file(`${place.city}.city`), file('landmarks.json')]);
    if (centre) {
        const all = await centre.json() as Record<string, number[][]>;
        for (const [height, ...outline] of all[place.city] ?? []) list.push({ outline, height, landmark: true });
    }
    if (city) {
        const view = new DataView(await city.arrayBuffer());
        let at = 2;
        for (let n = view.getUint16(0, true); n > 0; n--) {
            const count = view.getUint8(at), height = view.getUint8(at + 1), outline: number[] = [];
            at += 2;
            for (let i = 0; i < count * 2; i++, at += 2) outline.push(view.getInt16(at, true));
            list.push({ outline, height, landmark: false });
        }
    }
    return list;
}

/** Height of the ground, in metres, at a spot measured from the place. */
export async function groundLevel(place: RealPlace) {
    const land = await file(`${place.city}.land`);
    if (!land) return () => 0;
    const heights = new Int16Array(await land.arrayBuffer(), 0, CELLS * CELLS), middle = (CELLS - 1) / 2, step = SPAN / (CELLS - 1);
    return (east: number, north: number) => {
        const u = Math.min(CELLS - 1.001, Math.max(0, middle + east / step)), v = Math.min(CELLS - 1.001, Math.max(0, middle - north / step));
        const i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, at = j * CELLS + i;
        return Math.max(0, ((heights[at] * (1 - s) + heights[at + 1] * s) * (1 - t) + (heights[at + CELLS] * (1 - s) + heights[at + CELLS + 1] * s) * t) / 10);
    };
}

function area(outline: number[]) {
    let twice = 0;
    for (let i = 0, n = outline.length; i < n; i += 2) twice += outline[i] * outline[(i + 3) % n] - outline[(i + 2) % n] * outline[i + 1];
    return Math.abs(twice) / 2;
}

/** Rows of windows on every wall, counted up from the ground at the middle of the story. */
const FACADE = `
in vec3 v_positionEC;
in vec3 v_normalEC;
in vec4 v_color;
uniform vec3 u_middle;
uniform vec3 u_up;
void main() {
    vec3 towards = -v_positionEC, normal = normalize(v_normalEC);
    if (abs(dot(normal, u_up)) > 0.7) discard;
    normal = faceforward(normal, vec3(0.0, 0.0, 1.0), -normal);
    vec4 colour = czm_gammaCorrect(v_color);
    vec3 at = v_positionEC - u_middle;
    vec2 wall = vec2(dot(at, normalize(cross(u_up, normal))) / 3.6, dot(at, u_up) / 3.5), cell = abs(fract(wall) - 0.5), blur = fwidth(wall) + 0.03;
    float glass = (1.0 - smoothstep(0.2 - blur.x, 0.2 + blur.x, cell.x)) * (1.0 - smoothstep(0.27 - blur.y, 0.27 + blur.y, cell.y));
    glass *= 1.0 - smoothstep(0.22, 0.6, max(blur.x, blur.y));
    czm_materialInput view;
    view.normalEC = normal;
    view.positionToEyeEC = towards;
    czm_material material = czm_getDefaultMaterial(view);
    material.diffuse = mix(colour.rgb, vec3(0.11, 0.14, 0.17), glass * 0.5);
    material.specular = glass * 0.35;
    material.shininess = 30.0;
    material.alpha = 1.0;
    out_FragColor = czm_phong(normalize(towards), material, czm_lightDirectionEC);
}`;

const WALLS = ['#d9cfbf', '#cfc4b4', '#e2dacb', '#c9b9a4', '#d3cdc4', '#bfb3a6'].map(c => Color.fromCssColorString(c));
const ROOFS = ['#a98d79', '#8f8a86', '#9c8171', '#b0a596', '#7f7d7c', '#a5978a'].map(c => Color.fromCssColorString(c));
const STONE = Color.fromCssColorString('#f3e3c0'), CROWN = Color.fromCssColorString('#d8b77c');

const LEAVES = ['#5d7440', '#6c8148', '#50683a', '#788a52', '#64783f'].map(c => Color.fromCssColorString(c));

/** Every mapped tree near the place, as a rounded crown. */
async function trees(place: RealPlace, level: (east: number, north: number) => number) {
    const list = await file(`${place.city}.trees`);
    if (!list) return null;
    const spots = new Int16Array(await list.arrayBuffer()), crown = new EllipsoidGeometry({ radii: new Cartesian3(1, 1, 1), stackPartitions: 6, slicePartitions: 7, vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT });
    const geometryInstances: GeometryInstance[] = [];
    for (let i = 0; i < spots.length; i += 2) {
        const [lon, lat] = away(place, spots[i], spots[i + 1]), chance = Math.abs(Math.sin(i * 91.7) * 4375.85) % 1, wide = 2.4 + chance * 2;
        const at = Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(lon, lat, level(spots[i], spots[i + 1]) + wide * 1.35));
        geometryInstances.push(new GeometryInstance({
            geometry: crown,
            modelMatrix: Matrix4.multiplyByScale(at, new Cartesian3(wide, wide, wide * (1.05 + chance * .3)), at),
            attributes: { color: ColorGeometryInstanceAttribute.fromColor(LEAVES[i / 2 % LEAVES.length]) },
        }));
    }
    return new Primitive({ geometryInstances, appearance: new PerInstanceColorAppearance({ translucent: false, closed: true }), shadows: ShadowMode.ENABLED, allowPicking: false });
}

export async function buildCity(place: RealPlace, level: (east: number, north: number) => number, uniforms: { u_middle: Cartesian3; u_up: Cartesian3 }) {
    const walls: GeometryInstance[] = [], roofs: GeometryInstance[] = [];
    for (const { outline, height, landmark: central } of await outlines(place)) {
        let east = 0, north = 0;
        for (let i = 0; i < outline.length; i += 2) { east += outline[i]; north += outline[i + 1]; }
        east /= outline.length / 2;
        north /= outline.length / 2;
        const chance = Math.abs(Math.sin(east * 12.9898 + north * 78.233) * 43758.5453) % 1, size = area(outline);
        const landmark = central || (size > 900 && Math.hypot(east, north) < 130);
        const tall = height || (size < 120 ? 4 + chance * 3 : size < 900 ? 7 + chance * 7 : 9 + chance * 6);
        const floor = level(east, north), top = floor + tall;
        const hierarchy = new PolygonHierarchy(Cartesian3.fromDegreesArray(Array.from({ length: outline.length / 2 }, (_, i) => away(place, outline[i * 2], outline[i * 2 + 1])).flat()));
        const paint = (tones: Color[], special: Color) => {
            const tone = landmark ? special : tones[Math.floor(chance * tones.length)], light = landmark ? 1 : .86 + (chance * 7 % 1) * .2;
            return { color: new ColorGeometryInstanceAttribute(Math.min(1, tone.red * light), Math.min(1, tone.green * light), Math.min(1, tone.blue * light), 1) };
        };
        const vertexFormat = PerInstanceColorAppearance.VERTEX_FORMAT;
        walls.push(new GeometryInstance({ geometry: new PolygonGeometry({ polygonHierarchy: hierarchy, height: top, extrudedHeight: floor - 9, closeTop: false, closeBottom: false, vertexFormat }), attributes: paint(WALLS, STONE) }));
        roofs.push(new GeometryInstance({ geometry: new PolygonGeometry({ polygonHierarchy: hierarchy, height: top, vertexFormat }), attributes: paint(ROOFS, CROWN) }));
    }
    const parts: Primitive[] = [], leaves = await trees(place, level);
    if (leaves) parts.push(leaves);
    if (!walls.length) return parts;
    return [...parts, ...[walls, roofs].map(geometryInstances => {
        const appearance = new PerInstanceColorAppearance({ translucent: false, closed: false, fragmentShaderSource: geometryInstances === walls ? FACADE : undefined });
        // Read by the primitive although the published types leave it out.
        if (geometryInstances === walls) Object.assign(appearance, { uniforms });
        return new Primitive({ geometryInstances, appearance, shadows: geometryInstances === walls ? ShadowMode.ENABLED : ShadowMode.CAST_ONLY, allowPicking: false });
    })];
}
