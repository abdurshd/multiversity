/* What the weather does to every surface: rain soaks the ground, stands in its hollows and mirrors the sky, snow lies on whatever
   looks up, and fog drifts past in banks. A map of the roofs, taken from above, keeps doorways and stalls dry. One set of
   numbers, shared by every material, so that the weather can change without a single shader being built again. */
import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat, ShaderChunk, ShaderLib, UniformsLib, type IUniform } from 'three';

export const ROOFS = 512;
const heights = new Uint16Array(ROOFS * ROOFS);
export const roofs = new DataTexture(heights, ROOFS, ROOFS, RedFormat, HalfFloatType);
roofs.minFilter = roofs.magFilter = LinearFilter;
// materials copy the pictures they are handed; this one has to stay the same for all of them
Object.defineProperty(roofs, 'isTexture', { value: false });

/** How wet, how much snow lies, the share of the ground under water, and how hard it rains just now. */
const soak = new Float32Array(4);
/** Middle of the map of roofs, one over its width, and scene units in a metre. */
const area = new Float32Array([0, 0, 0, 1]);
/** How far the banks have drifted, the level they lie on, and how thick they are. */
const bank = new Float32Array(4);
/** The lamps nearest to the lens: place and strength, and colour. Wet ground mirrors them. */
export const LAMPS = 8;
const lampAt = new Float32Array(LAMPS * 4), lampTone = new Float32Array(LAMPS * 3);
export const wet = { soak, area, bank, lampAt, lampTone, rains: false };
export const skyUniforms: Record<string, IUniform> = { skySoak: { value: soak }, skyArea: { value: area }, skyBank: { value: bank }, skyLamp: { value: lampAt }, skyLit: { value: lampTone }, skyRoofs: { value: roofs }, skyClock: { value: new Float32Array(1) } };
export const skyClock = skyUniforms.skyClock.value as Float32Array;

export const NOWHERE = -900;
export const layRoof = (k: number, y: number) => { heights[k] = DataUtils.toHalfFloat(y); };
/** Height of the topmost thing over a place, or null outside the map. */
export function roofOver(x: number, z: number) {
    const u = Math.floor(((x - area[0]) * area[2] + .5) * ROOFS), v = Math.floor(((z - area[1]) * area[2] + .5) * ROOFS);
    return !area[2] || u < 0 || v < 0 || u >= ROOFS || v >= ROOFS ? null : DataUtils.fromHalfFloat(heights[v * ROOFS + u]);
}

/** Also for whatever falls: the roof over a place. */
export const ROOF = /* glsl */ `
    uniform vec4 skyArea;
    uniform highp sampler2D skyRoofs;
    float roofAt(vec2 p) {
        vec2 at = (p - skyArea.xy) * skyArea.z + .5;
        return skyArea.z <= 0. || at.x < 0. || at.y < 0. || at.x > 1. || at.y > 1. ? ${NOWHERE.toFixed(1)} : textureLod(skyRoofs, at, 0.).r;
    }
`;

const HEAD = /* glsl */ `
    #ifndef SKY_SOAK
    #define SKY_SOAK
    #ifdef SOAK_SOIL
    #define SOAK_SHEEN .46
    #else
    #define SOAK_SHEEN .27
    #endif
    uniform vec4 skySoak, skyBank;
    uniform float skyClock[1];
    /** Under rain clouds no sun flashes in the puddles; lamps are mirrored on their own. */
    float skyDull = 1.;
    uniform vec4 skyLamp[${LAMPS}];
    uniform vec3 skyLit[${LAMPS}];
    ${ROOF}
    float skyHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float skyNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(skyHash(i), skyHash(i + vec2(1, 0)), f.x), mix(skyHash(i + vec2(0, 1)), skyHash(i + vec2(1, 1)), f.x), f.y); }
    /** Slope of the rings that drops leave in standing water, in metres. */
    vec2 skyRings(vec2 p) {
        vec2 sum = vec2(0.);
        for (int i = 0; i < 2; i++) {
            vec2 q = p * (2.9 + float(i) * 1.3) + float(i) * 7.3, id = floor(q);
            float turn = skyClock[0] * 1.3 + skyHash(id), age = fract(turn), n = floor(turn);
            if (skyHash(id + n * 1.7) > skySoak.w) continue;
            vec2 off = fract(q) - .5 - (vec2(skyHash(id + n + 3.1), skyHash(id - n + 9.7)) - .5) * .4;
            float far = length(off), front = far - age * .46;
            sum += off / max(far, .01) * sin(front * 52.) * smoothstep(.1, 0., abs(front)) * (1. - age) * (1. - age);
        }
        return sum;
    }
    #endif
`;

