/* How people take the light: skin that lets a little of it in, wet eyes, oily brows, a sheen that runs across the strands of hair, and folds in the cloth. */
import {
    BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, LinearMipmapLinearFilter, MathUtils, Matrix4, MeshStandardMaterial, NoColorSpace, RepeatWrapping, ShaderChunk, SkinnedMesh, Vector2, Vector3, Vector4,
    type Texture, type WebGLProgramParametersWithUniforms,
} from 'three';
import { installLamps } from '../look/lamps';
import { useTier } from '../look/tier';
import { LIE, strandMap } from './strands';
import { WEFT, weft } from './weft';

// ─── The face, measured once ────────────────────────────────────────────────
const point = new Vector3(), inverse = new Matrix4();
/** From 0 at a to 1 at b, whichever of the two is larger. */
const smooth = (a: number, b: number, x: number) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Where a bone rests, in the coordinates of the mesh. */
function restOf(mesh: SkinnedMesh, name: RegExp): Vector3 | null {
    const i = mesh.skeleton.bones.findIndex(b => name.test(b.name));
    return i < 0 ? null : new Vector3().setFromMatrixPosition(inverse.copy(mesh.skeleton.boneInverses[i]).invert()).applyMatrix4(inverse.copy(mesh.bindMatrix).invert());
}

const HEAD = /(Head|MJaw|Eye|EyeBlink\w+|Eyebrow|MouthCorner|MUpperLip|MBottomLip)$/;

/** Marks every corner of a figure: share of the head, how far it lies in the hair, how oily the skin is, and eyes (1) or lips (below 0). */
export function markFace(mesh: SkinnedMesh) {
    const { geometry } = mesh, { position, skinIndex, skinWeight, uv } = geometry.attributes;
    if (geometry.attributes.visage) return;
    const { bones } = mesh.skeleton, of = (name: RegExp) => new Set(bones.flatMap((b, i) => name.test(b.name) ? [i] : []));
    const head = of(HEAD), balls = of(/[LR]Eye$/), lips = of(/M(UpperLip|BottomLip)$/);
    const left = restOf(mesh, /LEye$/) ?? restOf(mesh, /LEyeBlinkTop$/), right = restOf(mesh, /REye$/) ?? restOf(mesh, /REyeBlinkTop$/);
    const face = new Float32Array(position.count * 4), middle = new Vector3(), neck = new Vector3(0, Infinity, 0);
    const eye = left && right ? left.clone().add(right).multiplyScalar(.5) : new Vector3(0, .7, .06);
    // the eyes stand 63 millimetres apart
    const metre = left && right ? left.distanceTo(right) / .063 : 1;
    const hair: number[] = [];
    let n = 0, best = Infinity, cheek = -1;
    for (let i = 0; i < position.count; i++) {
        let share = 0, ball = 0, lip = 0;
        for (let k = 0; k < 4; k++) {
            const bone = skinIndex.getComponent(i, k), weight = skinWeight.getComponent(i, k);
            if (head.has(bone)) share += weight;
            if (balls.has(bone)) ball += weight;
            if (lips.has(bone)) lip += weight;
        }
        face[i * 4] = share;
        if (share < .02) continue;
        point.fromBufferAttribute(position, i);
        if (share > .9) { middle.x += point.x; middle.z += point.z; n++; neck.y = Math.min(neck.y, point.y); }
        const x = Math.abs(point.x - eye.x) / metre, y = (point.y - eye.y) / metre, z = (point.z - eye.z) / metre;
        // from the brow up, behind the temples, and the nape
        const above = smooth(.034, .058, y), side = smooth(.046, .056, x) * smooth(-.045, -.015, y) * smooth(.0, -.016, z), back = smooth(-.07, -.095, z) * smooth(-.085, -.05, y);
        // the hair in front of an ear reaches down to its opening
        const lock = smooth(-.06, -.05, z) * smooth(-.018, -.004, y);
        const ear = (1 - lock) * smooth(.050, .056, x) * smooth(-.065, -.05, y) * smooth(.036, .028, y) * smooth(-.066, -.056, z) * smooth(-.032, -.04, z);
        face[i * 4 + 1] = Math.max(above, side, back) * (1 - ear);
        const bridge = Math.exp(-((x / .014) ** 2)) * smooth(-.062, -.04, y) * smooth(.06, .03, y) * smooth(.0, .02, z);
        const brow = Math.exp(-((x / .036) ** 2)) * smooth(.014, .03, y) * smooth(.075, .05, y), bone = Math.exp(-(((x - .041) / .014) ** 2) - ((y + .024) / .012) ** 2);
        face[i * 4 + 2] = Math.min(1, Math.max(bridge, brow * .75, bone * .7)) * smooth(-.05, -.02, z);
        // blood shows through an ear with the light behind it
        const thin = ear * smooth(.056, .062, x) * smooth(-.028, -.037, z) * smooth(.026, .016, y);
        if (thin > .1) face[i * 4 + 2] = -thin;
        face[i * 4 + 3] = ball > .9 ? 1 : -smooth(.45, .85, lip) * smooth(.034, .026, x);
        // on the eyeball the two middle numbers say how far from its middle a place lies, sideways and upwards
        if (ball > .9) {
            const own = point.x > eye.x ? left : right;
            face[i * 4 + 1] = own ? MathUtils.clamp((point.x - own.x) / metre / .0125, -1.5, 1.5) : 0;
            face[i * 4 + 2] = own ? MathUtils.clamp((point.y - own.y) / metre / .0125, -1.5, 1.5) : 0;
        }
        const off = Math.hypot(x - .036, y + .042, Math.max(0, .012 - z));
        if (off < best && share > .9) { best = off; cheek = i; }
        // the back of the head: no hat covers all of it, and nobody goes bald there
        if (share > .9 && z < -.1 && y > -.03 && y < .05) hair.push(i);
    }
    geometry.setAttribute('visage', new Float32BufferAttribute(face, 4));
    geometry.userData.neck = n ? neck.set(middle.x / n, neck.y, middle.z / n) : new Vector3();
    geometry.userData.eye = eye;
    geometry.userData.metre = metre;
    const { map } = mesh.material as MeshStandardMaterial;
    geometry.userData.cheek = tone(map, cheek < 0 || !uv ? null : [uv.getX(cheek), uv.getY(cheek)]);
    const locks = uv ? Array.from({ length: Math.min(7, hair.length) }, (_, k) => hair[Math.floor((k + .5) / Math.min(7, hair.length) * hair.length)]).map(i => tone(map, [uv.getX(i), uv.getY(i)])) : [];
    // where thin hair lets the scalp through it looks red: the least red places show the hair itself
    locks.sort((a, b) => red(a) - red(b));
    geometry.userData.crown = locks[Math.min(1, locks.length - 1)] ?? tone(map, null);
}

