/* COVID-19 interactive episode: "The Warning". Wuhan Central Hospital on 30 December 2019, a
   European capital in March 2020 and a vaccine plant in December 2020. The player is Dr Lin
   Mei, an invented emergency doctor; the events around her are real. Li Wenliang appears
   only in the Chronicle's factual narration. */
import type { ExperienceScript, NarrationLine } from '../types';

const C = 'The Chronicle';
const CHEN = 'Nurse Chen Jing';
const ZHAO = 'Director Zhao';
const ROSSI = 'Nurse Elena Rossi';
const NKOSI = 'Dr Thabo Nkosi';
const WHITMAN = 'Claire Whitman';
const PM = 'The Prime Minister';
const say = (speaker: string, text: string): NarrationLine => ({ speaker, text });

export const covidPandemicScript: ExperienceScript = {
    chapterId: 'covid-pandemic',
    title: 'The Warning',
    era: 'Wuhan · 2019',
    startBeat: 'intro',
    initialStats: { chaos: 45, freedom: 50, diplomacy: 45, strength: 40 },
    defaultEnding: 'our-history',

    characters: {
        linmei: {
            id: 'linmei', name: 'Dr Lin Mei', role: 'Emergency doctor at Wuhan Central Hospital',
            face: '', outfit: 'labcoat', robe: '#3f7f8f', accent: '#8fc7c2', breeches: '#2f3a44',
        },
        chen: {
            id: 'chen', name: CHEN, role: 'Head nurse of the emergency ward',
            face: '', outfit: 'scrubs', robe: '#5aa7a0', accent: '#e9efee',
        },
        zhao: {
            id: 'zhao', name: ZHAO, role: 'Hospital discipline office',
            face: '', outfit: 'suit', robe: '#2b2f36', accent: '#8a2f2a', breeches: '#25282e',
        },
        pm: {
            id: 'pm', name: PM, role: 'Head of the government',
            face: '', outfit: 'suit', robe: '#1f2a44', accent: '#2f6f9c', breeches: '#1a2238',
        },
        rossi: {
            id: 'rossi', name: ROSSI, role: 'Intensive care nurse',
            face: '', outfit: 'scrubs', robe: '#3f6fa8', accent: '#e9efee',
        },
        marco: {
            id: 'marco', name: 'Marco', role: 'Café owner',
            face: '', outfit: 'casual', robe: '#7a3a36', accent: '#f4efe2', breeches: '#2b2f36',
        },
        nkosi: {
            id: 'nkosi', name: NKOSI, role: 'Health delegate from southern Africa',
            face: '', outfit: 'suit', robe: '#3d5560', accent: '#d9dfe2', breeches: '#2c3a42',
        },
        whitman: {
            id: 'whitman', name: WHITMAN, role: 'Chief executive of the vaccine maker',
            face: '', outfit: 'suit', robe: '#5a2f45', accent: '#e8d9a8', breeches: '#3c2030',
        },
    },

    beats: {
        // ── ACT I: Wuhan Central Hospital, 30 December 2019 ────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'covid-hospital',
            place: { title: 'Wuhan Central Hospital', subtitle: '30 December 2019' },
            next: 'explore-hospital',
            cast: [
                { id: 'linmei', position: [2, 0, 6], facing: 0.4, pose: 'idle' },
                { id: 'chen', position: [-13, 0, 8], facing: 0.8, pose: 'idle' },
            ],
            shots: [
                { path: [[6.1, 8.67, 27], [2, 8, 24]], lookPath: [[-4.8, 5.19, 1], [-5, 5.32, 1]], duration: 9, fov: 52 },
                { path: [[-20, 7, 0], [-10, 6.6, -1]], lookPath: [[-10, 3.4, -12], [0, 3.4, -12]], duration: 9, fov: 44 },
                { path: [[17, 7.6, 4], [20, 7.6, 1]], lookPath: [[24, 7.6, -4.6], [24.6, 7.6, -4.6]], duration: 9, fov: 36 },
                { path: [[12, 8.4, 18], [9, 8, 15.5]], lookPath: [[2, 6.2, 6], [2, 6.2, 6]], duration: 9, fov: 40 },
            ],
            narration: [
                say(C, 'Wuhan, China, a city of eleven million people. It is the last week of December 2019, and the emergency ward is filling with patients who cannot breathe.'),
                say(C, 'Their lungs look alike on every scan, and no medicine helps. Several of them worked at the same seafood market.'),
                say(C, 'This afternoon a laboratory report reached the hospital. One line on it has been circled in red: SARS coronavirus.'),
                say(C, 'You are Dr Lin Mei, an emergency doctor here. Lin Mei is invented. Everything she is about to see really happened.'),
            ],
        },

        'explore-hospital': {
            kind: 'explore',
            id: 'explore-hospital',
            environment: 'covid-hospital',
            prompt: 'Look around your ward. Then sit down at your desk and decide what to do with what you know.',
            camera: { position: [0, 12, 30], target: [0, 6, -6] },
            walk: {
                player: 'linmei', start: [2, 0, 9], facing: Math.PI,
                bounds: [-25, 25, -3, 15],
                blocks: [[-19, 6, 5.4], [-23, 10, 3.4], [-13, 9, 2.2], [9, 10, 2.2], [21.6, 2, 3], [21.6, 6, 3], [21.6, 9, 3]],
            },
            cast: [
                { id: 'chen', position: [-13, 0, 9], facing: 0.8, pose: 'idle' },
                { id: 'zhao', position: [9, 0, 10], facing: -0.6, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'report', position: [20.5, 8, -3.6], label: 'The Lab Report', icon: '🧪',
                    title: 'Circled in Red',
                    description: 'The report says "SARS coronavirus". SARS killed almost eight hundred people in 2003. If this is a new cousin of that virus, it can pass from one person to the next.',
                },
                {
                    id: 'beds', position: [-7, 7, -4], label: 'The Isolation Beds', icon: '🛏️',
                    title: 'Seven Patients',
                    description: 'Seven patients have the same pneumonia. Most of them worked at the Huanan seafood market. But one is the mother of a market worker, and she has never set foot there.',
                },
                {
                    id: 'chat', position: [-20, 7, 6.6], label: 'The Doctors\' Chat', icon: '💬',
                    title: 'A Warning to Friends',
                    description: 'An eye doctor at this hospital, Li Wenliang, has just written to his old classmates: seven cases like SARS, tell your families to take care. Within hours his message is all over the internet.',
                },
                {
                    id: 'chen', position: [-13, 6, 9], label: CHEN, icon: '😷', speaker: 'chen',
                    title: CHEN,
                    description: 'Dr Lin, two of our nurses went home with a fever today. We are wearing the same thin masks we wear for a cold. Should I tell the others to be afraid?',
                },
                {
                    id: 'zhao', position: [9, 6, 10], label: ZHAO, icon: '📋', speaker: 'zhao',
                    title: ZHAO,
                    description: 'Doctor, the city health commission has given an order. Nobody may share information about this illness without permission. Do not start a panic before the holiday.',
                },
                {
                    id: 'desk', position: [19.4, 6, 5], label: 'Sit Down at Your Desk', icon: '☎️',
                    title: 'What You Know',
                    description: 'In this city forty thousand families are preparing a holiday banquet, and millions more are packing to travel for the New Year. You know something that they do not.',
                    advancesTo: 'warning-choice',
                },
            ],
        },

        'warning-choice': {
            kind: 'choice',
            id: 'warning-choice',
            environment: 'covid-hospital',
            title: 'What you know',
            prompt: 'You have seen the report and the patients. The order is to say nothing. What do you do?',
            cast: [
                { id: 'linmei', position: [0, 0, 6], facing: 0, pose: 'think' },
                { id: 'zhao', position: [8, 0, 8], facing: -0.5, pose: 'idle' },
                { id: 'chen', position: [-8, 0, 8], facing: 0.5, pose: 'idle' },
            ],
            camera: { position: [0, 9.5, 26], target: [0, 6.4, 0] },
            options: [
                {
                    id: 'silence', historical: true, speaker: 'zhao',
                    label: 'Obey the Order',
                    icon: '🤐',
                    description: 'Treat your patients, protect your staff as well as you can, and leave the announcement to the authorities.',
                    effects: { strength: 4, freedom: -8 },
                    flags: ['silence'],
                    next: 'silence-outcome',
                },
                {
                    id: 'warn', speaker: 'chen',
                    label: 'Sound the Alarm',
                    icon: '📣',
                    description: 'Send the report to every hospital in the city and to the press tonight, under your own name.',
                    effects: { freedom: 10, chaos: 6 },
                    flags: ['warn'],
                    next: 'warn-outcome',
                },
            ],
        },

        'silence-outcome': {
            kind: 'cinematic',
            id: 'silence-outcome',
            environment: 'covid-city',
            place: { title: 'Wuhan', subtitle: 'January 2020' },
            next: 'europe-intro',
            cast: [{ id: 'linmei', position: [6, 0, -24], facing: 0.3, pose: 'idle' }],
            shots: [
                { path: [[30, 24, 84], [16, 15, 64]], lookPath: [[0, 12, -40], [0, 10, -40]], duration: 9, fov: 52 },
                { path: [[-34, 9, 60], [-10, 8, 62]], lookPath: [[-10, 5, 46], [14, 5, 46]], duration: 9, fov: 48 },
                { path: [[14, 8, -10], [11, 7.6, -15]], lookPath: [[6, 6.6, -24], [6, 6.6, -24]], duration: 9, fov: 42 },
                { path: [[0, 10, 30], [0, 18, 46]], lookPath: [[0, 12, 0], [0, 13, -20]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'In the first days of January the police announce that eight people have been punished for spreading rumours. Li Wenliang is made to sign a statement saying that he lied.'),
                say(C, 'For three weeks the city is told that the illness does not spread between people. The hospitals fill up, and doctors and nurses begin to fall sick.'),
                say(C, 'On the twentieth of January the government admits the truth. Three days later Wuhan is sealed off. By then five million people have already left for the holiday.'),
                say(C, 'Li Wenliang catches the virus from a patient and dies on the seventh of February, aged thirty-three. Shortly before, he told a reporter that a healthy society should have more than one voice.'),
            ],
        },

        'warn-outcome': {
            kind: 'cinematic',
            id: 'warn-outcome',
            environment: 'covid-city',
            place: { title: 'Wuhan', subtitle: 'January 2020' },
            next: 'ending',
            cast: [{ id: 'linmei', position: [4, 0, 24], facing: 0.2, pose: 'idle' }],
            shots: [
                { path: [[9, 8, 38], [7, 7.4, 33]], lookPath: [[4, 6.6, 24], [4, 6.6, 24]], duration: 9, fov: 42 },
                { path: [[30, 22, 80], [10, 14, 62]], lookPath: [[0, 6, 40], [0, 10, -30]], duration: 9, fov: 52 },
                { path: [[-20, 16, 30], [-6, 20, 44]], lookPath: [[0, 12, -10], [0, 13, -30]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'By morning your message has reached every hospital in China, and by night the newspapers of the world. Director Zhao suspends you, but the warning cannot be taken back.'),
                say(C, 'With the whole world watching, the city acts. The market is closed, the banquets are cancelled, and travel out of Wuhan stops three weeks sooner than it did in our history.'),
                say(C, 'Researchers later worked out what those three weeks were worth. Acting that much sooner could have cut the early cases in China by ninety-five in every hundred.'),
            ],
        },

        // ── ACT II: a European capital, March 2020 ─────────────────────────
        'europe-intro': {
            kind: 'cinematic',
            id: 'europe-intro',
            environment: 'covid-city',
            place: { title: 'A European Capital', subtitle: 'March 2020' },
            next: 'explore-city',
            cast: [
                { id: 'linmei', position: [0, 0, 30], facing: 0.3, pose: 'idle' },
                { id: 'rossi', position: [-6, 0, 4], facing: 0.6, pose: 'idle' },
            ],
            shots: [
                { path: [[34, 26, 86], [18, 16, 64]], lookPath: [[0, 12, -40], [0, 10, -40]], duration: 9, fov: 52 },
                { path: [[10, 9, 22], [4, 8, 16]], lookPath: [[-14, 4.5, -4], [-16, 4.5, -14]], duration: 9, fov: 46 },
                { path: [[-7, 8.4, 43], [-5, 8, 40]], lookPath: [[0, 6.4, 30], [0, 6.4, 30]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'The virus travels faster than the news about it. By March it is in more than a hundred countries.'),
                say(C, 'In northern Italy the hospitals run out of beds, and then of ventilators. In Bergamo army trucks carry the coffins away at night, because the city can no longer bury its dead.'),
                say(C, 'China has sent doctors who have already fought the virus to help. You are one of them, and today the Prime Minister of this country wants your advice.'),
            ],
        },

        'explore-city': {
            kind: 'explore',
            id: 'explore-city',
            environment: 'covid-city',
            prompt: 'See what the virus has done to this city. Then give the Prime Minister your advice.',
            camera: { position: [4, 22, 70], target: [0, 9, -34] },
            walk: {
                player: 'linmei', start: [0, 0, 30], facing: Math.PI,
                bounds: [-44, 44, -33, 40],
                blocks: [[-17, -28, 6.5], [-17, -15, 6.5], [-17, -2, 6.5], [-17, 11, 6.5], [22, -26, 8], [30, -14, 7], [-6, 4, 2.4], [30, 12, 2.4], [6, -30, 2.4], [38, 6, 2], [38, 12, 2], [38, 18, 2], [42, 9, 2], [42, 15, 2], [-40, 22, 3], [-40, -18, 3], [40, -28, 3], [-26, 34, 3], [26, 34, 3]],
            },
            cast: [
                { id: 'rossi', position: [-6, 0, 4], facing: 0.6, pose: 'idle' },
                { id: 'marco', position: [30, 0, 12], facing: -0.9, pose: 'idle' },
                { id: 'pm', position: [6, 0, -30], facing: 0.1, pose: 'think' },
            ],
            hotspots: [
                {
                    id: 'ambulances', position: [-17, 8, -8], label: 'The Ambulance Queue', icon: '🚑',
                    title: 'Nine Hours',
                    description: 'These ambulances have waited nine hours to unload, because there is no free bed inside. The doctors are now choosing which patients get a ventilator.',
                },
                {
                    id: 'rossi', position: [-6, 6, 4], label: ROSSI, icon: '😷', speaker: 'rossi',
                    title: ROSSI,
                    description: 'I have worked twenty days without a day off. Yesterday I held a phone to a man\'s ear so that his daughter could say goodbye. Please, Doctor. Tell them to close everything.',
                },
                {
                    id: 'board', position: [27, 9, -11], label: 'The Case Board', icon: '📈',
                    title: 'Doubling',
                    description: 'The number of cases here doubles every three days. A thousand today means eight thousand in nine days and sixty-four thousand in eighteen. The hospitals have room for five thousand.',
                },
                {
                    id: 'marco', position: [30, 6, 12], label: 'Marco\'s Café', icon: '☕', speaker: 'marco',
                    title: 'Marco',
                    description: 'This café was my father\'s. If I close for two months I lose it, and my eight waiters lose their wages. Is there no way to fight this thing that lets us live?',
                },
                {
                    id: 'pm', position: [6, 6, -30], label: 'Advise the Prime Minister', icon: '🏛️', speaker: 'pm',
                    title: PM,
                    description: 'Doctor, my experts disagree with each other, and I must speak to the nation in an hour. You have seen this illness with your own eyes. What would you do?',
                    advancesTo: 'lockdown-choice',
                },
            ],
        },

        'lockdown-choice': {
            kind: 'choice',
            id: 'lockdown-choice',
            environment: 'covid-city',
            title: 'One hour to decide',
            prompt: 'Cases double every three days and the hospitals are full. What do you advise?',
            cast: [
                { id: 'linmei', position: [0, 0, -26], facing: 0, pose: 'think' },
                { id: 'pm', position: [7, 0, -28], facing: -0.4, pose: 'idle' },
                { id: 'rossi', position: [-8, 0, -24], facing: 0.5, pose: 'idle' },
                { id: 'marco', position: [14, 0, -22], facing: -0.7, pose: 'idle' },
            ],
            camera: { position: [2, 11, 8], target: [2, 7.4, -30] },
            options: [
                {
                    id: 'lockdown', historical: true, speaker: 'rossi',
                    label: 'Close Everything',
                    icon: '🏠',
                    description: 'Shut the schools, shops and borders, and tell everyone to stay at home until the hospitals can cope.',
                    effects: { chaos: -8, freedom: -10 },
                    flags: ['lockdown'],
                    next: 'lockdown-outcome',
                },
                {
                    id: 'trace', speaker: 'pm',
                    label: 'Test and Trace',
                    icon: '🔬',
                    description: 'Keep the country open, but test everyone who has a fever, find everyone they met, and pay them to stay at home.',
                    effects: { diplomacy: 8, strength: 4 },
                    flags: ['trace'],
                    next: 'trace-outcome',
                },
                {
                    id: 'open', speaker: 'marco',
                    label: 'Stay Open',
                    icon: '☕',
                    description: 'Shield the old and the sick, and let everyone else carry on. The economy must not stop.',
                    effects: { chaos: 14, freedom: 6 },
                    flags: ['open'],
                    next: 'open-outcome',
                },
            ],
        },

        'lockdown-outcome': {
            kind: 'cinematic',
            id: 'lockdown-outcome',
            environment: 'covid-city',
            next: 'vaccine-intro',
            cast: [{ id: 'rossi', position: [4, 0, -28], facing: 0.2, pose: 'idle' }],
            shots: [
                { path: [[20, 20, 70], [6, 13, 50]], lookPath: [[0, 8, 0], [0, 9, -30]], duration: 9, fov: 52 },
                { path: [[-30, 14, 20], [-34, 16, 0]], lookPath: [[-58, 14, 0], [-58, 14, -16]], duration: 9, fov: 46 },
                { path: [[10, 8, -14], [8, 7.6, -19]], lookPath: [[4, 6.6, -28], [4, 6.6, -28]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'By the next morning the country is closed. The streets are empty, the schools are silent, and families wave to each other through their windows.'),
                say(C, 'It works. Within a month the number of new cases falls by half, and then by half again. The hospitals hold.'),
                say(C, 'The price is high. Millions lose their work, children lose months of school, and many old people spend their last weeks alone.'),
            ],
        },

        'trace-outcome': {
            kind: 'cinematic',
            id: 'trace-outcome',
            environment: 'covid-city',
            next: 'vaccine-intro',
            cast: [{ id: 'linmei', position: [12, 0, 6], facing: -0.6, pose: 'idle' }],
            shots: [
                { path: [[12, 12, 30], [0, 9, 16]], lookPath: [[-6, 4, -6], [-6, 4, -8]], duration: 9, fov: 48 },
                { path: [[-30, 13, 6], [-22, 12, 8]], lookPath: [[-6, 4, -4], [6, 4, -4]], duration: 9, fov: 46 },
                { path: [[18, 8, 18], [16, 7.6, 14]], lookPath: [[12, 6.6, 6], [12, 6.6, 6]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'The country stays open, and an army of testers goes to work. Anyone with a fever is tested the same day, and everyone they met is called before nightfall.'),
                say(C, 'South Korea did exactly this in our history. It never ordered a national lockdown, and in the first year it lost fewer than a thousand people.'),
                say(C, 'It only works when the testing starts early and people trust the callers. Here it has started late. The outbreak slows, but it does not stop.'),
            ],
        },

        'open-outcome': {
            kind: 'cinematic',
            id: 'open-outcome',
            environment: 'covid-city',
            next: 'vaccine-intro',
            cast: [{ id: 'marco', position: [32, 0, 12], facing: -1, pose: 'idle' }],
            shots: [
                { path: [[20, 8, 24], [24, 7.6, 20]], lookPath: [[36, 5, 12], [38, 5, 12]], duration: 9, fov: 46 },
                { path: [[0, 14, 44], [-6, 10, 30]], lookPath: [[-17, 4, 10], [-17, 4, -20]], duration: 9, fov: 50 },
                { path: [[20, 22, 70], [30, 30, 86]], lookPath: [[0, 8, 0], [0, 10, -20]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'The cafés stay full, and for three weeks the Prime Minister\'s decision looks wise.'),
                say(C, 'Then the doubling catches up. Ten times more patients arrive than there are beds, and people begin to die at home, of the virus and of everything else the hospitals can no longer treat.'),
                say(C, 'In the end the streets empty anyway, out of fear. The country loses both the lives and the economy it wanted to save.'),
            ],
        },

        // ── ACT III: a vaccine plant, December 2020 ────────────────────────
        'vaccine-intro': {
            kind: 'cinematic',
            id: 'vaccine-intro',
            environment: 'covid-depot',
            place: { title: 'A Vaccine Plant', subtitle: 'December 2020' },
            next: 'explore-depot',
            cast: [
                { id: 'linmei', position: [0, 0, 12], facing: 0.3, pose: 'idle' },
                { id: 'nkosi', position: [-9, 0, 8], facing: 0.8, pose: 'idle' },
                { id: 'whitman', position: [9, 0, 6], facing: -0.7, pose: 'idle' },
            ],
            shots: [
                { path: [[0, 14, 34], [0, 10, 24]], lookPath: [[0, 9, -14], [0, 9, -14]], duration: 9, fov: 54 },
                { path: [[-14, 6.6, 12], [-17, 6, 2]], lookPath: [[-25, 3.4, 4], [-25, 3.4, -6]], duration: 9, fov: 44 },
                { path: [[5, 8, 24], [3, 7.4, 20]], lookPath: [[0, 6.6, 12], [0, 6.6, 12]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'On the eleventh of January 2020 Chinese scientists published the genetic code of the virus for the whole world to read. Two days later the design of a vaccine was finished.'),
                say(C, 'Testing it took the rest of the year. Before this, the fastest vaccine ever made had taken four years.'),
                say(C, 'Now the first doses are ready, and every country on Earth wants them at once. The World Health Organization has asked you to advise on who goes first.'),
            ],
        },

        'explore-depot': {
            kind: 'explore',
            id: 'explore-depot',
            environment: 'covid-depot',
            prompt: 'Learn how the vaccine is made and who is waiting for it. Then decide at the loading dock.',
            camera: { position: [0, 14, 34], target: [0, 8, -10] },
            walk: {
                player: 'linmei', start: [0, 0, 13], facing: Math.PI,
                bounds: [-21, 25, -5, 19],
                blocks: [[-9, 8, 2.4], [9, 6, 2.4], [17, 11, 3.4], [17, 16.4, 3.4], [22.4, 13.6, 3], [9, 16, 3.4]],
            },
            cast: [
                { id: 'nkosi', position: [-9, 0, 8], facing: 0.8, pose: 'idle' },
                { id: 'whitman', position: [9, 0, 6], facing: -0.7, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'line', position: [-22, 7, 4], label: 'The Filling Line', icon: '💉',
                    title: 'A Message, Not a Germ',
                    description: 'Each vial holds a short message written in a molecule called mRNA. It teaches your own cells to recognise the virus. No vaccine before this one has worked that way.',
                },
                {
                    id: 'freezers', position: [25.5, 8, -3], label: 'The Freezers', icon: '❄️',
                    title: 'Seventy Below',
                    description: 'The doses must be kept at seventy degrees below zero, colder than an Antarctic winter. Rich countries can build freezers like these. Many villages do not even have electricity.',
                },
                {
                    id: 'nkosi', position: [-9, 6, 8], label: NKOSI, icon: '🌍', speaker: 'nkosi',
                    title: NKOSI,
                    description: 'My country helped to test this vaccine, Doctor. Our nurses are dying without it. And I am told we may buy our first doses in a year and a half.',
                },
                {
                    id: 'whitman', position: [9, 6, 6], label: WHITMAN, icon: '💼', speaker: 'whitman',
                    title: WHITMAN,
                    description: 'We spent two billion dollars on something that might have failed. The countries that paid in advance go first. That is not greed, Doctor. It is the only reason this factory exists.',
                },
                {
                    id: 'dock', position: [15, 7.6, 12.6], label: 'The Loading Dock', icon: '📦',
                    title: 'The First Million Doses',
                    description: 'The first million doses are packed and waiting. The trucks will go wherever the rules send them, and today you help to write the rules.',
                    advancesTo: 'vaccine-choice',
                },
            ],
        },

        'vaccine-choice': {
            kind: 'choice',
            id: 'vaccine-choice',
            environment: 'covid-depot',
            title: 'Who goes first?',
            prompt: 'There are not enough doses for everyone. How should the world share them?',
            cast: [
                { id: 'linmei', position: [0, 0, 6], facing: 0, pose: 'think' },
                { id: 'nkosi', position: [-9, 0, 7], facing: 0.6, pose: 'idle' },
                { id: 'whitman', position: [9, 0, 7], facing: -0.6, pose: 'idle' },
            ],
            camera: { position: [0, 10.5, 28], target: [0, 7, 0] },
            options: [
                {
                    id: 'protect', historical: true, speaker: 'whitman',
                    label: 'Paying Countries First',
                    icon: '💰',
                    description: 'Honour the contracts. The countries that paid in advance vaccinate their whole population, and the rest of the world waits its turn.',
                    effects: { strength: 8, diplomacy: -8 },
                    flags: ['protect'],
                    next: 'protect-outcome',
                },
                {
                    id: 'waive', speaker: 'nkosi',
                    label: 'Share the Recipe',
                    icon: '🌍',
                    description: 'Suspend the patents and teach factories on every continent to make the vaccine. In every country doctors, nurses and the old go first.',
                    effects: { diplomacy: 12, freedom: 6 },
                    flags: ['waive'],
                    next: 'waive-outcome',
                },
            ],
        },

        'protect-outcome': {
            kind: 'cinematic',
            id: 'protect-outcome',
            environment: 'covid-depot',
            next: 'ending',
            cast: [
                { id: 'whitman', position: [14, 0, 8], facing: -0.4, pose: 'command' },
                { id: 'nkosi', position: [-10, 0, 10], facing: 0.5, pose: 'think' },
            ],
            shots: [
                { path: [[6, 8, 22], [10, 7.6, 19]], lookPath: [[17, 4, 12], [18, 4, 11]], duration: 9, fov: 46 },
                { path: [[-4, 8, 20], [-6, 7.6, 17]], lookPath: [[-10, 6.6, 10], [-10, 6.6, 10]], duration: 9, fov: 42 },
                { path: [[0, 12, 30], [0, 15, 36]], lookPath: [[0, 8, -10], [0, 8, -10]], duration: 9, fov: 54 },
            ],
            narration: [
                say(C, 'The rich countries vaccinate their people within months, and life there begins to return.'),
                say(C, 'A year later, in the poorest countries, fewer than one person in ten has had a single dose. The virus keeps spreading there, and every new infection gives it another chance to change.'),
                say(C, 'In November 2021 a new variant, Omicron, is first detected in southern Africa. Within weeks it is everywhere, and it infects the vaccinated too.'),
            ],
        },

        'waive-outcome': {
            kind: 'cinematic',
            id: 'waive-outcome',
            environment: 'covid-depot',
            next: 'ending',
            cast: [
                { id: 'nkosi', position: [-6, 0, 9], facing: 0.4, pose: 'command' },
                { id: 'linmei', position: [6, 0, 7], facing: -0.5, pose: 'idle' },
            ],
            shots: [
                { path: [[2, 8, 22], [0, 7.6, 18]], lookPath: [[-3, 6.6, 9], [-3, 6.6, 9]], duration: 9, fov: 44 },
                { path: [[-12, 7, 14], [-16, 6.4, 6]], lookPath: [[-25, 3.4, 6], [-25, 3.4, -6]], duration: 9, fov: 44 },
                { path: [[0, 12, 30], [0, 15, 36]], lookPath: [[0, 8, -10], [0, 8, -10]], duration: 9, fov: 54 },
            ],
            narration: [
                say(C, 'The patents are suspended. Engineers fly out to teach factories in India, South Africa and Brazil to make the vaccine.'),
                say(C, 'It is slower than its supporters hoped. A recipe is not a factory, and the first new plants need nine months before they deliver.'),
                say(C, 'But by the end of 2021 the doctors and nurses of every country are protected, and the virus has far fewer places left to hide.'),
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'contained',
            title: 'The Outbreak That Wasn\'t',
            subtitle: 'The warning is heard · the virus is stopped in Wuhan',
            icon: '🛡️',
            color: '#10B981',
            linkedTimelineId: 'total-containment',
            priority: 10,
            requiresFlags: ['warn'],
            epilogue: [
                { text: 'The outbreak ends in the spring of 2020 with a few thousand deaths, nearly all of them in one province. Most of the world never learns the word "coronavirus".', hold: 4.6 },
                { text: 'Lin Mei is suspended, and later quietly given her job back. Li Wenliang goes on treating his patients\' eyes.', hold: 4.2 },
                { text: 'Nobody can be certain that an early warning would really have been enough. What is certain is that in our history it was never tried.', hold: 4.6 },
            ],
        },
        {
            id: 'hard-lesson',
            title: 'The Hard Lesson',
            subtitle: 'A terrible spring · then a cure shared with everyone',
            icon: '🕯️',
            color: '#F59E0B',
            priority: 10,
            requiresFlags: ['open', 'waive'],
            epilogue: [
                { text: 'The country that stayed open buries more of its people than any of its neighbours. The spring of 2020 is remembered there the way other countries remember a war.', hold: 4.6 },
                { text: 'Perhaps because of that, it becomes the loudest voice for sharing the vaccine. The recipe goes to every continent, and the pandemic ends a year early.', hold: 4.6 },
                { text: 'Elena Rossi lives to see it. Many of the people she worked beside do not.', hold: 4 },
            ],
        },
        {
            id: 'long-plague',
            title: 'The Long Plague',
            subtitle: 'No lockdown and no sharing · the virus keeps changing',
            icon: '☣️',
            color: '#DC2626',
            linkedTimelineId: 'black-death-variant',
            priority: 10,
            requiresFlags: ['open', 'protect'],
            epilogue: [
                { text: 'With nothing to slow it down and most of the world unvaccinated, the virus infects billions of people. Every infection is another roll of the dice.', hold: 4.4 },
                { text: 'In 2022 a variant appears that the vaccines cannot stop at all. The world has to begin again, and this time it is tired, poor and angry.', hold: 4.6 },
                { text: 'The pandemic lasts ten years. Historians come to call the vaccine queue of 2021 the costliest mistake of the century.', hold: 4.4 },
            ],
        },
        {
            id: 'careful-country',
            title: 'The Careful Country',
            subtitle: 'Testing saves one nation · the rest of the world waits',
            icon: '🔬',
            color: '#0EA5E9',
            priority: 9,
            requiresFlags: ['trace', 'protect'],
            epilogue: [
                { text: 'Testing and tracing keep this country\'s losses low, and its shops never have to close for long.', hold: 4 },
                { text: 'But the vaccines still go to the countries that paid first. In 2021 Omicron arrives from abroad, and no amount of tracing can keep up with it.', hold: 4.6 },
                { text: 'The country comes through better than most. It also learns that a virus beaten in one place and left alone in another always comes back.', hold: 4.6 },
            ],
        },
        {
            id: 'peoples-vaccine',
            title: 'The People\'s Vaccine',
            subtitle: 'The recipe is shared with the world',
            icon: '💉',
            color: '#8B5CF6',
            linkedTimelineId: 'open-source-vaccine',
            priority: 8,
            requiresFlags: ['waive'],
            epilogue: [
                { text: 'By 2022 vaccine factories are running on every continent, and the pandemic ends about a year sooner than it did in our history.', hold: 4.4 },
                { text: 'The companies earn less, and some investors warn that nobody will pay for the next vaccine. Governments answer by funding the research themselves.', hold: 4.6 },
                { text: 'When the next new virus appears, the recipe for its vaccine is published within a week, and thirty countries are able to make it.', hold: 4.4 },
            ],
        },
        {
            id: 'our-history',
            title: 'The World We Know',
            subtitle: 'Silence, lockdowns and a queue for vaccines · our own history',
            icon: '🌍',
            color: '#64748B',
            priority: 5,
            historical: true,
            epilogue: [
                { text: 'This is, more or less, the world you live in. Seven million deaths were counted, and the real number is probably more than twenty million.', hold: 4.6 },
                { text: 'The vaccines were the fastest ever made, and in their first year they saved an estimated fourteen million lives. They were also shared so unequally that the virus had time to change again and again.', hold: 5 },
                { text: 'In 2020 the Chinese government officially cleared Li Wenliang\'s name. People still leave messages under his last post every day.', hold: 4.6 },
            ],
        },
    ],
};
