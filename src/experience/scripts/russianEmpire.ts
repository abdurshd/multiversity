/* The Decembrist revolt, 13 December 1825 to the winter of 1828. The talks in the hut are fiction, and so is the
   courier. Every road leads south: a troika to Vasilkov, where a second regiment waits for news. If the square was lost,
   the story goes on the way it did: the Tsar's questions, five names, Irkutsk and Siberia. If the Tsar gave his word,
   the question is what a promise given under guns is worth. */
import type { Beat, CameraShot, ChoiceBeat, CinematicBeat, Deed, ExperienceScript, ExploreBeat, Hotspot, NarrationLine, RideBeat, Vec3 } from '../types';
import { en, type RussiaText } from '../russia/text';

function evidence(hotspot: Omit<Hotspot, 'closeUp'>, position: Vec3, target: Vec3): Hotspot {
    return { ...hotspot, closeUp: { path: [position], lookPath: [target], duration: 1 } };
}
const shot = (path: Vec3[], lookPath: Vec3[], fov = 46, duration = 8): CameraShot => ({ path, lookPath, duration, fov });

/** The regiment at eleven in the morning: one man's face, then the whole square of soldiers. */
const ranks = [
    shot([[-6.4, 3.4, 15.4], [-7, 3.4, 14.8]], [[-12.2, 2.7, 10.6], [-12.4, 2.7, 10.2]], 38),
    shot([[2.6, 6.8, 18.6], [-.6, 7.6, 20.4]], [[-15.6, 2.6, 3], [-15.6, 3, 2]], 48),
];

/** `lost`: the square in the capital was cleared. `kept`: the Tsar has promised something. */
type News = 'lost' | 'kept';

