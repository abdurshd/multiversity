/* The air of a scene, shared by every material: haze that lies low, glows towards the sun and melts into the sky,
   and sun shadows that are sharp where a thing stands and soften with the distance they fall. */
import { Color, ShaderChunk, ShaderLib, UniformsLib, Vector3, type IUniform } from 'three';
import { installLamps } from './lamps';
import { dotShare, mapFine } from './pace';
import { installSoak } from './soak';

/** Plain arrays are handed to each material by reference, so one change here reaches all of them. */
const sun = new Float32Array(4), glow = new Float32Array(3), away = new Float32Array(4);
const shared: Record<string, IUniform> = { airSun: { value: sun }, airGlow: { value: glow }, airAway: { value: away } };

const RAY = 'vAirRay = ( vec4( mvPosition.xyz, 0. ) * viewMatrix ).xyz;';

const HAZE = /* glsl */ `
#ifdef USE_FOG
    #ifdef FOG_EXP2
        float airFar = length( vAirRay );
        vec3 airWay = vAirRay / max( airFar, 1e-4 );
        float airDrop = vAirRay.y * .0115;
        // how much of the way lies in the thick air near the ground
        float airThick = clamp( exp( - max( cameraPosition.y, 0. ) * .0115 ) * ( abs( airDrop ) < .002 ? 1. : ( 1. - exp( - airDrop ) ) / airDrop ), 0., 1. );
        float airReach = fogDensity * airFar * mix( .5, 1.16, mix( .8, airThick, airSun.w ) );
        float fogFactor = 1. - exp( - airReach * airReach );
        float airSide = dot( normalize( airWay.xz + 1e-5 ), normalize( airSun.xz + 1e-5 ) ) * .5 + .5;
        float airFacing = max( dot( airWay, airSun.xyz ), 0. );
        vec3 airTone = mix( fogColor, airAway.rgb, airAway.w * ( 1. - airSide ) );
        // the near haze only scatters the blue of the sky, the far haze is the horizon itself
        airTone *= mix( vec3( .8, .92, 1.06 ), vec3( 1. ), mix( 1., fogFactor, airSun.w ) );
        airTone += airGlow * ( pow( airFacing, 6. ) * .16 + pow( airFacing, 42. ) * .3 );
        gl_FragColor.rgb = mix( gl_FragColor.rgb, airTone, fogFactor );
    #else
        gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, smoothstep( fogNear, fogFar, vFogDepth ) );
    #endif
#endif
`;

/* A wide radius marks the sun of a strong machine: there the shadow opens with the distance between it and the thing that throws it. */
const SOFT = /* glsl */ `
#elif defined( SHADOWMAP_TYPE_PCF_SOFT )

    if ( shadowRadius > 3.5 ) {
        vec3 alongX = dFdx( shadowCoord.xyz ), alongY = dFdy( shadowCoord.xyz );
        float area = alongX.x * alongY.y - alongX.y * alongY.x;
        // the lit surface leans in the picture of the sun; without this it would shade itself
        vec2 lean = abs( area ) < 1e-12 ? vec2( 0. ) : vec2( alongY.y * alongX.z - alongX.y * alongY.z, alongX.x * alongY.z - alongY.x * alongX.z ) / area;
        lean = clamp( lean, vec2( - .5 ), vec2( .5 ) );
        float open = shadowRadius * .01, turn = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) );
        float search = open * .03, found = 0., before = 0.;
        for ( int i = 0; i < 9; i ++ ) {
            float r = sqrt( ( float( i ) + .5 ) / 9. ), a = float( i ) * 2.3999632 + turn;
            vec2 off = vec2( cos( a ), sin( a ) ) * r * search;
            float depth = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + off ) );
            if ( depth < shadowCoord.z + min( dot( off, lean ), 0. ) - .00004 ) { before += depth; found += 1.; }
        }
        if ( found > 0. ) {
            float wide = clamp( ( shadowCoord.z - before / found ) * open, 1.1 / shadowMapSize.x, search );
            float sum = 0.;
            for ( int i = 0; i < 18; i ++ ) {
                float r = sqrt( ( float( i ) + .5 ) / 18. ), a = float( i ) * 2.3999632 + turn;
                vec2 off = vec2( cos( a ), sin( a ) ) * r * wide;
                sum += texture2DCompare( shadowMap, shadowCoord.xy + off, shadowCoord.z + min( dot( off, lean ), 0. ) );
            }
            shadow = sum / 18.;
        }
    } else {
`;

/* On other machines the card itself compares the depths of the sun, four by four with one read each: the same soft edge from four reads
   instead of sixteen. Such a map can only be compared, not read, which the shadow above needs. See `shadeMap` in Sun.tsx. */
