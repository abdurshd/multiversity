/* COVID-19 interactive episode: "The Warning". Wuhan Central Hospital on 30 December 2019, a
   European capital from March to October 2020 and a vaccine plant in December 2020. The player is Dr Lin
   Mei, an invented emergency doctor; the events around her are real. Li Wenliang appears
   only in the Chronicle's factual narration. */
import type { ExperienceScript, NarrationLine, Vec3 } from '../types';

const C = 'The Chronicle';
const CHEN = 'Nurse Chen Jing';
const ZHAO = 'Director Zhao';
const ROSSI = 'Nurse Elena Rossi';
const NKOSI = 'Dr Thabo Nkosi';
const WHITMAN = 'Claire Whitman';
const ANNA = 'Anna';
const PM = 'The Prime Minister';
const say = (speaker: string, text: string): NarrationLine => ({ speaker, text });

const WU = 'Auntie Wu';
const LUO = 'Luo Dayong';
const YONG = 'Luo Yong';
/** The lane and the flat are laid out in metres. */
const m = (x: number, y: number, z: number): Vec3 => [x * 3.04, y * 3.04, z * 3.04];

export const covidPandemicScript: ExperienceScript = {
    chapterId: 'covid-pandemic',
    title: 'The Warning',
    era: 'Wuhan · 2019',
    startBeat: 'intro',
    initialStats: { chaos: 45, freedom: 50, diplomacy: 45, strength: 40 },
    defaultEnding: 'our-history',
    memories: [
        { when: 'soup-shared', text: 'Marco never asked for his soup pot back. It still stands in the kitchen of the night shift, and somebody still fills it.' },
        { when: 'basket-sent', text: 'Grandmother Xu is ninety-four now. She still lets down her basket on its rope, though her door has been open for years.' },
        { when: 'kept-here', text: 'Luo Yong never went to Shanghai. He runs the noodle shop now, and over the till hangs a train ticket in a frame.' },
        { when: 'let-go', text: 'The ninth passenger from that train was never found. Luo Yong still looks for her face in every crowd.' },
        { when: 'lamp-answered', text: 'Years later Lin Mei and the boy with the torch rode nine floors in the same lift. Neither of them knew.' },
    ],

    characters: {
        linmei: {
            id: 'linmei', name: 'Dr Lin Mei', role: 'Emergency doctor at Wuhan Central Hospital',
            face: '', outfit: 'labcoat', robe: '#3f7f8f', accent: '#8fc7c2', breeches: '#2f3a44',
        },
        'linmei-coat': {
            id: 'linmei-coat', name: 'Dr Lin Mei', role: 'Suspended doctor, contact tracer',
            face: '', outfit: 'casual', robe: '#2f5f6a', accent: '#c8553d', breeches: '#2f3a44',
        },
        wu: {
            id: 'wu', name: WU, role: 'Neighbourhood committee',
            face: '', outfit: 'casual', robe: '#8a3f3a', accent: '#e0b04a', breeches: '#33363c',
        },
        luo: {
            id: 'luo', name: LUO, role: 'Cook in the noodle shop',
            face: '', outfit: 'casual', robe: '#e6e2d6', accent: '#8a3f3a', breeches: '#3a3f48',
        },
        yong: {
            id: 'yong', name: YONG, role: 'The cook\'s son',
            face: '', outfit: 'casual', robe: '#3f5f8a', accent: '#d9d2c4', breeches: '#2b2f36',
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
        anna: {
            id: 'anna', name: ANNA, role: 'Marco\'s daughter',
            face: '', outfit: 'casual', robe: '#7a3a36', accent: '#f0c9a0', breeches: '#4a5560',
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
            next: 'lane-intro',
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

        // ── The three weeks, January 2020: only after the warning ──────────
        'lane-intro': {
            kind: 'cinematic',
            id: 'lane-intro',
            environment: 'covid-lane',
            place: { title: 'An Old Lane in Hankou', subtitle: 'Wuhan, 3 January 2020' },
            next: 'explore-lane',
            cast: [
                { id: 'linmei-coat', position: m(-.5, 0, 13), facing: 2.7, pose: 'idle' },
                { id: 'chen', position: m(.95, 0, 9.8), facing: -.15, pose: 'idle' },
            ],
            shots: [
                { path: [m(-.4, 7.4, 21), m(0, 5.4, 16)], lookPath: [m(0, 2.6, -8), m(0, 2.4, -10)], duration: 9, fov: 54 },
                { path: [m(1.2, 1.5, 7), m(.8, 1.7, 4)], lookPath: [m(-1.4, 1.6, -5), m(-1.8, 1.6, -5)], duration: 9, fov: 50 },
                { path: [m(-.2, 1.84, 12.6), m(0, 1.78, 12.2)], lookPath: [m(.95, 1.46, 9.8)], duration: 9, fov: 42 },
                { path: [m(-.6, 2.6, -7), m(-.3, 2.3, -10)], lookPath: [m(.2, 2.2, -22), m(.2, 2.2, -22)], duration: 9, fov: 50 },
            ],
            narration: [
                say(C, 'A suspended doctor has no patients. So Lin Mei takes off her white coat and joins the people who go from door to door with a list of names.'),
                say(C, 'They are called contact tracers. They ask everyone who has fallen ill the same question: who did you eat with, talk to, laugh with? Then they go and knock on those doors too.'),
                say(CHEN, 'Sixty-two doors in this lane, Dr Lin. The cook in the noodle shop carried soup to the market every morning. Last night he began to cough.'),
                say(C, 'The last trains leave Wuhan tonight. From nine o\'clock nobody will be able to go in or out.'),
            ],
        },

        'explore-lane': {
            kind: 'explore',
            id: 'explore-lane',
            environment: 'covid-lane',
            prompt: 'Follow the names on your list down the lane. Then speak to the cook\'s son at the gate.',
            camera: { position: m(0, 5, 20), target: m(0, 1.6, -4) },
            walk: {
                player: 'linmei-coat', start: m(0, 0, 14), facing: Math.PI,
                bounds: [-6.6, 6.6, -54, 46],
                blocks: [[6, 15.8, 4], [6.4, -25, 3.6], [6.4, -30, 3.6], [-7, -14, 4.4]],
            },
            cast: [
                { id: 'wu', position: m(.9, 0, 6.6), facing: -.5, pose: 'idle' },
                { id: 'luo', position: m(-1.5, 0, -6), facing: 1, pose: 'think' },
                { id: 'yong', position: m(.7, 0, -15.4), facing: -.2, pose: 'idle' },
            ],
            deeds: [{
                id: 'basket', at: m(1.5, .8, 4), verb: 'Pick up',
                carry: { thing: 'basket', to: m(-1.9, 0, 9.4), verb: 'Tie to the rope' },
                flag: 'basket-sent', name: 'Grandmother Xu, at her window',
                reply: 'Two cabbages! Tell Wu that she is an angel, and that she forgot the ginger. And you, girl, put on a scarf.',
            }],
            hotspots: [
                {
                    id: 'list', position: m(2, 1.6, 11.4), label: 'The List', icon: '📋',
                    title: 'Who Sat Next to Whom',
                    description: 'Names, arrows, telephone numbers. One man at the market had lunch with nine people. Those nine had dinner with sixty. On paper a virus looks like a family tree.',
                },
                {
                    id: 'wu', position: m(.9, 1.7, 6.6), label: WU, icon: '🧣', speaker: 'wu',
                    title: WU,
                    description: 'I know every door in this lane, and who owes money to whom. Whoever must stay in lets down a basket, and I fill it. Nobody goes hungry behind a closed door. Not in my lane!',
                },
                {
                    id: 'tables', position: m(1.8, 1.4, -9), label: 'The Long Tables', icon: '🥢',
                    title: 'The New Year Dinner',
                    description: 'At New Year the whole lane eats here together, two hundred people, elbow to elbow. The lanterns are already up. The tables will stay folded against the wall.',
                },
                {
                    id: 'luo', position: m(-1.5, 1.7, -6), label: 'Luo, the cook', icon: '🍜', speaker: 'luo',
                    title: LUO,
                    description: 'It is only a cold! I have one every winter. Who helped me with the pots? My son, every morning this week. He is at the gate with his bag. His train goes at nine.',
                },
                {
                    id: 'yong', position: m(.7, 1.7, -15.4), label: 'The cook\'s son', icon: '🎒', speaker: 'yong',
                    title: YONG,
                    description: 'Doctor, I feel fine, look at me. On Monday I start work in Shanghai. It took me two years to get that job. If I am not on this train, somebody else will have it.',
                    advancesTo: 'lane-choice',
                },
            ],
        },

        'lane-choice': {
            kind: 'choice',
            id: 'lane-choice',
            environment: 'covid-lane',
            title: 'The Nine O\'Clock Train',
            prompt: 'Luo Yong has no fever and no cough. But all week he stood next to a man who has both. His train leaves in forty minutes.',
            cast: [
                { id: 'wu', position: m(-1.1, 0, -14.4), facing: .3, pose: 'idle' },
                { id: 'yong', position: m(.8, 0, -14.8), facing: -.15, pose: 'think' },
            ],
            camera: { position: m(0, 1.95, -10), target: m(-.1, 1.6, -16) },
            options: [
                {
                    id: 'stop-train', speaker: 'wu',
                    label: 'Keep Him Here',
                    icon: '🚪',
                    description: 'Fourteen days in his room, though he may be perfectly well. You write to his employer yourself, and the lane feeds him.',
                    effects: { strength: 6, freedom: -6 },
                    flags: ['kept-here'],
                    next: 'kept-here',
                },
                {
                    id: 'let-go', speaker: 'yong',
                    label: 'Let Him Go',
                    icon: '🚆',
                    description: 'He promises to wear a mask, to sit alone, and to ring you if he coughs. You cannot prove that he is ill.',
                    effects: { freedom: 6, chaos: 6 },
                    flags: ['let-go'],
                    next: 'let-go',
                },
            ],
        },

        'kept-here': {
            kind: 'cinematic',
            id: 'kept-here',
            environment: 'covid-lane',
            next: 'flat-intro',
            cast: [
                { id: 'yong', position: m(.8, 0, -14.8), facing: -.15, pose: 'think' },
                { id: 'linmei-coat', position: m(-.6, 0, -12.6), facing: 2.5, pose: 'idle' },
            ],
            shots: [
                { path: [m(-.5, 1.84, -12.2), m(-.2, 1.78, -12.5)], lookPath: [m(.8, 1.46, -14.8)], duration: 9, fov: 42 },
                { path: [m(.6, 2, -2), m(.4, 3.4, 1)], lookPath: [m(-2.6, 3.4, -9), m(-2.6, 4, -8)], duration: 9, fov: 48 },
                { path: [m(1.2, 1.84, -15), m(1, 1.8, -14.8)], lookPath: [m(-.6, 1.46, -12.6)], duration: 9, fov: 42 },
            ],
            narration: [
                say(YONG, 'Fourteen days. My boss will think that I am lying.'),
                say(C, 'He lies awake and hears the train leave without him. On the third night he begins to cough. By the fifth he cannot smell his father\'s soup.'),
                say(C, 'He had met nobody else, so the arrows on the list end at his door. All but one. For ten minutes a doctor had stood in front of him and argued.'),
            ],
        },

        'let-go': {
            kind: 'cinematic',
            id: 'let-go',
            environment: 'covid-lane',
            next: 'flat-intro',
            cast: [
                { id: 'yong', position: m(.8, 0, -14.8), facing: -.15, pose: 'idle' },
                { id: 'linmei-coat', position: m(-.6, 0, -12.6), facing: 2.5, pose: 'think' },
            ],
            shots: [
                { path: [m(-.5, 1.84, -12.2), m(-.2, 1.78, -12.5)], lookPath: [m(.8, 1.46, -14.8)], duration: 9, fov: 42 },
                { path: [m(0, 2.4, -13), m(0, 2.9, -16)], lookPath: [m(.2, 2.2, -26), m(.2, 3, -34)], duration: 9, fov: 50 },
                { path: [m(1.2, 1.84, -15), m(1, 1.8, -14.8)], lookPath: [m(-.6, 1.46, -12.6)], duration: 9, fov: 42 },
            ],
            narration: [
                say(YONG, 'Thank you, Doctor. I will ring you every evening.'),
                say(C, 'He keeps his promise. On the third evening he rings from a city of twenty-four million people, and he can hardly speak for coughing.'),
                say(C, 'Nine people sat near him on the train. Eight of them are found. And for ten minutes a doctor had stood in front of him and argued, so now her own name is on the list.'),
            ],
        },

        'flat-intro': {
            kind: 'cinematic',
            id: 'flat-intro',
            environment: 'covid-flat',
            place: { title: 'A Flat on the Ninth Floor', subtitle: 'Wuhan, two weeks later' },
            next: 'explore-flat',
            cast: [{ id: 'linmei-coat', position: m(.2, 0, -2.3), facing: Math.PI, pose: 'think' }],
            shots: [
                { path: [m(1.9, 1.9, 2), m(1.5, 1.8, 1.5)], lookPath: [m(-.5, 1.2, -3), m(-.3, 1.2, -3)], duration: 9, fov: 56 },
                { path: [m(-.6, 1.8, -3.9), m(-.2, 2.2, -4.5)], lookPath: [m(-4.4, -23, -27), m(-5, -21, -29)], duration: 9, fov: 52 },
                { path: [m(0, 1.8, -4.4), m(.6, 2.6, -5.4)], lookPath: [m(0, 2, -36), m(3, 5, -36)], duration: 10, fov: 50 },
                { path: [m(1.8, 1.9, -8.6), m(1.3, 1.8, -7.6)], lookPath: [m(0, 1.3, -3), m(.1, 1.3, -2.6)], duration: 9, fov: 44 },
            ],
            narration: [
                say(C, 'Fourteen days between four walls. Twice a day Lin Mei takes her temperature and writes it on the door. Somebody leaves rice outside, knocks, and is gone.'),
                say(C, 'Eleven million people are indoors now. The loudest thing in the street is a traffic light.'),
                say(C, 'Then, at eight in the evening, somebody opens a window and shouts into the dark: Wuhan, jiayou! Keep going, Wuhan! A minute later it is thousands.'),
                say(C, 'That really happened, in our own history too, on the night of 27 January 2020.'),
            ],
        },

        'explore-flat': {
            kind: 'explore',
            id: 'explore-flat',
            environment: 'covid-flat',
            prompt: 'Your last evening in quarantine. Go out on the balcony, look at your map, and answer the telephone.',
            camera: { position: m(1.6, 2.3, 2.2), target: m(-.2, 1, -2) },
            walk: {
                player: 'linmei-coat', start: m(.2, 0, .9), facing: Math.PI,
                bounds: [-7.4, 7.6, -13.4, 6], reach: 2.6,
                blocks: [[-6.6, -4.4, 3], [-6.6, -1, 3], [7, -5.4, 2.4], [7.2, 3.4, 2.6]],
            },
            deeds: [{
                id: 'lamp', at: m(-1.5, 1.1, -4.15), verb: 'Flash back', hold: 1.4,
                flag: 'lamp-answered', name: 'The boy with the torch',
                reply: 'You saw me! You saw me! Same time tomorrow, all right?',
            }],
            hotspots: [
                {
                    id: 'balcony', position: m(1, 1.5, -4.4), label: 'The Balcony', icon: '🌃',
                    title: 'Ten Thousand Windows',
                    description: 'Somebody is practising the flute, badly. Two old men are playing chess from balcony to balcony. On the tenth floor opposite, a boy is flashing his torch: three short ones, then a pause. He has done it every evening since Monday.',
                },
                {
                    id: 'door', position: m(-1, 1.6, 2.4), label: 'The Door', icon: '🌡️',
                    title: 'Twenty-Seven Numbers',
                    description: '36.5. 36.6. 36.4. Lin Mei has sent hundreds of people home with this order: two weeks, one room, a thermometer. She had not known how long a morning is.',
                },
                {
                    id: 'map', position: m(2.2, 1.2, -1.8), label: 'The Map', icon: '🗺️',
                    title: 'Pins and Threads',
                    description: 'Every pin is somebody who fell ill, every thread a shared meal, a lift, a taxi. In the first week there were forty new pins a day. This week there have been three.',
                },
                {
                    id: 'phone', position: m(2.3, 1.3, 1.1), label: 'Answer the Telephone', icon: '📞', speaker: 'zhao',
                    title: ZHAO,
                    description: 'Dr Lin. You are no longer suspended. The mayor is sitting next to me. Three new cases in a week, and New Year is in four days. He wants to know whether he may open the city. He will do whatever you say.',
                    advancesTo: 'window-choice',
                },
            ],
        },

        'window-choice': {
            kind: 'choice',
            id: 'window-choice',
            environment: 'covid-flat',
            title: 'Three Cases',
            prompt: 'Eleven million people have been shut in for three weeks. On your map there are three new pins. What do you tell the mayor?',
            cast: [{ id: 'linmei-coat', position: m(.5, 0, -2.5), facing: .3, pose: 'think' }],
            camera: { position: m(1.3, 1.85, 1.5), target: m(-.1, 1.45, -3.4) },
            options: [
                {
                    id: 'two-more', speaker: 'chen',
                    label: 'Two More Weeks',
                    icon: '🕯️',
                    description: 'No trains, no banquets, New Year behind the window. Three sparks can still light a fire.',
                    effects: { strength: 8, freedom: -4 },
                    flags: ['held-on'],
                    next: 'spring-lane',
                },
                {
                    id: 'open-gates', speaker: 'wu',
                    label: 'Open for New Year',
                    icon: '🧧',
                    description: 'Let people go home to their parents. They have given enough, and three cases can be traced.',
                    effects: { freedom: 8, chaos: 6 },
                    flags: ['opened-early'],
                    next: 'new-year-lane',
                },
            ],
        },

        'spring-lane': {
            kind: 'cinematic',
            id: 'spring-lane',
            environment: 'covid-lane',
            place: { title: 'The Lane in Hankou', subtitle: 'The middle of February' },
            next: 'ending',
            cast: [
                { id: 'luo', position: m(-1.3, 0, -5.4), facing: .5, pose: 'command' },
                { id: 'linmei-coat', position: m(.6, 0, 8.4), facing: 2.9, pose: 'idle' },
            ],
            shots: [
                { path: [m(-.4, 5.4, 13), m(0, 4.6, 9)], lookPath: [m(0, 1.6, -6), m(0, 1.4, -6)], duration: 9, fov: 52 },
                { path: [m(.4, 1.9, -2.6), m(.1, 1.84, -3)], lookPath: [m(-1.3, 1.46, -5.4)], duration: 9, fov: 44 },
                { path: [m(-1.2, 2, 3), m(-.4, 3.4, 5)], lookPath: [m(.4, 1.2, -4), m(0, 2, -12)], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'They drink to the New Year behind sixty-two closed doors, and for a week nobody in the lane has a good word for their doctor. Then the last pin comes off the map.'),
                say(LUO, 'Noodles! Hot noodles! The first bowl is for the doctor, and she pays like everybody else!'),
                say(C, 'The tables are carried out into the lane, three weeks late. Two hundred people sit down, elbow to elbow.'),
            ],
        },

        'new-year-lane': {
            kind: 'cinematic',
            id: 'new-year-lane',
            environment: 'covid-lane',
            place: { title: 'The Lane in Hankou', subtitle: 'New Year\'s Eve, 24 January 2020' },
            next: 'ending',
            cast: [
                { id: 'chen', position: m(.95, 0, 9.8), facing: -.15, pose: 'idle' },
                { id: 'linmei-coat', position: m(-.7, 0, 11.6), facing: 2.6, pose: 'think' },
            ],
            shots: [
                { path: [m(-.4, 5.4, 13), m(0, 4.6, 9)], lookPath: [m(0, 1.8, -6), m(0, 1.6, -6)], duration: 9, fov: 52 },
                { path: [m(-.4, 2.2, -9), m(0, 2.6, -13)], lookPath: [m(.2, 1.8, -20), m(.2, 3, -34)], duration: 10, fov: 48 },
                { path: [m(-.2, 1.84, 12.6), m(0, 1.78, 12.2)], lookPath: [m(.95, 1.46, 9.8)], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'The gates open, and for one night the lane is as loud as it has ever been.'),
                say(C, 'Three cases were known. A fourth was not. He is nineteen, he feels perfectly well, and he has a ticket to Milan.'),
                say(CHEN, 'Then we find him, and everybody he has met. We know how it is done now. Give me the list, Dr Lin.'),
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
                blocks: [[-17, -28, 6.5], [-17, -15, 6.5], [-17, -2, 6.5], [-17, 11, 6.5], [22, -26, 8], [30, -14, 7], [-6, 4, 2.4], [30, 12, 2.4], [6, -30, 2.4], [38, 6, 2], [38, 12, 2], [38, 18, 2], [42, 9, 2], [42, 15, 2], [3, 9, 5.4], [9.7, 8.1, 1.2], [33.2, 17.4, 2], [-40, 22, 3], [-40, -18, 3], [40, -28, 3], [-26, 34, 3], [26, 34, 3]],
            },
            cast: [
                { id: 'rossi', position: [-6, 0, 4], facing: 0.6, pose: 'idle' },
                { id: 'marco', position: [30, 0, 12], facing: -0.9, pose: 'idle' },
                { id: 'pm', position: [6, 0, -30], facing: 0.1, pose: 'think' },
            ],
            deeds: [{
                id: 'soup', at: [33.2, 3.3, 17.4], verb: 'Pick up',
                carry: { thing: 'soup', to: [12.4, 0, 8.6], verb: 'Hand over' },
                flag: 'soup-shared', name: 'Ward nurse',
                reply: 'Hot soup? From Marco? I have not sat down to a meal since Tuesday.',
            }],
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
            next: 'door-intro',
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
            next: 'door-intro',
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
            next: 'door-intro',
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

        // ── A night in April: the rule about visitors ──────────────────────
        'door-intro': {
            kind: 'cinematic',
            id: 'door-intro',
            environment: 'covid-ward',
            place: { title: 'The City Hospital', subtitle: 'A night in April 2020' },
            next: 'door-choice',
            cast: [
                { id: 'linmei', position: [-3.6, 0, 9.5], facing: 1.9, pose: 'idle' },
                { id: 'rossi', position: [-5.4, 0, 6], facing: 1.2, pose: 'idle' },
                { id: 'anna', position: [4.6, 0, 3.6], facing: -2.4, pose: 'idle' },
            ],
            shots: [
                { path: [[-26, 7.4, 13.5], [-13, 7.2, 13.5]], lookPath: [[-4, 5.4, 0], [0, 5, -4]], duration: 9, fov: 46 },
                { path: [[3.4, 8, -4.6], [2.4, 7.4, -7]], lookPath: [[-4.6, 4.2, -16], [-4.4, 4.2, -15.6]], duration: 9, fov: 42 },
                { path: [[3, 6.6, 14.6], [1.4, 6.4, 12.6]], lookPath: [[-5.2, 5.4, 6], [-5, 5.6, 6]], duration: 9, fov: 36 },
                { path: [[-3.4, 6.2, -3.4], [-2.2, 6.1, -2.4]], lookPath: [[4.6, 5.6, 3.6], [4.6, 5.7, 3.6]], duration: 9, fov: 36 },
            ],
            narration: [
                say(C, 'Your team has flown home, but you stayed. You work the nights now, beside Elena Rossi, on the ward where the sickest patients lie.'),
                say(C, 'In the middle bed is Marco, who owns the café across the square. A machine has been breathing for him for nine days. Tonight his heart is giving up.'),
                say(ROSSI, 'His daughter is at the door, Doctor. She has walked across the whole city. Nobody may come in. That is the rule, and I helped to write it.'),
                say(ANNA, 'Please. I do not have to touch him. I only want him to know that he is not alone.'),
            ],
        },

        'door-choice': {
            kind: 'choice',
            id: 'door-choice',
            environment: 'covid-ward',
            title: 'The rule about visitors',
            prompt: 'Marco has an hour left, perhaps two. His daughter Anna is standing at the glass. What do you do?',
            cast: [
                { id: 'linmei', position: [-2.4, 0, 8.6], facing: 0.9, pose: 'think' },
                { id: 'rossi', position: [-6.4, 0, 5], facing: 1.1, pose: 'idle' },
                { id: 'anna', position: [4.8, 0, 3.8], facing: -1.9, pose: 'idle' },
            ],
            camera: { position: [0.6, 7.4, 21], target: [-0.6, 5.4, 0] },
            options: [
                {
                    id: 'phone', historical: true, speaker: 'rossi',
                    label: 'Keep the Rule',
                    icon: '📱',
                    description: 'Nobody comes in. Elena will hold a phone to his ear, so that he can hear Anna from the other side of the glass.',
                    effects: { strength: 4, freedom: -4 },
                    flags: ['phone'],
                    next: 'phone-outcome',
                },
                {
                    id: 'door', speaker: 'anna',
                    label: 'Open the Door',
                    icon: '🚪',
                    description: 'Dress her in the last clean gown on the ward, the one that was meant for you, and let her sit with him.',
                    effects: { freedom: 6, chaos: 4 },
                    flags: ['door'],
                    next: 'door-outcome',
                },
            ],
        },

        'phone-outcome': {
            kind: 'cinematic',
            id: 'phone-outcome',
            environment: 'covid-ward',
            next: 'autumn-wary',
            cast: [
                { id: 'rossi', position: [-0.9, 0, -15.4], facing: -1.2, pose: 'idle' },
                { id: 'anna', position: [1.2, 0, 2], facing: -2.9, pose: 'idle' },
            ],
            shots: [
                { path: [[4.4, 7, 10.5], [4, 6.8, 8.4]], lookPath: [[-1.6, 5, -8], [-2, 4.9, -10]], duration: 9, fov: 44 },
                { path: [[-6.6, 6.2, -8.4], [-6, 6, -9.4]], lookPath: [[-2.4, 4.8, -16.5], [-2.6, 5, -16.5]], duration: 9, fov: 44 },
                { path: [[-1.4, 5.8, -6.6], [-1, 5.9, -5.6]], lookPath: [[1.2, 5.5, 2], [1.2, 5.6, 2]], duration: 9, fov: 38 },
            ],
            narration: [
                say(C, 'Elena holds the phone to his ear. On the other side of the glass Anna talks for forty minutes. She tells him what she is going to cook on Sunday.'),
                say(C, 'At ten past four the line on the screen goes flat. Elena does not take the phone away, because Anna is still talking.'),
                say(C, 'That spring people said goodbye like this all over the world. In the next two years several American states passed laws so that nobody would have to again.'),
            ],
        },

        'door-outcome': {
            kind: 'cinematic',
            id: 'door-outcome',
            environment: 'covid-ward',
            next: 'autumn-trusted',
            cast: [
                { id: 'linmei', position: [3.2, 0, 3.4], facing: 3.4, pose: 'idle' },
                { id: 'rossi', position: [6, 0, -11], facing: -1.6, pose: 'idle' },
            ],
            shots: [
                { path: [[5.6, 6.4, -7.4], [4.2, 6, -9]], lookPath: [[-2.4, 4.4, -15], [-2.6, 4.2, -15]], duration: 9, fov: 42 },
                { path: [[-1, 9.4, -5], [-2, 8.6, -7]], lookPath: [[-3, 5, -16.8], [-3, 5.4, -17.4]], duration: 9, fov: 44 },
                { path: [[-3, 6.6, -5.4], [-1.8, 6.4, -4.2]], lookPath: [[3.2, 5.6, 3.4], [3.2, 5.8, 3.4]], duration: 9, fov: 38 },
            ],
            narration: [
                say(C, 'The gown is too big for her. She sits down, takes his hand through two pairs of gloves, and tells him what she is going to cook on Sunday.'),
                say(C, 'He cannot answer. But on the screen his heart grows calm, and it stays calm until it stops, at ten past four.'),
                say(C, 'You finish the night in a gown that has been worn before. Nine days later you have a fever, and for two weeks the ward is a doctor short.'),
            ],
        },

        // ── October: the second wave ───────────────────────────────────────
        'autumn-wary': {
            kind: 'cinematic',
            id: 'autumn-wary',
            environment: 'covid-city',
            place: { title: 'The Same Square', subtitle: 'October 2020' },
            next: 'wave-choice',
            cast: [
                { id: 'linmei', position: [-3, 0, 12], facing: 1.3, pose: 'idle' },
                { id: 'anna', position: [5, 0, 13], facing: -1.4, pose: 'command' },
                { id: 'pm', position: [-9, 0, 8], facing: 0.9, pose: 'think' },
            ],
            shots: [
                { path: [[34, 22, 74], [20, 13, 52]], lookPath: [[0, 6, 6], [2, 6, 8]], duration: 9, fov: 50 },
                { path: [[-4.6, 8.4, 20.5], [-3.6, 8, 19]], lookPath: [[6, 6.8, 11], [6, 7, 11]], duration: 9, fov: 40 },
            ],
            narration: [
                say(C, 'Summer comes, and the virus seems to go away. The tables on the square are full again. Then, in October, the numbers begin to double, exactly as they did in March.'),
                say(ANNA, 'You kept me out of my father\'s room, and I obeyed. Now you want to close his café as well. Why should anyone on this square still listen to you?'),
            ],
        },

        'autumn-trusted': {
            kind: 'cinematic',
            id: 'autumn-trusted',
            environment: 'covid-city',
            place: { title: 'The Same Square', subtitle: 'October 2020' },
            next: 'wave-choice',
            cast: [
                { id: 'linmei', position: [-3, 0, 12], facing: 1.3, pose: 'idle' },
                { id: 'anna', position: [5, 0, 13], facing: -1.4, pose: 'command' },
                { id: 'pm', position: [-9, 0, 8], facing: 0.9, pose: 'think' },
            ],
            shots: [
                { path: [[34, 22, 74], [20, 13, 52]], lookPath: [[0, 6, 6], [2, 6, 8]], duration: 9, fov: 50 },
                { path: [[-4.6, 8.4, 20.5], [-3.6, 8, 19]], lookPath: [[6, 6.8, 11], [6, 7, 11]], duration: 9, fov: 40 },
            ],
            narration: [
                say(C, 'Summer comes, and the virus seems to go away. The tables on the square are full again. Then, in October, the numbers begin to double, exactly as they did in March.'),
                say(ANNA, 'This is my café now. You opened a door for me when nobody would have blamed you for keeping it shut. Tell me what you need, and I will tell the square.'),
            ],
        },

        'wave-choice': {
            kind: 'choice',
            id: 'wave-choice',
            environment: 'covid-city',
            title: 'The second wave',
            prompt: 'The scientists want to close everything for two weeks, now, while there are still few cases. The Prime Minister would rather wait. What do you say?',
            cast: [
                { id: 'linmei', position: [-2, 0, 10], facing: 0.3, pose: 'think' },
                { id: 'pm', position: [-10, 0, 9], facing: 0.8, pose: 'idle' },
                { id: 'anna', position: [7, 0, 9], facing: -0.7, pose: 'idle' },
            ],
            camera: { position: [0, 10.4, 36], target: [0, 6.6, 4] },
            options: [
                {
                    id: 'brake', speaker: 'anna',
                    label: 'Two Weeks, Now',
                    icon: '✋',
                    description: 'Close for fourteen days before the hospitals fill, pay every wage, and tell people today on which morning it will end.',
                    effects: { diplomacy: 6, chaos: -6 },
                    flags: ['brake'],
                    next: 'brake-outcome',
                },
                {
                    id: 'wait', historical: true, speaker: 'pm',
                    label: 'Wait and See',
                    icon: '⏳',
                    description: 'People are exhausted, and the shops are only just alive. Leave everything open until the hospitals ask for help.',
                    effects: { chaos: 10, freedom: 4 },
                    flags: ['wait'],
                    next: 'wait-outcome',
                },
            ],
        },

        'brake-outcome': {
            kind: 'cinematic',
            id: 'brake-outcome',
            environment: 'covid-city',
            next: 'vaccine-intro',
            cast: [{ id: 'anna', position: [31, 0, 12], facing: -1.1, pose: 'idle' }],
            shots: [
                { path: [[-22, 17, 52], [-8, 12, 40]], lookPath: [[6, 6, 0], [10, 6, 0]], duration: 9, fov: 50 },
                { path: [[4, 8, 26], [2, 9, 20]], lookPath: [[-4, 7, -34], [-2, 8, -40]], duration: 9, fov: 46 },
                { path: [[20, 8, 22], [21.5, 7.6, 19]], lookPath: [[32, 6.2, 11], [32, 6.4, 11]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'For fourteen days the square is dark, and every wage is paid. On the fifteenth morning Anna takes down her shutters, on exactly the day that was promised.'),
                say(C, 'The wave has broken before it could rise. One bed in three stays empty, and Elena Rossi sleeps at home.'),
                say(C, 'In our history scientists asked the British government for two weeks like these on the twenty-first of September 2020. The government decided to wait.'),
            ],
        },

        'wait-outcome': {
            kind: 'cinematic',
            id: 'wait-outcome',
            environment: 'covid-city',
            next: 'vaccine-intro',
            cast: [{ id: 'rossi', position: [-6, 0, 4], facing: 0.6, pose: 'think' }],
            shots: [
                { path: [[30, 16, 46], [16, 12, 40]], lookPath: [[2, 6, 0], [-4, 6, -4]], duration: 9, fov: 50 },
                { path: [[6, 9, 24], [2, 8, 17]], lookPath: [[-13, 5, 0], [-14, 5, -10]], duration: 9, fov: 46 },
                { path: [[-1, 7.6, 15], [-2, 7.4, 13]], lookPath: [[-6, 6.6, 4], [-6, 6.6, 4]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'For four weeks nothing seems to happen. Then the hospitals ask for help, all in the same week.'),
                say(C, 'By now fourteen days are not enough. The country closes for a whole month, and nobody can promise that it will open again for Christmas.'),
                say(C, 'It went the same way in our history. British scientists asked for two weeks on the twenty-first of September 2020. England closed on the fifth of November, for four.'),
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
            id: 'the-fourth-case',
            title: 'The Fourth Case',
            subtitle: 'The world is warned in time · the city opens a little too soon',
            icon: '🧧',
            color: '#C2410C',
            priority: 12,
            requiresFlags: ['opened-early'],
            epilogue: [
                { text: 'The virus gets out, but not far. The whole world already knows its name and how to look for it. There are outbreaks in eleven countries, and each of them is found within days.', hold: 4.8 },
                { text: 'About two hundred thousand people die before there is a vaccine. In our own history more than seven million deaths were counted, and the true number is certainly higher.', hold: 4.8 },
                { text: 'Every year at New Year, Lin Mei asks herself whether two more weeks would have been enough. Nobody has ever asked her that aloud.', hold: 4.4 },
            ],
        },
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
            id: 'open-door',
            title: 'The Open Door',
            subtitle: 'A goodbye, a promise kept, a vaccine for everyone',
            icon: '🚪',
            color: '#14B8A6',
            priority: 9,
            requiresFlags: ['door', 'brake', 'waive'],
            epilogue: [
                { text: 'When the vaccine arrives, Anna turns her father\'s café into a clinic for the evenings. The queue goes twice around the square, and nobody has to be ordered to stand in it.', hold: 4.8 },
                { text: 'The recipe goes to every continent, and the pandemic ends about a year early. On this square people say that it began to end on a night in April, with a door.', hold: 4.6 },
                { text: 'In our own history researchers compared 177 countries. Fewer infections did not go with better plans or more hospitals. They went with trust: in the government, and in each other.', hold: 5 },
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
