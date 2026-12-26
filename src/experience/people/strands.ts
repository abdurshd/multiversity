/* Beards, moustaches and wigs seen from close by: the solid shape from the model becomes a few thin shells,
   each with fewer hairs than the one below, so that it ends in strands and fades out on the skin. */
import {
    BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, LinearMipmapLinearFilter, MathUtils, MeshStandardMaterial, NoColorSpace, RepeatWrapping, SkinnedMesh, Vector3,
    type Texture,
} from 'three';
import { useTier } from '../look/tier';
import { liftCloth, lightPeople, seeded } from './skin';

/** Metres of hair in one repeat of the picture below. */
const PATCH = .128;

let map: Texture | undefined;
/** Hairs combed down the picture. Red: how far one stands out here. Green: its own shade. Blue: the tuft it belongs to. */
export function strandMap() {
    if (map) return map;
    const size = 512, wide = 2, canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d')!, image = context.createImageData(size, size), columns = size / wide;
    // every column is cut into hairs of its own lengths
    const cuts = Array.from({ length: columns }, (_, c) => {
        const at: number[] = [];
        for (let y = seeded(c * 3 + 1) * 60, n = 0; y < size; n++, y += 34 + seeded(c * 31 + n * 7) * 90) at.push(y);
        return at;
    });
    const tuft = (x: number, y: number) => {
        // cells taller than wide, repeating at the edges
        const n = 12, m = 5, u = x * n, v = y * m, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, at = (a: number, b: number) => seeded((a % n) * 57 + (b % m) * 131 + 11);
        const s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g);
        return MathUtils.lerp(MathUtils.lerp(at(i, j), at(i + 1, j), s), MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), s), t);
    };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const bent = x + 3.2 * Math.sin(y / size * Math.PI * 4 + Math.sin(x / size * Math.PI * 4) * 2) + 1.6 * Math.sin(y / size * Math.PI * 14 + x / size * Math.PI * 6);
        const c = ((Math.floor(bent / wide) % columns) + columns) % columns, at = cuts[c];
        let k = at.length - 1;
        for (let i = 0; i < at.length; i++) if (at[i] <= y) k = i; else break;
        const from = at[k], to = at[k + 1] ?? size + at[0], t = y < at[0] ? (y + size - at[at.length - 1]) / (size + at[0] - at[at.length - 1]) : (y - from) / (to - from);
        const own = seeded(c * 13 + (y < at[0] ? at.length - 1 : k) * 101 + 5), lock = tuft(x / size, y / size);
        const tall = (.3 + .7 * own) * (.62 + .38 * lock) * Math.min(1, (1 - t) * 5) * (.55 + .45 * Math.min(1, t * 3));
        image.data.set([tall * 255, seeded(c * 7 + k * 17 + 2) * 255, lock * 255, 255], (y * size + x) * 4);
    }
    context.putImageData(image, 0, 0);
    map = new CanvasTexture(canvas);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.colorSpace = NoColorSpace;
    map.minFilter = LinearMipmapLinearFilter;
    map.anisotropy = 8;
    return map;
}

/** Turns the normal from hair to hair and finds the way they run, from the place in the picture. Needs `lie`: that place, in repeats. */
export const LIE = /* glsl */`
    {
        vec3 dx = dFdx( -vViewPosition ), dy = dFdy( -vViewPosition );
        vec2 ux = dFdx( lie ), uy = dFdy( lie );
        // the directions on the surface in which each coordinate of the picture grows
        vec3 r1 = cross( dy, normal ), r2 = cross( normal, dx );
        vec3 across = r1 * ux.x + r2 * uy.x, along = r1 * ux.y + r2 * uy.y;
        float a = dot( across, across ), b = dot( along, along );
        if ( a > 1e-24 && b > 1e-24 ) {
            strand = along * inversesqrt( b );
            normal = normalize( normal + across * inversesqrt( a ) * ( own - .5 ) * 1.1 );
            if ( dot( normal, vViewPosition ) < 0. ) normal = -normal;
        } else comb( normal );
    }
`;

const p = new Vector3(), h = new Vector3(), n = new Vector3();

