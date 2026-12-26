/* What still water shows: the scene drawn once more from below its surface. */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { HalfFloatType, LinearMipmapLinearFilter, NoToneMapping, PerspectiveCamera, WebGLRenderTarget, type Object3D } from 'three';
import { mirror, underside } from './reflection';
import { waters } from './sight';

/** Too small to be made out in moving water, and drawn a piece at a time: single figures, sparks, their soft shadows. */
const slight = (o: Object3D) => 'isSkinnedMesh' in o || 'isPoints' in o || 'isSprite' in o;

export function Mirror({ y }: { y: number }) {
    const size = useThree(s => s.size);
    const lens = useMemo(() => new PerspectiveCamera(), []);
    const target = useMemo(() => new WebGLRenderTarget(16, 16, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), []);
    useLayoutEffect(() => { target.setSize(Math.round(size.width * .6), Math.round(size.height * .6)); }, [target, size]);
    useEffect(() => {
        mirror.map.value = target.texture;
        return () => { mirror.map.value = null; mirror.mode.value = 0; target.dispose(); };
    }, [target]);
    useEffect(() => { waters.add(y); return () => { waters.delete(y); }; }, [y]);
    const left = useRef<{ all: Object3D[]; until: number }>({ all: [], until: 0 });
    useFrame(({ gl, scene, camera, clock }) => {
        if (!(camera instanceof PerspectiveCamera) || camera.position.y < y + .05) { mirror.mode.value = 0; return; }
        underside(camera, lens, y);
        const out = left.current;
        if (clock.elapsedTime > out.until || clock.elapsedTime < out.until - 2) {
            out.until = clock.elapsedTime + 1;
            out.all = [];
            scene.traverse(o => { if (slight(o)) out.all.push(o); });
        }
        const hidden = out.all.filter(o => o.visible);
        for (const o of hidden) o.visible = false;
        const { autoClear, toneMapping } = gl, shadows = gl.shadowMap.autoUpdate, previous = gl.getRenderTarget();
        mirror.mode.value = 2;
        gl.autoClear = true;
        gl.toneMapping = NoToneMapping;
        gl.shadowMap.autoUpdate = false;
        gl.setRenderTarget(target);
        gl.render(scene, lens);
        gl.setRenderTarget(previous);
        gl.shadowMap.autoUpdate = shadows;
        gl.toneMapping = toneMapping;
        gl.autoClear = autoClear;
        mirror.mode.value = 1;
        for (const o of hidden) o.visible = true;
    });
    return null;
}
