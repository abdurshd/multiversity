import type { ExperienceScript, Hotspot, Vec3 } from '../types';
import { en, type RussiaText } from '../russia/text';

function evidence(hotspot: Omit<Hotspot, 'closeUp'>, position: Vec3, target: Vec3): Hotspot {
    return { ...hotspot, closeUp: { path: [position], lookPath: [target], duration: 1 } };
}

export function makeRussianEmpireScript(t: RussiaText): ExperienceScript {
    return {
        chapterId: 'russian-empire', title: t.title, era: t.era, startBeat: 'intro',
        initialStats: { chaos: 55, freedom: 15, diplomacy: 30, strength: 55 }, defaultEnding: 'suppression',
        beats: {
            intro: { kind: 'cinematic', id: 'intro', environment: 'senate-1825', next: 'square', shots: [
                { path: [[-6.6,4.2,22.3], [-2.5,6.35,23.8]], lookPath: [[-8.3,3.45,3.8], [-5,4.5,3.6]], duration: 7, fov: 55 },
                { path: [[-2.5,6.35,23.8], [4.7,8.4,25.7]], lookPath: [[-5,4.5,3.6], [0,5.3,-4.2]], duration: 7, fov: 53 },
                { path: [[4.7,8.4,25.7], [8.5,12,30.5]], lookPath: [[0,5.3,-4.2], [-1,4.8,-4]], duration: 7, fov: 51 },
            ], narration: [{ speaker: t.historyLabel, text: t.intro1 }, { text: t.intro2 }, { text: t.intro3 }] },
            square: { kind: 'explore', id: 'square', environment: 'senate-1825', prompt: t.explore, camera: { position: [2.9,16.7,44], target: [0,5.5,-5] }, hotspots: [
                evidence({ id: 'monument', position: [-18,5,-8], label: t.square, title: t.square, description: t.squareText, icon: 'monument' }, [-24,8.55,7.8], [-17.2,4.45,-8.1]),
                evidence({ id: 'regiments', position: [0,2,0], label: t.guards, title: t.guards, description: t.guardsText, icon: 'regiments' }, [0,7.3,23.6], [0,2.35,-.9]),
                evidence({ id: 'documents', position: [1,2.8,18], label: t.papers, title: t.papers, description: t.papersText, icon: 'documents' }, [2.55,8.25,24.5], [1.05,2.38,18.8]),
                evidence({ id: 'room', position: [-19,2.9,22], label: t.room, title: t.room, description: t.roomText, icon: 'room', advancesTo: 'negotiation' }, [-20.7,6.4,36.3], [-18.7,2.15,22.6]),
            ] },
            negotiation: { kind: 'choice', id: 'negotiation', environment: 'assembly-1825', title: t.negotiationTitle, prompt: t.negotiationPrompt, camera: { position: [2,5.25,12.4], target: [0,2.15,2.4] }, options: [
                { id: 'charter', label: t.charterTitle, description: t.charterSubtitle, flags: ['russia:charter'], effects: { freedom: 35, diplomacy: 25, chaos: -15 }, next: 'charter' },
                { id: 'truce', label: t.truceTitle, description: t.truceSubtitle, flags: ['russia:truce'], effects: { diplomacy: 15, chaos: -15 }, next: 'truce' },
                { id: 'suppression', historical: true, label: t.suppressionTitle, description: t.suppressionSubtitle, flags: ['russia:suppression'], effects: { freedom: -5, chaos: 10 }, next: 'suppression' },
            ] },
            charter: { kind: 'cinematic', id: 'charter', environment: 'assembly-1825', shots: [
                { path: [[3.1,5.1,7.45], [2.05,4.67,6.08], [1.05,4.95,5.95]], lookPath: [[.2,3.0,0], [.2,2.8,.18]], duration: 8, fov: 47 },
            ], narration: [{ speaker: t.charterTitle, text: t.charterText }], next: 'ending' },
            truce: { kind: 'cinematic', id: 'truce', environment: 'senate-1825-dusk', shots: [
                { path: [[.1,12.6,48], [0,15.9,59], [-.2,18.2,70]], lookPath: [[0,3.5,-7], [0,4.4,-10]], duration: 9, fov: 51 },
            ], narration: [{ speaker: t.truceTitle, text: t.truceText }], next: 'ending' },
            suppression: { kind: 'cinematic', id: 'suppression', environment: 'senate-1825-dusk', shots: [
                { path: [[-6.8,5.1,12.6], [-9.2,5.9,8.7], [-11.8,6.1,7.8]], lookPath: [[-16,4.6,-8.7], [-16.5,4.6,-9.55]], duration: 9, fov: 51 },
            ], narration: [{ speaker: t.suppressionTitle, text: t.suppressionText }], next: 'ending' },
            ending: { kind: 'ending', id: 'ending' },
        },
        endings: [
            { id: 'charter', title: t.charterTitle, subtitle: t.charterSubtitle, icon: '📜', color: '#7bc5b3', priority: 10, requiresFlags: ['russia:charter'], epilogue: [{ text: t.charterAfter }] },
            { id: 'truce', title: t.truceTitle, subtitle: t.truceSubtitle, icon: '🕯', color: '#e0be82', priority: 10, requiresFlags: ['russia:truce'], epilogue: [{ text: t.truceAfter }] },
            { id: 'suppression', historical: true, title: t.suppressionTitle, subtitle: t.suppressionSubtitle, icon: '❄', color: '#a2b7c9', priority: 0, epilogue: [{ text: t.suppressionAfter }] },
        ],
    };
}
export const russianEmpireScript = makeRussianEmpireScript(en);
