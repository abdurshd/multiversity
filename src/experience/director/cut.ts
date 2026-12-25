/* How one picture gives way to the next: a still of the old scene lies over the new one until everything in it has arrived. */
import { DefaultLoadingManager } from 'three';
import type { Beat } from '../types';
import type { useExperience } from '../store';
import { visitOf } from '../story/visit';

type Story = ReturnType<typeof useExperience.getState>;

export const cut = {
    /** The still picture and its black, laid over the canvas. */
    sheet: null as HTMLDivElement | null,
    still: null as HTMLCanvasElement | null,
    dark: null as HTMLDivElement | null,
    /** True while the new scene cannot be seen yet: its camera waits. */
    closed: false,
    /** The scene is mounted; false while one of its parts is still being fetched. */
    shown: false,
    /** The card knows every material of this scene: it can be shown without a halt. */
    warm: true,
    /** Figures and textures on their way. */
    loading: 0,
    /** The camera goes to the next shot at once instead of gliding there. */
    snap: false,
};

/** Counts what the loaders still have to fetch. */
export function watchLoads() {
    const { onStart, onLoad } = DefaultLoadingManager;
    DefaultLoadingManager.onStart = (...args) => { cut.loading = 1; onStart?.(...args); };
    DefaultLoadingManager.onLoad = () => { cut.loading = 0; onLoad?.(); };
    return () => { DefaultLoadingManager.onStart = onStart; DefaultLoadingManager.onLoad = onLoad; cut.loading = 0; };
}

/** Which of a scene's shots belongs to a spoken line. */
export function shotOf(shots: number, lines: number, line: number) {
    return shots > lines ? Math.round(line * (shots - 1) / Math.max(1, lines - 1)) : Math.floor(line * shots / Math.max(1, lines));
}

export const shotAt = (beat: Beat | undefined, line: number) =>
    beat?.kind === 'cinematic' ? shotOf(beat.shots.length, Math.max(1, beat.narration.length), line) : 0;

/** A name for what the player is looking at. The picture is cut whenever it changes. */
export function pictureOf(s: Story) {
    if (!s.script || s.phase === 'loading') return '';
    return [visitOf(s) ?? 'scene', s.beatId, s.battleRunKey].join('/');
}
