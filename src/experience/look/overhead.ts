/* The place seen once from straight above: how high the topmost thing stands over every spot. Rain and snow end there. */
import {
    BackSide, DoubleSide, Mesh, NearestFilter, NoBlending, OrthographicCamera, PointLight, ShaderMaterial, Sprite, SpriteMaterial, Vector3, WebGLRenderTarget, Color,
    type Material, type Object3D, type Scene, type WebGLRenderer,
} from 'three';
import { layRoof, NOWHERE, ROOFS, roofs, wet } from './soak';

/** Scene units the map shows, and the heights it can tell apart. */
export const REACH = 190;
const TOP = 170, SPAN = 200;

export interface Lamp { at: Vector3; tone: Color; power: number }

let kit: { target: WebGLRenderTarget; lens: OrthographicCamera; paint: ShaderMaterial; read: Uint8Array } | null = null;
const tools = () => kit ??= (() => {
    const lens = new OrthographicCamera(-REACH / 2, REACH / 2, REACH / 2, -REACH / 2, .1, SPAN);
    lens.up.set(0, 0, -1);
    return {
        lens, read: new Uint8Array(ROOFS * ROOFS * 4),
        target: new WebGLRenderTarget(ROOFS, ROOFS, { minFilter: NearestFilter, magFilter: NearestFilter }),
        paint: new ShaderMaterial({
            side: DoubleSide, blending: NoBlending, toneMapped: false,
            vertexShader: 'varying float vHigh;\n#include <common>\n#include <batching_pars_vertex>\nvoid main() {\n#include <batching_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n vHigh = 1. + mvPosition.z / ' + SPAN.toFixed(1) + '; }',
            fragmentShader: 'varying float vHigh; void main() { float h = clamp(vHigh, 0., 1.) * 255.; gl_FragColor = vec4(floor(h) / 255., fract(h), 0., 1.); }',
        }),
    };
})();

/** Neither people, trees, glass nor smoke keep the rain off for long. */
function solid(mesh: Mesh) {
    if (!mesh.isMesh || mesh.geometry.getAttribute('crowdClip')) return false;
    const m: Material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    return m.visible && m.depthWrite && m.depthTest && m.side !== BackSide && !(m.transparent && m.opacity < .9);
}

const spot = new Vector3();

/** Draws the map round a place, and finds the lamps on the way. `eye` is the height of the lens. */
export function lookDown(gl: WebGLRenderer, scene: Scene, x: number, z: number, eye: number, metre: number, lamps: Lamp[]) {
    const { target, lens, paint, read } = tools(), hidden: Object3D[] = [];
    lamps.length = 0;
    const hide = (o: Object3D) => { o.visible = false; hidden.push(o); };
    const walk = (o: Object3D) => {
        if (!o.visible) return;
        if (o instanceof PointLight && o.intensity > .5) lamps.push({ at: o.getWorldPosition(new Vector3()), tone: o.color.clone(), power: Math.min(o.intensity, 260) });
        else if (o instanceof Sprite) {
            const { color, opacity } = o.material as SpriteMaterial, wide = o.getWorldScale(spot).x;
            // the glow round a lantern: warm or white, and no larger than a doorway
            if (wide > metre * .25 && wide < metre * 3.4 && color.r > .6 && color.g > .3 && opacity > .2) lamps.push({ at: o.getWorldPosition(new Vector3()), tone: color.clone(), power: wide * wide * opacity * 1.6 });
        }
        if (o.userData.airy || 'isPoints' in o || 'isSprite' in o || 'isLine' in o || 'isSkinnedMesh' in o || 'isMesh' in o && !solid(o as Mesh)) {
            hide(o);
            return;
        }
        o.children.forEach(walk);
    };
    scene.updateMatrixWorld();
    walk(scene);
    const { autoClear } = gl, shadows = gl.shadowMap.autoUpdate, before = gl.getRenderTarget(), { background, overrideMaterial } = scene, tone = gl.getClearColor(new Color()), alpha = gl.getClearAlpha();
    scene.background = null;
    scene.overrideMaterial = paint;
    gl.shadowMap.autoUpdate = false;
    gl.autoClear = false;
    gl.setRenderTarget(target);
    gl.setClearColor(0, 0);
    // where something hides the whole place from above, a veil of cloud or a hall of glass, the look starts below it
    let top = TOP;
    for (const from of [TOP, eye + metre * 5]) {
        lens.position.set(x, top = from, z);
        lens.lookAt(x, from - 9, z);
        lens.updateMatrixWorld();
        gl.clear();
        gl.render(scene, lens);
        gl.readRenderTargetPixels(target, 0, 0, ROOFS, ROOFS, read);
        let over = 0;
        for (let v = -40; v <= 40; v += 4) for (let u = -40; u <= 40; u += 4) if (read[((ROOFS / 2 + v) * ROOFS + ROOFS / 2 + u) * 4] / 255 * SPAN > SPAN - top + eye + metre) over++;
        if (over < 441 * .72) break;
    }
    scene.background = background;
    scene.overrideMaterial = overrideMaterial;
    gl.setClearColor(tone, alpha);
    gl.setRenderTarget(before);
    gl.shadowMap.autoUpdate = shadows;
    gl.autoClear = autoClear;
    hidden.forEach(o => { o.visible = true; });
    for (let row = 0; row < ROOFS; row++) for (let u = 0; u < ROOFS; u++) {
        const i = (row * ROOFS + u) * 4;
        layRoof((ROOFS - 1 - row) * ROOFS + u, read[i + 3] ? top - SPAN + (read[i] + read[i + 1] / 255) / 255 * SPAN : NOWHERE);
    }
    roofs.needsUpdate = true;
    wet.area[0] = x; wet.area[1] = z; wet.area[2] = 1 / REACH;
}
