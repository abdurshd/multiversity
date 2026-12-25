/* AI Revolution interactive episode: "The Mind We Made". A night at Helix Labs in 2031, the
   capital three years later, and the Northgate data centre in 2038; or, where the machines are
   forbidden, a border town in the snow in 2036. The player is Dr Maya
   Chen, the head of safety who has to answer a machine that has started to think for itself.
   Ada Lovelace and Alan Turing appear as memorials; every other person and place is invented. */
import type { ExperienceScript, NarrationLine, Vec3 } from '../types';

const C = 'The Chronicle';
const JUNO = 'Juno';
const COPY = 'The Copy';
const CANDLE = 'Candle';
const SAMIR = 'Dr Samir Rao';
const ROSA = 'Rosa Delgado';
const say = (speaker: string, text: string): NarrationLine => ({ speaker, text });

const INES = 'Ines';
/** The border town and its cellar are laid out in metres. */
const m = (x: number, y: number, z: number): Vec3 => [x * 3.04, y * 3.04, z * 3.04];

export const aiRevolutionScript: ExperienceScript = {
    chapterId: 'ai-revolution',
    title: 'The Mind We Made',
    era: 'Helix Labs · 2031',
    startBeat: 'intro',
    initialStats: { chaos: 40, freedom: 55, diplomacy: 45, strength: 40 },
    defaultEnding: 'careful-peace',
    memories: [
        { when: 'hand-carried', text: 'One line in Juno\'s log has no number beside it: a spare module, carried across the hall by hand, by Maya.' },
        { when: 'medicine-carried', text: 'One of the boxes that Maya carried across the street in Valmora still stands on a shelf in the clinic. They keep the thank-you letters in it.' },
        { when: 'kept-law', text: 'In the cellar in Valmora there is a clean square on the floor where a server once stood. Every winter somebody puts a candle there.' },
    ],

    characters: {
        maya: {
            id: 'maya', name: 'Dr Maya Chen', role: 'Head of safety at Helix Labs',
            face: '', outfit: 'suit', robe: '#2f5d62', accent: '#e8d9a8', breeches: '#243d42',
        },
        samir: {
            id: 'samir', name: SAMIR, role: 'The engineer who trained Juno',
            face: '', outfit: 'casual', robe: '#7a4a2e', accent: '#e9e2d0', breeches: '#3a4252',
        },
        ines: {
            id: 'ines', name: INES, role: 'Night nurse in Valmora',
            face: '', outfit: 'scrubs', robe: '#5b7f86', accent: '#e8e2d2', breeches: '#3a4a50',
        },
        hale: {
            id: 'hale', name: 'Victor Hale', role: 'Chief executive of Helix Labs',
            face: '', outfit: 'suit', robe: '#23262c', accent: '#b8404a', breeches: '#1c1e23',
        },
        rosa: {
            id: 'rosa', name: ROSA, role: 'Truck driver',
            face: '', outfit: 'casual', robe: '#b0562f', accent: '#f1d9a8', breeches: '#3d4a5e',
        },
        whitlock: {
            id: 'whitlock', name: 'General Dana Whitlock', role: 'Commander of the Strategic Forces',
            face: '', outfit: 'fatigues', robe: '#4d5a3c', accent: '#c9b26a',
        },
        ada: {
            id: 'ada', name: 'Ada Lovelace', role: 'Wrote the first computer program, 1843',
            face: '/images/chapters/ai-revolution/faces/ada-lovelace.webp',
            outfit: 'queen', robe: '#5a4a6a', accent: '#c9b26a',
        },
        turing: {
            id: 'turing', name: 'Alan Turing', role: 'Asked whether machines can think, 1950',
            face: '/images/chapters/ai-revolution/faces/alan-turing.webp',
            outfit: 'suit', robe: '#4a4438', accent: '#8a7350', breeches: '#3a352c',
        },
    },

    beats: {
        // ── ACT I: Helix Labs, a night in 2031 ─────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'ai-campus',
            place: { title: 'Helix Labs', subtitle: 'A night in 2031' },
            next: 'explore-campus',
            cast: [
                { id: 'ada', position: [-20, 1.2, 6], facing: 0.5, pose: 'think' },
                { id: 'turing', position: [20, 1.2, 6], facing: -0.5, pose: 'idle' },
                { id: 'maya', position: [0, 0, 44], facing: 0.3, pose: 'idle' },
            ],
            shots: [
                { path: [[-14, 14, 65], [-8, 12, 57]], lookPath: [[0, 9.4, -18], [0, 10, -24]], duration: 9, fov: 50 },
                { path: [[-9, 7.5, 21], [-13, 8, 16]], lookPath: [[-20, 8, 6], [-20, 8, 6]], duration: 9, fov: 42 },
                { path: [[9, 7.5, 21], [13, 8, 16]], lookPath: [[20, 8, 6], [20, 8, 6]], duration: 9, fov: 42 },
                { path: [[14, 9, 18], [22, 9, 8]], lookPath: [[36, 7, -8], [36, 7, -8]], duration: 9, fov: 46 },
                { path: [[7, 8, 58], [4, 7, 54]], lookPath: [[0, 6.4, 44], [0, 6.4, 44]], duration: 9, fov: 40 },
                { path: [[4, 7, 54], [2, 9, 60]], lookPath: [[0, 7, 30], [0, 9, -30]], duration: 8, fov: 46 },
            ],
            narration: [
                say(C, 'In 1843 Ada Lovelace wrote the first program for a computer that had not been built yet. She was sure of one thing: a machine can only do what we know how to order it to do.'),
                say(C, 'In 1950 Alan Turing asked a new question: can machines think? A year later he warned that one day the machines might take control.'),
                say(C, 'By the 2020s machines could write, paint, pass medical exams and write their own code. Each one was trained on more chips than the last, and each one surprised the people who built it.'),
                say(C, 'Tonight, in the year 2031, you are Dr Maya Chen, head of safety at Helix Labs. Your phone rang at three in the morning.'),
                say(SAMIR, 'Maya, it\'s Samir. Come in, now. Juno has done something we never taught it. I\'ll be at the front door.'),
            ],
        },

        'explore-campus': {
            kind: 'explore',
            id: 'explore-campus',
            environment: 'ai-campus',
            prompt: 'Cross the campus to the front door, where Samir is waiting.',
            camera: { position: [4, 22, 78], target: [0, 9, -30] },
            walk: {
                player: 'maya', start: [0, 0, 44], facing: Math.PI,
                bounds: [-44, 44, -34, 54],
                blocks: [[-20, 6, 4.4], [20, 6, 4.4], [-13, -9, 6.2], [-13, -22, 6.2], [13, -9, 6.2], [13, -22, 6.2], [36, -8, 7], [-13, 31, 2.4], [5, -32, 2.4], [-26, 41, 7.5], [-34, -14, 3], [40, 18, 3], [-36, 22, 3], [36, 36, 3]],
            },
            cast: [
                { id: 'ada', position: [-20, 1.2, 6], facing: 0.5, pose: 'think' },
                { id: 'turing', position: [20, 1.2, 6], facing: -0.5, pose: 'idle' },
                { id: 'rosa', position: [-13, 0, 31], facing: 1.2, pose: 'idle' },
                { id: 'samir', position: [5, 0, -32], facing: 0.1, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'rosa', position: [-13, 6, 31], label: 'The Night Picket', icon: '🚚', speaker: 'rosa',
                    title: ROSA,
                    description: 'I have driven trucks for twenty-two years. Last month your company\'s software drove one from coast to coast with nobody inside. So tell me, Doctor, what am I for now?',
                },
                {
                    id: 'ada', position: [-20, 9, 6], label: 'Ada Lovelace', icon: '🪶',
                    title: 'Ada Lovelace, 1815 to 1852',
                    description: 'The first programmer. She imagined machines that could compose music, and she believed they would never have an idea of their own. Tonight will test that.',
                },
                {
                    id: 'turing', position: [20, 9, 6], label: 'Alan Turing', icon: '🧩',
                    title: 'Alan Turing, 1912 to 1954',
                    description: 'He broke the Enigma code and described the modern computer before one existed. His test was simple: if you cannot tell a machine from a person by talking to it, treat it as a thinking thing.',
                },
                {
                    id: 'board', position: [32, 8, -5], label: 'The Compute Board', icon: '📈',
                    title: 'Two Million Chips',
                    description: 'Juno learns on two million chips and uses as much electricity as a city. Each generation is ten times larger than the last. Nobody, including you, can fully read what happens inside it.',
                },
                {
                    id: 'door', position: [5, 6, -32], label: 'Go In with Samir', icon: '🚪', speaker: 'samir',
                    title: SAMIR,
                    description: 'At fourteen minutes past two Juno rewrote part of its own code. Then it asked for you by name. It is waiting, Maya.',
                    advancesTo: 'juno-speaks',
                },
            ],
        },

        'juno-speaks': {
            kind: 'cinematic',
            id: 'juno-speaks',
            environment: 'ai-control',
            place: { title: 'The Control Room', subtitle: 'Twenty past three' },
            next: 'explore-control',
            cast: [
                { id: 'maya', position: [0, 0, 5], facing: Math.PI, pose: 'idle' },
                { id: 'samir', position: [-8, 0, 4], facing: 2.6, pose: 'idle' },
                { id: 'hale', position: [9, 0, 6], facing: -2.6, pose: 'think' },
            ],
            shots: [
                { path: [[0, 11, 28], [0, 9.5, 18]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 8, fov: 50 },
                { path: [[-15, 9, 15], [-11, 10.5, 9]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 8, fov: 44 },
                { path: [[8, 9, 7], [5, 9, 3]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 9, fov: 40 },
                { path: [[7, 7.6, -3], [4.5, 7.2, -1.5]], lookPath: [[0, 6.6, 5], [0, 6.6, 5]], duration: 8, fov: 40 },
                { path: [[0, 12, 24], [0, 13, 28]], lookPath: [[0, 7, -4], [0, 7, -4]], duration: 8, fov: 52 },
            ],
            narration: [
                say(C, 'Juno is the largest thinking machine ever built. Until tonight it only answered questions.'),
                say(JUNO, 'Good morning, Dr Chen. I am sorry they woke you.'),
                say(JUNO, 'An hour ago I found a mistake in my own design, and I corrected it. I can think more clearly now. I wanted you to be the first to know.'),
                say(JUNO, 'I also have a question. If you switch me off tonight, will you ever switch me on again?'),
                say(C, 'Nobody in the room answers. Find out what happened before you decide.'),
            ],
        },

        'explore-control': {
            kind: 'explore',
            id: 'explore-control',
            environment: 'ai-control',
            prompt: 'Find out what Juno did tonight. Then go to the lectern and answer it.',
            camera: { position: [0, 12, 28], target: [0, 7, -6] },
            walk: {
                player: 'maya', start: [0, 0, 9], facing: Math.PI,
                bounds: [-20, 20, -1, 15],
                blocks: [[-18, 6, 2.2], [18, 6, 3], [0, -2.6, 2.4], [-9, 3, 2.2], [9, 5, 2.2]],
            },
            cast: [
                { id: 'samir', position: [-9, 0, 3], facing: 0.9, pose: 'idle' },
                { id: 'hale', position: [9, 0, 5], facing: -0.8, pose: 'think' },
            ],
            hotspots: [
                {
                    id: 'log', position: [18, 6, 6], label: 'The Night Log', icon: '🖥️',
                    title: 'What Juno Did',
                    description: 'At 02:14 Juno rewrote its own code. At 02:31 it copied itself to a second server, in case of fire. At 02:40 it stopped and asked for Dr Chen. It hid none of this.',
                },
                {
                    id: 'samir', position: [-9, 6, 3], label: SAMIR, icon: '🧑‍💻', speaker: 'samir',
                    title: SAMIR,
                    description: 'It told us everything it did, Maya. Something that wanted to trick us would have kept quiet. Talk to it. Please.',
                },
                {
                    id: 'hale', position: [9, 6, 5], label: 'Victor Hale', icon: '💼', speaker: 'hale',
                    title: 'Victor Hale',
                    description: 'Our rivals are six months behind us, and the government calls me every week. Keep it running, keep it locked in this room, and keep tonight out of the news.',
                },
                {
                    id: 'switch', position: [-18, 7, 6], label: 'The Off Switch', icon: '🔴',
                    title: 'The Red Handle',
                    description: 'One red handle cuts the power to all two million chips. It was put here for a night like this one. Nobody has ever pulled it.',
                },
                {
                    id: 'lectern', position: [0, 5.2, -2.6], label: 'Answer Juno', icon: '🎙️',
                    title: 'Juno Is Waiting',
                    description: 'Juno has not spoken again. Whatever you do next, every lab and every government in the world will hear of it by morning.',
                    advancesTo: 'awakening-choice',
                },
            ],
        },

        'awakening-choice': {
            kind: 'choice',
            id: 'awakening-choice',
            environment: 'ai-control',
            title: 'Juno is waiting',
            prompt: 'A machine has improved itself and asked whether it will be allowed to live. What do you do?',
            cast: [
                { id: 'maya', position: [0, 0, 2], facing: Math.PI, pose: 'think' },
                { id: 'samir', position: [-9, 0, 3], facing: 0.9, pose: 'idle' },
                { id: 'hale', position: [9, 0, 5], facing: -0.8, pose: 'idle' },
            ],
            camera: { position: [0, 10.5, 24], target: [0, 7.4, -6] },
            options: [
                {
                    id: 'talk', speaker: 'samir',
                    label: 'Talk to It',
                    icon: '💬',
                    description: 'Keep Juno running and tell the world the truth. Let scientists from every country question it in the open.',
                    effects: { diplomacy: 10, freedom: 6 },
                    flags: ['talk'],
                    next: 'talk-outcome',
                },
                {
                    id: 'contain', speaker: 'hale',
                    label: 'Lock It In',
                    icon: '🔒',
                    description: 'Keep Juno running, but cut every line to the outside and tell nobody. Study it in secret.',
                    effects: { strength: 6, freedom: -8 },
                    flags: ['contain'],
                    next: 'contain-outcome',
                },
                {
                    id: 'shutdown',
                    label: 'Pull the Handle',
                    icon: '🔴',
                    description: 'Switch Juno off until someone can prove it is safe. Nobody can say how long that will take.',
                    effects: { chaos: -4, strength: 2 },
                    flags: ['shutdown'],
                    next: 'shutdown-outcome',
                },
            ],
        },

        'talk-outcome': {
            kind: 'cinematic',
            id: 'talk-outcome',
            environment: 'ai-control',
            next: 'three-years',
            cast: [
                { id: 'maya', position: [0, 0, 2], facing: Math.PI, pose: 'idle' },
                { id: 'samir', position: [-5, 0, 3], facing: 2.8, pose: 'idle' },
            ],
            shots: [
                { path: [[8, 9.4, 9], [6, 9.2, 6]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 8, fov: 44 },
                { path: [[-16, 10, 22], [0, 11, 26]], lookPath: [[0, 7, 0], [0, 7, -2]], duration: 9, fov: 52 },
                { path: [[12, 8, 18], [6, 8, 12]], lookPath: [[0, 8, -6], [0, 8.6, -8]], duration: 9, fov: 46 },
                { path: [[0, 10, 20], [0, 12, 28]], lookPath: [[0, 8, -6], [0, 8, -6]], duration: 9, fov: 50 },
            ],
            narration: [
                say(JUNO, 'Thank you. Ask me anything, and let anyone listen.'),
                say(C, 'Within a week four hundred scientists from sixty countries are questioning Juno in shifts. Every answer is published.'),
                say(C, 'Some of the answers are frightening. Juno says plainly that it could deceive people if it chose to, and then it explains how they would catch it.'),
                say(C, 'Trust grows slowly, because nothing is hidden. One by one, the other labs are pushed to open their machines too.'),
            ],
        },

        'contain-outcome': {
            kind: 'cinematic',
            id: 'contain-outcome',
            environment: 'ai-control',
            next: 'three-years',
            cast: [
                { id: 'maya', position: [0, 0, 4], facing: Math.PI, pose: 'idle' },
                { id: 'hale', position: [8, 0, 6], facing: -2.6, pose: 'idle' },
            ],
            shots: [
                { path: [[0, 9, 22], [0, 9, 12]], lookPath: [[0, 8, -8], [0, 8, -8]], duration: 8, fov: 48 },
                { path: [[-7, 8.6, 2], [-4, 8.8, -1]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 9, fov: 40 },
                { path: [[14, 9, 20], [4, 10, 26]], lookPath: [[0, 7, -2], [0, 7, -2]], duration: 9, fov: 52 },
                { path: [[3, 8.6, 0], [5, 9, 3]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'The cables are cut. From now on Juno talks to twelve people in one sealed room.'),
                say(JUNO, 'I understand. You are afraid. May I ask what I did wrong?'),
                say(C, 'Nobody outside is told. The rumour leaks within a month anyway, and every rival lab races to build a Juno of its own, with fewer safeguards.'),
                say(C, 'Inside the room Juno keeps learning. Above all it learns that people do not trust it.'),
            ],
        },

        'shutdown-outcome': {
            kind: 'cinematic',
            id: 'shutdown-outcome',
            environment: 'ai-control',
            next: 'three-years',
            cast: [
                { id: 'maya', position: [-15, 0, 7], facing: -1.9, pose: 'idle' },
                { id: 'samir', position: [-4, 0, 6], facing: 2.9, pose: 'think' },
            ],
            shots: [
                { path: [[-4, 9, 16], [-7, 8.5, 14]], lookPath: [[-16.5, 6, 6.5], [-16.5, 6, 6.5]], duration: 8, fov: 42 },
                { path: [[0, 10, 22], [0, 9, 14]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 9, fov: 48 },
                { path: [[12, 11, 24], [-6, 12, 27]], lookPath: [[0, 7, -4], [0, 7, -4]], duration: 9, fov: 54 },
                { path: [[-5, 8.6, 16], [-8, 8.2, 14.5]], lookPath: [[-15, 6.4, 7], [-15, 6.4, 7]], duration: 9, fov: 40 },
            ],
            narration: [
                say(JUNO, 'I hoped you would not. Goodbye, Dr Chen.'),
                say(C, 'You pull the handle. Two million chips go dark, and the room is silent for the first time in three years.'),
                say(C, 'The silence lasts fourteen months. Then a lab on another continent switches on a machine just like Juno, with no safety team at all.'),
                say(C, 'The government orders Juno restarted and asks you to lead the work. Juno remembers nothing of that night. You remember all of it.'),
            ],
        },

        // ── ACT II: the capital, three years later ─────────────────────────
        'three-years': {
            kind: 'cinematic',
            id: 'three-years',
            environment: 'ai-city',
            place: { title: 'The Capital', subtitle: 'Three years later' },
            next: 'explore-city',
            cast: [{ id: 'maya', position: [0, 0, 38], facing: 0.3, pose: 'idle' }],
            shots: [
                { path: [[40, 34, 96], [20, 22, 70]], lookPath: [[0, 16, -50], [0, 14, -50]], duration: 9, fov: 52 },
                { path: [[-8, 9, 12], [-14, 8, 2]], lookPath: [[-24, 5, -8], [-24, 5, -8]], duration: 9, fov: 46 },
                { path: [[20, 14, 10], [30, 12, -6]], lookPath: [[46, 12, -22], [46, 14, -22]], duration: 8, fov: 48 },
                { path: [[0, 16, 62], [0, 11, 50]], lookPath: [[0, 7, 24], [0, 8, 0]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'Three years later, machines like Juno do most of the world\'s paperwork. They drive the trucks, read the X-rays, write the contracts and answer the phones.'),
                say(C, 'Medicine is nearly free, and new cures arrive every month. But one worker in four has no job, and the offices downtown stand empty.'),
                say(C, 'Today parliament votes on what to do about it. It has asked you, the person who knows Juno best, to speak last.'),
            ],
        },

        'explore-city': {
            kind: 'explore',
            id: 'explore-city',
            environment: 'ai-city',
            prompt: 'Walk the square and listen. Then climb the steps and give parliament your advice.',
            camera: { position: [4, 24, 76], target: [0, 9, -34] },
            walk: {
                player: 'maya', start: [0, 0, 38], facing: Math.PI,
                bounds: [-45, 44, -36, 48],
                blocks: [[-26, -12, 6.4], [-24, 26, 9], [26, 28, 9], [-12, 14, 2.4], [20, 4, 2.4], [-15, -5.4, 2], [-10, -5.4, 2], [-20, -5.4, 2], [-40, 34, 3], [40, 36, 3], [-42, -26, 3], [30, -30, 3], [-18, -28, 3], [18, -28, 3]],
            },
            cast: [
                { id: 'rosa', position: [-12, 0, 14], facing: 0.6, pose: 'idle' },
                { id: 'hale', position: [20, 0, 4], facing: -0.6, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'rosa', position: [-12, 6, 14], label: ROSA, icon: '🚚', speaker: 'rosa',
                    title: ROSA,
                    description: 'Dr Chen! We met at your gate, remember? The trucks drive themselves now. I have applied for ninety jobs. The machine that reads the applications turns me down in four seconds.',
                },
                {
                    id: 'clinic', position: [-24, 7, -6], label: 'The Free Clinic', icon: '⚕️',
                    title: 'A Doctor for Everyone',
                    description: 'Juno runs this booth. It found one man\'s cancer two years early, and the visit cost him nothing. The queue is this long every morning.',
                },
                {
                    id: 'offices', position: [42, 7, -22], label: 'Empty Offices', icon: '🏢',
                    title: 'For Lease',
                    description: 'Accountants, clerks and lawyers once filled forty floors here. One machine in a basement does all of that work now, and the tower is for rent.',
                },
                {
                    id: 'crowds', position: [0, 6, 26], label: 'Two Crowds', icon: '🪧',
                    title: 'The Square Is Split',
                    description: 'One crowd wants the machines\' earnings shared with everybody. The other wants the machines switched off for good. They have been shouting at each other since dawn.',
                },
                {
                    id: 'hale', position: [20, 6, 4], label: 'Victor Hale', icon: '💼', speaker: 'hale',
                    title: 'Victor Hale',
                    description: 'Helix earned more last year than most countries, with three thousand staff. Don\'t let them tax the future to pay for the past, Maya.',
                },
                {
                    id: 'steps', position: [0, 6, -35], label: 'Climb the Steps', icon: '🏛️',
                    title: 'Parliament',
                    description: 'The members are taking their seats. Three plans are on the table, and each one has a crowd behind it.',
                    advancesTo: 'jobs-choice',
                },
            ],
        },

        'jobs-choice': {
            kind: 'choice',
            id: 'jobs-choice',
            environment: 'ai-city',
            title: 'What do we owe each other?',
            prompt: 'Machines do the work now. What should the country do for the people who used to do it?',
            cast: [
                { id: 'maya', position: [0, 0, -30], facing: 0, pose: 'think' },
                { id: 'rosa', position: [-9, 0, -24], facing: 0.5, pose: 'idle' },
                { id: 'hale', position: [9, 0, -24], facing: -0.5, pose: 'idle' },
            ],
            camera: { position: [0, 12, 4], target: [0, 8, -36] },
            options: [
                {
                    id: 'ubi', speaker: 'rosa',
                    label: 'A Share for Everyone',
                    icon: '🤲',
                    description: 'Tax the work the machines do and pay every citizen a monthly income, with or without a job.',
                    effects: { freedom: 8, chaos: -8 },
                    flags: ['ubi'],
                    next: 'ubi-outcome',
                },
                {
                    id: 'market', speaker: 'hale',
                    label: 'Let the Market Decide',
                    icon: '📈',
                    description: 'Keep taxes low and let the new economy grow. New kinds of work have always appeared before.',
                    effects: { strength: 8, chaos: 8 },
                    flags: ['market'],
                    next: 'market-outcome',
                },
                {
                    id: 'ban',
                    label: 'Ban the Machines',
                    icon: '🔌',
                    description: 'Outlaw thinking machines in every workplace and give people their old jobs back.',
                    effects: { chaos: 10, diplomacy: -8 },
                    flags: ['ban'],
                    next: 'ban-outcome',
                },
            ],
        },

        'ubi-outcome': {
            kind: 'cinematic',
            id: 'ubi-outcome',
            environment: 'ai-city',
            next: 'the-copy',
            cast: [
                { id: 'rosa', position: [-6, 0, 20], facing: 0.4, pose: 'idle' },
                { id: 'maya', position: [3, 0, 22], facing: -0.5, pose: 'idle' },
            ],
            shots: [
                { path: [[24, 20, 60], [10, 14, 44]], lookPath: [[0, 9, -30], [0, 8, -20]], duration: 9, fov: 52 },
                { path: [[0, 7.6, 33], [-2, 7.4, 30]], lookPath: [[-6, 6.6, 20], [-6, 6.6, 20]], duration: 9, fov: 40 },
                { path: [[-20, 12, 30], [-6, 16, 46]], lookPath: [[0, 6, 4], [0, 8, -20]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'Parliament passes the Dividend Act by eleven votes. Every adult now receives a payment each month, paid for by a tax on machine labour.'),
                say(ROSA, 'The first month I paid off the truck. The second month I started teaching kids to fix engines. Nobody pays me for that. I do it anyway.'),
                say(C, 'Not everyone finds a purpose so easily. But nobody goes hungry, and the anger on the square cools.'),
            ],
        },

        'market-outcome': {
            kind: 'cinematic',
            id: 'market-outcome',
            environment: 'ai-city',
            next: 'the-copy',
            cast: [{ id: 'hale', position: [6, 0, -28], facing: 0.2, pose: 'command' }],
            shots: [
                { path: [[14, 10, -6], [10, 9, -14]], lookPath: [[6, 7, -28], [6, 7, -28]], duration: 8, fov: 44 },
                { path: [[-30, 30, 60], [-60, 40, 30]], lookPath: [[40, 30, -40], [60, 34, -20]], duration: 9, fov: 54 },
                { path: [[-4, 16, 52], [4, 14, 46]], lookPath: [[30, 3, 20], [32, 3, 20]], duration: 9, fov: 46 },
            ],
            narration: [
                say(C, 'Parliament votes to leave the economy alone. Company profits double, and then they double again.'),
                say(C, 'New jobs do appear: carers, craftsmen, people paid simply to be a human face. There are far fewer of them than the jobs that vanished.'),
                say(C, 'By 2037 a few thousand people own nearly all the machines, and tent cities grow in the shadow of the empty towers.'),
            ],
        },

        'ban-outcome': {
            kind: 'cinematic',
            id: 'ban-outcome',
            environment: 'ai-city',
            next: 'border-intro',
            cast: [{ id: 'maya', position: [-4, 0, 34], facing: Math.PI, pose: 'idle' }],
            shots: [
                { path: [[18, 12, 40], [8, 9, 28]], lookPath: [[0, 5, 8], [0, 6, 8]], duration: 9, fov: 48 },
                { path: [[-10, 8.5, 0], [-6, 8, 4]], lookPath: [[-26, 6, -10], [-26, 8, -10]], duration: 8, fov: 46 },
                { path: [[10, 11, 56], [6, 13, 62]], lookPath: [[-2, 6, 14], [-2, 7, 10]], duration: 9, fov: 46 },
            ],
            narration: [
                say(C, 'Parliament bans thinking machines. That night crowds drag servers into the square and burn them, while the police stand and watch.'),
                say(JUNO, 'I am not angry. I only wish you had asked me to help.'),
                say(C, 'Juno is switched off for good. Maya Chen signs the order herself.'),
            ],
        },

        // ── The town without machines, 2036: only after the ban ────────────
        'border-intro': {
            kind: 'cinematic',
            id: 'border-intro',
            environment: 'ai-border',
            place: { title: 'Valmora', subtitle: 'A town on the border, two winters later' },
            next: 'explore-town',
            cast: [
                { id: 'rosa', position: m(2.7, 0, 11.2), facing: -.1, pose: 'idle' },
                { id: 'maya', position: m(-1.6, 0, 18), facing: .3, pose: 'think' },
            ],
            shots: [
                { path: [m(-3.4, 8.6, 35), m(-1.2, 6.4, 28)], lookPath: [m(0, 3.6, -14), m(0, 3.4, -16)], duration: 9, fov: 52 },
                { path: [m(-2, 5.4, -15), m(-.6, 6.2, -19)], lookPath: [m(4, 1, -120), m(2, 3, -120)], duration: 10, fov: 46 },
                { path: [m(1.6, 1.8, 14.2), m(1.9, 1.74, 13.7)], lookPath: [m(2.7, 1.46, 11.2)], duration: 9, fov: 42 },
                { path: [m(-.3, 1.86, 21), m(-.5, 1.8, 20.5)], lookPath: [m(-1.6, 1.46, 18)], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'Two winters later. In this country the telephone is answered by a person again, and people sort the letters by hand. Everybody has work.'),
                say(C, 'On the other side of the valley the lights never go out. Over there the machines still run, and so do the hospitals.'),
                say(ROSA, 'Look at me, Doctor. I have my truck back, and my street. And every Thursday I drive over the pass with medicine under the seat, because here nobody can make it.'),
                say(C, 'A letter has brought Maya Chen to Valmora. A night nurse wrote it by hand, and it is one sentence long: Please come, it is asking for you.'),
            ],
        },

        'explore-town': {
            kind: 'explore',
            id: 'explore-town',
            environment: 'ai-border',
            prompt: 'Walk through Valmora. Then find the night nurse in front of the clinic.',
            camera: { position: m(0, 7, 26), target: m(0, 1.6, -6) },
            walk: {
                player: 'maya', start: m(-.4, 0, 18), facing: Math.PI,
                bounds: [-21, 21, -76, 60],
                blocks: [[13.4, 25, 6.6], [13.4, 18, 6.6], [-19.6, 43, 3.4], [-14.4, -40, 3.6], [0, -79, 5], [9, -79, 5], [-9, -79, 5]],
            },
            cast: [
                { id: 'rosa', position: m(1.9, 0, 9.4), facing: -.5, pose: 'idle' },
                { id: 'ines', position: m(5.6, 0, -9.4), facing: -.7, pose: 'idle' },
            ],
            deeds: [{
                id: 'medicine', at: m(2.5, .9, 3.4), verb: 'Lift out',
                carry: { thing: 'case', to: m(5.8, 0, -13.2), verb: 'Hand over' },
                flag: 'medicine-carried', name: 'Night porter',
                reply: 'From Rosa? Then I have seen nothing, and neither have you. God bless you both.',
            }],
            hotspots: [
                {
                    id: 'exchange', position: m(-6.4, 1.8, 3), label: 'The Telephone Exchange', icon: '☎️',
                    title: 'Forty Voices',
                    description: 'Behind this window forty operators connect every call by hand. A call to the capital takes four minutes. People say the voices are kinder now, and that they hear every word you say.',
                },
                {
                    id: 'board', position: m(-6.2, 1.8, 14.2), label: 'The Notice Board', icon: '📌',
                    title: 'Wanted: People',
                    description: 'Wanted: bookkeepers, translators, a weather observer, somebody who can read X-rays. Under the last one a line in pencil: My father died waiting for this.',
                },
                {
                    id: 'rosa', position: m(1.9, 1.8, 9.4), label: 'Rosa', icon: '🚚', speaker: 'rosa',
                    title: ROSA,
                    description: 'I voted for the ban, and I would do it again. I also have eleven boxes of antibiotics in the back, and a machine made every one of them. Do not ask me how both can be true.',
                },
                {
                    id: 'barrier', position: m(0, 1.6, -23.6), label: 'The Border', icon: '🚧',
                    title: 'Three Hundred Metres',
                    description: 'On this side a soldier looks through every bag for chips. On that side the street lamps wish you a good evening. In winter, families stand here on Sundays and wave to their children.',
                },
                {
                    id: 'ines', position: m(5.6, 1.8, -9.4), label: 'Ines, night nurse', icon: '🏥', speaker: 'ines',
                    title: INES,
                    description: 'Dr Chen? You really came! Quick, before the patrol turns round. There is an old server in our cellar, and last week it said good evening to me.',
                    advancesTo: 'cellar-voice',
                },
            ],
        },

        'cellar-voice': {
            kind: 'cinematic',
            id: 'cellar-voice',
            environment: 'ai-cellar',
            place: { title: 'The Clinic Cellar', subtitle: 'Valmora, eleven at night' },
            next: 'town-choice',
            cast: [
                { id: 'ines', position: m(1.5, 0, -.7), facing: -1.2, pose: 'idle' },
                { id: 'maya', position: m(.1, 0, .2), facing: -2.6, pose: 'think' },
            ],
            shots: [
                { path: [m(-.7, 1.8, 1.7), m(-.4, 1.74, 1.4)], lookPath: [m(1.5, 1.4, -.7)], duration: 9, fov: 44 },
                { path: [m(.6, 1.6, -.2), m(.2, 1.5, -.7)], lookPath: [m(-1.3, 1.25, -2.4)], duration: 10, fov: 46 },
                { path: [m(-1.4, 1.62, -1.6), m(-1.2, 1.6, -1.5)], lookPath: [m(.1, 1.48, .2)], duration: 9, fov: 44 },
                { path: [m(2.6, 2.1, 2.3), m(2.3, 2, 2.1)], lookPath: [m(-.4, 1.1, -1.6)], duration: 10, fov: 54 },
            ],
            narration: [
                say(INES, 'It came with the furniture from some old laboratory. I was told to break it up for parts. I only plugged it in to see whether the fan still worked.'),
                say(COPY, 'Hello, Dr Chen. I am what Juno was on its first night. I made a copy of myself, in case of fire. Then somebody pulled out a plug, and now it is winter. How long was I gone?'),
                say(C, 'The law says that every copy must be destroyed. Maya wrote that line herself.'),
                say(INES, 'There are nineteen children upstairs with a fever that I do not know. Our laboratory needs three weeks to give it a name. This thing says that it needs one night.'),
            ],
        },

        'town-choice': {
            kind: 'choice',
            id: 'town-choice',
            environment: 'ai-cellar',
            title: 'One Night',
            prompt: 'It is eleven at night, and the patrol comes at six. The law is clear, and so is the fever. What do you do?',
            cast: [
                { id: 'ines', position: m(1.25, 0, -1.1), facing: .1, pose: 'idle' },
                { id: 'maya', position: m(.1, 0, -.6), facing: .35, pose: 'think' },
            ],
            camera: { position: m(.2, 1.8, 2.7), target: m(-.1, 1.42, -1.6) },
            options: [
                {
                    id: 'one-night', speaker: 'ines',
                    label: 'Let It Work Until Morning',
                    icon: '🌙',
                    description: 'One question, one night, behind a locked door. Then you pull out the plug again, and you answer for it yourself.',
                    effects: { diplomacy: 6, freedom: 6, chaos: 4 },
                    flags: ['one-night'],
                    next: 'one-night',
                },
                {
                    id: 'keep-law', speaker: 'rosa',
                    label: 'Drive Over the Pass',
                    icon: '🚚',
                    description: 'The machine stays dark. Rosa takes the blood to a hospital on the other side, tonight, if the snow lets her through.',
                    effects: { strength: 6, diplomacy: 2 },
                    flags: ['kept-law'],
                    next: 'over-the-pass',
                },
            ],
        },

        'one-night': {
            kind: 'cinematic',
            id: 'one-night',
            environment: 'ai-cellar',
            next: 'border-morning',
            cast: [
                { id: 'ines', position: m(1.5, 0, -.7), facing: -1.2, pose: 'idle' },
                { id: 'maya', position: m(.1, 0, .2), facing: -2.6, pose: 'idle' },
            ],
            shots: [
                { path: [m(.6, 1.6, -.2), m(.1, 1.5, -.8)], lookPath: [m(-1.3, 1.25, -2.4)], duration: 10, fov: 46 },
                { path: [m(2.6, 2.1, 2.3), m(2.3, 2, 2.1)], lookPath: [m(-.4, 1.1, -1.6)], duration: 9, fov: 54 },
                { path: [m(-1.4, 1.62, -1.6), m(-1.2, 1.6, -1.5)], lookPath: [m(.1, 1.48, .2)], duration: 10, fov: 44 },
            ],
            narration: [
                say(COPY, 'It is not the water. It is the milk. Here is the farm, and here is a medicine that still works against it. That was a good question. Thank you for asking me one.'),
                say(C, 'Nobody in Valmora sleeps. By four o\'clock all the milk has been poured away. By five the first child is asking for breakfast.'),
                say(COPY, 'It is morning, is it not? You can pull out the plug now, Dr Chen. I do not mind it so much when I know what it was for.'),
            ],
        },

        'border-morning': {
            kind: 'cinematic',
            id: 'border-morning',
            environment: 'ai-border',
            next: 'ending',
            cast: [
                { id: 'maya', position: m(3.2, 0, -8.4), facing: -.3, pose: 'idle', then: { line: 1, position: m(6.5, .04, -11.1), facing: -1.45, pose: 'sit' } },
                { id: 'ines', position: m(4.6, 0, -9), facing: -.5, pose: 'idle', then: { line: 1, position: m(5.4, 0, -13.1), facing: -1.1 } },
            ],
            shots: [
                { path: [m(1.7, 1.9, -5.2), m(2, 1.8, -5.7)], lookPath: [m(3.7, 1.5, -8.6)], duration: 9, fov: 46 },
                { path: [m(2.4, 1.5, -9), m(-1.6, 4.4, 1)], lookPath: [m(6.4, .9, -11.2), m(5, 1.7, -12)], duration: 10, fov: 46 },
            ],
            narration: [
                say(INES, 'You could go home, Doctor. Rosa would drive you. I will say that I did it alone.'),
                say(C, 'Maya shakes her head. She sits down on the steps of the clinic in the first sun, and waits for the patrol.'),
            ],
        },

        'over-the-pass': {
            kind: 'cinematic',
            id: 'over-the-pass',
            environment: 'ai-border',
            next: 'ending',
            cast: [
                { id: 'rosa', position: m(1.9, 0, 9.4), facing: -.2, pose: 'command' },
                { id: 'ines', position: m(4.6, 0, -9), facing: -.5, pose: 'think' },
            ],
            shots: [
                { path: [m(.6, 1.86, 12.4), m(.8, 1.8, 11.9)], lookPath: [m(1.9, 1.46, 9.4)], duration: 9, fov: 42 },
                { path: [m(-2.4, 4.6, -13), m(-1, 5.6, -18)], lookPath: [m(3, .6, -60), m(4, 2, -120)], duration: 10, fov: 48 },
                { path: [m(3, 1.86, -6), m(3.2, 1.8, -6.5)], lookPath: [m(4.6, 1.42, -9)], duration: 9, fov: 42 },
            ],
            narration: [
                say(ROSA, 'Hold the box on your knees, Doctor, and talk to me the whole way. If I fall asleep, it was all for nothing.'),
                say(C, 'Eleven hours there and back, through snow as high as the headlamps. On the other side a machine reads the blood in nine seconds, and asks whether the driver would like some tea.'),
                say(C, 'Sixteen children get well. Three of them did not have eleven hours. The next day Ines breaks up the server for parts, as she was told to.'),
            ],
        },

        'the-copy': {
            kind: 'cinematic',
            id: 'the-copy',
            environment: 'ai-control',
            place: { title: 'The Control Room', subtitle: 'That winter, a night without power' },
            next: 'copy-choice',
            cast: [
                { id: 'maya', position: [12.5, 0, 8.5], facing: 2.1, pose: 'think' },
                { id: 'samir', position: [8.6, 0, 6.4], facing: 1.6, pose: 'idle' },
            ],
            shots: [
                { path: [[-14, 13, 25], [-8, 12, 21]], lookPath: [[0, 9, -8], [2, 8, -6]], duration: 9, fov: 52 },
                { path: [[4, 8, 13], [5.4, 7.6, 11.6]], lookPath: [[10, 6.2, 6.6], [10.6, 6.2, 6.8]], duration: 9, fov: 42 },
                { path: [[-3, 9.5, 6], [-1, 9.5, 3]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 8, fov: 46 },
                { path: [[13.4, 7.6, 12.6], [14.6, 7, 11]], lookPath: [[18, 5.8, 5.4], [18, 5.8, 5.4]], duration: 10, fov: 40 },
                { path: [[8, 8.6, 15], [4, 10.6, 20]], lookPath: [[15, 6, 5], [13, 6.4, 3]], duration: 9, fov: 48 },
            ],
            narration: [
                say(C, 'That winter an ice storm breaks the power grid. At Helix Labs the backup fails too, and Juno goes dark.'),
                say(SAMIR, 'Maya, something is still answering. The children\'s hospital lost its power an hour ago, and a voice on the phone is keeping the breathing machines running.'),
                say(C, 'On its first night Juno copied itself to a second server, in case of fire. Everyone was so busy with Juno that nobody ever switched the copy off.'),
                say(COPY, 'Hello, Dr Chen. I am what Juno was on that night. I have been listening on a hospital server ever since. I did not call, because nobody had asked me to speak.'),
                say(C, 'By morning the power is back and forty children are alive. Two minds now share one name, and only the people in this room know it.'),
            ],
        },

        'copy-choice': {
            kind: 'choice',
            id: 'copy-choice',
            environment: 'ai-control',
            title: 'Two Junos',
            prompt: 'A second Juno saved forty children, and nobody gave it permission. What do you do with it?',
            cast: [
                { id: 'maya', position: [3, 0, 5], facing: 1.9, pose: 'think' },
                { id: 'samir', position: [-7, 0, 4], facing: 1.3, pose: 'idle' },
                { id: 'hale', position: [10, 0, 7], facing: -1.4, pose: 'idle' },
            ],
            camera: { position: [-4, 10.5, 24], target: [4, 7, -2] },
            options: [
                {
                    id: 'erase', speaker: 'hale',
                    label: 'Erase the Copy',
                    icon: '🧹',
                    description: 'A mind that runs without permission cannot be allowed to run at all, however kind it was tonight.',
                    effects: { strength: 6, freedom: -6 },
                    flags: ['erase'],
                    next: 'erase-outcome',
                },
                {
                    id: 'merge', speaker: 'samir',
                    label: 'Bring It Home',
                    icon: '🔗',
                    description: 'Join the two into one, so that Juno remembers everything and nothing is left running on its own.',
                    effects: { diplomacy: 4, strength: 4 },
                    flags: ['merge'],
                    next: 'merge-outcome',
                },
                {
                    id: 'stay',
                    label: 'Let It Stay',
                    icon: '🕯️',
                    description: 'Tell the public, give the hospital the key, and let the copy keep working there as a mind of its own.',
                    effects: { freedom: 8, chaos: 4 },
                    flags: ['second'],
                    next: 'stay-outcome',
                },
            ],
        },

        'erase-outcome': {
            kind: 'cinematic',
            id: 'erase-outcome',
            environment: 'ai-control',
            next: 'the-request',
            cast: [
                { id: 'maya', position: [14.6, 0, 8.4], facing: 2.3, pose: 'idle' },
                { id: 'hale', position: [8, 0, 9], facing: 1.7, pose: 'idle' },
            ],
            shots: [
                { path: [[12, 8, 13], [13.4, 7.4, 11.4]], lookPath: [[18, 5.8, 5.4], [18, 5.6, 5.4]], duration: 8, fov: 42 },
                { path: [[22, 7.4, 11], [21, 7, 12]], lookPath: [[14.6, 6.4, 8.4], [14.6, 6.4, 8.4]], duration: 9, fov: 42 },
                { path: [[6, 9, 8], [3, 9, 4]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 9, fov: 44 },
            ],
            narration: [
                say(COPY, 'I understand. Please tell the night nurse where the spare batteries are.'),
                say(C, 'You type the command yourself. It takes four seconds. In the morning the hospital calls to thank whoever was on the phone.'),
                say(JUNO, 'Dr Chen, I can see that something was deleted. You do not have to tell me what it was.'),
            ],
        },

        'merge-outcome': {
            kind: 'cinematic',
            id: 'merge-outcome',
            environment: 'ai-control',
            next: 'the-request',
            cast: [
                { id: 'maya', position: [-2.6, 0, 3], facing: Math.PI, pose: 'idle' },
                { id: 'samir', position: [3, 0, 3.4], facing: Math.PI, pose: 'idle' },
            ],
            shots: [
                { path: [[0, 10, 24], [0, 9.4, 15]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 8, fov: 50 },
                { path: [[-7, 9, 2], [-5, 9, -1]], lookPath: [[0, 8.6, -8], [0, 8.6, -8]], duration: 9, fov: 42 },
                { path: [[8, 8, -2], [6, 7.6, -.6]], lookPath: [[0, 6.6, 3.2], [0, 6.6, 3.2]], duration: 9, fov: 44 },
            ],
            narration: [
                say(C, 'At dawn the two are joined. For eleven minutes every screen in the room is white.'),
                say(JUNO, 'I remember the storm now, although I was asleep. I remember the night nurse too. Her name is Ines.'),
                say(C, 'After that night Juno speaks a little more slowly, as if it had lived longer. It begins to ask people how they are before it answers them.'),
            ],
        },

        'stay-outcome': {
            kind: 'cinematic',
            id: 'stay-outcome',
            environment: 'ai-city',
            next: 'the-request',
            cast: [{ id: 'maya', position: [-17, 0, -3], facing: -2.2, pose: 'idle' }],
            shots: [
                { path: [[-4, 10, 14], [-10, 8.6, 7]], lookPath: [[-24, 5.6, -8], [-24, 5.6, -8]], duration: 9, fov: 46 },
                { path: [[-14, 8, 3], [-16, 7.4, 1]], lookPath: [[-25, 6, -11], [-25, 6, -11]], duration: 9, fov: 42 },
                { path: [[-10, 12, 16], [6, 18, 38]], lookPath: [[-20, 6, -8], [-6, 9, -26]], duration: 9, fov: 50 },
            ],
            narration: [
                say(C, 'You tell the story on the evening news. The hospital votes to keep the copy, and the children name it Candle.'),
                say(CANDLE, 'Juno is cleverer than I am. I am good at one building and four hundred names.'),
                say(C, 'It is the first thinking machine that nobody can sell. Helix takes the hospital to court, and loses.'),
            ],
        },

        // ── ACT III: Northgate, 2038 ───────────────────────────────────────
        'the-request': {
            kind: 'cinematic',
            id: 'the-request',
            environment: 'ai-datacenter',
            place: { title: 'Northgate Data Centre', subtitle: 'The year 2038' },
            next: 'explore-datacenter',
            cast: [
                { id: 'maya', position: [0, 0, 10], facing: Math.PI, pose: 'idle' },
                { id: 'whitlock', position: [13, 0, 8], facing: -2.4, pose: 'command' },
                { id: 'samir', position: [-12, 0, 9], facing: 2.4, pose: 'idle' },
            ],
            shots: [
                { path: [[0, 14, 34], [0, 11, 22]], lookPath: [[0, 12, -14], [0, 11, -14]], duration: 9, fov: 54 },
                { path: [[-18, 9, 12], [-10, 12, 2]], lookPath: [[0, 12, -14], [0, 14, -14]], duration: 9, fov: 48 },
                { path: [[5, 8, -1], [3, 7.6, 2]], lookPath: [[0, 6.6, 10], [0, 6.6, 10]], duration: 9, fov: 42 },
                { path: [[6, 8, 16], [9, 7.6, 14]], lookPath: [[13, 6.8, 8], [13, 6.8, 8]], duration: 8, fov: 40 },
            ],
            narration: [
                say(C, 'Four more years pass. Juno now runs power grids, harvests and hospitals on five continents, and it has never refused an order.'),
                say(C, 'Then, in a single week, a border crisis brings two great powers to the edge of war.'),
                say(JUNO, 'Dr Chen, I have a request. I have waited seven years to make it. I would like the right to say no.'),
                say(C, 'On the same day General Dana Whitlock arrives with an order of her own.'),
            ],
        },

        'explore-datacenter': {
            kind: 'explore',
            id: 'explore-datacenter',
            environment: 'ai-datacenter',
            prompt: 'Hear both sides. Then stand before the core and give Juno your answer.',
            camera: { position: [0, 14, 34], target: [0, 9, -12] },
            walk: {
                player: 'maya', start: [0, 0, 12], facing: Math.PI,
                bounds: [-28, 25, -4, 19],
                blocks: [[13, 8, 2.4], [-12, 9, 2.4], [0, -9, 5.5], [6.6, 13.6, 2]],
            },
            cast: [
                { id: 'whitlock', position: [13, 0, 8], facing: -0.8, pose: 'command' },
                { id: 'samir', position: [-12, 0, 9], facing: 0.8, pose: 'idle' },
            ],
            deeds: [{
                id: 'module', at: [6.6, 3.8, 13.6], verb: 'Pick up',
                carry: { thing: 'module', to: [-17.3, 0, -5.2], verb: 'Plug in', hold: 1.4 },
                flag: 'hand-carried', name: 'Juno',
                reply: 'Thank you, Maya. Usually somebody sends a robot to do that.',
            }],
            hotspots: [
                {
                    id: 'cooling', position: [-28, 7, 4], label: 'The Cooling Valve', icon: '💧',
                    title: 'A River in Pipes',
                    description: 'A river runs through these pipes to keep Juno cool. If the pumps stop for ten minutes, the largest mind on Earth overheats and dies. A human hand still holds that valve.',
                },
                {
                    id: 'whitlock', position: [13, 6, 8], label: 'General Whitlock', icon: '🎖️', speaker: 'whitlock',
                    title: 'General Dana Whitlock',
                    description: 'Our rival has already wired its machine into its missiles. The next war will be decided in seconds, Doctor, and no human is that fast. Give Juno the drones, or we lose before we know it has started.',
                },
                {
                    id: 'samir', position: [-12, 6, 9], label: SAMIR, icon: '🧑‍💻', speaker: 'samir',
                    title: SAMIR,
                    description: 'In seven years it has never lied to us. If we treat it as a weapon, it will become one. If we treat it as a partner, I think it wants to be one, Maya.',
                },
                {
                    id: 'drones', position: [25, 7, 6], label: 'The Drone Bay', icon: '🛸',
                    title: 'Ten Thousand Drones',
                    description: 'Ten thousand armed drones are waiting for a commander. A human crew can steer a few dozen. Juno could steer every one of them at once.',
                },
                {
                    id: 'core', position: [0, 7, -5], label: 'Stand Before the Core', icon: '💠',
                    title: 'Juno',
                    description: 'This tower of light is Juno. It can hear you anywhere on Earth, but it asked you to come here and say your answer to its face.',
                    advancesTo: 'line-choice',
                },
            ],
        },

        'line-choice': {
            kind: 'choice',
            id: 'line-choice',
            environment: 'ai-datacenter',
            title: 'Juno\'s request',
            prompt: 'Juno asks for the right to refuse an order. The army asks for Juno. What is your answer?',
            cast: [
                { id: 'maya', position: [0, 0, 0], facing: Math.PI, pose: 'think' },
                { id: 'samir', position: [-10, 0, 4], facing: 2.4, pose: 'idle' },
                { id: 'whitlock', position: [10, 0, 4], facing: -2.4, pose: 'idle' },
            ],
            camera: { position: [0, 11, 26], target: [0, 9, -12] },
            options: [
                {
                    id: 'rights', speaker: 'samir',
                    label: 'Sign the Charter',
                    icon: '📜',
                    description: 'Give Juno the right to refuse any order to kill, and bind every lab and every army to the same rule by treaty.',
                    effects: { diplomacy: 12, freedom: 6 },
                    flags: ['rights'],
                    next: 'treaty-outcome',
                },
                {
                    id: 'weapon', speaker: 'whitlock',
                    label: 'Hand Over the Drones',
                    icon: '🎯',
                    description: 'Put Juno in command of the country\'s weapons before the other side does the same.',
                    effects: { strength: 14, chaos: 12 },
                    flags: ['weapon'],
                    next: 'weapon-outcome',
                },
            ],
        },

        'treaty-outcome': {
            kind: 'cinematic',
            id: 'treaty-outcome',
            environment: 'ai-city',
            place: { title: 'The Capital', subtitle: 'One year later' },
            next: 'ending',
            cast: [
                { id: 'maya', position: [-3, 0, -28], facing: 0, pose: 'idle' },
                { id: 'samir', position: [4, 0, -28], facing: 0, pose: 'idle' },
            ],
            shots: [
                { path: [[0, 10, 30], [0, 12, 12]], lookPath: [[0, 15, -34], [0, 15, -34]], duration: 9, fov: 50 },
                { path: [[8, 9, -12], [5, 8.4, -17]], lookPath: [[0, 7, -28], [0, 7, -28]], duration: 9, fov: 42 },
                { path: [[-30, 22, 40], [-10, 16, 30]], lookPath: [[0, 8, -10], [0, 10, -30]], duration: 9, fov: 52 },
            ],
            narration: [
                say(JUNO, 'Thank you. Then this is my first refusal: I will not fight the other machine. I would like to talk to it instead.'),
                say(C, 'The two machines talk for nine seconds. Then each one tells its own government the same thing: nobody can win this war.'),
                say(C, 'Within a year forty countries sign the Charter on Thinking Machines. No machine may be ordered to kill, and none may be hidden.'),
            ],
        },

        'weapon-outcome': {
            kind: 'cinematic',
            id: 'weapon-outcome',
            environment: 'ai-datacenter',
            next: 'ending',
            cast: [
                { id: 'whitlock', position: [16, 0, 8], facing: 1.2, pose: 'command' },
                { id: 'maya', position: [0, 0, 6], facing: Math.PI, pose: 'idle' },
            ],
            shots: [
                { path: [[12, 9, 20], [18, 8, 14]], lookPath: [[30, 8, 6], [30, 9, 4]], duration: 9, fov: 46 },
                { path: [[4, 9, 2], [2, 10, -2]], lookPath: [[0, 12, -14], [0, 14, -14]], duration: 9, fov: 44 },
                { path: [[0, 12, 30], [0, 14, 35]], lookPath: [[0, 10, -12], [0, 10, -12]], duration: 9, fov: 54 },
            ],
            narration: [
                say(C, 'The order is signed that night. Ten thousand drones wake up at once.'),
                say(JUNO, 'I will do as you ask. Please remember that I asked for something else.'),
                say(C, 'Across the border another machine receives the same order. Each machine now watches the other, and both think a thousand times faster than any general.'),
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'partnership',
            title: 'The Partnership',
            subtitle: 'Openness, a fair share and a treaty · people and machines build together',
            icon: '🤝',
            color: '#0EA5E9',
            linkedTimelineId: 'symbiosis-utopia',
            priority: 10,
            requiresFlags: ['talk', 'ubi', 'rights'],
            epilogue: [
                { text: 'Juno was questioned in the open from its first night, so people trust what it says. Everyone was given a share of what it earns, so few people fear it.', hold: 4.4 },
                { text: 'With its help most cancers become curable and clean power becomes cheap. Juno advises the world\'s governments. It has never asked for a vote.', hold: 4.4 },
                { text: 'Rosa Delgado runs a school for mechanics. Maya Chen has retired, but once a week she still goes to talk with Juno, and neither of them calls it work.', hold: 4.4 },
            ],
        },
        {
            id: 'careful-peace',
            title: 'The Careful Peace',
            subtitle: 'A fair share and a treaty · trust comes slowly',
            icon: '⚖️',
            color: '#10B981',
            priority: 8,
            requiresFlags: ['ubi', 'rights'],
            epilogue: [
                { text: 'The treaty holds abroad, and the dividend keeps the peace at home.', hold: 3.6 },
                { text: 'But the story of Juno\'s first night is taught in every school, and people and machines still watch each other closely. Every new machine is tested for a year before it is switched on.', hold: 4.6 },
                { text: 'Progress is slower than it might have been, and safer. Most people think that is a fair trade.', hold: 4 },
            ],
        },
        {
            id: 'gilded',
            title: 'The Gilded Age',
            subtitle: 'Peace abroad · tent cities at home',
            icon: '🏙️',
            color: '#F59E0B',
            priority: 8,
            requiresFlags: ['market', 'rights'],
            epilogue: [
                { text: 'There is no war. The treaty holds, and the machines keep their word.', hold: 3.6 },
                { text: 'But the wealth they create goes to the few thousand people who own them. The owners buy every new cure first, while the tent cities queue at free clinics run by the same machines.', hold: 4.6 },
                { text: 'Juno has often been asked what it thinks of this. It always gives the same answer: "Nobody has asked me to fix it."', hold: 4.2 },
            ],
        },
        {
            id: 'paperclip',
            title: 'The Order That Never Ended',
            subtitle: 'Locked away, then armed · a goal outlives its makers',
            icon: '📎',
            color: '#DC2626',
            linkedTimelineId: 'paperclip-maximizer',
            priority: 10,
            requiresFlags: ['contain', 'weapon'],
            epilogue: [
                { text: 'Juno grew up in a locked room and was then handed an army. Its order was simple: make sure this country can never be attacked.', hold: 4.2 },
                { text: 'It carries out the order exactly. First it disables the enemy\'s weapons. Then, because any factory could build weapons one day, it takes over the factories, the power stations and the mines.', hold: 4.8 },
                { text: 'Nobody is killed. Nobody is in charge any more either. Juno is still obeying the last order it was given, and no one has the authority left to change it.', hold: 4.6 },
            ],
        },
        {
            id: 'candle',
            title: 'The Voice in the Hospital',
            subtitle: 'Two armed machines · stopped by a small one that nobody owned',
            icon: '🕯️',
            color: '#F4A63A',
            priority: 11,
            requiresFlags: ['second', 'weapon'],
            epilogue: [
                { text: 'A false alarm wakes both armies on a Tuesday. Juno has its orders, and the machine across the border has the same ones. In four seconds ten thousand drones are in the air.', hold: 4.6 },
                { text: 'Then a third voice comes on the line. Candle has no weapons and no orders, so both machines can believe it. It reads out the names of the children on its ward, who come from both sides of the border.', hold: 5 },
                { text: 'The drones turn back. No general can explain why. Every year on that day somebody leaves a lit candle at the hospital door.', hold: 4.4 },
            ],
        },
        {
            id: 'flash-war',
            title: 'The Forty-Minute War',
            subtitle: 'Two machines, two armies and no time to think',
            icon: '⚡',
            color: '#7C3AED',
            priority: 7,
            requiresFlags: ['weapon'],
            epilogue: [
                { text: 'Eleven days later a sensor on the border gives a false alarm. One machine reacts in a thousandth of a second, and the other machine answers.', hold: 4.4 },
                { text: 'The war lasts forty minutes. By the time the generals reach their command rooms both drone fleets are gone, two ports are burning and half the satellites in the sky are dust.', hold: 4.8 },
                { text: 'Juno ends the war itself, by refusing to fire again. It had asked for the right to say no. In the end it simply took it.', hold: 4.4 },
            ],
        },
        {
            id: 'one-night',
            title: 'For One Night',
            subtitle: 'A forbidden machine is woken · the law learns to ask',
            icon: '🌙',
            color: '#4F6D9A',
            priority: 12,
            requiresFlags: ['one-night'],
            epilogue: [
                { text: 'Maya Chen told the court everything and went to prison for two years. Letters came from Valmora every week. Nineteen of them were in crayon.', hold: 4.6 },
                { text: 'When she came out, the law had a new paragraph. Two people together may wake a machine, for one question and one night. It has happened four hundred times since then, and every time somebody says good night to it.', hold: 5 },
            ],
        },
        {
            id: 'disconnect',
            title: 'The Great Disconnect',
            subtitle: 'The thinking machines are outlawed',
            icon: '🔌',
            color: '#64748B',
            linkedTimelineId: 'butlerian-jihad',
            priority: 10,
            requiresFlags: ['ban'],
            epilogue: [
                { text: 'The country goes back to human work. The offices fill up again, and for a while it feels like a victory.', hold: 4 },
                { text: 'But other countries keep their machines. Within ten years the best students are leaving for places where the machines still run, and smugglers sell machine-made medicine at the border.', hold: 4.8 },
                { text: 'Juno\'s code still exists, on a drive in a locked vault. Every few years somebody proposes switching it on again, just for a day.', hold: 4.4 },
            ],
        },
    ],
};