/** The colour of the picture around one corner. */
function tone(map: Texture | null, at: readonly [number, number] | null) {
    const image = map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
    if (!image || !at) return new Color(.45, .24, .16);
    const canvas = document.createElement('canvas'), size = 12;
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(image, at[0] * image.width - size / 2, at[1] * image.height - size / 2, size, size, 0, 0, 1, 1);
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return new Color().setRGB(r / 255, g / 255, b / 255, 'srgb');
}

// ─── Small reliefs ──────────────────────────────────────────────────────────
export const seeded = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function relief(size: number, height: (x: number, y: number) => number, depth: number) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(size, size);
    const h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = height(x / size, y / size);
    const at = (x: number, y: number) => h[((y + size) % size) * size + (x + size) % size];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const nx = (at(x - 1, y) - at(x + 1, y)) * depth, ny = (at(x, y - 1) - at(x, y + 1)) * depth;
        const k = 1 / Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
        image.data[i] = (nx * k * .5 + .5) * 255;
        image.data[i + 1] = (ny * k * .5 + .5) * 255;
        image.data[i + 2] = (k * .5 + .5) * 255;
        image.data[i + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    const texture = new CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = 8;
    return texture;
}

/** Distance to the nearest of a field of scattered points, repeating at the edges. */
export function cells(x: number, y: number, n: number) {
    let near = 1;
    const gx = Math.floor(x * n), gy = Math.floor(y * n);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const cell = ((gx + i + n) % n) * 31 + (gy + j + n) % n;
        near = Math.min(near, Math.hypot(x * n - gx - i - seeded(cell), y * n - gy - j - seeded(cell + 977)));
    }
    return near;
}

let grain: Texture | undefined;
const pores = () => grain ??= relief(128, (x, y) => Math.min(1, cells(x, y, 17) * 1.5) + Math.min(1, cells(y, x, 9) * 1.2) * .7, .9);

// ─── Light ──────────────────────────────────────────────────────────────────
const LAMBERT = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );';