const LAID = /* glsl */ `
    #if defined( USE_FOG ) && defined( FOG_EXP2 )
    if ( skySoak.x + skySoak.y > .004 ) {
        vec3 soakAt = cameraPosition + vAirRay, soakUp = inverseTransformDirection( nonPerturbedNormal, viewMatrix );
        float soakFar = length( vAirRay ), metre = skyArea.w;
        vec2 onGround = soakAt.xz / metre;
        float ragged = skyNoise( onGround * 1.7 ) - .5;
        // rain does not fall straight, so the dry strip under an eave has a ragged edge
        float open = smoothstep( - 1.1, - .5, ( soakAt.y - roofAt( soakAt.xz + ragged * .5 * metre ) ) / metre );
        float bare = 1.;
        float holds = 1.;
        #ifdef OF_FLESH
            bare = 1. - fleshShare;
            holds = 0.;
        #endif
        #ifdef SOAK_LEAF
            holds = 0.;
        #endif
        if ( skySoak.x > .004 ) {
            float flatly = smoothstep( .55, .96, soakUp.y ), thirsty = smoothstep( .25, .75, roughnessFactor ) * ( 1. - metalnessFactor );
            float damp = skySoak.x * mix( .25, 1., open ) * mix( .45, 1., flatly ) * bare;
            // hollows: broad ones where the ground has sunk, small ones between the stones
            float low = skyNoise( onGround * .19 + 3.7 ) * .55 + skyNoise( onGround * .57 + 1.3 ) * .3 + skyNoise( onGround * 2.3 ) * .15, brim = 1. - skySoak.z;
            #ifdef SOAK_SOIL
                // earth drinks most of it
                brim += .11;
            #endif
            float pool = smoothstep( brim - .04, brim + .07, low * .92 + .06 ) * smoothstep( .965, .995, soakUp.y ) * open * step( .02, skySoak.z ) * bare * holds;
            diffuseColor.rgb *= 1. - damp * thirsty * mix( .2, .5, flatly );
            // water in the joints and on the stones
            roughnessFactor = mix( roughnessFactor, min( roughnessFactor, mix( .56, SOAK_SHEEN + ragged * .16, flatly * holds ) ), damp * mix( 1., open, flatly ) );
            diffuseColor.rgb *= 1. - pool * .5;
            roughnessFactor = mix( roughnessFactor, .1, pool );
            skyDull = 1. - max( pool, damp * holds * .45 );
            if ( pool > .01 ) {
                vec2 ring = skySoak.w > .01 && soakFar < 26. * metre ? skyRings( onGround ) * ( 1. - soakFar / ( 26. * metre ) ) : vec2( 0. );
                vec3 still = normalize( vec3( ring.x * .34, 1., ring.y * .34 ) + vec3( ragged * .012, 0., ragged * .01 ) );
                normal = normalize( mix( normal, ( viewMatrix * vec4( still, 0. ) ).xyz, pool ) );
            }
            if ( flatly * damp * holds > .2 && skyLamp[0].w > 0. ) {
                // lamps draw long streaks on wet stone and stand sharp in the puddles
                vec3 along = vAirRay / soakFar, aside = normalize( vec3( - along.z, 0., along.x ) + 1e-5 );
                vec3 face = normalize( vec3( ragged * .05 + ( skyNoise( onGround * 7.1 ) - .5 ) * .09 * ( 1. - pool ), 1., ( skyNoise( onGround * 6.3 + 9. ) - .5 ) * .09 * ( 1. - pool ) ) ), back = reflect( along, face ), lamps = vec3( 0. );
                for ( int i = 0; i < ${LAMPS}; i ++ ) {
                    if ( skyLamp[i].w <= 0. ) break;
                    vec3 to = skyLamp[i].xyz - soakAt;
                    float gap = length( to ), wide = .15 * metre / gap;
                    if ( to.y < 0. ) continue;
                    to /= gap;
                    vec2 off = vec2( dot( back - to, aside ), back.y - to.y ) / ( mix( vec2( .035, .2 ), vec2( .012, .02 ), pool ) + wide );
                    lamps += skyLit[i] * skyLamp[i].w * exp( - dot( off, off ) ) * step( 0., dot( back.xz, to.xz ) );
                }
                float glance = pow( 1. - max( - along.y, 0. ), 4. );
                totalEmissiveRadiance += min( lamps, vec3( 1.4 ) ) * flatly * damp * holds * mix( .1 + glance * .5, .16 + glance * .7, pool );
            }
        }
        if ( skySoak.y > .004 ) {
            float crumb = skyNoise( onGround * 5.3 ) * .6 + skyNoise( onGround * 17. ) * .4 - .5;
            // little snow lies in drifts and blown patches, much of it everywhere
            float drifts = smoothstep( 0., .34, skyNoise( onGround * .31 ) * .6 + skyNoise( onGround * 1.1 + 4. ) * .4 - .72 + skySoak.y * 1.15 );
            float lies = smoothstep( .5, .82, soakUp.y + crumb * .5 + ( skySoak.y - .6 ) * .3 ) * open * min( 1., skySoak.y * 1.5 ) * bare * mix( .22, 1., drifts );
            #ifdef CLOTH_DEPTH
                // whoever walks shakes it off his belt and his skirts: it stays on hats and shoulders
                lies *= smoothstep( 1.08, 1.2, vCloth.y );
            #endif
            #ifdef SOAK_LEAF
                // on needles and leaves it lies in clumps, more of it on the crown than below
                vec2 clump = vec2( onGround.x + onGround.y, soakAt.y / metre * 1.7 );
                lies = smoothstep( .46, .7, soakUp.y * .34 + skyNoise( clump * 1.9 ) * .5 + skyNoise( clump * 5.7 + 2. ) * .3 ) * min( 1., skySoak.y * 1.5 ) * .8;
            #endif
            diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .8, .85, .92 ), lies * .92 );
            roughnessFactor = mix( roughnessFactor, .88, lies );
            metalnessFactor *= 1. - lies;
            normal = normalize( mix( normal, nonPerturbedNormal, lies * .7 ) );
        }
    }
    #endif
`;