/** The winter road, the regiment at Vasilkov and what became of it, once for each kind of news. */
function south(t: RussiaText, news: News, say: (text: string, speaker?: string) => NarrationLine): Beat[] {
    const id = (name: string) => news === 'lost' ? name : `${name}-kept`, lost = news === 'lost', after = lost ? 'january' : 'promise';
    const deeds: Deed[] = [
        { id: 'sheets', at: [3.7, .1, -9.4], verb: t.sheetsVerb, carry: { thing: 'telegram', to: [13.2, .1, -6.4], verb: t.sheetsGive }, flag: 'russia:sheets', reply: t.sheetsReply, name: t.soldierName },
        { id: 'loaves', at: [-15.6, .1, 9.4], verb: t.loavesVerb, carry: { thing: 'loaf', to: [21.6, .1, 15.4], verb: t.loavesGive }, flag: 'russia:bread', reply: t.loavesReply, name: t.sentryName },
        { id: 'horse', at: [6.4, .1, 24.4], verb: t.horseVerb, hold: 2.4, flag: 'russia:horse', reply: t.horseReply, name: t.coachman },
    ];
    const ride: RideBeat = {
        kind: 'ride', id: id('ride-south'), environment: 'vasilkov-1825', course: 'troika', place: { title: t.ridePlace, subtitle: t.rideDate }, prompt: t.ridePrompt,
        calls: [{ ...say(t.ride1, t.coachman), at: .06 }, { ...say(t.ride2, t.coachman), at: .36 }, { ...say(t.ride3, t.coachman), at: .6 }, { ...say(t.ride4, t.coachman), at: .86 }],
        arrivals: { early: { flag: 'russia:first', narration: [say(t.first1)] }, late: { flag: 'russia:second', narration: [say(t.second1)] } }, next: id('vasilkov'),
    };
    const arrival: CinematicBeat = {
        kind: 'cinematic', id: id('vasilkov'), environment: 'vasilkov-1825', place: { title: t.vasPlace, subtitle: t.vasDate }, next: id('vasilkov-square'), shots: [
            shot([[19, 9.4, 33], [12.6, 7.4, 28]], [[-3, 6.4, -16], [-2, 5.4, -16]], 50),
            shot([[-3.8, 3.5, -3.4], [-3, 3.4, -4]], [[1, 2.8, -11.6], [1, 2.8, -11.6]], 34),
            shot([[-9, 3, -2], [-8.4, 3.2, -1.2]], [[-17, 2.7, -7], [-17, 2.7, -9]], 40),
            shot([[9.6, 3.2, -1.6], [9, 3.2, -1.9]], [[5.4, 2.7, -7.6], [5.4, 2.7, -7.6]], 34),
        ], narration: [say(t.vas1), say(t.vas2, t.priest), say(t.vas3), say(lost ? t.vasLost : t.vasKept)],
    };
    const square: ExploreBeat = {
        kind: 'explore', id: id('vasilkov-square'), environment: 'vasilkov-1825', prompt: t.vasPrompt, camera: { position: [6, 13, 38], target: [0, 4, -8] }, deeds,
        murmurs: [
            { id: 'soldier', kind: 'guard-1825', at: [14.4, .1, 3.4], facing: -1.2, clip: 'wait', tint: '#4f5f52', line: t.murmurSoldier },
            { id: 'woman', kind: 'headscarf-woman', at: [-21.4, .1, 1.6], facing: 1.4, clip: 'look', tint: '#7a4038', line: t.murmurWoman },
            { id: 'elder', kind: 'muzhik-2', at: [-4.6, .1, 18.2], facing: 2.5, clip: 'wait', tint: '#5f5242', line: t.murmurElder },
        ],
        hotspots: [
            evidence({ id: 'priest', person: 'priest-1825', position: [-.6, 1, -9.2], label: t.priestLabel, title: t.priestTitle, description: t.priestText, icon: '✝️' }, [-3.8, 3.5, -3.4], [1, 2.8, -11.6]),
            evidence({ id: 'ranks', person: 'guard-1825', position: [-12.4, 1, -4.4], label: t.ranksLabel, title: t.ranksTitle, description: t.ranksText, icon: '🎖️' }, [-9, 3, -2], [-17, 2.7, -7]),
            evidence({ id: 'ippolit', person: 'officer-1825-bare', position: [11.4, 1, 10.4], label: t.ippolitLabel, title: t.ippolitTitle, description: t.ippolitText, icon: '🗡️' }, [8, 3.2, 14], [12.6, 2.6, 9]),
            evidence({ id: 'bread', person: 'headscarf-woman', position: [-13.2, 1, 12.6], label: t.breadLabel, title: t.breadTitle, description: t.breadText, icon: '🍞' }, [-10, 3.2, 16], [-14.6, 2.4, 11]),
            evidence({ id: 'sergei', person: 'muravyov', position: [6.6, 1, -5.6], label: t.sergeiLabel, title: t.sergeiTitle, description: t.sergeiText, icon: '🕯️', deed: true, advancesTo: id('south-choice') }, [9.6, 3.2, -1.6], [5.4, 2.7, -7.6]),
        ],
    };
    const choice: ChoiceBeat = {
        kind: 'choice', id: id('south-choice'), environment: 'vasilkov-1825', title: t.southTitle, prompt: t.southPrompt, camera: { position: [10.6, 4, .8], target: [3.6, 3, -9.6] }, options: [
            { id: 'kiev', icon: '🏰', label: t.kievLabel, description: t.kievText, flags: ['russia:kiev'], effects: { chaos: 10, strength: 10 }, next: id('kiev-road') },
            { id: 'villages', historical: true, icon: '🥁', label: t.villagesLabel, description: t.villagesText, flags: ['russia:villages'], effects: { chaos: 5 }, next: id('field') },
            { id: 'quarters', icon: '🚪', label: t.quartersLabel, description: t.quartersText, flags: ['russia:quarters'], effects: { chaos: -20, strength: -10 }, next: id('quarters') },
        ],
    };
    const field: CinematicBeat = {
        kind: 'cinematic', id: id('field'), environment: 'ustymivka-1826', place: { title: t.fieldPlace, subtitle: t.fieldDate }, next: after, shots: [
            shot([[-22, 7.6, 16], [-18, 6.6, 13]], [[6, 3, -22], [8, 3, -26]], 48),
            shot([[4.8, 3.3, -9.6], [4.2, 3.3, -9.2]], [[-.4, 2.8, -3.4], [-.4, 2.8, -3.4]], 36),
            lost ? shot([[-7.4, 3.4, 6], [-7, 3.6, 7]], [[3, 2.6, -30], [3, 2.4, -30]], 42) : shot([[1.2, 3.9, -39.4], [1.1, 3.7, -37]], [[.6, 2.2, -18], [.8, 2.2, -18]], 40),
            ...(lost ? [shot([[12, 6.6, 6], [15, 8.4, 9]], [[-6, 1.6, -4], [-8, 2, -4]], 48)] : []),
        ], narration: lost ? [say(t.field1), say(t.field2, t.muravyov), say(t.field3), say(t.field4)] : [say(t.fieldKept1), say(t.field2, t.muravyov), say(t.fieldKept3)],
    };
    const kiev: CinematicBeat = {
        kind: 'cinematic', id: id('kiev-road'), environment: 'ustymivka-1826', place: { title: t.kievPlace, subtitle: t.kievDate }, next: after, shots: [
            shot([[-13, 5.4, 15], [-10.6, 5.6, 12]], [[8, 11, -60], [6, 11, -60]], 46),
            shot([[-4.6, 3, -20], [-3.6, 3.2, -22]], [[3.4, 8.4, -44], [3.4, 8.4, -44]], 42),
            ...(lost ? [shot([[5.4, 3.4, -7.4], [4.8, 3.4, -7]], [[-1, 2.8, -2.6], [-1, 2.8, -2.6]], 38)] : []),
        ], narration: lost ? [say(t.kiev1), say(t.kiev2), say(t.kiev3)] : [say(t.kievKept1), say(t.kievKept2)],
    };
    const home: CinematicBeat = {
        kind: 'cinematic', id: id('quarters'), environment: 'vasilkov-1825', next: after, shots: [
            shot([[-16, 6.6, 27], [-13, 7, 29]], [[4, 3, -8], [5, 3, -8]], 48),
            shot([[9.6, 3.2, -1.6], [9, 3.2, -1.9]], [[5.4, 2.7, -7.6], [5.4, 2.7, -7.6]], 32),
            ...(lost ? [shot([[1.6, 3.8, 3], [2.4, 3.6, 2]], [[5, 2.4, -8], [5, 2.4, -8]], 44)] : []),
        ], narration: lost ? [say(t.quarters1), say(t.quarters2, t.muravyov), say(t.quarters3)] : [say(t.quarters1), say(t.quartersKept2, t.muravyov)],
    };
    return [ride, arrival, square, choice, field, kiev, home];
}