installLamps();
/** The usual light, except that skin is lit a little past the edge of the shade, redder the deeper, and hair shines in bands across its strands. */
const LIGHT = ShaderChunk.lights_physical_pars_fragment.replace(LAMBERT, /* glsl */`
    float slant = dot( geometryNormal, directLight.direction );
    vec3 soaked = clamp( ( slant + vec3( .34, .13, .07 ) ) / vec3( 1.34, 1.13, 1.07 ), 0., 1. );
    reflectedLight.directDiffuse += directLight.color * mix( vec3( dotNL ), soaked * soaked * .35 + soaked * .65, fleshShare ) * BRDF_Lambert( material.diffuseColor );
    if ( thinShare > .01 ) reflectedLight.directDiffuse += directLight.color * vec3( .5, .1, .04 ) * thinShare * max( 0., - slant ) * BRDF_Lambert( vec3( .8 ) );
    if ( hairShare > .01 ) {
        vec3 halfway = normalize( directLight.direction + geometryViewDir );
        float a = dot( normalize( strand + geometryNormal * ( strandShift - .06 ) ), halfway ), b = dot( normalize( strand + geometryNormal * ( strandShift + .22 ) ), halfway );
        float first = pow( max( 0., 1. - a * a ), 70. ), second = pow( max( 0., 1. - b * b ), 14. );
        reflectedLight.directSpecular += directLight.color * clamp( slant * .75 + .25, 0., 1. ) * hairShare * ( first * ( vec3( .016 ) + material.diffuseColor * .4 ) + second * material.diffuseColor * .28 );
    }
`);
if (LIGHT === ShaderChunk.lights_physical_pars_fragment) console.warn('people: the light of this version of three is not the one expected');

/** Declarations for the fragment shader of anything that uses the light above. */
const SHARES = /* glsl */`
    #define OF_FLESH
    float fleshShare = 0., hairShare = 0., strandShift = 0., thinShare = 0.;
    vec3 strand = vec3( 0., 1., 0. );
    uniform vec3 cheek;
    float hairOf( vec3 c, float zone ) {
        const vec3 eye = vec3( .3, .55, .15 );
        float light = dot( c, eye ) / max( dot( cheek, eye ), .004 );
        // grey and fair hair has less red in it than the skin beside it. An ear has more
        float red = cheek.r / ( cheek.r + cheek.g + cheek.b + 1e-4 ) - c.r / ( c.r + c.g + c.b + 1e-4 );
        return zone * clamp( 1. - smoothstep( .3, .58, light ) + smoothstep( .05, .1, red ), 0., 1. );
    }
    /** Down along the surface: the way hair is combed. */
    void comb( vec3 n ) {
        vec3 down = -viewMatrix[1].xyz;
        strand = normalize( down - n * dot( down, n ) + vec3( 1e-4 ) );
    }
`;

/** Puts the new light into a shader. */
export function lightPeople(shader: WebGLProgramParametersWithUniforms, cheek: Color | undefined) {
    shader.uniforms.cheek = { value: cheek ?? new Color(.45, .24, .16) };
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + SHARES).replace('#include <lights_physical_pars_fragment>', LIGHT);
}

/** After the lamps: the glow of blood at the edge of a face, the window in the eye, the down of woollen cloth. */
const GLOW = /* glsl */`
    {
        vec3 toEye = normalize( vViewPosition ), lit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        float edge = 1. - clamp( dot( normal, toEye ), 0., 1. );
        outgoingLight += lit * vec3( .42, .13, .06 ) * edge * edge * edge * fleshShare;
`;

function visage(shader: WebGLProgramParametersWithUniforms) {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 visage; varying vec4 vVisage;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vVisage = visage;');
}