/** Thicker air that lies low and drifts: read where a thing stands and once more on the way to it. */
export const BANKS = /* glsl */ `
        if ( skyBank.w > .004 ) {
            vec3 bankAt = cameraPosition + vAirRay, bankOn = cameraPosition + vAirRay * .55;
            float bankLow = exp( - max( bankAt.y - skyBank.z, 0. ) * .2 / skyArea.w ), bankNear = exp( - max( bankOn.y - skyBank.z, 0. ) * .2 / skyArea.w );
            vec2 bankTo = skyBank.xy;
            float bankHere = smoothstep( .3, .72, skyNoise( ( bankAt.xz - bankTo ) * .021 / skyArea.w * 2.8 ) * .7 + skyNoise( ( bankAt.xz - bankTo * 1.4 ) * .06 / skyArea.w * 2.8 ) * .3 );
            float bankWay = smoothstep( .3, .75, skyNoise( ( bankOn.xz - bankTo ) * .024 / skyArea.w * 2.8 + 5. ) );
            airReach += skyBank.w * min( 1.6, airFar * .021 / skyArea.w * 2.8 ) * ( bankHere * bankLow * .9 + bankWay * bankNear * .7 );
        }
`;

/** Must run before the first material is drawn, together with the haze it adds to. */
export function installSoak() {
    ShaderChunk.fog_pars_fragment = ShaderChunk.fog_pars_fragment.replace('varying vec3 vAirRay;', `varying vec3 vAirRay;\n${HEAD}`);
    ShaderChunk.fog_fragment = ShaderChunk.fog_fragment.replace('float fogFactor = 1. - exp(', `${BANKS}\n        float fogFactor = 1. - exp(`);
    ShaderChunk.lights_physical_fragment = LAID + ShaderChunk.lights_physical_fragment;
    ShaderChunk.lights_fragment_end += '\n#if defined( USE_FOG ) && defined( FOG_EXP2 )\n reflectedLight.directSpecular *= skyDull;\n reflectedLight.indirectSpecular = mix( min( reflectedLight.indirectSpecular, fogColor * 1.15 ), reflectedLight.indirectSpecular, skyDull );\n#endif\n';
    Object.assign(UniformsLib.fog, skyUniforms);
    for (const { uniforms } of Object.values(ShaderLib)) if (uniforms.fogColor) Object.assign(uniforms, skyUniforms);
}
