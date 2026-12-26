/* The last step of every picture: contact shadows, glow, light shafts, lens focus and film colour. */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { DepthOfFieldEffect, ToneMappingMode, type EffectComposer as Composer } from 'postprocessing';
import { Vector2, Vector3, type PerspectiveCamera, type Uniform } from 'three';
import { useExperience } from '../store';
import type { EnvironmentId } from '../types';
import { SunBeams } from './beams';
import { FaceLight } from './FaceLight';
import { Expose, Film } from './grade';
import { flash } from './flash';
import { filmOf, lightOf } from './light';
import { useSkyMood } from './skyMood';
import { daylight, portrait, refocus, subjects } from './subjects';
import { useVisit } from '../story/visit';
import { Contact } from './contact';
import { Enlarge } from './Enlarge';
import { fitPicture } from './pace';

const spot = new Vector3(), aim = new Vector3();

function useLens() {
    const view = useThree(s => s.camera);
    const lens = useMemo(() => new DepthOfFieldEffect(view, { focusDistance: 20, focusRange: 30, bokehScale: 0, resolutionScale: .6 }), [view]);
    useEffect(() => () => lens.dispose(), [lens]);
    useFrame(({ camera }, dt) => {
        const { phase } = useExperience.getState();
        let best = 1, distance = 0;
        if (phase === 'cinematic' || phase === 'choice' || portrait.on) for (const person of subjects) {
            person.localToWorld(spot.set(0, 3.2, 0));
            const away = spot.distanceTo(camera.position);
            if (away > 46) continue;
            aim.copy(spot).project(camera);
            const off = Math.hypot(aim.x, aim.y * .6);
            if (aim.z < 1 && off < best) { best = off; distance = away; }
        }
        const ease = refocus.now ? 1 : 1 - Math.exp(-Math.min(dt, .1) * 3.2), coc = lens.cocMaterial;
        refocus.now = false;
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

/** The soft dark where things meet. Half the size is plenty for something this soft. */
function Meeting({ fine }: { fine: boolean }) {
    const place = useThree(s => s.scene), eye = useThree(s => s.camera) as PerspectiveCamera;
    const contact = useMemo(() => new Contact(place, eye, fine ? 32 : 16), [place, eye, fine]);
    useEffect(() => () => contact.dispose(), [contact]);
    return <primitive object={contact} />;
}

function Beams() {
    return <primitive object={useBeams()} />;
}

function Lens() {
    return <primitive object={useLens()} />;
}

/** Draws everything before the last pass at the share of the size that this machine keeps up with. */
function useEnlarge() {
    const composer = useRef<Composer>(null);
    const enlarge = useMemo(() => new Enlarge(), []), full = useMemo(() => new Vector2(), []);
    useEffect(() => () => enlarge.dispose(), [enlarge]);
    useFrame(({ gl }) => {
        if (composer.current) enlarge.lead(composer.current, fitPicture(gl.getDrawingBufferSize(full).y));
    }, .9);
    return [composer, enlarge] as const;
}

/** The film a place is seen on. */
function useFilm(environment: EnvironmentId, fighting: boolean) {
    // the taxis to the Marne drive by night through a country that is otherwise seen in the sun
    const dark = useExperience(s => { const beat = s.script?.beats[s.beatId]; return beat?.kind === 'ride' && (beat.course === 'marne' || beat.course === 'argonne' || beat.course === 'delaware' || beat.course === 'flour') || beat?.kind === 'sneak'; });
    const mood = useSkyMood(s => s.mood);
    const open = useRef(1);
    const [expose, film] = useMemo(() => [new Expose(), new Film()] as const, []);
    useEffect(() => () => { expose.dispose(); film.dispose(); }, [expose, film]);
    useLayoutEffect(() => {
        const grade = filmOf(mood?.film ?? (mood?.night || dark ? 'night' : lightOf(environment).film ?? 'clear'));
        film.load(fighting ? { ...grade, contrast: (grade.contrast ?? .1) + .04 } : grade);
        open.current = grade.expose ?? 1;
    }, [film, environment, mood, fighting, dark]);
    useFrame((_, delta) => {
        flash.power *= Math.exp(-Math.min(delta, .1) * 1.7);
        (expose.uniforms.get('power') as Uniform<number>).value = open.current * (1 + flash.power);
    });
    return [expose, film] as const;
}

export function Finish({ ultra, environment, fighting, edge }: { ultra: boolean; environment: EnvironmentId; fighting: boolean; edge: number }) {
    // the composer switches the renderer's own clearing off; when a slow machine drops these effects it has to come back on
    const gl = useThree(s => s.gl);
    useEffect(() => () => { gl.autoClear = true; }, [gl]);
    const [expose, film] = useFilm(environment, fighting);
    // a talk face to face has a soft background on every card that runs these effects
    const near = !!useVisit();
    const [composer, enlarge] = useEnlarge();
    return <>
        <FaceLight />
        {/* effects that read the depth need the multisampled buffer: without it the depth is read while it is still being written to */}
        <EffectComposer ref={composer} key={ultra ? 'ultra' : near ? 'near' : 'high'} multisampling={ultra ? 4 : near ? 2 : 0} enableNormalPass={false}>
            <Meeting fine={ultra} />
            {ultra ? <Beams /> : <></>}
            {ultra || near ? <Lens /> : <></>}
            <Bloom intensity={ultra ? .46 : .38} luminanceThreshold={1.04} luminanceSmoothing={.2} mipmapBlur />
            <primitive object={expose} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <primitive object={film} />
            <Vignette offset={.24} darkness={edge} />
            <SMAA />
            <primitive object={enlarge} />
        </EffectComposer>
    </>;
}