/** Skin, eyes and painted hair of a figure seen close. */
export function headShine(mesh: SkinnedMesh) {
    const material = mesh.material as MeshStandardMaterial, { cheek } = mesh.geometry.userData as { cheek?: Color };
    const fine = useTier.getState().tier !== 'low';
    material.onBeforeCompile = shader => {
        lightPeople(shader, cheek);
        visage(shader);
        if (fine) shader.uniforms.pores = { value: pores() };
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vVisage;${fine ? 'uniform sampler2D pores;' : ''}`)
            .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
                float ball = clamp( vVisage.w, 0., 1. ), lip = clamp( -vVisage.w, 0., 1. );
                vec2 onBall = vVisage.yz;
                float oil = max( 0., vVisage.z ) * ( 1. - ball );
                thinShare = max( 0., - vVisage.z ) * ( 1. - ball );
                hairShare = hairOf( diffuseColor.rgb, clamp( vVisage.y, 0., 1. ) ) * ( 1. - ball );
                fleshShare = ( 1. - hairShare ) * ( 1. - ball );
                strandShift = clamp( dot( diffuseColor.rgb, vec3( 5. ) ) - .35, -.25, .25 ) * .5;
                diffuseColor.rgb *= mix( vec3( 1. ), vec3( 1.05, .86, .87 ), lip * .7 );
                // the white of the eye is shaded by the upper lid and pink in its corners; a dark ring closes the iris
                float iris = length( onBall );
                vec3 white = diffuseColor.rgb * mix( 1.2, .5, smoothstep( .1, .78, onBall.y ) ) * mix( 1., .72, smoothstep( .45, 1., iris ) );
                white *= mix( vec3( 1. ), vec3( 1., .8, .77 ), smoothstep( .55, .95, abs( onBall.x ) ) );
                white *= 1. - .35 * smoothstep( .07, 0., abs( iris - .5 ) );
                // light gathers in the lower half of the iris
                white *= 1. + .5 * smoothstep( .5, .3, iris ) * smoothstep( .05, -.35, onBall.y );
                diffuseColor.rgb = mix( diffuseColor.rgb, white, ball );`)
            .replace('#include <roughnessmap_fragment>', /* glsl */`#include <roughnessmap_fragment>
                roughnessFactor = mix( mix( .56, .38, oil ), .3, lip );
                roughnessFactor = mix( mix( roughnessFactor, .82, hairShare ), .06, ball );`)
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
                ${fine ? `vec2 pore = texture2D( pores, vMapUv * 21. ).xy * 2. - 1.;
                normal = normalize( normal + tbn * vec3( pore * .2 * fleshShare * ( 1. - lip ), 0. ) );` : ''}
                comb( normal );`)
            .replace('#include <opaque_fragment>', `${GLOW}
                    float window = smoothstep( .962, .984, dot( reflect( -toEye, normal ), normalize( vec3( -.32, .5, .8 ) ) ) );
                    outgoingLight += ball * window * ( .2 + min( 1.6, dot( lit, vec3( 3. ) ) ) );
                }
                #include <opaque_fragment>`);
    };
    material.customProgramCacheKey = () => `face-${fine}`;
}

/** Bare hands, and the clothes an avatar was photographed in. */
export function bodyShine(mesh: SkinnedMesh) {
    const material = mesh.material as MeshStandardMaterial, { geometry, skeleton } = mesh, { position, skinIndex, skinWeight } = geometry.attributes;
    const hands = new Set(skeleton.bones.flatMap((b, i) => /Hand|Finger/.test(b.name) ? [i] : [])), bare = new Float32Array(position.count);
    for (let i = 0; i < position.count; i++) for (let k = 0; k < 4; k++) if (hands.has(skinIndex.getComponent(i, k))) bare[i] += skinWeight.getComponent(i, k);
    geometry.setAttribute('bare', new Float32BufferAttribute(bare, 1));
    material.onBeforeCompile = shader => {
        lightPeople(shader, undefined);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float bare; varying float vBare;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vBare = bare;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBare;')
            .replace('#include <color_fragment>', '#include <color_fragment>\n fleshShare = smoothstep( .5, .9, vBare ) * smoothstep( .1, .35, ( diffuseColor.r - diffuseColor.b ) / max( diffuseColor.r, .01 ) );')
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix( .84, .55, fleshShare );')
            .replace('#include <opaque_fragment>', `${GLOW}
                    outgoingLight += lit * ( .3 + .7 * diffuseColor.rgb ) * edge * edge * edge * .5 * ( 1. - fleshShare );
                }
                #include <opaque_fragment>`);
    };
    material.customProgramCacheKey = () => 'body';
}

