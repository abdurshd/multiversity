import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DirectionalLight, Matrix4, MathUtils, Object3D, Vector3 } from 'three';
import { daylight } from './subjects';
import { sunRadius } from './air';
import { useTier } from './tier';
import { smokeLight } from './puffs';
import { sunlit } from './sight';

const forward = new Vector3(), focus = new Vector3(), side = new Vector3(), up = new Vector3(), turn = new Matrix4();
const HIGH = new Vector3(0, 1, 0), NONE = new Vector3();

/** Sunlight whose shadow map stays on what the camera is looking at, so that shadows are crisp up close. */
export function Sun({ from, colour, intensity, shadow = true, open = true }: {
    from: readonly [number, number, number]; colour: string; intensity: number; shadow?: boolean; /** False under a roof. */ open?: boolean;
}) {
    const strong = useTier(s => s.tier) === 'ultra', size = strong ? 4096 : 2048;
    const light = useRef<DirectionalLight>(null);
    const target = useMemo(() => new Object3D(), []);
    const direction = useMemo(() => new Vector3(...from).normalize(), [from]);
    useLayoutEffect(() => {
        const sun = light.current;
        if (!sun) return;
        sun.target = target;
        sunlit.lens = shadow ? sun.shadow.camera : null;
        return () => { sunlit.lens = null; };
    }, [target, size, shadow]);
    useLayoutEffect(() => {
        daylight.from.copy(direction);
        Object.assign(daylight, { colour, open });
        return () => { daylight.open = false; };
    }, [direction, colour, open]);
    useFrame(({ camera, scene }) => {
        const sun = light.current;
        if (!sun) return;
        // smoke is lit by the same sun, and by the haze around it
        direction.toArray(smokeLight.sunWay.value);
        for (const [i, k] of (['r', 'g', 'b'] as const).entries()) {
            // paler than the sun itself: a cloud scatters the light about
            smokeLight.sunTone.value[i] = (sun.color[k] * .62 + .34) * intensity * .3;
            smokeLight.skyTone.value[i] = (scene.fog?.color[k] ?? .6) * .5;
        }
        camera.getWorldDirection(forward);
        const high = Math.max(camera.position.y, 2);
        // how far away the middle of the picture touches the ground
        const reach = forward.y < -.03 ? Math.min(high / -forward.y, 170) : 90;
        const half = 42 * 1.4 ** Math.ceil(Math.log(MathUtils.clamp(reach * .95 + high * .3, 42, 190) / 42) / Math.log(1.4));
        focus.copy(camera.position).addScaledVector(forward, reach * .82);
        focus.y = 0;
        // move in whole texels, or the edges of shadows would crawl
        turn.lookAt(direction, NONE, HIGH);
        side.setFromMatrixColumn(turn, 0);
        up.setFromMatrixColumn(turn, 1);
        const texel = half * 2 / size;
        const a = focus.dot(side), b = focus.dot(up);
        focus.addScaledVector(side, Math.round(a / texel) * texel - a).addScaledVector(up, Math.round(b / texel) * texel - b);
        target.position.copy(focus);
        target.updateMatrixWorld();
        sun.position.copy(focus).addScaledVector(direction, 320);
        sunlit.from.copy(direction); sunlit.focus.copy(focus); sunlit.side.copy(side); sunlit.up.copy(up); sunlit.half = half;
        const lens = sun.shadow.camera;
        if (lens.right !== half) {
            lens.left = lens.bottom = -half;
            lens.right = lens.top = half;
            lens.updateProjectionMatrix();
            sun.shadow.radius = strong ? sunRadius(half * 2, 680) : 2.5;
        }
    }, -1);
    return <>
        <directionalLight key={size} ref={light} color={colour} intensity={intensity} castShadow={shadow} shadow-mapSize={[size, size]}
            shadow-bias={strong ? -.00014 : -.00026} shadow-normalBias={.05} shadow-camera-near={20} shadow-camera-far={700} />
        <primitive object={target} />
    </>;
}