export function makeRussianEmpireScript(t: RussiaText): ExperienceScript {
    const say = (text: string, speaker = t.chronicle): NarrationLine => ({ speaker, text });
    const beatsOf = (list: Beat[]): Record<string, Beat> => Object.fromEntries(list.map(beat => [beat.id, beat]));
    const lostSouth = [{ text: t.memCaucasus, when: 'russia:kiev' }, { text: t.memCaucasus, when: 'russia:villages' }, { text: t.memQuarters, when: 'russia:quarters' }];
    const keptSouth = [{ text: t.memAloud, when: 'russia:aloud' }, { text: t.memTrust, when: 'russia:trusted' }, { text: t.memKiev, when: 'russia:kiev' }, { text: t.memGuns, when: 'russia:villages' }, { text: t.memSermon, when: 'russia:quarters' }];
    const papers = [{ text: t.memHidden, when: 'russia:hidden' }, { text: t.memBurned, when: 'russia:burned' }];
    const told = [{ text: t.named, when: 'russia:named' }, { text: t.silent, when: 'russia:silent' }, { text: t.spoke, when: 'russia:spoke' }];
    return {
        chapterId: 'russian-empire', title: t.title, era: t.era, startBeat: 'eve',
        initialStats: { chaos: 55, freedom: 15, diplomacy: 30, strength: 55 }, defaultEnding: 'suppression',
        beats: {
            // ── The night before ───────────────────────────────────────────
            eve: { kind: 'cinematic', id: 'eve', environment: 'assembly-1825', place: { title: t.evePlace, subtitle: t.eveDate }, next: 'note-choice', shots: [
                shot([[-8.6, 6.6, 11.6], [-6.2, 6.1, 10]], [[.4, 3.7, -1.6], [.4, 3.7, -1.8]], 44),
                shot([[4.2, 5.3, 4.4], [3.5, 5.2, 4]], [[-1.2, 4.7, -2.6], [-1.2, 4.7, -2.6]], 36),
                shot([[-4.6, 5.2, 4.2], [-3.8, 5.2, 4.1]], [[3.2, 4.4, -2.4], [3.4, 4.4, -2.4]], 36),
                shot([[8.4, 7.4, 9.6], [7.2, 6.9, 10.6]], [[-1.4, 3.3, -.6], [-1.2, 3.3, -.8]], 46),
            ], narration: [say(t.eve1), say(t.eve2, t.ryleyev), say(t.eve3, t.trubetskoy), say(t.eve4)] },
            'note-choice': { kind: 'choice', id: 'note-choice', environment: 'assembly-1825', title: t.noteTitle, prompt: t.notePrompt, camera: { position: [-3.2, 6.2, 12], target: [.4, 3.5, -.6] }, options: [
                { id: 'oath', historical: true, icon: '✝️', label: t.oathLabel, description: t.oathText, flags: ['russia:oath'], effects: { strength: 5 }, next: 'oath-scene' },
                { id: 'truth', icon: '📜', label: t.truthLabel, description: t.truthText, flags: ['russia:told'], effects: { freedom: 10, chaos: 5 }, next: 'truth-scene' },
            ] },
            'oath-scene': { kind: 'cinematic', id: 'oath-scene', environment: 'senate-1825', place: { title: t.morningPlace, subtitle: t.morningDate }, next: 'intro', shots: ranks,
                narration: [say(t.oathScene1, t.sergeant), say(t.oathScene2)] },
            'truth-scene': { kind: 'cinematic', id: 'truth-scene', environment: 'senate-1825', place: { title: t.morningPlace, subtitle: t.morningDate }, next: 'intro', shots: ranks,
                narration: [say(t.truthScene1, t.sergeant), say(t.truthScene2)] },

            // ── The square and the talks ───────────────────────────────────
            intro: { kind: 'cinematic', id: 'intro', environment: 'senate-1825', next: 'square', shots: [
                { path: [[-6.6,4.2,22.3], [-2.5,6.35,23.8]], lookPath: [[-8.3,3.45,3.8], [-5,4.5,3.6]], duration: 7, fov: 55 },
                { path: [[-2.5,6.35,23.8], [4.7,8.4,25.7]], lookPath: [[-5,4.5,3.6], [0,5.3,-4.2]], duration: 7, fov: 53 },
                { path: [[4.7,8.4,25.7], [8.5,12,30.5]], lookPath: [[0,5.3,-4.2], [-1,4.8,-4]], duration: 7, fov: 51 },
            ], narration: [{ speaker: t.historyLabel, text: t.intro1 }, { text: t.intro2 }, { text: t.intro3 }] },
            square: { kind: 'explore', id: 'square', environment: 'senate-1825', prompt: t.explore, camera: { position: [2.9,16.7,44], target: [0,5.5,-5] }, hotspots: [
                evidence({ id: 'monument', position: [-18,5,-8], label: t.square, title: t.square, description: t.squareText, icon: '🗿' }, [-24,8.55,7.8], [-17.2,4.45,-8.1]),
                evidence({ id: 'regiments', position: [0,2,0], label: t.guards, title: t.guards, description: t.guardsText, icon: '⚔️' }, [0,7.3,23.6], [0,2.35,-.9]),
                evidence({ id: 'documents', position: [1,2.8,18], label: t.papers, title: t.papers, description: t.papersText, icon: '📜' }, [2.55,8.25,24.5], [1.05,2.38,18.8]),
                evidence({ id: 'room', position: [-19,2.9,22], label: t.room, title: t.room, description: t.roomText, icon: '🕯️', advancesTo: 'negotiation' }, [-20.7,6.4,36.3], [-18.7,2.15,22.6]),
            ] },
            negotiation: { kind: 'choice', id: 'negotiation', environment: 'assembly-1825', title: t.negotiationTitle, prompt: t.negotiationPrompt, camera: { position: [2,6.4,12.4], target: [0,3.3,-.4] }, options: [
                { id: 'charter', label: t.charterTitle, description: t.charterSubtitle, flags: ['russia:charter'], effects: { freedom: 35, diplomacy: 25, chaos: -15 }, next: 'charter' },
                { id: 'truce', label: t.truceTitle, description: t.truceSubtitle, flags: ['russia:truce'], effects: { diplomacy: 15, chaos: -15 }, next: 'truce' },
                { id: 'suppression', historical: true, label: t.suppressionTitle, description: t.suppressionSubtitle, flags: ['russia:suppression'], effects: { freedom: -5, chaos: 10 }, next: 'general' },
            ] },
            charter: { kind: 'cinematic', id: 'charter', environment: 'assembly-1825', shots: [
                { path: [[4.4,6.4,7.4], [3,5.9,6.2], [1.8,5.9,5.9]], lookPath: [[.2,3.6,-1.2], [.2,3.5,-1.2]], duration: 8, fov: 45 },
            ], narration: [{ speaker: t.charterTitle, text: t.charterText }], next: 'kept-word' },
            truce: { kind: 'cinematic', id: 'truce', environment: 'senate-1825-dusk', shots: [
                { path: [[.1,12.6,48], [0,15.9,59], [-.2,18.2,70]], lookPath: [[0,3.5,-7], [0,4.4,-10]], duration: 9, fov: 51 },
            ], narration: [{ speaker: t.truceTitle, text: t.truceText }], next: 'kept-word' },

            // ── The general ────────────────────────────────────────────────
            general: { kind: 'cinematic', id: 'general', environment: 'senate-1825', place: { title: t.morningPlace, subtitle: t.noonDate }, next: 'pistol-choice', shots: [
                shot([[2.4, 5.4, 16], [.6, 5.6, 14]], [[-17, 5.4, -6], [-18, 6.2, -8]], 50),
                shot([[3.2, 2.6, 9.6], [2.4, 2.8, 9]], [[-1.6, 3.6, 3], [-1.6, 3.7, 3]], 44),
                shot([[-4.8, 3.6, 5.8], [-4.4, 3.7, 5.6]], [[-1.4, 3.9, 3], [-1.4, 3.9, 3]], 40),
                shot([[-3.4, 3.5, 12], [-3.8, 3.4, 11.6]], [[-7.2, 2.9, 8.2], [-7.2, 2.9, 8.2]], 34),
            ], narration: [say(t.general1), say(t.general2), say(t.general3, t.miloradovich), say(t.general4)] },
            'pistol-choice': { kind: 'choice', id: 'pistol-choice', environment: 'senate-1825', title: t.pistolTitle, prompt: t.pistolPrompt, camera: { position: [.6, 4.6, 14.4], target: [-4, 3, 4.4] }, options: [
                { id: 'stay', historical: true, icon: '✉️', label: t.stayLabel, description: t.stayText, flags: ['russia:stood-by'], effects: { chaos: 10 }, next: 'general-shot' },
                { id: 'strike', icon: '✋', label: t.strikeLabel, description: t.strikeText, flags: ['russia:general-lives'], effects: { diplomacy: 15, chaos: -5 }, next: 'general-lives' },
            ] },
            'general-shot': { kind: 'cinematic', id: 'general-shot', environment: 'senate-1825', next: 'waiting', shots: [
                shot([[-4.6, 2.5, 10.6], [-3.4, 2.7, 11.2]], [[1.2, 2.5, 3], [5, 2.6, 1.6]], 46),
                shot([[2.6, 4.4, 8.6], [2.2, 4, 8]], [[-1.6, 1.4, 3], [-1.6, 1.4, 3]], 40),
                shot([[2.8, 3.8, 12.4], [2, 3.8, 12]], [[-5, 3.2, 3.6], [-5, 3.2, 3.4]], 44),
            ], narration: [say(t.shot1), say(t.shot2), say(t.shot3)] },
            'general-lives': { kind: 'cinematic', id: 'general-lives', environment: 'senate-1825', next: 'waiting', shots: [
                shot([[-2.4, 3, 12], [-3, 3.4, 13]], [[-9, 7.2, 1], [-12, 9, -4]], 52),
                shot([[-4.8, 3.6, 5.8], [-4.4, 3.7, 5.6]], [[-1.4, 3.9, 3], [-1.4, 3.9, 3]], 40),
            ], narration: [say(t.lives1), say(t.lives2, t.miloradovich)] },

            // ── The cold hours ─────────────────────────────────────────────
            waiting: { kind: 'explore', id: 'waiting', environment: 'senate-1825-dusk', place: { title: t.morningPlace, subtitle: t.waitDate }, prompt: t.waitPrompt, camera: { position: [2.9, 16.7, 44], target: [0, 5.5, -5] }, hotspots: [
                evidence({ id: 'space', position: [-8, 3, -4], label: t.spaceLabel, title: t.spaceTitle, description: t.spaceText, icon: '🪑' }, [-1, 5.6, 8], [-9.4, 2.6, -2]),
                evidence({ id: 'roofs', position: [33, 9, 14], label: t.roofsLabel, title: t.roofsTitle, description: t.roofsText, icon: '🏗️' }, [16, 7, 27], [34, 7, 12]),
                evidence({ id: 'guns', position: [8, 3, -2], label: t.gunsLabel, title: t.gunsTitle, description: t.gunsText, icon: '💣' }, [1.6, 5, 7.6], [8.6, 2, .4]),
                evidence({ id: 'drummer', person: true, position: [-7.4, 2.6, 12], label: t.boyLabel, title: t.boyTitle, description: t.boyText, icon: '🥁' }, [-3.4, 4.2, 17.6], [-8, 2.2, 11.6]),
                evidence({ id: 'officers', person: true, position: [-10, 3, 14], label: t.officersLabel, title: t.officersTitle, description: t.officersText2, icon: '🕓', advancesTo: 'dusk-choice' }, [-6, 5, 21], [-12, 2.4, 13]),
            ] },
            'dusk-choice': { kind: 'choice', id: 'dusk-choice', environment: 'senate-1825-dusk', title: t.duskTitle, prompt: t.duskPrompt, camera: { position: [-1.2, 5.2, 21.4], target: [-7.4, 3.4, 5] }, options: [
                { id: 'wait', historical: true, icon: '🕯️', label: t.waitLabel, description: t.waitText, flags: ['russia:waited'], effects: { chaos: 10 }, next: 'guns' },
                { id: 'crowd', icon: '🤝', label: t.crowdLabel, description: t.crowdText, flags: ['russia:crowd'], effects: { freedom: 20, chaos: 15 }, next: 'dark' },
                { id: 'march', icon: '🥁', label: t.marchLabel, description: t.marchText, flags: ['russia:marched'], effects: { chaos: -20, strength: -5 }, next: 'march-back' },
            ] },
            guns: { kind: 'cinematic', id: 'guns', environment: 'senate-1825-dusk', place: { title: t.morningPlace, subtitle: t.duskDate }, next: 'suppression', shots: [
                shot([[13.4, 4.2, 11.4], [12.6, 4.4, 10.8]], [[5, 2.7, 1], [4, 2.8, 1]], 46),
                shot([[4.4, 3.2, 7.4], [4.2, 3.2, 7]], [[9.2, 2.7, 2.4], [9.3, 2.7, 2.4]], 36),
                shot([[1.6, 3, 9.6], [.4, 3.4, 10.6]], [[7.6, 2.2, 1.2], [7, 2.2, .8]], 46),
                shot([[-7, 7.4, -19], [-4, 9.4, -21]], [[2, .6, -48], [4, .6, -50]], 50),
            ], narration: [say(t.guns1), say(t.guns2, t.gunner), say(t.guns3), say(t.guns4)] },
            dark: { kind: 'cinematic', id: 'dark', environment: 'senate-1825-dusk', place: { title: t.morningPlace, subtitle: t.duskDate }, next: 'breaks', byFlag: [['russia:told', 'dawn']], shots: [
                shot([[4.6, 4.4, 20], [2.6, 5, 21]], [[-6, 3, 4], [-6.4, 3, 3]], 50),
                shot([[-3.4, 2.9, 15.6], [-3.9, 3, 15.2]], [[-8.2, 2.3, 8.6], [-8.2, 2.3, 8.4]], 42),
                shot([[1, 11, 32], [1, 13.6, 37]], [[-3, 3, -4], [-3, 4, -6]], 50),
            ], narration: [say(t.dark1), say(t.dark2), say(t.dark3)] },
            'march-back': { kind: 'cinematic', id: 'march-back', environment: 'senate-1825-dusk', place: { title: t.morningPlace, subtitle: t.duskDate }, next: 'last-evening', byFlag: [['russia:general-lives', 'kept-word']], shots: [
                shot([[9, 6.4, 21.6], [6.4, 6.8, 23]], [[-11, 2.8, -1], [-13, 2.8, -2]], 48),
                shot([[-3.4, 2.7, 16.4], [-3.9, 2.7, 16]], [[-7.6, 2.4, 11.4], [-7.6, 2.4, 11.3]], 36),
                shot([[-9.4, 3.4, 5.6], [-9.8, 3.6, 5]], [[-17, 5.2, -8], [-17.6, 5.6, -8]], 50),
            ], narration: [say(t.march1), say(t.march2, t.drummer), say(t.march3)] },
            suppression: { kind: 'cinematic', id: 'suppression', environment: 'senate-1825-dusk', shots: [
                { path: [[-6.8,5.1,12.6], [-9.2,5.9,8.7], [-11.8,6.1,7.8]], lookPath: [[-16,4.6,-8.7], [-16.5,4.6,-9.55]], duration: 9, fov: 51 },
            ], narration: [{ speaker: t.suppressionTitle, text: t.suppressionText }], next: 'last-evening' },
            dawn: { kind: 'cinematic', id: 'dawn', environment: 'senate-1825-dusk', place: { title: t.morningPlace, subtitle: t.dawnDate }, next: 'ride-south-kept', shots: [
                shot([[2.6, 5, 21], [1, 6.4, 24]], [[-6, 3, 4], [-6, 3.6, 2]], 50),
                shot([[-6.4, 3.4, 15.4], [-7, 3.4, 14.8]], [[-12.2, 2.7, 10.6], [-12.4, 2.7, 10.2]], 38),
            ], narration: [say(t.dawn1), say(t.dawn2, t.sergeant)] },
            breaks: { kind: 'cinematic', id: 'breaks', environment: 'senate-1825-dusk', place: { title: t.morningPlace, subtitle: t.lastDate }, next: 'last-evening', shots: [
                shot([[3.5, 9.4, 30], [2.5, 11, 33]], [[-3, 3, -6], [-3, 3, -8]], 50),
                shot([[-7, 7.4, -19], [-4, 9.4, -21]], [[2, .6, -48], [4, .6, -50]], 50),
            ], narration: [say(t.broke1), say(t.broke2)] },

            // ── The same night, and the road to the south ──────────────────
            'kept-word': { kind: 'cinematic', id: 'kept-word', environment: 'assembly-1825', place: { title: t.evePlace, subtitle: t.keptDate }, next: 'ride-south-kept', shots: [
                shot([[8.4, 7.4, 9.6], [7.2, 6.9, 10.6]], [[-1.4, 3.3, -.6], [-1.2, 3.3, -.8]], 46),
                shot([[-6.2, 5, 2.4], [-6.6, 5, 2]], [[-10.2, 4.6, -1.4], [-10.2, 4.6, -1.4]], 38),
                shot([[-3.4, 5.4, 6.6], [-4.4, 5.2, 5.6]], [[-9.6, 4, -1.6], [-9.6, 4, -1.6]], 46),
            ], narration: [say(t.kept1), say(t.kept2, t.ryleyev), say(t.kept3)] },
            'last-evening': { kind: 'cinematic', id: 'last-evening', environment: 'assembly-1825', place: { title: t.evePlace, subtitle: t.lastDate }, next: 'papers-choice', shots: [
                shot([[2.4, 6.4, 9.4], [1, 6, 8.4]], [[-9.4, 3.4, -1.6], [-9.6, 3.4, -1.6]], 46),
                shot([[-6.2, 5, 2.4], [-6.6, 5, 2]], [[-10.2, 4.6, -1.4], [-10.2, 4.6, -1.4]], 38),
                shot([[-5.4, 4.6, 5.4], [-6, 4.4, 4.6]], [[-9.4, 3.4, -.8], [-9.4, 3.4, -.8]], 44),
            ], narration: [say(t.last1), say(t.last2, t.ryleyev), say(t.last3)] },
            'papers-choice': { kind: 'choice', id: 'papers-choice', environment: 'assembly-1825', title: t.papersTitle, prompt: t.papersPrompt, camera: { position: [-3.6, 5.4, 6.4], target: [-10.4, 3.2, -1.6] }, options: [
                { id: 'hide', historical: true, icon: '💼', label: t.hideLabel, description: t.hideText, flags: ['russia:hidden'], effects: { freedom: 5 }, next: 'prince' },
                { id: 'burn', icon: '🔥', label: t.burnLabel, description: t.burnText, flags: ['russia:burned'], effects: { chaos: -5 }, next: 'prince' },
            ] },
            prince: { kind: 'cinematic', id: 'prince', environment: 'winter-palace-1825', place: { title: t.palacePlace, subtitle: t.palaceDate }, next: 'ride-south', shots: [
                shot([[-9.6, 7.4, 17.6], [-7.4, 6.9, 16]], [[1.4, 5.4, -4], [1.4, 5.2, -4]], 46),
                shot([[-3.4, 5.4, 5.4], [-2.8, 5.3, 5]], [[2.8, 4.7, -2.6], [2.9, 4.7, -2.7]], 34),
                shot([[7.4, 5.6, 2.6], [6.6, 5.4, 3.2]], [[-2.4, 2.8, 2.2], [-2.6, 2.8, 2.3]], 40),
            ], narration: [say(t.palace1), say(t.palace2, t.nicholas), say(t.prince3)] },
            ...beatsOf([...south(t, 'lost', say), ...south(t, 'kept', say)]),

            // ── What a promise given under guns is worth ───────────────────
            promise: { kind: 'cinematic', id: 'promise', environment: 'winter-palace-1825', place: { title: t.palacePlace, subtitle: t.promiseDate }, next: 'promise-choice', shots: [
                shot([[-9.6, 7.4, 17.6], [-7.4, 6.9, 16]], [[1.4, 5.4, -4], [1.4, 5.2, -4]], 46),
                shot([[-2.6, 5, 6.6], [-2.2, 5, 6.2]], [[2.9, 4.6, -2.8], [2.9, 4.6, -2.8]], 30),
                shot([[7.8, 5.6, 3.6], [7, 5.4, 4.2]], [[.4, 3.6, -.4], [.2, 3.6, -.2]], 44),
            ], narration: [say(t.promise1), say(t.promise2, t.nicholas), say(t.promise3)] },
            'promise-choice': { kind: 'choice', id: 'promise-choice', environment: 'winter-palace-1825', title: t.promiseTitle, prompt: t.promisePrompt, camera: { position: [-2.6, 6.8, 11.6], target: [1.4, 3.8, -2] }, options: [
                { id: 'aloud', icon: '🔔', label: t.aloudLabel, description: t.aloudText, flags: ['russia:aloud'], effects: { freedom: 20, diplomacy: 5 }, next: 'aloud' },
                { id: 'trust', icon: '🗝️', label: t.trustLabel, description: t.trustText, flags: ['russia:trusted'], effects: { diplomacy: 10, freedom: -5 }, next: 'drawer' },
            ] },
            aloud: { kind: 'cinematic', id: 'aloud', environment: 'vasilkov-1825', place: { title: t.vasPlace, subtitle: t.aloudDate }, next: 'ending', shots: [
                shot([[-13, 5.4, 20], [-9, 5, 16]], [[1, 6, -14], [1, 5, -14]], 48),
                shot([[-6.6, 3.2, -1.4], [-6.2, 3.2, -1.8]], [[-1.2, 2.7, -8.8], [-1, 2.7, -9]], 36),
            ], narration: [say(t.aloud1), say(t.aloud2)] },
            drawer: { kind: 'cinematic', id: 'drawer', environment: 'winter-palace-1825', next: 'ending', shots: [
                shot([[-1.6, 5.6, 5.4], [-1.2, 5.4, 5]], [[2.9, 4.2, -2.6], [2.9, 4, -2.6]], 34),
                shot([[-9.6, 7.4, 17.6], [-11, 7.8, 18.6]], [[1.4, 5.4, -4], [1.4, 5.2, -4]], 46),
            ], narration: [say(t.drawer1), say(t.drawer2)] },

            // ── The Tsar's questions ───────────────────────────────────────
            january: { kind: 'cinematic', id: 'january', environment: 'winter-palace-1825', place: { title: t.palacePlace, subtitle: t.promiseDate }, next: 'sheet-choice', shots: [
                shot([[7.4, 5.6, 2.6], [6.6, 5.4, 3.2]], [[-2.4, 3.4, 2.2], [-2.6, 3.4, 2.3]], 40),
                shot([[-9.6, 7.4, 17.6], [-7.4, 6.9, 16]], [[1.4, 5.4, -4], [1.4, 5.2, -4]], 46),
                shot([[-2.6, 5, 6.6], [-2.2, 5, 6.2]], [[2.9, 4.6, -2.8], [2.9, 4.6, -2.8]], 30),
            ], narration: [say(t.january1), say(t.january2), say(t.palace4, t.nicholas)] },
            'sheet-choice': { kind: 'choice', id: 'sheet-choice', environment: 'winter-palace-1825', title: t.sheetTitle, prompt: t.sheetPrompt, camera: { position: [-2.6, 6.8, 11.6], target: [1.4, 3.8, -2] }, options: [
                { id: 'names', historical: true, icon: '🖋️', label: t.namesLabel, description: t.namesText, flags: ['russia:named'], effects: { freedom: -10 }, next: 'cell' },
                { id: 'silent', icon: '🤐', label: t.silentLabel, description: t.silentText, flags: ['russia:silent'], effects: { strength: 10 }, next: 'cell' },
                { id: 'speak', icon: '📖', label: t.speakLabel, description: t.speakText, flags: ['russia:spoke'], effects: { freedom: 10 }, next: 'cell' },
            ] },
            cell: { kind: 'cinematic', id: 'cell', environment: 'fortress-1826', place: { title: t.cellPlace, subtitle: t.cellDate }, next: 'irkutsk', shots: [
                shot([[-3.6, 5.2, 12.8], [-3, 5, 11.4]], [[.2, 3.6, -3], [.4, 3.6, -3.4]], 46),
                shot([[4.4, 4.8, 4.6], [3.8, 4.8, 4]], [[-4.2, 2.4, -3.8], [-4.2, 2.4, -4]], 44),
                shot([[1.6, 4.4, 2.4], [2, 4.1, 1.4]], [[3.6, 2.3, -3.6], [3.6, 2.3, -3.6]], 34),
                shot([[-2.4, 3.2, 3], [-1.4, 3.6, 1]], [[.8, 7.4, -7.8], [.9, 7.8, -7.8]], 44),
            ], narration: [say(t.cell1), say(t.cell2), say(t.cell3), say(t.cell4)] },

            // ── The governor's waiting room ────────────────────────────────
            irkutsk: { kind: 'cinematic', id: 'irkutsk', environment: 'irkutsk-1827', place: { title: t.irkPlace, subtitle: t.irkDate }, next: 'irkutsk-room', shots: [
                shot([[3.4, 6.2, 13.4], [2, 5.8, 11.6]], [[-3, 3.8, -4], [-3.4, 3.7, -4]], 50),
                shot([[1.4, 4.4, 5.4], [.8, 4.4, 5]], [[-4.6, 3.4, -.4], [-4.6, 3.4, -.4]], 38),
                shot([[1.6, 5.2, 2], [2.4, 5.2, 1.6]], [[7.6, 5, -4], [7.6, 5, -4.2]], 36),
            ], narration: [say(t.road1), say(t.irk2), say(t.irk3, t.governor)] },
            'irkutsk-room': { kind: 'explore', id: 'irkutsk-room', environment: 'irkutsk-1827', prompt: t.irkPrompt, camera: { position: [2, 8, 15], target: [-1, 3, -3] }, deeds: [
                { id: 'tea', at: [-9.4, .2, 6.2], verb: t.teaVerb, carry: { thing: 'mug', to: [-3.4, .2, 1.4], verb: t.teaGive }, flag: 'russia:tea', reply: t.teaReply, name: t.ekaterina },
                { id: 'logs', at: [9.6, .2, 4.6], verb: t.logsVerb, hold: 1.8, flag: 'russia:logs', reply: t.logsReply, name: t.clerkName },
                { id: 'purse', at: [-9.8, .2, 1.4], verb: t.purseVerb, hold: 2.8, flag: 'russia:purse', reply: t.purseReply, name: t.ekaterina },
            ], hotspots: [
                evidence({ id: 'map', position: [-8.6, 1, -4.6], look: [-8.4, 6.2, -6.9], label: t.mapLabel, title: t.mapTitle, description: t.mapText, icon: '🗺️' }, [-6, 5.6, .6], [-8.4, 6, -6.9]),
                evidence({ id: 'terms', position: [2.6, 1, -.8], look: [2.6, 2.7, -2.7], label: t.termsLabel, title: t.termsTitle, description: t.termsText, icon: '📜' }, [2.8, 5.2, .8], [2.6, 2.6, -2.8]),
                evidence({ id: 'driver', person: 'yamshchik', position: [5.4, 1, 6.6], label: t.driverLabel, title: t.driverTitle, description: t.driverText, icon: '🛷' }, [2.6, 4.6, 9], [7, 3.8, 7.2]),
                evidence({ id: 'princess', person: 'trubetskaya', position: [-3.4, 1, 2.8], label: t.princessLabel, title: t.princessTitle, description: t.princessText, icon: '🕯️' }, [-1, 4.4, 4], [-4.6, 3.4, -.4]),
                evidence({ id: 'door', person: 'zeidler', position: [6.6, 1, -2.2], label: t.doorLabel, title: t.doorTitle, description: t.doorText, icon: '🚪', deed: true, advancesTo: 'irkutsk-choice' }, [2.4, 5.2, 1.6], [7.6, 5, -4.2]),
            ] },
            'irkutsk-choice': { kind: 'choice', id: 'irkutsk-choice', environment: 'irkutsk-1827', title: t.threatTitle, prompt: t.threatPrompt, camera: { position: [-1.4, 6, 8.4], target: [3.6, 3.8, -3.4] }, options: [
                { id: 'on-foot', historical: true, icon: '👣', label: t.footLabel, description: t.footText, flags: ['russia:on-foot'], effects: { freedom: 10 }, next: 'signs' },
                { id: 'petition', icon: '✉️', label: t.petitionLabel, description: t.petitionText, flags: ['russia:petition'], effects: { diplomacy: 5 }, next: 'thaw' },
            ] },
            signs: { kind: 'cinematic', id: 'signs', environment: 'irkutsk-1827', next: 'road', shots: [
                shot([[6.2, 4.9, -2.3], [5.9, 4.9, -2.2]], [[2.2, 4.4, -.2], [2.2, 4.4, -.2]], 34),
                shot([[1.2, 5, 1.2], [1.8, 5, .8]], [[7.4, 5, -4], [7.4, 5, -4]], 34),
            ], narration: [say(t.road2, t.ekaterina), say(t.signs2)] },
            thaw: { kind: 'cinematic', id: 'thaw', environment: 'irkutsk-1827', next: 'road', shots: [
                shot([[-4.4, 6, 13.4], [-3.6, 5.8, 12]], [[1.4, 3.9, -4], [1.6, 3.9, -4]], 50),
                shot([[6.2, 4.9, -2.3], [5.9, 4.9, -2.2]], [[2.2, 4.4, -.2], [2.2, 4.4, -.2]], 34),
            ], narration: [say(t.thaw1), say(t.road2, t.ekaterina)] },

            // ── Siberia ────────────────────────────────────────────────────
            road: { kind: 'cinematic', id: 'road', environment: 'siberia-1828', place: { title: t.roadPlace, subtitle: t.roadDate }, next: 'letters-choice', byFlag: [['russia:purse', 'purse']], shots: [
                shot([[-22, 11, 34], [-15, 9.4, 31]], [[4, 4, -12], [4, 4, -12]], 50),
                shot([[-.3, 3.3, 11.2], [0, 3.2, 10.8]], [[2.9, 2.3, 7], [2.9, 2.3, 7]], 36),
                shot([[7.4, 4.8, 7.6], [6, 4.5, 6]], [[0, 2.9, -12], [-.4, 2.9, -12]], 46),
            ], narration: [say(t.roadBack), say(t.roadBread), say(t.road3)] },
            purse: { kind: 'cinematic', id: 'purse', environment: 'siberia-1828', next: 'letters-choice', shots: [
                shot([[-13.6, 6, 18.4], [-11.4, 5.8, 17.8]], [[0, 3.6, 5.6], [.6, 3.6, 5.4]], 46),
            ], narration: [say(t.purseScene)] },
            'letters-choice': { kind: 'choice', id: 'letters-choice', environment: 'siberia-1828', title: t.lettersTitle, prompt: t.lettersPrompt, camera: { position: [-6.6, 6.2, 18.6], target: [2.2, 3.8, 4.4] }, options: [
                { id: 'letters', historical: true, icon: '✉️', label: t.lettersLabel, description: t.lettersText, flags: ['russia:letters'], effects: { freedom: 10 }, next: 'post' },
                { id: 'teach', icon: '📚', label: t.teachLabel, description: t.teachText, flags: ['russia:taught'], effects: { freedom: 15, diplomacy: 5 }, next: 'lesson' },
                { id: 'home', icon: '🚪', label: t.homeLabel, description: t.homeText, flags: ['russia:went-home'], effects: { freedom: -5 }, next: 'homeward' },
            ] },
            post: { kind: 'cinematic', id: 'post', environment: 'siberia-1828', next: 'ending', shots: [
                shot([[-14, 4.6, 20], [-16.4, 5.4, 22]], [[-8, 3, 6], [-9, 3, 7]], 48),
                shot([[8.4, 8.6, 23.6], [6, 10.6, 27]], [[-3, 4, -10], [-4, 5, -14]], 48),
            ], narration: [say(t.post1), say(t.post2)] },
            lesson: { kind: 'cinematic', id: 'lesson', environment: 'siberia-1828', next: 'ending', shots: [
                shot([[13.8, 4.7, 13], [12.8, 4.7, 12.2]], [[6.8, 2.8, 3.4], [6.8, 2.8, 3.4]], 42),
                shot([[-9, 9.6, 26], [-6, 8.6, 24]], [[4.6, 4, 0], [4.6, 4, -1]], 46),
            ], narration: [say(t.school1), say(t.school2)] },
            homeward: { kind: 'cinematic', id: 'homeward', environment: 'senate-1825-dusk', place: { title: t.morningPlace }, next: 'ending', shots: [
                shot([[-6.8, 5.1, 12.6], [-9.2, 5.9, 8.7]], [[-16, 4.6, -8.7], [-16.5, 4.6, -9.55]], 51),
            ], narration: [say(t.homeward1)] },
            ending: { kind: 'ending', id: 'ending' },
        },
        endings: [
            { id: 'charter', title: t.charterTitle, subtitle: t.charterSubtitle, icon: '📜', color: '#7bc5b3', priority: 10, requiresFlags: ['russia:charter'], environment: 'assembly-1825', epilogue: [{ text: t.charterAfter }, ...keptSouth] },
            { id: 'truce', title: t.truceTitle, subtitle: t.truceSubtitle, icon: '🕯', color: '#e0be82', priority: 10, requiresFlags: ['russia:truce'], environment: 'senate-1825-dusk', epilogue: [{ text: t.truceAfter }, ...keptSouth] },
            { id: 'mercy', title: t.mercyEnd, subtitle: t.mercyEndSub, icon: '🎖️', color: '#8fb7a0', priority: 9, requiresFlags: ['russia:marched', 'russia:general-lives'], environment: 'senate-1825-dusk', epilogue: [{ text: t.mercy1 }, ...keptSouth, { text: t.mercy2 }] },
            { id: 'swords', title: t.swordsEnd, subtitle: t.swordsEndSub, icon: '⚔️', color: '#9aa7b8', priority: 8, requiresFlags: ['russia:marched'], environment: 'senate-1825-dusk', epilogue: [{ text: t.swords1 }, { text: t.swords2 }, ...lostSouth, ...papers, { text: t.after1861 }] },
            { id: 'morning', title: t.holdsEnd, subtitle: t.holdsEndSub, icon: '🔥', color: '#e08a4f', priority: 9, requiresFlags: ['russia:crowd', 'russia:told'], environment: 'senate-1825-dusk', epilogue: [{ text: t.holds1 }, ...keptSouth, { text: t.holds2 }] },
            { id: 'long-night', title: t.breaksEnd, subtitle: t.breaksEndSub, icon: '🌑', color: '#7a6f86', priority: 8, requiresFlags: ['russia:crowd'], environment: 'senate-1825-dusk', epilogue: [{ text: t.breaks1 }, { text: t.breaks2 }, ...lostSouth, ...papers, { text: t.after1861 }] },
            { id: 'letters', historical: true, title: t.lettersEnd, subtitle: t.lettersEndSub, icon: '✉️', color: '#c9a86a', priority: 9, requiresFlags: ['russia:letters'], epilogue: [...told, { text: t.letters1 }, ...lostSouth, ...papers, { text: t.after1861 }] },
            { id: 'school', title: t.schoolEnd, subtitle: t.schoolEndSub, icon: '📚', color: '#7fae8f', priority: 9, requiresFlags: ['russia:taught'], epilogue: [...told, { text: t.schoolAfter1 }, ...lostSouth, ...papers, { text: t.after1861 }] },
            { id: 'suppression', historical: true, title: t.suppressionTitle, subtitle: t.suppressionSubtitle, icon: '❄', color: '#a2b7c9', priority: 0, environment: 'senate-1825-dusk', epilogue: [{ text: t.suppressionAfter }, ...told, ...lostSouth, ...papers, { text: t.after1861 }] },
        ],
    };
}
export const russianEmpireScript = makeRussianEmpireScript(en);