// ─── Cloth ──────────────────────────────────────────────────────────────────
/** Folds that hang down, and a woollen grain, for sewn-on garments that have no picture of their own. Needs `vCloth`: the place on the figure at rest in metres, and whether it is such cloth at all. */
export const WEAVE = /* glsl */`
    varying vec4 vCloth;
    ${WEFT}
    /** Metres of cloth in one pixel, and how much of its folds and of its ribs can still be told apart at that size. */
    float clothPixel, clothShow, clothRibs;
    /** Comes first, and outside of any condition. */
    void clothLook() {
        clothPixel = length(fwidth(vCloth.xyz));
        clothShow = 1. - smoothstep(.04, .075, clothPixel);
        clothRibs = CLOTH_RIB * (1. - smoothstep(.16, .42, fwidth((vCloth.x + vCloth.z * .8 + vCloth.y) * 340.)));
    }
    float clothRidge(float n) { float k = 1. - min(1., abs(n) * 3.2); return k * k * (3. - 2. * k); }
    float clothHeight(vec3 p) {
        // far away only the mean of light and dark is left
        float even = mix(.3, .5, smoothstep(1.02, .78, p.y));
        if (clothShow <= 0.) return even;
        float side = abs(p.x), sleeve = smoothstep(.16, .24, side) * smoothstep(.72, .86, p.y), bend = clothNoise(p * 4.) * 2.4, skirt = smoothstep(1.06, .9, p.y);
        // how far down the arm, which hangs aslant in the resting figure
        float along = (side - p.y) * .707;
        // on the body long folds fall from the shoulders; on the sleeves short ones run round the arm, most where it bends
        vec3 hang = vec3(p.x * 13. + bend * (1. - .72 * skirt), p.y * mix(2.2, .7, skirt) - side * 5. * (1. - skirt), p.z * 13. - bend * (1. - .72 * skirt)), round = vec3(along * 27. + p.z * 10. + bend * 1.6, p.z * 8., side * 3.);
        float folds = sleeve < 1. ? clothRidge(clothNoise(hang)) * mix(.5, .8 * smoothstep(1.06, .6, p.y) + .2, skirt) * (1. - sleeve) : 0.;
        if (sleeve > 0.) folds += clothRidge(clothNoise(round)) * (.3 + .5 * exp(-pow((along + .42) / .09, 2.))) * sleeve;
        // where a belt or a button holds the cloth it is gathered crosswise
        folds += clothRidge(clothNoise(vec3(p.x * 9. + bend, p.y * 17. + side * 9., p.z * 9.))) * (.05 + .3 * exp(-pow((p.y - 1.06) / .07, 2.))) * (1. - sleeve);
        folds += clothNoise(p * 24.) * .16;
        // the weave: ribs three millimetres apart, for as long as they are wider than a pixel or two
        if (clothRibs > 0.) folds += clothRibs * sin((p.x + p.z * .8 + p.y) * 340. * 6.2832) * sin((p.x + p.z * .8 - p.y) * 340. * 3.1416);
        return mix(even, folds, clothShow);
    }
    /** Wool is spun from light and dark hairs. */
    float clothFleck() {
        float seen = 1. - smoothstep(.5, 1.4, clothPixel * 420.);
        if (seen <= 0.) return 0.;
        vec3 p = vCloth.xyz * 420.;
        return (clothNoise(p) + clothNoise(p * vec3(.31, .9, .31)) * .8) * seen;
    }
    vec3 clothNormal(vec3 n, float h) {
        if (clothShow <= 0.) return n;
        vec3 at = -vViewPosition, dx = dFdx(at), dy = dFdy(at), px = dFdx(vCloth.xyz), py = dFdy(vCloth.xyz);
        // scene units in a metre: what one pixel covers here, against what it covers on the figure at rest
        float metre = sqrt((dot(dx, dx) + dot(dy, dy)) / max(dot(px, px) + dot(py, py), 1e-12));
        vec3 r1 = cross(dy, n), r2 = cross(n, dx);
        float det = dot(dx, r1);
        // sampled one pixel along, because differences inside a block of four pixels would show as squares
        vec2 slope = vec2(clothHeight(vCloth.xyz + px) - h, clothHeight(vCloth.xyz + py) - h) * CLOTH_DEPTH * metre;
        vec3 grad = sign(det) * (slope.x * r1 + slope.y * r2);
        // a sliver seen exactly edge-on has no slope at all; one undefined normal would spread through the glow and blacken the whole picture
        vec3 bent = abs(det) * n - grad;
        float size = dot(bent, bent);
        return size > 1e-30 ? bent * inversesqrt(size) : n;
    }
`;

/** Models come packed into a box of their own; this brings a corner back to metres above the ground, measured from the eyes. */
interface Frame { eye?: Vector3; metre?: number; /** How far the hem trails behind the left and the right leg. */ swing?: { value: Vector2 } }
export const CLOTH_PLACE = '( ( position - clothEye.xyz ) / clothEye.w + vec3( 0., 1.66, 0. ) )';
export function clothFrame(shader: WebGLProgramParametersWithUniforms, { eye, metre }: Frame) {
    shader.uniforms.clothEye = { value: eye && metre ? new Vector4(eye.x, eye.y, eye.z, metre) : new Vector4(0, 1.66, 0, 1) };
}

const SMOOTH = new Set(['tie', 'sash', 'linen', 'shirt']);

