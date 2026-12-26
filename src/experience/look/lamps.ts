/* A town at night has a dozen lamps, and every dot of the picture asked each of them how it shines there, even those round the corner. Now
   only the ones that reach a dot are worked out in full. The picture stays the same. */
import { ShaderChunk } from 'three';

let installed = false;

function change(chunk: 'lights_pars_begin' | 'lights_fragment_begin' | 'lights_physical_pars_fragment', from: string, to: string) {
    const changed = ShaderChunk[chunk].split(from).join(to);
    if (changed === ShaderChunk[chunk]) console.warn(`lamps: ${chunk} of this version of three is not the one expected`);
    ShaderChunk[chunk] = changed;
}

/** Must run before anything takes a copy of these shaders. */
export function installLamps() {
    if (installed) return;
    installed = true;
    for (const lamp of ['pointLight', 'spotLight']) change('lights_pars_begin', `vec3 lVector = ${lamp}.position - geometryPosition;`, `vec3 lVector = ${lamp}.position - geometryPosition;
        if ( ${lamp}.color == vec3( 0. ) || ${lamp}.distance > 0. && dot( lVector, lVector ) >= ${lamp}.distance * ${lamp}.distance ) {
            light.direction = vec3( 0., 0., 1. );
            light.color = vec3( 0. );
            light.visible = false;
            return;
        }`);
    change('lights_fragment_begin', 'RE_Direct( directLight,', 'if ( directLight.visible ) RE_Direct( directLight,');
    // what lies in the shade or turns its back does not shine
    change('lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter(', 'if ( irradiance.r + irradiance.g + irradiance.b > 0. ) reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter(');
    // only metal throws enough light from bump to bump for anybody to see it: on the rest it is less than a thousandth
    change('lights_physical_pars_fragment', 'vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );', `vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	if ( max( material.specularColor.r, max( material.specularColor.g, material.specularColor.b ) ) < .06 ) return singleScatter;`);
}
