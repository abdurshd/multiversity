import type { ExperienceScript, CameraShot, Vec3 } from '../types';
import copy from '../../locales/en/experience/covid-pandemic.json';

const camera = (position: Vec3, target: Vec3) => ({ position, target });
const glide = (from: Vec3, to: Vec3, near: Vec3, far: Vec3, duration: number): CameraShot[] =>
    [{ path: [from, to], lookPath: [near, far], duration, fov: 42 }];

/** Fictional civic coordination, deliberately no battle or disease model. */
export const covidPandemicScript: ExperienceScript = {
    chapterId: 'covid-pandemic', title: copy.title, era: copy.era, startBeat: 'arrival',
    initialStats: { chaos: 0, freedom: 0, diplomacy: 0, strength: 0 },
    defaultEnding: 'partial',
    beats: {
        arrival: { kind: 'cinematic', id: 'arrival', environment: 'covid-hospital',
            shots: glide([-1, 4.8, 6.6], [7.5, 13.8, 23], [-6.25, 1.75, -4.8], [-1.15, 2.15, -2.2], 12),
            narration: Object.values(copy.beats.arrival.narration), next: 'reports' },
        reports: { kind: 'explore', id: 'reports', environment: 'covid-hospital', camera: camera([7.2, 16, 24], [-1.1, 1.75, -1.4]),
            prompt: copy.beats.reports.prompt,
            hotspots: [
                { id: 'ward', position: [-7.8, 2.25, -3.3], ...copy.beats.reports.hotspots.ward },
                { id: 'ledger', position: [6.15, 2.65, -2.5], ...copy.beats.reports.hotspots.ledger },
                { id: 'radio', position: [-3.4, 2.35, 4.8], ...copy.beats.reports.hotspots.radio },
            ] },
        manifest: { kind: 'explore', id: 'manifest', environment: 'covid-depot', camera: camera([-9.1, 15.5, 26.2], [.9, 1.4, -1.25]), prompt: copy.beats.manifest.prompt, hotspots: [] },
        loading: { kind: 'cinematic', id: 'loading', environment: 'covid-depot',
            shots: glide([-8.5, 10, 17], [-5.3, 6.65, 13.6], [1.2, 1.55, 2], [3.6, 1.72, 3.45], 7), narration: Object.values(copy.beats.loading.narration), next: 'roster' },
        roster: { kind: 'choice', id: 'roster', environment: 'covid-hospital', camera: camera([10.2, 5.95, 6.8], [6.1, 2.36, -3.65]),
            title: copy.beats.roster.title, prompt: copy.beats.roster.prompt,
            options: [
                { id: 'continuity', ...copy.beats.roster.options.continuity, flags: ['continuity'], next: 'briefing' },
                { id: 'surge', ...copy.beats.roster.options.surge, flags: ['surge', 'coverage-gap'], next: 'briefing' },
            ] },
        briefing: { kind: 'choice', id: 'briefing', environment: 'covid-briefing', camera: camera([1.35, 6.75, 17.4], [-.32, 2.5, -2.85]),
            title: copy.beats.briefing.title, prompt: copy.beats.briefing.prompt,
            options: [
                { id: 'transparent', ...copy.beats.briefing.options.transparent, flags: ['transparent'], next: 'handover' },
                { id: 'certainty', ...copy.beats.briefing.options.certainty, flags: ['overpromise'], next: 'correction' },
            ] },
        correction: { kind: 'choice', id: 'correction', environment: 'covid-briefing', camera: camera([5.85, 4.5, 7.7], [1.08, 2.22, -1.8]),
            title: copy.beats.correction.title, prompt: copy.beats.correction.prompt,
            options: [
                { id: 'correct', ...copy.beats.correction.options.correct, flags: ['corrected', 'transparent'], next: 'handover' },
                { id: 'silent', ...copy.beats.correction.options.silent, flags: ['uncorrected'], next: 'handover' },
            ] },
        handover: { kind: 'cinematic', id: 'handover', environment: 'covid-briefing',
            shots: glide([7.2, 4.3, 6.5], [5.25, 3.92, 6.25], [1.42, 2.18, -.4], [1.05, 2.12, -.42], 6), narration: Object.values(copy.beats.handover.narration), next: 'end' },
        end: { kind: 'ending', id: 'end' },
    },
    endings: [
        { id: 'trust', ...copy.endings.trust, epilogue: Object.values(copy.endings.trust.epilogue), icon: '◌', color: '#fda4af', priority: 40, requiresFlags: ['uncorrected'] },
        { id: 'gap', ...copy.endings.gap, epilogue: Object.values(copy.endings.gap.epilogue), icon: '△', color: '#fcd34d', priority: 30, requiresFlags: ['coverage-gap'] },
        { id: 'shared', ...copy.endings.shared, epilogue: Object.values(copy.endings.shared.epilogue), icon: '◎', color: '#5eead4', priority: 20, requiresFlags: ['balanced', 'continuity', 'transparent'] },
        { id: 'partial', ...copy.endings.partial, epilogue: Object.values(copy.endings.partial.epilogue), icon: '◇', color: '#93c5fd', priority: 0 },
    ],
};