/** Millimetres by which each garment is drawn nearer to the eye than it lies, so that what is worn on top also shows on top where two cloths meet. */
const LAYER: Record<string, number> = { shirt: 0, vest: 5, cloth2: 3, sash: 15, linen: 13, tie: 15, cloth: 10, lapel: 12, trim: 9, leather: 16, gold: 18, dark: 15, strap: 16, hat2: 22, fur: 22 };
const LIFT = /* glsl */`{
    // the bones carry the size of the figure
    float metre = length( ( modelMatrix * bindMatrixInverse * boneMatX * bindMatrix * vec4( 0., clothEye.w, 0., 0. ) ).xyz );
    gl_Position = projectionMatrix * vec4( mvPosition.xyz * ( 1. - min( .3, clothLift * metre / max( .001, - mvPosition.z ) ) ), 1. );
}`;
/** What a corner of sewn-up clothes knows of the garment it belongs to: the lift in metres, whether it swings with the legs, its roughness, and how smooth (cloth) or how metallic (the rest) it is. */
const GARB = 'attribute vec4 garb; varying vec2 vGarb;\n#define clothLift garb.x\n';
/** Moves a cloth along the line of sight: its place in the picture stays the same, only what covers what changes. Without a number each corner brings its own. */
export function liftCloth(shader: WebGLProgramParametersWithUniforms, millimetres: number | null, frame: Frame) {
    const sewn = millimetres === null;
    clothFrame(shader, frame);
    if (!sewn) shader.uniforms.clothLift = { value: millimetres * .001 };
    shader.uniforms.clothSwing = frame.swing ?? { value: new Vector2() };
    shader.vertexShader = shader.vertexShader.replace('void main() {', `${sewn ? GARB : 'uniform float clothLift;'} uniform vec4 clothEye; uniform vec2 clothSwing;\nvoid main() {`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
            {
                // coat tails come after the legs that push them
                vec3 at = ${CLOTH_PLACE};
                float hem = smoothstep( .98, .3, at.y ) * step( abs( at.x ), .34 );
                transformed.z += clothEye.w * hem * mix( clothSwing.y, clothSwing.x, smoothstep( -.1, .1, at.x ) )${sewn ? ' * garb.y; vGarb = garb.zw' : ''};
            }`).replace('#include <project_vertex>', `#include <project_vertex>\n ${LIFT}`);
}
/** Fur only needs its place among the cloths. */
export function layOn(material: MeshStandardMaterial) {
    const name = material.name.split('.')[0];
    if (!(name in LAYER)) return;
    material.onBeforeCompile = shader => liftCloth(shader, LAYER[name], material.userData as Frame);
    material.customProgramCacheKey = () => 'lifted';
}

/** Whatever is sewn on differs only in these numbers. */
export interface Garment { lift: number; swings: boolean; rough: number; /** How smooth a cloth is, how metallic anything else. */ sheen: number }
export function garmentOf(material: MeshStandardMaterial, cloth: boolean): Garment {
    const name = material.name.split('.')[0], plain = SMOOTH.has(name);
    return cloth ? { lift: (material.userData.over as number | undefined) ?? LAYER[name] ?? 10, swings: true, rough: plain ? .74 : .92, sheen: Number(plain) }
        : { lift: LAYER[name] ?? 0, swings: name in LAYER, rough: material.roughness, sheen: material.metalness };
}

/** Garments of a named figure. */
export function clothShine(material: MeshStandardMaterial) {
    material.onBeforeCompile = shader => {
        liftCloth(shader, null, material.userData as Frame);
        shader.uniforms.clothCells = { value: weft() };
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vCloth;').replace('#include <begin_vertex>', `#include <begin_vertex>\n vCloth = vec4( ${CLOTH_PLACE}, 1. );`);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vGarb;\n#define CLOTH_DEPTH mix( .021, .014, vGarb.y )\n#define CLOTH_RIB mix( .008, .003, vGarb.y )\n${WEAVE}`)
            .replace('#include <color_fragment>', '#include <color_fragment>\n clothLook(); float clothFold = clothHeight( vCloth.xyz ); diffuseColor.rgb *= ( mix( .8, .92, vGarb.y ) + clothFold * mix( .38, .13, vGarb.y ) ) * ( 1. + clothFleck() * mix( .34, .05, vGarb.y ) );')
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vGarb.x;')
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = clothNormal( normal, clothFold );')
            .replace('#include <opaque_fragment>', /* glsl */`{
                    float edge = 1. - clamp( dot( normal, normalize( vViewPosition ) ), 0., 1. );
                    outgoingLight += ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ) * edge * edge * edge * mix( .7, .25, vGarb.y );
                }
                #include <opaque_fragment>`);
    };
    material.customProgramCacheKey = () => 'cloth';
}

/** Buttons, belts and shoes only need their place among the cloths. */
export function trimShine(material: MeshStandardMaterial) {
    material.onBeforeCompile = shader => {
        liftCloth(shader, null, material.userData as Frame);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGarb;')
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vGarb.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vGarb.y;');
    };
    material.customProgramCacheKey = () => 'trim';
}

// ─── Crowds ─────────────────────────────────────────────────────────────────
/** One picture holds a whole crowd figure: the head has its upper right quarter, loose hair the lower left. `people` goes between the colour of the picture and the shading. */
export function crowdShine(shader: WebGLProgramParametersWithUniforms, cheek: Color | undefined, people = '') {
    lightPeople(shader, cheek);
    shader.uniforms.clothCells = { value: weft() };
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vVisage;\n#define CLOTH_DEPTH .021\n#define CLOTH_RIB .008\n${WEAVE}`)
        .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
            float headPart = step( .5, vMapUv.x ) * step( vMapUv.y, .5 ), locks = step( vMapUv.x, .72 ) * step( .5, vMapUv.y );
            hairShare = max( locks, headPart * hairOf( diffuseColor.rgb, clamp( vVisage.y, 0., 1. ) * step( vVisage.w, .5 ) ) );
            fleshShare = headPart * ( 1. - hairShare );
            strandShift = clamp( dot( diffuseColor.rgb, vec3( 5. ) ) - .35, -.25, .25 ) * .5;
            clothLook();
            float sewn = step( .05, vCloth.w ), clothFold = sewn > .5 ? clothHeight( vCloth.xyz ) : 0.;
            ${people}
            if ( sewn > .5 ) diffuseColor.rgb *= ( .8 + clothFold * .38 ) * ( 1. + clothFleck() * .34 );`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
            roughnessFactor = mix( mix( mix( roughnessFactor, .92, sewn ), mix( .58, .42, clamp( vVisage.z, 0., 1. ) ), fleshShare ), .85, hairShare );`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            if ( !( dot( normal, normal ) > .5 ) ) normal = normalize( vViewPosition );
            if ( sewn > .5 ) normal = clothNormal( normal, clothFold );
            comb( normal );`)
        .replace('#include <opaque_fragment>', `${GLOW}
                outgoingLight += lit * edge * edge * edge * .6 * sewn;
            }
            #include <opaque_fragment>`);
}

