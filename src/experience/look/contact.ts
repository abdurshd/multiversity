/* Contact shadows have to leave smoke, glass and decals alone, so the effect asks how thick those are at every point. It used to go
   through the whole scene six times a picture for that, and drew the shadows of the sun anew each time. */
import { Color, LinearFilter, type Material, type Mesh, type Object3D, type PerspectiveCamera, type Scene, type WebGLRenderer, type WebGLRenderTarget } from 'three';

/** The parts of N8AOPostPass that are used here. */
interface Pass {
    scene: Scene;
    camera: PerspectiveCamera;
    width: number;
    height: number;
    depthTexture: unknown;
    autoDetectTransparency: boolean;
    configuration: { transparencyAware: boolean };
    /** Transparent things that let what lies behind them be seen in the depth, and those that hide it. */
    transparencyRenderTargetDWFalse: WebGLRenderTarget;
    transparencyRenderTargetDWTrue: WebGLRenderTarget;
    depthCopyPass: { material: { uniforms: Record<string, { value: unknown }> }; render: (gl: WebGLRenderer) => void };
    renderTransparency: (gl: WebGLRenderer) => void;
    setSize: (width: number, height: number) => void;
}

const clear = new Color(0, 0, 0), before = new Color();

export function thrift(pass: Pass) {
    const thin: Object3D[] = [], solid: Object3D[] = [], rest: Object3D[] = [];
    let covers = false;
    const fit = () => {
        // half the size is plenty for something this soft
        pass.transparencyRenderTargetDWFalse.setSize(Math.max(1, pass.width >> 1), Math.max(1, pass.height >> 1));
        pass.transparencyRenderTargetDWTrue.setSize(covers ? pass.width : 1, covers ? pass.height : 1);
    };
    const resize = pass.setSize.bind(pass);
    pass.configuration.transparencyAware = true;
    pass.autoDetectTransparency = false;
    pass.transparencyRenderTargetDWFalse.texture.magFilter = LinearFilter;
    pass.setSize = (width, height) => { resize(width, height); fit(); };
    if (pass.width && pass.height) fit();

    pass.renderTransparency = gl => {
        const { scene, camera, depthCopyPass } = pass;
        thin.length = solid.length = rest.length = 0;
        scene.traverseVisible(o => {
            const material = (o as Mesh).material as Material | Material[] | undefined;
            if (!material) return;
            if (Array.isArray(material) || !material.transparent) rest.push(o); else (material.depthWrite ? solid : thin).push(o);
        });
        if (solid.length > 0 !== covers) { covers = !covers; fit(); }
        const { background, matrixWorldAutoUpdate } = scene, { autoClearDepth } = gl, shadows = gl.shadowMap.autoUpdate, alpha = gl.getClearAlpha();
        gl.getClearColor(before);
        scene.background = null;
        // everything stands where the picture has just been drawn, and so do the shadows
        scene.matrixWorldAutoUpdate = gl.shadowMap.autoUpdate = gl.autoClearDepth = false;
        gl.setClearColor(clear, 0);
        depthCopyPass.material.uniforms.depthTexture.value = pass.depthTexture;
        for (const o of rest) o.visible = false;
        for (const [target, seen, others] of [[pass.transparencyRenderTargetDWFalse, thin, solid], [pass.transparencyRenderTargetDWTrue, solid, thin]] as const) {
            gl.setRenderTarget(target);
            gl.clear(true, true, true);
            if (!seen.length) continue;
            depthCopyPass.render(gl);
            for (const o of others) o.visible = false;
            gl.render(scene, camera);
            for (const o of others) o.visible = true;
        }
        for (const o of rest) o.visible = true;
        gl.setClearColor(before, alpha);
        gl.autoClearDepth = autoClearDepth;
        gl.shadowMap.autoUpdate = shadows;
        scene.matrixWorldAutoUpdate = matrixWorldAutoUpdate;
        scene.background = background;
    };
}