const COMPARED = /* glsl */ `
#ifdef SHADOWMAP_TYPE_PCF
    float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
        vec3 at = shadowCoord.xyz / shadowCoord.w;
        at.z += shadowBias;
        if ( any( greaterThan( abs( at.xy - .5 ), vec2( .5 ) ) ) || at.z > 1. ) return 1.;
        vec2 texel = 1. / shadowMapSize, f = fract( at.xy * shadowMapSize + .5 ), mid = at.xy - f * texel;
        vec2 less = 2. - f, more = 1. + f, low = mid + ( 1. / less - 1. ) * texel, high = mid + ( f / more + 1. ) * texel;
        float lit = less.x * less.y * textureLod( shadowMap, vec3( low, at.z ), 0. ) + more.x * less.y * textureLod( shadowMap, vec3( high.x, low.y, at.z ), 0. )
            + less.x * more.y * textureLod( shadowMap, vec3( low.x, high.y, at.z ), 0. ) + more.x * more.y * textureLod( shadowMap, vec3( high, at.z ), 0. );
        return mix( 1., lit / 9., shadowIntensity );
    }
#endif
`;

function softenShadows() {
    const hard = '#if defined( SHADOWMAP_TYPE_PCF )', soft = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', maps = 'uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];';
    const chunk = ShaderChunk.shadowmap_pars_fragment, from = chunk.indexOf(hard), at = chunk.indexOf(soft), end = chunk.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', at);
    if (from < 0 || at < from || end < at) return;
    const even = chunk.slice(at + soft.length, end);
    ShaderChunk.shadowmap_pars_fragment = `${chunk.slice(0, from)}${hard}${even}${SOFT}${even}}\n\n\t\t${chunk.slice(end)}`
        .replace(maps, `#ifdef SHADOWMAP_TYPE_PCF\n\t\tuniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n\t\t#else\n\t\t${maps}\n\t\t#endif`)
        .replace('float getShadow(', `${COMPARED}\n\tfloat getShadow(`);
}

let installed = false;

/** Must run before the first material is drawn. */
export function installAir() {
    if (installed) return;
    installed = true;
    installLamps();
    ShaderChunk.fog_pars_vertex = ShaderChunk.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vAirRay;');
    ShaderChunk.fog_vertex = ShaderChunk.fog_vertex.replace('vFogDepth = - mvPosition.z;', `vFogDepth = - mvPosition.z;\n\t${RAY}`);
    ShaderChunk.fog_pars_fragment = ShaderChunk.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vAirRay;\n\tuniform vec4 airSun;\n\tuniform vec3 airGlow;\n\tuniform vec4 airAway;');
    ShaderChunk.fog_fragment = HAZE;
    softenShadows();
    // whatever turns its back on the sun is dark without asking the shadow map. Skin and hair let some light through
    ShaderChunk.lights_fragment_begin = ShaderChunk.lights_fragment_begin.replace('( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', `( receiveShadow && ( directionalLightShadow.shadowRadius > 3.5 || dot( geometryNormal, directLight.direction ) > 0.
        #ifdef OF_FLESH
            || fleshShare + hairShare + thinShare > .01
        #endif
        ) ) ? getShadow( directionalShadowMap[ i ]`);
    Object.assign(UniformsLib.fog, shared);
    for (const { uniforms } of Object.values(ShaderLib)) if (uniforms.fogColor) Object.assign(uniforms, shared);
    ShaderLib.points.vertexShader = ShaderLib.points.vertexShader.replace('uniform float size;', 'uniform float size;\nuniform vec2 dotShare;').replace('gl_PointSize = size;', 'gl_PointSize = size * dotShare.x;');
    ShaderLib.points.uniforms.dotShare = { value: dotShare };
    ShaderChunk.map_pars_fragment = ShaderChunk.map_pars_fragment.replace('uniform sampler2D map;', 'uniform sampler2D map;\n\tuniform vec2 mapFine;');
    ShaderChunk.map_fragment = ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, mapFine.x )');
    for (const { uniforms } of Object.values(ShaderLib)) if (uniforms.map) uniforms.mapFine = { value: mapFine };
    installSoak();
}

const from = new Vector3(), tint = new Color();

/** Tells the haze where the sun stands. `share` is the part of its glow that the clouds let through. */
export function setAir(sunAt: readonly [number, number, number], colour: string, share: number, opposite: Color, dusk: number) {
    from.set(...sunAt).normalize().toArray(sun);
    sun[3] = 1;
    tint.set(colour).multiplyScalar(share).toArray(glow);
    opposite.toArray(away);
    away[3] = dusk;
}

/** Penumbra of the sun for a shadow map that shows `width` units, `deep` units long. */
export const sunRadius = (width: number, deep: number) => 100 * deep * .034 / width;
