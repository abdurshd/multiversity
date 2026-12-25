/* Readies a new picture out of sight. Its materials are compiled on the card's own threads and its textures handed over a few at
   a time, while the still of the last scene lies on top, so that the new one does not start with a frozen picture. */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Texture, WebGLRenderTarget, type Material, type Mesh, type Object3D, type WebGLProgram } from 'three';
import { cut, pictureOf } from '../director/cut';
import { useExperience } from '../store';

/** Seconds a picture waits for figures that are still on their way, and the longest it is held back at all. */
const COMPANY = 2.8, PATIENCE = 4.5;
/** Milliseconds of each frame given to textures. */
const SHARE = 7;

function texturesOf(scene: Object3D) {
    const found = new Set<Texture>();
    scene.traverseVisible(o => {
        const held = (o as Mesh).material as Material | Material[] | undefined;
        if (!held || !o.layers.mask) return;
        for (const material of Array.isArray(held) ? held : [held]) for (const value of Object.values(material)) {
            if (value instanceof Texture && value.version > 0 && !value.isRenderTargetTexture) found.add(value);
        }
    });
    return [...found];
}

/** `composed`: the scene is drawn into a picture that is finished later, and its programs differ from those for the screen. */
export function Warm({ composed }: { composed: boolean }) {
    const gl = useThree(s => s.gl), scene = useThree(s => s.scene), camera = useThree(s => s.camera);
    const sheet = useMemo(() => new WebGLRenderTarget(4, 4), []);
    const run = useMemo(() => ({ here: '', age: 0, calm: 0, round: 0, stage: 'done' as 'wait' | 'compile' | 'upload' | 'done', asked: [] as Material[], textures: [] as Texture[] }), []);
    useEffect(() => () => { sheet.dispose(); cut.warm = scene.visible = true; }, [scene, sheet]);

    // whatever moves or joins the parts finds them visible; they are hidden just before the picture is drawn
    useFrame(() => { scene.visible = true; }, -10);
    useFrame((_, delta) => {
        const here = pictureOf(useExperience.getState());
        // the last scene is drawn once more for the still before the sheet closes over it
        if (here !== run.here && (cut.closed || !run.here)) Object.assign(run, { here, age: 0, calm: 0, round: 0, stage: 'wait', asked: [], textures: [] });
        if (run.stage === 'done') { cut.warm = true; return; }
        run.age += Math.min(delta, .1);
        if (run.stage === 'wait') {
            run.calm = cut.shown && !cut.loading ? run.calm + 1 : 0;
            if (run.calm >= 2 || cut.shown && run.age > COMPANY) {
                const before = gl.getRenderTarget();
                if (composed) gl.setRenderTarget(sheet);
                run.asked = [...gl.compile(scene, camera)];
                gl.setRenderTarget(before);
                run.stage = 'compile';
            }
        } else if (run.stage === 'compile') {
            run.asked = run.asked.filter(material => {
                const { currentProgram } = gl.properties.get(material) as { currentProgram?: WebGLProgram & { isReady(): boolean } };
                return currentProgram && !currentProgram.isReady();
            });
            if (!run.asked.length) {
                run.textures = texturesOf(scene);
                run.stage = 'upload';
            }
        } else {
            const end = performance.now() + SHARE;
            do {
                const texture = run.textures.pop();
                if (texture) gl.initTexture(texture);
            } while (run.textures.length && performance.now() < end);
            // what was joined or arrived meanwhile gets a second round
            if (!run.textures.length) run.stage = run.round++ ? 'done' : 'wait';
        }
        if (run.age > PATIENCE) run.stage = 'done';
        scene.visible = cut.warm = run.stage === 'done';
    }, .6);
    return null;
}

/** Draws the scene straight to the screen, where nothing finishes the picture. */
export function Draw() {
    useFrame(({ gl, scene, camera }) => gl.render(scene, camera), 1);
    return null;
}
