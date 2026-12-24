/* What still water shows: the scene drawn once more from below its surface. */
import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { HalfFloatType, LinearMipmapLinearFilter, NoToneMapping, PerspectiveCamera, WebGLRenderTarget } from 'three';
import { mirror, underside } from './reflection';

export function Mirror({ y }: { y: number }) {
    const size = useThree(s => s.size);
    const lens = useMemo(() => new PerspectiveCamera(), []);
    const target = useMemo(() => new WebGLRenderTarget(16, 16, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), []);
    useLayoutEffect(() => { target.setSize(Math.round(size.width * .6), Math.round(size.height * .6)); }, [target, size]);
    useEffect(() => {
        mirror.map.value = target.texture;
        return () => { mirror.map.value = null; mirror.mode.value = 0; target.dispose(); };
    }, [target]);
    useFrame(({ gl, scene, camera }) => {
        if (!(camera instanceof PerspectiveCamera) || camera.position.y < y + .05) { mirror.mode.value = 0; return; }
        underside(camera, lens, y);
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
    });
    return null;
}
