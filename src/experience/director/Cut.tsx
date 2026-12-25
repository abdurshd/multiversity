import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { useExperience } from '../store';
import { prepareNext } from '../world/prepare';
import { cut, pictureOf, shotAt, watchLoads } from './cut';

/** Lies between the picture and the buttons. */
export function CutSheet() {
    return <div className="mv-cut" ref={(node) => { cut.sheet = node; }} aria-hidden="true">
        <canvas ref={(node) => { cut.still = node; }}/>
        <div ref={(node) => { cut.dark = node; }}/>
    </div>;
}

/** Stands among the parts of a scene; React takes its effect back while any of them is still loading. */
export function Arrived() {
    useLayoutEffect(() => {
        cut.shown = true;
        return () => { cut.shown = false; };
    }, []);
    return null;
}

const ease = (t: number) => t * t * (3 - 2 * t);
/** Longest wait for the last figures, in seconds. What is still missing then joins the open scene. */
const PATIENCE = 2.8;

const eye = new Vector3(), gaze = new Vector3(), next = new Vector3();

/**
 * Cuts from scene to scene. At the moment the story moves on, the last picture is kept as a still.
 * It melts into the new scene as soon as that stands complete; a scene that takes longer comes out of black.
 */
export function CutDirector() {
    const gl = useThree(s => s.gl);
    const advance = useThree(s => s.advance);
    const camera = useThree(s => s.camera);
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const run = useRef({ on: false, age: 0, calm: 0, dark: 0, fade: 0, span: .6, opening: false, ahead: '' });

    useEffect(() => watchLoads(), []);

    useEffect(() => {
        let fresh = false;
        const keep = (span: number, wait: boolean) => {
            const { still, sheet, dark } = cut, state = run.current;
            // several changes of the story in one breath are one cut
            if (!still || !sheet || !dark || fresh) return;
            fresh = true;
            queueMicrotask(() => { fresh = false; });
            // a cut in the middle of a cut keeps what the eye sees now
            if (!(state.on && cut.closed)) {
                try { advance(performance.now()); } catch { /* the still is then the last picture drawn */ }
                const from = gl.domElement, scale = Math.min(1, 1600 / Math.max(1, from.width));
                still.width = Math.max(1, Math.round(from.width * scale));
                still.height = Math.max(1, Math.round(from.height * scale));
                still.getContext('2d')?.drawImage(from, 0, 0, still.width, still.height);
                state.dark = 0;
            }
            Object.assign(state, { on: true, age: 0, calm: 0, fade: 0, span, opening: false });
            cut.closed = wait;
            if (wait && sheet.parentElement) sheet.parentElement.dataset.cutting = 'true';
            sheet.style.opacity = '1';
            sheet.style.visibility = 'visible';
            dark.style.opacity = String(state.dark);
        };
        return useExperience.subscribe((now, before) => {
            const to = pictureOf(now), was = pictureOf(before);
            if (!to || !was) return;
            if (to !== was) { keep(.62, true); return; }
            const beat = now.script?.beats[now.beatId];
            if (beat?.kind !== 'cinematic' || now.narrationIndex === before.narrationIndex) return;
            const shot = beat.shots[shotAt(beat, now.narrationIndex)];
            if (shot === beat.shots[shotAt(beat, before.narrationIndex)]) return;
            // a shot that begins where the last one ended is one long move; any other is a cut
            next.set(...shot.path[0]);
            const gap = next.distanceTo(eye.copy(camera.position));
            next.set(...shot.lookPath[0]).sub(eye.set(...shot.path[0])).normalize();
            const turn = next.angleTo(camera.getWorldDirection(gaze));
            if (gap < 3.5 && turn < .35) return;
            keep(.38, false);
            cut.snap = true;
        });
    }, [advance, camera, gl]);

    useFrame((_, delta) => {
        const state = run.current, { sheet, dark } = cut;
        const story = useExperience.getState();
        // while this scene plays, the next ones are fetched
        const here = pictureOf(story);
        if (!state.on) {
            if (state.ahead !== here && cut.shown && !cut.loading) { state.ahead = here; prepareNext(story); }
            return;
        }
        if (!sheet || !dark) return;
        const dt = Math.min(delta, .1);
        state.age += dt;
        state.calm = cut.shown && !cut.loading ? state.calm + 1 : 0;
        if (!state.opening) {
            if (state.age > .3) {
                state.dark = Math.min(1, state.dark + dt * 3.4);
                dark.style.opacity = state.dark.toFixed(3);
            }
            if (!cut.warm || state.calm < 3 && state.age < PATIENCE) return;
            state.opening = true;
            cut.closed = false;
            delete sheet.parentElement?.dataset.cutting;
        }
        state.fade += dt / state.span;
        if (state.fade >= 1 || reduced) {
            state.on = false;
            state.dark = 0;
            sheet.style.visibility = 'hidden';
            return;
        }
        sheet.style.opacity = (1 - ease(state.fade)).toFixed(3);
    });
    return null;
}