/** The same for a crowd figure that stands alone, with bones of its own. */
export function loneShine(mesh: SkinnedMesh) {
    const material = mesh.material as MeshStandardMaterial, { cheek } = mesh.geometry.userData as { cheek?: Color };
    material.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 visage; attribute vec2 uv1; varying vec4 vVisage; varying vec4 vCloth; uniform vec4 clothEye;')
            .replace('#include <begin_vertex>', `#include <begin_vertex>\n vVisage = visage; vCloth = vec4( ${CLOTH_PLACE}, step( .9, uv1.x ) );`);
        clothFrame(shader, mesh.geometry.userData as Frame);
        crowdShine(shader, cheek);
    };
    material.customProgramCacheKey = () => 'lone';
}

// ─── Hair ───────────────────────────────────────────────────────────────────
/** Hair and beards made of their own geometry, and the loose locks on cards. */
export function hairShine(material: MeshStandardMaterial, cards = false) {
    const ultra = useTier.getState().tier === 'ultra';
    if (cards && ultra) material.alphaToCoverage = true;
    material.onBeforeCompile = shader => {
        lightPeople(shader, undefined);
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <color_fragment>', `#include <color_fragment>\n hairShare = 1.; strandShift = clamp( dot( diffuseColor.rgb, vec3( 5. ) ) - .35, -.25, .25 ) * .5;`)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = .85;')
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n comb( normal );')
            // the inner side of a lock lies in the shade of the others
            .replace('#include <opaque_fragment>', 'if ( ! gl_FrontFacing ) outgoingLight *= .7;\n #include <opaque_fragment>');
    };
    material.customProgramCacheKey = () => 'hair';
}