/** How far each corner of a sewn-on shape stands off the skin below it, in metres. */
function lifts(shape: BufferGeometry, head: BufferGeometry, metre: number) {
    const { position } = shape.attributes, { position: skin, normal } = head.attributes, out = new Float32Array(position.count);
    for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i);
        let best = Infinity, at = 0;
        for (let k = 0; k < skin.count; k++) {
            const dx = skin.getX(k) - p.x, dy = skin.getY(k) - p.y, dz = skin.getZ(k) - p.z, d = dx * dx + dy * dy + dz * dz;
            if (d < best) { best = d; at = k; }
        }
        out[i] = p.sub(h.fromBufferAttribute(skin, at)).dot(n.fromBufferAttribute(normal, at)) / metre;
    }
    return out;
}

/** A beard or a wig in strands. `head` must have been measured by markFace. */
export function frizz(mesh: SkinnedMesh, head: SkinnedMesh, { tall, layers, wig = false }: { tall: number; layers: number; wig?: boolean }) {
    const { geometry } = mesh, { position, normal, uv, skinIndex, skinWeight } = geometry.attributes, { index } = geometry, old = mesh.material as MeshStandardMaterial;
    const { metre, neck } = head.geometry.userData as { metre: number; neck: Vector3 };
    if (!index || !uv) return null;
    const count = position.count, lift = lifts(geometry, head.geometry, metre), lie = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
        // a wig is laid out in strands already; a beard falls straight down all round the face
        lie[i * 2] = wig ? uv.getX(i) * .141 / PATCH : Math.atan2(position.getX(i) - neck.x, position.getZ(i) - neck.z + .015 * metre) * .078 / PATCH;
        lie[i * 2 + 1] = wig ? uv.getY(i) * .18 / PATCH : position.getY(i) / metre / PATCH;
    }
    const shape = new BufferGeometry(), all = (from: { getComponent: (i: number, k: number) => number }, size: number) => {
        const list = new Float32Array(count * size * layers);
        for (let layer = 0, o = 0; layer < layers; layer++) for (let i = 0; i < count; i++) for (let k = 0; k < size; k++) list[o++] = from.getComponent(i, k);
        return new Float32BufferAttribute(list, size);
    };
    for (const [name, from, size] of [['position', position, 3], ['normal', normal, 3], ['skinIndex', skinIndex, 4], ['skinWeight', skinWeight, 4]] as const) shape.setAttribute(name, all(from, size));
    // place in the picture, height off the skin, and the layer
    const strand = new Float32Array(count * 4 * layers), faces: number[] = [];
    for (let layer = 0; layer < layers; layer++) {
        for (let i = 0; i < count; i++) strand.set([lie[i * 2], lie[i * 2 + 1], lift[i], layer / (layers - 1)], (layer * count + i) * 4);
        for (let i = 0; i < index.count; i++) faces.push(layer * count + index.getX(i));
    }
    shape.setAttribute('strand', new Float32BufferAttribute(strand, 4));
    shape.setIndex(faces);
    const material = new MeshStandardMaterial({ name: 'frizz', color: new Color().copy(old.color).multiplyScalar(1 / 1.45), roughness: .85, side: DoubleSide });
    material.onBeforeCompile = shader => {
        lightPeople(shader, undefined);
        shader.uniforms.strands = { value: strandMap() };
        shader.uniforms.tall = { value: tall * metre };
        if (!wig) liftCloth(shader, 6, head.geometry.userData as { eye: Vector3; metre: number });
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 strand; uniform float tall; varying vec4 vStrand;')
            .replace('#include <begin_vertex>', `#include <begin_vertex>
                vStrand = strand;
                transformed += ( normal * ( strand.w - .4 ) - vec3( 0., ${wig ? '.1' : '.7'}, 0. ) * strand.w * strand.w ) * tall;`);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vStrand; uniform sampler2D strands;')
            .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
                vec2 lie = vStrand.xy;
                vec3 grows = texture2D( strands, lie ).rgb;
                float own = grows.g, thick = smoothstep( .0002, ${wig ? '.0045' : '.0068'}, vStrand.z );
                if ( grows.r * ( .35 + .65 * thick ) < vStrand.w * .96 || thick < ${wig ? '.06 + own * .16' : '.02 + own * .3 + ( 1. - grows.r ) * .5'} ) discard;
                diffuseColor.rgb *= ( .5 + .85 * vStrand.w ) * ( .66 + .68 * own ) * ( .8 + .4 * grows.b );
                hairShare = 1.; strandShift = ( own - .5 ) * .34;`)
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${LIE}`);
    };
    material.customProgramCacheKey = () => `frizz-${wig}`;
    const hair = new SkinnedMesh(shape, material);
    hair.name = 'fuzz';
    hair.position.copy(mesh.position); hair.quaternion.copy(mesh.quaternion); hair.scale.copy(mesh.scale);
    hair.bind(mesh.skeleton, mesh.bindMatrix);
    hair.frustumCulled = false;
    hair.receiveShadow = true;
    return hair;
}

