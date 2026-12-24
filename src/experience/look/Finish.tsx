/* The last step of every picture: contact shadows, glow, light shafts, lens focus and film colour. */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { DepthOfFieldEffect, ToneMappingMode } from 'postprocessing';
import { Vector3 } from 'three';
import { useExperience } from '../store';
import { SunBeams } from './beams';
import { daylight, subjects } from './subjects';

const spot = new Vector3(), aim = new Vector3();

function useLens() {
    const view = useThree(s => s.camera);
    const lens = useMemo(() => new DepthOfFieldEffect(view, { focusDistance: 20, focusRange: 30, bokehScale: 0, resolutionScale: .6 }), [view]);
    useEffect(() => () => lens.dispose(), [lens]);
    useFrame(({ camera }, dt) => {
        const { phase } = useExperience.getState();
        let best = 1, distance = 0;
        if (phase === 'cinematic' || phase === 'choice') for (const person of subjects) {
            person.getWorldPosition(spot);
            const away = spot.distanceTo(camera.position);
            if (away > 46) continue;
            spot.y += 2.4;
            aim.copy(spot).project(camera);
            const off = Math.hypot(aim.x, aim.y * .6);
            if (aim.z < 1 && off < best) { best = off; distance = away; }
        }
        const ease = 1 - Math.exp(-Math.min(dt, .1) * 3.2), coc = lens.cocMaterial;
        // the closer the face, the softer everything behind it
        lens.bokehScale += ((distance ? Math.min(2.6, 34 / distance) : 0) - lens.bokehScale) * ease;
        if (distance) {
            coc.focusDistance += (distance - coc.focusDistance) * ease;
            coc.focusRange += (distance * 1.5 - coc.focusRange) * ease;
        }
    });
    return lens;
}

function useBeams() {
    const beams = useMemo(() => new SunBeams(), []);
    useEffect(() => () => beams.dispose(), [beams]);
    useFrame(({ camera }) => {
        if (!daylight.open) { beams.aim(0, 0, 0); return; }
        spot.copy(daylight.from).multiplyScalar(1000).add(camera.position);
        camera.getWorldDirection(aim);
        const facing = aim.dot(spot.clone().sub(camera.position).normalize());
        spot.project(camera);
        beams.aim(spot.x * .5 + .5, spot.y * .5 + .5, Math.max(0, facing - .35) * .62, daylight.colour);
    });
    return beams;
}

function Lens() {
    return <><primitive object={useBeams()} /><primitive object={useLens()} /></>;
}

export function Finish({ ultra, tint, contrast, edge }: { ultra: boolean; tint: number; contrast: number; edge: number }) {
    // the composer switches the renderer's own clearing off; when a slow machine drops these effects it has to come back on
    const gl = useThree(s => s.gl);
    useEffect(() => () => { gl.autoClear = true; }, [gl]);
    return (
        <EffectComposer key={ultra ? 'ultra' : 'high'} multisampling={ultra ? 4 : 0} enableNormalPass={false}>
            <N8AO halfRes={!ultra} aoRadius={2.8} distanceFalloff={1.1} intensity={1.35} quality={ultra ? 'high' : 'medium'} color="#252a31" />
            {ultra ? <Lens /> : <></>}
            <Bloom intensity={ultra ? .46 : .38} luminanceThreshold={1.04} luminanceSmoothing={.2} mipmapBlur />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <HueSaturation saturation={tint} />
            <BrightnessContrast contrast={contrast} brightness={-.018} />
            <Vignette offset={.24} darkness={edge} />
            <SMAA />
        </EffectComposer>
    );
}