const LAYERS = 10;
const red = (c: Color) => c.r / (c.r + c.g + c.b + 1e-4);
/** Short hair with a real edge: thin shells over the painted hair, each with fewer strands than the one below. */
export function growHair(mesh: SkinnedMesh, long: number) {
    const { geometry } = mesh, { position, normal, uv, skinIndex, skinWeight, visage } = geometry.attributes, { index } = geometry;
    const { metre, cheek, crown, eye } = geometry.userData as { metre: number; cheek: Color; crown: Color; eye: Vector3 };
    const weigh = (c: Color) => c.r * .3 + c.g * .55 + c.b * .15, dyed = weigh(crown) < weigh(cheek) * .5 ? .65 : 0;
    const old = mesh.material as MeshStandardMaterial;
    if (!index || !visage || !old.map || !dyed && red(cheek) - red(crown) < .045) return null;  // the last: a shaven head
    const kept: number[] = [];
    for (let i = 0; i < index.count; i += 3) {
        const [a, b, c] = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
        if (Math.max(visage.getY(a), visage.getY(b), visage.getY(c)) > .1 && visage.getW(a) < .5) kept.push(a, b, c);
    }
    if (!kept.length) return null;
    const own = [...new Set(kept)], place = new Map(own.map((v, i) => [v, i])), n = own.length, shape = new BufferGeometry();
    for (const [name, from, size] of [['position', position, 3], ['normal', normal, 3], ['uv', uv, 2], ['skinIndex', skinIndex, 4], ['skinWeight', skinWeight, 4], ['visage', visage, 4]] as const) {
        const list = new Float32Array(n * size * LAYERS);
        for (let layer = 0; layer < LAYERS; layer++) for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) list[(layer * n + i) * size + k] = from.getComponent(own[i], k);
        shape.setAttribute(name, new Float32BufferAttribute(list, size));
    }
    const level = new Float32Array(n * LAYERS), faces: number[] = [];
    for (let layer = 0; layer < LAYERS; layer++) {
        level.fill((layer + .6) / LAYERS, layer * n, (layer + 1) * n);
        for (const v of kept) faces.push(layer * n + place.get(v)!);
    }
    shape.setAttribute('level', new Float32BufferAttribute(level, 1));
    shape.setIndex(faces);
    const material = new MeshStandardMaterial({ name: 'fuzz', map: old.map, roughness: .85, side: DoubleSide });
    material.onBeforeCompile = shader => {
        lightPeople(shader, cheek);
        shader.uniforms.roots = { value: strandMap() };
        shader.uniforms.tall = { value: long * metre };
        shader.uniforms.crown = { value: crown };
        shader.uniforms.skull = { value: new Vector4(eye.x, eye.y + .02 * metre, eye.z - .1 * metre, metre) };
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 visage; attribute float level; uniform float tall; uniform vec4 skull; varying vec4 vVisage; varying float vLevel; varying vec3 vSkull;')
            // it stands up at the root and lies down towards the tip
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n vVisage = visage; vLevel = level; vSkull = ( position - skull.xyz ) / skull.w; transformed += ( normal * level + vec3( 0., -.75, -.3 ) * level * level ) * tall;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vVisage; varying float vLevel; varying vec3 vSkull; uniform sampler2D roots; uniform vec3 crown;')
            .replace('#include <color_fragment>', `#include <color_fragment>
                hairShare = hairOf( diffuseColor.rgb, vVisage.y );
                // it grows out of a whorl at the back of the crown and falls away from there on every side
                vec3 out3 = normalize( vSkull );
                const vec3 whorl = vec3( 0., .9285, -.3714 );
                vec2 lie = vec2( atan( out3.x, dot( out3, vec3( 0., .3714, .9285 ) ) ) * .63662, - acos( clamp( dot( out3, whorl ), -1., 1. ) ) * .8 );
                // where the circle closes the picture must not jump
                vec2 lieX = dFdx( lie ), lieY = dFdy( lie );
                float closed = fract( lie.x + 2.5 ), cx = dFdx( closed ), cy = dFdy( closed );
                if ( abs( cx ) < abs( lieX.x ) ) lieX.x = cx;
                if ( abs( cy ) < abs( lieY.x ) ) lieY.x = cy;
                vec3 grows = textureGrad( roots, lie, lieX, lieY ).rgb;
                // in the whorl itself all strands meet in a point
                grows.g = mix( .5, grows.g, smoothstep( .1, .34, - lie.y ) );
                float own = grows.g;
                // towards its edge it grows thinner, strand by strand
                float thick = smoothstep( .25, .95, min( hairShare, hairOf( texture2D( map, vMapUv, 4.5 ).rgb, vVisage.y ) ) );
                if ( grows.r * 1.15 * thick < max( vLevel, .5 * ( 1. - thick ) ) ) discard;
                // and there it keeps the colour of the painted skin below, so that no line shows
                diffuseColor.rgb = mix( diffuseColor.rgb, crown, ${dyed.toFixed(2)} * thick * thick ) * mix( 1., ( .5 + .85 * vLevel ) * ( .7 + own * .6 ) * ( .85 + .3 * grows.b ), thick );
                strandShift = ( own - .5 ) * .34; hairShare = thick;`)
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${LIE.replace('ux = dFdx( lie ), uy = dFdy( lie )', 'ux = lieX, uy = lieY')}`);
    };
    material.customProgramCacheKey = () => `fuzz-${dyed}`;
    const hair = new SkinnedMesh(shape, material);
    hair.name = 'fuzz';
    hair.position.copy(mesh.position); hair.quaternion.copy(mesh.quaternion); hair.scale.copy(mesh.scale);
    hair.bind(mesh.skeleton, mesh.bindMatrix);
    hair.frustumCulled = false;
    hair.receiveShadow = true;
    return hair;
}