/** The picture on a head, small, for reading colours from. */
function pixels(map: Texture | null) {
    const image = map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
    if (!image) return null;
    const size = 256, canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(image, 0, 0, size, size);
    const { data } = context.getImageData(0, 0, size, size), colour = new Color();
    return (u: number, v: number) => {
        const i = (Math.min(size - 1, Math.floor((v - Math.floor(v)) * size)) * size + Math.min(size - 1, Math.floor((u - Math.floor(u)) * size))) * 4;
        return colour.setRGB(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, 'srgb');
    };
}

const ramp = (a: number, b: number, x: number) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const light = (c: Color) => c.r * .3 + c.g * .55 + c.b * .15;

/** Hair on a beard that is only painted on the jaw, in the colour `as` when it goes on below the chin. Null for a shaven face. */
export function whiskers(head: SkinnedMesh, as?: Color, tall = .0036, layers = 8) {
    const { geometry } = head, { position, normal, uv, skinIndex, skinWeight, visage } = geometry.attributes, { index } = geometry, old = head.material as MeshStandardMaterial;
    const { metre, neck, eye, cheek } = geometry.userData as { metre: number; neck: Vector3; eye: Vector3; cheek: Color }, read = pixels(old.map);
    if (!index || !visage || !read) return null;
    const zone = new Float32Array(position.count), dyed = new Color(0, 0, 0), bright = light(cheek);
    const hairy = new Float32Array(position.count), tones = new Float32Array(position.count * 3);
    let dark = 0;
    for (let i = 0; i < position.count; i++) {
        if (visage.getX(i) < .6 || visage.getW(i) > .5) continue;
        const x = Math.abs(position.getX(i) - eye.x) / metre, y = (position.getY(i) - eye.y) / metre, z = (position.getZ(i) - eye.z) / metre;
        // from the upper lip down, rising to the ears, and not up into the nostrils
        const top = -.05 + .03 * ramp(.03, .055, x);
        zone[i] = ramp(top + .005, top - .004, y) * ramp(-.155, -.135, y) * ramp(-.085, -.07, z) * (1 - ramp(.3, .8, -visage.getW(i)));
        if (zone[i] < .6) continue;
        const c = read(uv.getX(i), uv.getY(i)), grey = cheek.r / (cheek.r + cheek.g + cheek.b) - c.r / (c.r + c.g + c.b + 1e-4);
        if (light(c) < bright * .45 || grey > .08) { hairy[i] = 1; tones.set([c.r, c.g, c.b], i * 3); }
    }
    // a dark line is a seam of the picture or a shut mouth: hair has hair beside it
    const sum = new Float32Array(position.count), near = new Float32Array(position.count);
    for (let round = 0; round < 2; round++) {
        sum.fill(0); near.fill(0);
        for (let i = 0; i < index.count; i++) for (let k = 0; k < 3; k++) { const a = index.getX(i), b = index.getX(i - i % 3 + k); if (a !== b) { sum[a] += hairy[b]; near[a]++; } }
        for (let i = 0; i < position.count; i++) hairy[i] = Math.min(hairy[i] * (round ? 1 : .6) + (round ? 0 : .4), 1) * (near[i] ? sum[i] / near[i] : 0);
    }
    for (let i = 0; i < position.count; i++) {
        zone[i] *= ramp(.2, .6, hairy[i]);
        if (zone[i] > .5 && tones[i * 3 + 1]) { dark++; dyed.r += tones[i * 3]; dyed.g += tones[i * 3 + 1]; dyed.b += tones[i * 3 + 2]; }
    }
    if (dark < 10) return null;
    dyed.multiplyScalar(1 / dark);
    if (as) dyed.copy(as);
    const kept: number[] = [];
    for (let i = 0; i < index.count; i += 3) {
        const [a, b, c] = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
        if (Math.max(zone[a], zone[b], zone[c]) > .05) kept.push(a, b, c);
    }
    const own = [...new Set(kept)], place = new Map(own.map((v, i) => [v, i])), n = own.length, shape = new BufferGeometry();
    for (const [name, from, size] of [['position', position, 3], ['normal', normal, 3], ['uv', uv, 2], ['skinIndex', skinIndex, 4], ['skinWeight', skinWeight, 4]] as const) {
        const list = new Float32Array(n * size * layers);
        for (let layer = 0, o = 0; layer < layers; layer++) for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) list[o++] = from.getComponent(own[i], k);
        shape.setAttribute(name, new Float32BufferAttribute(list, size));
    }
    const strand = new Float32Array(n * 4 * layers), faces: number[] = [];
    for (let layer = 0; layer < layers; layer++) {
        for (let i = 0; i < n; i++) {
            const v = own[i];
            strand.set([Math.atan2(position.getX(v) - neck.x, position.getZ(v) - neck.z + .015 * metre) * .078 / PATCH, position.getY(v) / metre / PATCH, zone[v], (layer + .5) / layers], (layer * n + i) * 4);
        }
        for (const v of kept) faces.push(layer * n + place.get(v)!);
    }
    shape.setAttribute('strand', new Float32BufferAttribute(strand, 4));
    shape.setIndex(faces);
    const material = new MeshStandardMaterial({ name: 'whiskers', map: old.map, roughness: .85, side: DoubleSide });
    material.onBeforeCompile = shader => {
        lightPeople(shader, cheek);
        shader.uniforms.strands = { value: strandMap() };
        shader.uniforms.tall = { value: tall * metre };
        shader.uniforms.dyed = { value: dyed };
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 strand; uniform float tall; varying vec4 vStrand;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n vStrand = strand; transformed += ( normal * strand.w - vec3( 0., .8, 0. ) * strand.w * strand.w ) * tall;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vStrand; uniform sampler2D strands; uniform vec3 dyed;')
            // the picture is read blurred: painted hairs with skin between them would grow in stripes
            .replace('#include <map_fragment>', 'diffuseColor *= texture2D( map, vMapUv, 2.8 );')
            .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
                vec2 lie = vStrand.xy;
                vec3 grows = texture2D( strands, lie ).rgb;
                float own = grows.g, thick = smoothstep( .12, .62, hairOf( diffuseColor.rgb, vStrand.z ) );
                if ( thick < .04 || grows.r * ( .3 + .7 * thick ) < vStrand.w || thick < own * .7 ) discard;
                diffuseColor.rgb = mix( diffuseColor.rgb, dyed, .8 ) * ( .6 + .85 * vStrand.w ) * ( .66 + .68 * own ) * ( .8 + .4 * grows.b );
                hairShare = 1.; strandShift = ( own - .5 ) * .34;`)
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${LIE}`);
    };
    material.customProgramCacheKey = () => 'whiskers';
    const hair = new SkinnedMesh(shape, material);
    hair.name = 'fuzz';
    hair.position.copy(head.position); hair.quaternion.copy(head.quaternion); hair.scale.copy(head.scale);
    hair.bind(head.skeleton, head.bindMatrix);
    hair.frustumCulled = false;
    hair.receiveShadow = true;
    return hair;
}

/** The soft outer edge of hair on cards: what the hard cut leaves out is laid over it once more, see-through. */
export function softEdge(mesh: SkinnedMesh) {
    if (useTier.getState().tier === 'low') return null;
    const material = (mesh.material as MeshStandardMaterial).clone();
    material.name = 'edge';
    material.onBeforeCompile = (mesh.material as MeshStandardMaterial).onBeforeCompile;
    material.customProgramCacheKey = () => 'hair-edge';
    material.transparent = true; material.depthWrite = false; material.alphaTest = .02; material.alphaToCoverage = false;
    const edge = new SkinnedMesh(mesh.geometry, material);
    edge.name = 'fuzz';
    edge.position.copy(mesh.position); edge.quaternion.copy(mesh.quaternion); edge.scale.copy(mesh.scale);
    edge.bind(mesh.skeleton, mesh.bindMatrix);
    edge.frustumCulled = false;
    edge.receiveShadow = true;
    edge.renderOrder = 2;
    return edge;
}
