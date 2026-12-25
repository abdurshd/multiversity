/* Future Earth interactive episode: the storm at the sea gate and the Great Filter (2100) → Mars (2150) or the
   Swarm (2200) → the Galactic Council (3000), or, after the missiles, the last car of the orbital lift (2111). The player is the Steward, the adviser who stays with
   humanity across nine centuries. Every character here is invented. */
import type { BattleConfig, ExperienceScript, NarrationLine, Vec3 } from '../types';

const PEACEKEEPERS = { side: 'player' as const, color: '#c9d2dc', accentColor: '#4aa3ff', helmet: 'm1' as const };
const RASKIN = { side: 'enemy' as const, color: '#3a3f46', accentColor: '#ff6a3a', helmet: 'stahlhelm' as const };
const MARINES = { side: 'player' as const, color: '#d6dde4', accentColor: '#5ab0ff', helmet: 'm1' as const };
const MARTIANS = { side: 'enemy' as const, color: '#a8563a', accentColor: '#ffb070', helmet: 'kepi' as const };

/** The launch complex behind the Lagos seawall, 2100. */
const coup: BattleConfig = {
    id: 'coup',
    name: 'The Silo Field',
    era: 'ww2',
    orders: 'future',
    theme: 'colonial',
    objective: 'General Raskin\'s troops have seized the missile silos behind the seawall. Lead the Federation peacekeepers in and take the silos back before he can launch.',
    player: { ...PEACEKEEPERS, name: 'Federation peacekeepers', infantry: 104, cavalry: 12, archers: 28, attack: 1.04, defense: 1.02 },
    enemy: { ...RASKIN, name: 'Raskin\'s Iron Guard', infantry: 120, cavalry: 14, archers: 30, attack: 1.08, defense: 1.14 },
    onVictory: 'federation-born',
    onDefeat: 'great-silence',
    events: [
        {
            id: 'countdown',
            atTime: 9,
            title: 'The Countdown Starts',
            prompt: 'Raskin\'s engineers have started the launch sequence. The first silo will open in a few minutes.',
            options: [
                {
                    id: 'storm',
                    label: 'Rush the Silos',
                    icon: '🚀',
                    description: 'No time for caution. Every unit charges straight for the silo hatches.',
                    effects: { strength: 4 },
                    mod: { attackMult: 1.2, moraleShift: 0.06 },
                },
                {
                    id: 'jam',
                    label: 'Jam Their Signals',
                    icon: '📡',
                    description: 'Cut the silos off from Raskin\'s command post. His men cannot coordinate, and the launch codes cannot get through.',
                    effects: { diplomacy: 2, strength: 2 },
                    mod: { enemyAttackMult: 0.82 },
                },
            ],
        },
        {
            id: 'defectors',
            atTime: 26,
            title: 'Soldiers Lay Down Their Arms',
            prompt: 'A company of the Iron Guard has stopped firing. Their captain radios: "We did not sign up to end the world."',
            options: [
                {
                    id: 'welcome',
                    label: 'Welcome Them',
                    icon: '🤝',
                    description: 'Promise them an amnesty in front of everyone, on every channel. More of Raskin\'s men may follow.',
                    effects: { diplomacy: 4 },
                    mod: { enemyAttackMult: 0.88, moraleShift: 0.08 },
                },
                {
                    id: 'press',
                    label: 'Keep Pushing',
                    icon: '🛰️',
                    description: 'Leave them where they are and use the gap they have opened to hit the command post.',
                    effects: { strength: 3 },
                    mod: { attackMult: 1.14 },
                },
            ],
        },
        {
            id: 'last-silo',
            whenMoraleBelow: { side: 'player', value: 0.4 },
            title: 'The Last Silo',
            prompt: 'Raskin and his officers have barricaded themselves in the last silo. Your line is close to breaking.',
            options: [
                {
                    id: 'shield',
                    label: 'Raise the Shields',
                    icon: '🔰',
                    description: 'Dig in behind the shield generators and hold until help arrives.',
                    effects: { strength: 2 },
                    mod: { defenseMult: 1.3 },
                },
                {
                    id: 'talk',
                    label: 'Talk to Raskin',
                    icon: '🕊️',
                    description: 'Open a channel to the general himself and tell him the world is watching.',
                    effects: { diplomacy: 4 },
                    mod: { enemyAttackMult: 0.85, moraleShift: 0.05 },
                },
            ],
        },
    ],
};

/** The mass driver at Olympus Station, Mars, 2150. */
const mars: BattleConfig = {
    id: 'mars',
    name: 'The Mass Driver',
    era: 'ww2',
    orders: 'future',
    theme: 'colonial',
    objective: 'Mars has answered the blockade by aiming its mass driver at Earth. Land the marines and capture the launcher before it fires.',
    player: { ...MARINES, name: 'Earth Space Marines', infantry: 110, cavalry: 14, archers: 26, attack: 1.06, defense: 1.0 },
    enemy: { ...MARTIANS, name: 'Martian Militia', infantry: 118, cavalry: 12, archers: 30, attack: 1.04, defense: 1.18 },
    onVictory: 'mars-taken',
    onDefeat: 'rocks-fall',
    events: [
        {
            id: 'dust',
            atTime: 9,
            title: 'Dust Storm',
            prompt: 'A dust storm is rolling across the plain. The colonists know how to fight in it. Your marines do not.',
            options: [
                {
                    id: 'wait',
                    label: 'Wait for It to Pass',
                    icon: '🔰',
                    description: 'Hold position behind the landers and let the storm blow over.',
                    effects: { strength: 2 },
                    mod: { defenseMult: 1.25 },
                },
                {
                    id: 'orbit',
                    label: 'Fire from Orbit',
                    icon: '🛰️',
                    description: 'The warships above can see through the dust. Let them pick the targets.',
                    effects: { strength: 3, chaos: 3 },
                    mod: { catapultBarrage: 10 },
                },
            ],
        },
        {
            id: 'domes',
            atTime: 26,
            title: 'The Domes',
            prompt: 'The militia is falling back towards the habitat domes, where families live. Fighting there could crack the glass.',
            options: [
                {
                    id: 'spare',
                    label: 'Leave the Domes Alone',
                    icon: '🕊️',
                    description: 'Go round the domes. It is slower, but nobody\'s home is breached.',
                    effects: { diplomacy: 4 },
                    mod: { moraleShift: 0.06, attackMult: 0.95 },
                },
                {
                    id: 'rovers',
                    label: 'Rovers Through the Gap',
                    icon: '🚀',
                    description: 'Send the armoured rovers straight through the gap between the domes to the mass driver.',
                    effects: { strength: 4 },
                    mod: { flankCavalry: 10 },
                },
            ],
        },
        {
            id: 'firing',
            whenMoraleBelow: { side: 'player', value: 0.4 },
            title: 'The Driver Is Charging',
            prompt: 'The rail of the mass driver has started to glow. In minutes it will throw a ten-tonne rock at Earth.',
            options: [
                {
                    id: 'all-in',
                    label: 'Everything Forward',
                    icon: '🚀',
                    description: 'Throw every marine at the launcher.',
                    effects: { strength: 3 },
                    mod: { attackMult: 1.22 },
                },
                {
                    id: 'plea',
                    label: 'Speak to the Colonists',
                    icon: '📡',
                    description: 'Broadcast on every Martian channel: Earth will lift the blockade if they stand down.',
                    effects: { diplomacy: 4 },
                    mod: { enemyAttackMult: 0.82 },
                },
            ],
        },
    ],
};

const C = 'The Chronicle';
const say = (speaker: string, text: string): NarrationLine => ({ speaker, text });
const OKAFOR = 'Amara Okafor';
const RASKIN_NAME = 'General Raskin';
const TANAKA = 'Dr Sora Tanaka';
const LIN = 'Governor Lin Wei';
const ADMIRAL = 'Admiral Raskin';
const AURA = 'Aura';
const ENVOY = 'The Envoy';
const BAYO = 'Bayo';
const NGOZI = 'Ngozi';
const IFE = 'Ife';

/** The sea gate and the lift are laid out in metres. */
const m = (x: number, y: number, z: number): Vec3 => [x * 3.04, y * 3.04, z * 3.04];

export const futureEarthScript: ExperienceScript = {
    chapterId: 'future-earth',
    title: 'The Steward',
    era: 'Lagos · 2100',
    startBeat: 'intro',
    initialStats: { chaos: 55, freedom: 50, diplomacy: 45, strength: 45 },
    defaultEnding: 'among-the-stars',

    memories: [
        { when: 'answer-early', text: 'On Mars, children still climb on a boulder they call the Answer. It was meant for Earth once.' },
        { when: 'answer-late', text: 'The key of the old mass driver hangs in a museum on Mars. The label says that nobody ever turned it. It does not say how long somebody held it.' },
        { when: 'gate-held', text: 'Bayo painted the count on the gatehouse wall in Lagos that night: forty-one boats, all in. Nobody ever painted over it.' },
        { when: 'gate-shut', text: 'Nineteen names are scratched into the inside of the sea gate in Lagos. Nobody ever found out who did it. You never said.' },
        { when: 'gate-early', text: 'Ife cut a piece from the rope of your boat. For the rest of her life she used it to tie up whatever she could not bear to lose.' },
        { when: 'gate-late', text: 'Ife never learned to sleep through rain. She always got up and counted whoever was in the house.' },
        { when: 'soup-carried', text: 'A boy called Tunde kept an empty bowl all his life. He said a machine had once brought it to him full, and had waited until he was finished.' },
        { when: 'seeds-lost', text: 'The station above the clouds kept its lights on for thirty-one years. On the last page of its log somebody has drawn a stalk of millet.' },
    ],

    characters: {
        steward: {
            id: 'steward', name: 'The Steward', role: 'A thinking machine built to advise humanity',
            face: '', outfit: 'jumpsuit', robe: '#eef2f5', accent: '#ffc94a', breeches: '#c9d2da',
        },
        okafor: {
            id: 'okafor', name: OKAFOR, role: 'Secretary-General of the Emergency Council',
            face: '', outfit: 'suit', robe: '#2f5d8a', accent: '#e8c35a', breeches: '#25384f',
        },
        raskin: {
            id: 'raskin', name: RASKIN_NAME, role: 'Commander of the Northern Bloc',
            face: '', outfit: 'fatigues', robe: '#3f454c', accent: '#ff6a3a',
        },
        tanaka: {
            id: 'tanaka', name: TANAKA, role: 'Head of the Mind Upload Project',
            face: '', outfit: 'labcoat', robe: '#3a6a7a', accent: '#64c8ff', breeches: '#2a3a44',
        },
        ngozi: {
            id: 'ngozi', name: 'Ngozi', role: 'A mother in the camp',
            face: '', outfit: 'casual', robe: '#c45a3a', accent: '#f1d9a8', breeches: '#3d4a5e',
        },
        bayo: {
            id: 'bayo', name: 'Bayo', role: 'Solar engineer',
            face: '', outfit: 'jumpsuit', robe: '#e0a53a', accent: '#f4f4f1',
        },
        ife: {
            id: 'ife', name: IFE, role: 'Captain of the last lift car',
            face: '', outfit: 'jumpsuit', robe: '#3f6f8a', accent: '#f1c46a', breeches: '#2c3f4c',
        },
        lin: {
            id: 'lin', name: LIN, role: 'Governor of the Mars colony',
            face: '', outfit: 'jumpsuit', robe: '#a8563a', accent: '#ffcf8a',
        },
        tomas: {
            id: 'tomas', name: 'Tomas', role: 'Ice miner',
            face: '', outfit: 'jumpsuit', robe: '#7d6a55', accent: '#ffb070',
        },
        admiral: {
            id: 'admiral', name: ADMIRAL, role: 'Commander of the Federation fleet',
            face: '', outfit: 'fatigues', robe: '#dfe6ec', accent: '#5ab0ff',
        },
        aura: {
            id: 'aura', name: AURA, role: 'The voice of the Swarm',
            face: '', outfit: 'jumpsuit', robe: '#d8e6f2', accent: '#64c8ff',
        },
        echo: {
            id: 'echo', name: 'Okafor\'s Echo', role: 'A copied mind, a hundred years old',
            face: '', outfit: 'jumpsuit', robe: '#b9c6d8', accent: '#e8c35a',
        },
        envoy: {
            id: 'envoy', name: ENVOY, role: 'Speaker of the Galactic Council',
            face: '', outfit: 'jumpsuit', robe: '#3a2a6a', accent: '#c8a8ff',
        },
        delegate: {
            id: 'delegate', name: 'The Tide-Singer', role: 'Delegate of an ocean world',
            face: '', outfit: 'jumpsuit', robe: '#1f6a6a', accent: '#8af0d8',
        },
        captain: {
            id: 'captain', name: 'Captain Lin-Okafor', role: 'Leader of the human delegation',
            face: '', outfit: 'jumpsuit', robe: '#2f5d8a', accent: '#e8c35a',
        },
    },

    beats: {
        // ── ACT I: the Great Filter, Lagos 2100 ────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'earth-2100',
            place: { title: 'Lagos', subtitle: 'The year 2100' },
            next: 'explore-summit',
            cast: [{ id: 'okafor', position: [0, 0, -15], facing: 0, pose: 'idle' }],
            shots: [
                { path: [[8, 20, 45], [4, 16, 30]], lookPath: [[0, 11, -42], [0, 10, -42]], duration: 9, fov: 52 },
                { path: [[-3, 10, 22], [-4, 12, -21]], lookPath: [[0, 12, -64], [0, 13, -64]], duration: 9, fov: 50 },
                { path: [[30, 20, 50], [10, 14, 30]], lookPath: [[0, 6, -10], [0, 6, -14]], duration: 8, fov: 50 },
                { path: [[7, 6, 3], [3, 5, -4]], lookPath: [[0, 4.3, -15], [0, 4.3, -15]], duration: 8, fov: 44 },
            ],
            narration: [
                say(C, 'Lagos, the year 2100. The sea has risen, and a wall forty metres high holds it back. Stand in this square and the ocean is above your head.'),
                say(C, 'The great rivers are drying up. The last big reserves of fresh water lie under the Sahara, and three armed blocs each say the water is theirs.'),
                say(C, 'You are the Steward: a thinking machine, switched on this year to do one job. Advise humanity, and stay with it for as long as it lasts.'),
                say(OKAFOR, 'Steward, you woke up at a bad time. The Council votes in one hour. Walk the square first. See who we are deciding for.'),
            ],
        },

        'explore-summit': {
            kind: 'explore',
            id: 'explore-summit',
            environment: 'earth-2100',
            prompt: 'Walk the square and listen to people. Then meet Okafor at the council pavilion.',
            camera: { position: [8, 30, 72], target: [0, 6, -24] },
            walk: {
                player: 'steward', start: [0, 0, 30], facing: Math.PI,
                bounds: [-58, 58, -54, 40],
                blocks: [[0, -32, 14.5], [-44, 15, 13], [43, 15, 14], [-16, 30, 3.6], [16, 30, 3.6], [-18, 6, 3.6], [18, -2, 3.6], [-50, -34, 3.6], [50, -30, 3.6], [-34, -44, 3.6], [52, 34, 3.6], [-33, 28, 3],
                    // Shade pylons and water tanks along the promenade.
                    [-22, 18, 1.8], [-23.7, 3, 1.8], [-20.4, -12, 1.8], [-21.3, -27, 1.8],
                    [22, 18, 1.8], [23.7, 3, 1.8], [20.4, -12, 1.8], [21.3, -27, 1.8],
                    [-30, -35, 2.8], [-30, -12, 2.8], [-30, 9, 2.8], [-30, 24, 2.8],
                    [30, -35, 2.8], [30, -12, 2.8], [30, 9, 2.8], [30, 24, 2.8]],
            },
            cast: [
                { id: 'okafor', position: [0, 0, -15], facing: 0, pose: 'idle' },
                { id: 'raskin', position: [32, 0, -42], facing: -0.68, pose: 'think' },
                { id: 'ngozi', position: [-26, 0, 12], facing: 2, pose: 'idle' },
                { id: 'bayo', position: [24, 0, 10], facing: -1.95, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'seawall', position: [-22, 3, -56], label: 'The Seawall', icon: '🌊',
                    title: 'The Sea Above Your Head',
                    description: 'Behind this glass the ocean stands eighteen metres above the street. Dhaka and Miami could not pay for a wall like this, and they are gone. Every year the storms hit it harder.',
                },
                {
                    id: 'ngozi', position: [-26, 6, 12], label: 'Ngozi, from the camp', icon: '⛺', speaker: 'ngozi',
                    title: 'Ngozi',
                    description: 'We walked here from Kano when the wells died. My daughter gets two litres of water a day. Whatever your Council decides, decide it fast.',
                },
                {
                    id: 'bayo', position: [24, 6, 10], label: 'Bayo, engineer', icon: '☀️', speaker: 'bayo',
                    title: 'Bayo',
                    description: 'The world stopped burning coal thirty years ago, and power is almost free now. But the heat we already made will stay for centuries. We fixed it too late to save the rivers.',
                },
                {
                    id: 'raskin', position: [32, 6, -42], label: 'General Raskin', icon: '🎖️', speaker: 'raskin',
                    title: RASKIN_NAME,
                    description: 'So you are the machine. Tell Okafor this. The water under the Sahara will keep one bloc alive, not three, and I intend it to be mine. My missiles are right here, under these hatches.',
                },
                {
                    id: 'okafor', position: [0, 6, -15], label: 'Meet Okafor', icon: '🏛️', speaker: 'okafor', deed: true,
                    title: OKAFOR,
                    description: 'You have seen it, then. Come inside. Three people are about to tell you how to save the world, and only one of them can be right.',
                    advancesTo: 'storm-warning',
                },
            ],
        },

        'council-debate': {
            kind: 'cinematic',
            id: 'council-debate',
            environment: 'earth-2100',
            next: 'filter-choice',
            cast: [
                { id: 'okafor', position: [-4.4, 0, -28.6], facing: 0.35, pose: 'command' },
                { id: 'tanaka', position: [0, 0, -33], facing: 0, pose: 'think' },
                { id: 'raskin', position: [4.4, 0, -28.6], facing: -0.35, pose: 'idle' },
            ],
            shots: [
                { path: [[.4, 5.4, -14.6], [-1.6, 5, -18]], lookPath: [[-4, 3.3, -28.6]], duration: 9, fov: 40 },
                { path: [[-.4, 5.4, -14.6], [1.6, 5, -18]], lookPath: [[4, 3.3, -28.6]], duration: 9, fov: 40 },
                { path: [[-1.5, 5.6, -19], [-.6, 5, -22]], lookPath: [[.2, 3.3, -33]], duration: 9, fov: 40 },
                { path: [[0, 9, -8], [0, 7.6, -11]], lookPath: [[0, 4, -29]], duration: 8, fov: 50 },
            ],
            narration: [
                say(OKAFOR, 'My plan is simple and hard. Every nation hands its army and its water to one Federation. If nobody owns the water, nobody can fight for it.'),
                say(RASKIN_NAME, 'A fairy tale. I say strike first, tonight. Whoever holds the water holds the century, and the others will not dare to answer.'),
                say(TANAKA, 'You are both fighting over bodies. Copy every human mind into machines and we need no water at all. The technology is ready.'),
                say(C, 'The Council is split three ways. By law, when it cannot agree, the Steward decides. Everyone turns to you.'),
            ],
        },

        'filter-choice': {
            kind: 'choice',
            id: 'filter-choice',
            environment: 'earth-2100',
            title: 'The Great Filter',
            prompt: 'Three plans and one vote, and the vote is yours. Which way does humanity go?',
            cast: [
                { id: 'okafor', position: [-7, 0, -27], facing: 0.35, pose: 'idle' },
                { id: 'tanaka', position: [0, 0, -33], facing: 0, pose: 'idle' },
                { id: 'raskin', position: [7, 0, -27], facing: -0.35, pose: 'idle' },
            ],
            camera: { position: [0, 12, -5], target: [0, 7.5, -29] },
            options: [
                {
                    id: 'unify', speaker: 'okafor',
                    label: 'One World Federation',
                    icon: '🌍',
                    description: 'Every nation gives its army and its water to one Federation. Raskin will not accept it quietly.',
                    effects: { diplomacy: 12, freedom: 4, chaos: -6 },
                    flags: ['unify'],
                    next: 'raskin-moves',
                },
                {
                    id: 'upload', speaker: 'tanaka',
                    label: 'Leave Our Bodies Behind',
                    icon: '💾',
                    description: 'Copy every human mind into machines that need no water, no food and no planet.',
                    effects: { chaos: 6, freedom: -4 },
                    flags: ['upload'],
                    next: 'upload',
                },
                {
                    id: 'strike', speaker: 'raskin',
                    label: 'Strike First',
                    icon: '☢️',
                    description: 'Back Raskin. He takes the water tonight and bets that nobody dares to answer.',
                    effects: { strength: 10, chaos: 14, diplomacy: -12 },
                    flags: ['strike'],
                    next: 'launch',
                },
            ],
        },

        // ── The night at the sea gate, before the vote ─────────────────────
        'storm-warning': {
            kind: 'cinematic',
            id: 'storm-warning',
            environment: 'lagos-gate-2100',
            place: { title: 'The Sea Gate', subtitle: 'Lagos, that evening' },
            next: 'ride-lagoon',
            cast: [
                { id: 'bayo', position: m(10.6, 0, -10.4), facing: -.45, pose: 'command' },
                { id: 'ngozi', position: m(10, 0, -4.6), facing: -.5, pose: 'idle' },
                { id: 'steward', position: m(12.6, 0, -7.2), facing: -1.9, pose: 'idle' },
            ],
            shots: [
                { path: [m(-1, 7.4, 23), m(-.4, 5.6, 14)], lookPath: [m(0, 6.4, -22), m(0, 5.6, -22)], duration: 9, fov: 54 },
                { path: [m(8.3, 1.9, -6.9), m(8.7, 1.8, -7.6)], lookPath: [m(10.6, 1.46, -10.4)], duration: 9, fov: 42 },
                { path: [m(8, 1.8, -1.4), m(8.4, 1.72, -2)], lookPath: [m(10, 1.46, -4.6)], duration: 9, fov: 40 },
                { path: [m(12.4, 4.2, 9), m(9.8, 3.1, 5.4)], lookPath: [m(4.6, .2, -3), m(4.4, .4, -6)], duration: 9, fov: 48 },
            ],
            narration: [
                say(C, 'By evening the sky over the wall is black, and nobody has voted on anything. Then the sirens start. A storm surge is coming in from the Atlantic, six hours early.'),
                say(BAYO, 'I have to shut this gate before the big wave. But there are people out there, Steward. Whole families live on the roofs of the old city, because nobody asks for rent out there.'),
                say(NGOZI, 'My Ife is one of them. There is a school on a roof. She goes every day, because they give the children water.'),
                say(C, 'The last launch has no pilot. You have never steered a boat. You have only read every book about it.'),
            ],
        },

        'ride-lagoon': {
            kind: 'ride',
            id: 'ride-lagoon',
            place: { title: 'The Drowned City', subtitle: 'Old Lagos, outside the wall' },
            environment: 'lagos-gate-2100',
            course: 'lagoon',
            prompt: 'Eleven children are in your boat. Bring them to the gate before the wave. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.08, speaker: IFE, text: 'Are you the new machine? They say you know everything. Do you know how deep it is here?' },
                { at: 0.3, text: 'This was Broad Street. The buses are still down there.' },
                { at: 0.52, speaker: IFE, text: 'Look behind us! They have seen our lamp. All the canoes are coming!' },
                { at: 0.76, speaker: BAYO, text: 'I can see your light, Steward. The water is over the first mark. Do not stop for anything.' },
                { at: 0.92, text: 'The gate. It is still open.' },
            ],
            arrivals: {
                early: {
                    flag: 'gate-early',
                    narration: [
                        { speaker: BAYO, text: 'You are ahead of the wave! Up the ladder with them, quick, quick!' },
                        { speaker: C, text: 'Eleven children climb into the light. Behind them the old city is still full of lamps.' },
                    ],
                },
                late: {
                    flag: 'gate-late',
                    narration: [
                        { speaker: BAYO, text: 'One more minute and I would have had to drop it on top of you.' },
                        { speaker: C, text: 'Eleven children climb out, wet to the neck. Ife is the last. She was counting the others.' },
                    ],
                },
            },
            next: 'gate-choice',
        },

        'gate-choice': {
            kind: 'choice',
            id: 'gate-choice',
            environment: 'lagos-gate-2100',
            title: 'The Sea Gate',
            prompt: 'Forty-one canoes have followed your lamp, and they are only halfway here. The wave will reach the gate first. What do you tell Bayo?',
            cast: [
                { id: 'bayo', position: m(9.3, 0, -9.4), facing: -.5, pose: 'command' },
                { id: 'ngozi', position: m(11.6, 0, -8.2), facing: -.6, pose: 'idle' },
            ],
            camera: { position: m(3.2, 2.7, -.6), target: m(7.4, 2.3, -14) },
            options: [
                {
                    id: 'hold', speaker: 'ngozi',
                    label: 'Hold It Open',
                    icon: '🛶',
                    description: 'Let the wave come in. It will take the lower camp, tents and all, but every canoe gets through.',
                    effects: { freedom: 6, chaos: 6 },
                    flags: ['gate-held'],
                    next: 'gate-open-night',
                },
                {
                    id: 'shut', speaker: 'bayo',
                    label: 'Shut It Now',
                    icon: '🚧',
                    description: 'Millions of people sleep behind this wall. The canoes must turn round and tie up at the roofs.',
                    effects: { strength: 6, freedom: -4 },
                    flags: ['gate-shut'],
                    next: 'gate-shut-night',
                },
            ],
        },

        'gate-open-night': {
            kind: 'cinematic',
            id: 'gate-open-night',
            environment: 'lagos-gate-2100',
            next: 'council-debate',
            cast: [
                { id: 'ngozi', position: m(10, 0, -4.6), facing: -.5, pose: 'idle' },
                { id: 'okafor', position: m(13.4, 0, 2.4), facing: -.4, pose: 'idle' },
                { id: 'bayo', position: m(10.6, 0, -10.4), facing: -.6, pose: 'command' },
            ],
            shots: [
                { path: [m(-1.4, 8.4, 20), m(-1, 7, 15)], lookPath: [m(-1, 1.6, -18), m(-2, .8, -14)], duration: 9, fov: 54 },
                { path: [m(6.4, 3.4, 5), m(5.6, 2.7, 2)], lookPath: [m(0, .6, -14), m(-.6, .4, -11)], duration: 9, fov: 48 },
                { path: [m(8, 1.8, -1.4), m(8.4, 1.72, -2)], lookPath: [m(10.2, 1.36, -4.6)], duration: 9, fov: 42 },
                { path: [m(11.6, 1.9, 5.7), m(11.9, 1.8, 5.1)], lookPath: [m(13.4, 1.48, 2.4)], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'The wave comes through the gate as high as a house. Six hundred tents float away down the lower streets.'),
                say(C, 'And behind it, one lamp after another, come the canoes. Bayo counts them out loud. Forty-one.'),
                say(NGOZI, 'I have lost my tent, my blankets and my cooking pot. I have my daughter. Do not let anybody tell you that you were wrong.'),
                say(OKAFOR, 'So that is what you are like. I wanted to know, before I let you vote. The Council meets again at sunrise.'),
            ],
        },

        'gate-shut-night': {
            kind: 'cinematic',
            id: 'gate-shut-night',
            environment: 'lagos-gate-2100',
            next: 'council-debate',
            cast: [
                { id: 'ngozi', position: m(10, 0, -4.6), facing: -.5, pose: 'idle' },
                { id: 'okafor', position: m(13.4, 0, 2.4), facing: -.4, pose: 'idle' },
                { id: 'bayo', position: m(10.6, 0, -10.4), facing: -.6, pose: 'think' },
            ],
            shots: [
                { path: [m(-1, 5.4, 15), m(-.6, 4.4, 9)], lookPath: [m(0, 7, -22), m(0, 6, -22)], duration: 9, fov: 54 },
                { path: [m(4, 12, -40), m(2, 8, -46)], lookPath: [m(-2, -1, -66), m(-2, -1, -66)], duration: 9, fov: 50 },
                { path: [m(8.6, 1.5, -1.6), m(8.9, 1.42, -2.1)], lookPath: [m(10.5, 1.06, -4.5)], duration: 9, fov: 38 },
                { path: [m(11.6, 1.9, 5.7), m(11.9, 1.8, 5.1)], lookPath: [m(13.4, 1.48, 2.4)], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'The gate comes down. The wave breaks on it like a train, and behind the wall not one street gets wet.'),
                say(C, 'At first light Bayo rows out. Twenty-two canoes are tied up at the roofs. Nineteen are drifting, and there is nobody in them.'),
                say(IFE, 'Mr Adeyemi gave me his place in your boat. He said there would be another one.'),
                say(OKAFOR, 'You saved a city last night, and you know what it cost. Remember both. The Council is waiting.'),
            ],
        },

        'raskin-moves': {
            kind: 'cinematic',
            id: 'raskin-moves',
            environment: 'earth-2100',
            next: 'coup-battle',
            cast: [
                { id: 'okafor', position: [-4, 0, -14], facing: 0.5, pose: 'command' },
                { id: 'raskin', position: [22, 0, -44], facing: -0.5, pose: 'command' },
            ],
            shots: [
                { path: [[-10, 10, 10], [-6, 9, 2]], lookPath: [[-4, 7, -14]], duration: 8, fov: 46 },
                { path: [[18.6, 5.6, -32], [18, 4.9, -35]], lookPath: [[21.6, 3.3, -44]], duration: 8, fov: 42 },
                { path: [[-30, 22, 20], [0, 26, 30]], lookPath: [[0, 2, -50], [10, 2, -50]], duration: 9, fov: 52 },
                { path: [[-10, 10, 8], [-7, 9, 0]], lookPath: [[-4, 7, -14]], duration: 8, fov: 44 },
            ],
            narration: [
                say(C, 'The vote passes. One Federation, and one shared sea of water under the sand.'),
                say(RASKIN_NAME, 'Then you have chosen for me. I will not hand my army to a committee.'),
                say(C, 'Within the hour his Iron Guard has seized the missile silos behind the seawall. He gives the world until dawn to take the vote back.'),
                say(OKAFOR, 'Steward, the peacekeepers are yours. Take those silos before he can launch.'),
            ],
        },

        'coup-battle': { kind: 'battle', id: 'coup-battle', environment: 'earth-2100', battle: coup },

        launch: {
            kind: 'cinematic',
            id: 'launch',
            environment: 'earth-2100',
            next: 'great-silence',
            cast: [{ id: 'raskin', position: [22, 0, -44], facing: -0.5, pose: 'command' }],
            shots: [
                { path: [[29, 7.4, -27], [27.4, 6.2, -31]], lookPath: [[18, 5.4, -48], [17, 8, -48]], duration: 6, fov: 54 },
                { path: [[-46, 26, 12], [-38, 31, 20]], lookPath: [[0, 12, -50], [0, 34, -50]], duration: 9, fov: 54 },
                { path: [[0, 30, 40], [0, 40, 70]], lookPath: [[0, 60, -120], [0, 90, -200]], duration: 9, fov: 56 },
            ],
            narration: [
                say(RASKIN_NAME, 'Launch.'),
                say(C, 'The silo doors open. For eleven minutes it looks as if he was right, and nobody answers.'),
                say(C, 'Then the other blocs fire everything they have. They were never as helpless as Raskin promised.'),
            ],
        },

        'great-silence': {
            kind: 'cinematic',
            id: 'great-silence',
            environment: 'earth-2100',
            next: 'eleven-years',
            shots: [
                { path: [[30, 20, 60], [10, 30, 90]], lookPath: [[0, 20, -120], [0, 30, -200]], duration: 10, fov: 54 },
                { path: [[-40, 12, 30], [-20, 10, 10]], lookPath: [[0, 12, -64]], duration: 10, fov: 50 },
                { path: [[4, 5, 26], [2, 4, 20]], lookPath: [[0, 6, -20]], duration: 9, fov: 48 },
            ],
            narration: [
                say(C, 'Within a day, every great city on Earth is gone. The smoke hides the Sun for years.'),
                say(C, 'Nobody is left to repair the seawall. One winter it cracks, and the ocean walks into Lagos.'),
                say(C, 'You are still running, Steward, on a battery in the ruins. There is nobody left to advise.'),
            ],
        },

        // ── The last car, 2111: only after the missiles ─────────────────────
        'eleven-years': {
            kind: 'cinematic',
            id: 'eleven-years',
            environment: 'earth-2100',
            place: { title: 'Lagos', subtitle: 'Eleven years later' },
            next: 'lift-intro',
            byFlag: [['gate-shut', 'lift-intro-shut']],
            cast: [{ id: 'steward', position: [0, 0, 6], facing: Math.PI, pose: 'idle' }],
            shots: [
                { path: [[7, 8, 24], [4, 6.4, 17]], lookPath: [[0, 6, 6], [0, 8, -20]], duration: 11, fov: 46 },
            ],
            narration: [
                say(C, 'You count the days, because there is nothing else to do. After four thousand of them a lamp on the horizon answers yours. Somebody has come to fetch you.'),
            ],
        },

        'lift-intro': {
            kind: 'cinematic',
            id: 'lift-intro',
            environment: 'lift-2111',
            place: { title: 'The Orbital Lift', subtitle: 'Nine hundred kilometres above the equator' },
            next: 'explore-lift',
            cast: [{ id: 'ife', position: m(1.9, 0, 4.4), facing: .2, pose: 'idle' }, { id: 'steward', position: m(-1.2, 0, 5), facing: 1.4, pose: 'idle' }],
            shots: [
                { path: [m(30, 9, 34), m(24, 5, 30)], lookPath: [m(0, 1, 0), m(0, 2, 0)], duration: 10, fov: 48 },
                { path: [m(1.2, 1.85, 7.5), m(1.4, 1.78, 6.9)], lookPath: [m(1.9, 1.46, 4.4)], duration: 9, fov: 42 },
                { path: [m(-6.2, 3.3, 5.4), m(-4.6, 2.8, 6)], lookPath: [m(3, 1.2, -3), m(3, 1.4, -2)], duration: 10, fov: 56 },
                { path: [m(3, 1.8, 7.2), m(2.8, 1.74, 6.8)], lookPath: [m(1.9, 1.46, 4.4)], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'A cabin on a cable. It runs from an island on the equator to a station thirty-six thousand kilometres up, and it is the only road off the Earth that still works.'),
                say(IFE, 'I told them you would still be here. I was in your boat, Steward. And then you held a gate open for forty-one others.'),
                say(C, 'Ife is twenty now, and captain of the car. Around her sleep the last two hundred people she could find.'),
                say(IFE, 'The air is clean on the station, and there are gardens under glass. This is the last car. We are not leaving without you.'),
            ],
        },

        'lift-intro-shut': {
            kind: 'cinematic',
            id: 'lift-intro-shut',
            environment: 'lift-2111',
            place: { title: 'The Orbital Lift', subtitle: 'Nine hundred kilometres above the equator' },
            next: 'explore-lift',
            cast: [{ id: 'ife', position: m(1.9, 0, 4.4), facing: .2, pose: 'think' }, { id: 'steward', position: m(-1.2, 0, 5), facing: 1.4, pose: 'idle' }],
            shots: [
                { path: [m(30, 9, 34), m(24, 5, 30)], lookPath: [m(0, 1, 0), m(0, 2, 0)], duration: 10, fov: 48 },
                { path: [m(1.2, 1.85, 7.5), m(1.4, 1.78, 6.9)], lookPath: [m(1.9, 1.46, 4.4)], duration: 9, fov: 42 },
                { path: [m(-6.2, 3.3, 5.4), m(-4.6, 2.8, 6)], lookPath: [m(3, 1.2, -3), m(3, 1.4, -2)], duration: 10, fov: 56 },
                { path: [m(3, 1.8, 7.2), m(2.8, 1.74, 6.8)], lookPath: [m(1.9, 1.46, 4.4)], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'A cabin on a cable. It runs from an island on the equator to a station thirty-six thousand kilometres up, and it is the only road off the Earth that still works.'),
                say(IFE, 'You brought me in, Steward, and then you shut the gate behind me. I have been angry with you for eleven years.'),
                say(C, 'Ife is twenty now, and captain of the car. Around her sleep the last two hundred people she could find.'),
                say(IFE, 'Last week I had to close the doors of this car myself, with people still running. So now I know. Come with us.'),
            ],
        },

        'explore-lift': {
            kind: 'explore',
            id: 'explore-lift',
            environment: 'lift-2111',
            prompt: 'The climb takes six days. Walk among the passengers. Then find Bayo at the motors.',
            camera: { position: m(0, 4, 8.4), target: m(0, 1.2, -1) },
            walk: {
                player: 'steward', start: m(-.6, 0, 4.8), facing: Math.PI,
                bounds: [-22, 22, -21, 21.5],
                blocks: [[0, -1.2, 7.6], [20.5, 20.5, 10], [-20.5, 20.5, 10], [20.5, -20.5, 11.5], [-20.5, -20.5, 11.5], [18.6, 9.2, 4.4], [-17.6, -9.6, 3.4]],
            },
            cast: [
                { id: 'bayo', position: m(2.5, 0, -4.3), facing: -.9, pose: 'think' },
                { id: 'ngozi', position: m(-4.5, 0, -3.9), facing: .9, pose: 'idle' },
                { id: 'ife', position: m(1.9, 0, 4.1), facing: .3, pose: 'idle' },
            ],
            deeds: [{
                id: 'supper', at: m(4.7, .95, 2.5), verb: 'Pick up',
                carry: { thing: 'soup', to: m(-6.3, 0, 1.8), verb: 'Hand over' },
                flag: 'soup-carried', name: 'Tunde, eight years old',
                reply: 'Is it hot? It is hot! Will you wait until I have finished? The bowl has to go back.',
            }],
            hotspots: [
                {
                    id: 'window', position: m(-7.2, 1.7, -.6), label: 'The Window', icon: '🌍',
                    title: 'The Grey Ball',
                    description: 'In the old photographs the Earth is blue and white. Now brown smoke covers it from pole to pole. With one finger, somebody has drawn a small sun on the glass.',
                },
                {
                    id: 'seeds', position: m(4.9, 1.5, -5), label: 'The Seed Lockers', icon: '🌾',
                    title: 'Four Tonnes of Seeds',
                    description: 'Millet, rice, beans, okra, tomatoes, forty kinds of tree. They come from a vault in the mountains. People here have been hungry for eleven years, and nobody has opened a drawer.',
                },
                {
                    id: 'ngozi', position: m(-4.5, 1.8, -3.9), label: 'Ngozi', icon: '🧕', speaker: 'ngozi',
                    title: 'Ngozi',
                    description: 'I was a farmer before I was a refugee, did you know? Give me one handful of earth up there, and I will show those engineers how a garden is made.',
                },
                {
                    id: 'cable', position: m(0, 1.9, 1.5), label: 'The Cable', icon: '🧵',
                    title: 'No Thicker than a Wrist',
                    description: 'It hangs from the sky and not from the ground: the far end swings round with the Earth and pulls it tight. The engineers who made it are gone. Lay your hand on it and you can feel it hum.',
                },
                {
                    id: 'bayo', position: m(2.5, 1.8, -4.3), label: 'Bayo, at the motors', icon: '🔧', speaker: 'bayo',
                    title: 'Bayo',
                    description: 'Come close, Steward, and keep smiling, the children are looking at us. Smell that? One of our two motors has just burnt out. And the other one cannot pull this weight.',
                    advancesTo: 'lift-choice',
                },
            ],
        },

        'lift-choice': {
            kind: 'choice',
            id: 'lift-choice',
            environment: 'lift-2111',
            title: 'Four Tonnes',
            prompt: 'The car is four tonnes too heavy. A small service car can take exactly that much back down, and it will never come up again. What goes down?',
            cast: [
                { id: 'ife', position: m(-1.5, 0, 3.6), facing: .25, pose: 'think' },
                { id: 'bayo', position: m(1.7, 0, 3.4), facing: -.35, pose: 'idle' },
            ],
            camera: { position: m(0, 2.2, 7.9), target: m(0, 1.75, 1) },
            options: [
                {
                    id: 'steward-down', speaker: 'bayo',
                    label: 'You Go Down',
                    icon: '🔦',
                    description: 'Your body weighs nothing. The core that thinks for you, down in the hold, weighs four tonnes. The Earth keeps its Steward, and nobody else.',
                    effects: { freedom: 8, diplomacy: 6 },
                    flags: ['steward-down'],
                    next: 'lift-farewell',
                },
                {
                    id: 'seeds-down', speaker: 'ife',
                    label: 'The Seeds Go Down',
                    icon: '🌾',
                    description: 'People first, and they will need you up there. The station has gardens already. Perhaps those will be enough.',
                    effects: { strength: 4, chaos: 4 },
                    flags: ['seeds-lost'],
                    next: 'seeds-down',
                },
            ],
        },

        'lift-farewell': {
            kind: 'cinematic',
            id: 'lift-farewell',
            environment: 'lift-2111',
            next: 'the-lamp',
            cast: [
                { id: 'ife', position: m(1.9, 0, 4.4), facing: -.5, pose: 'idle' },
                { id: 'steward', position: m(.5, 0, 5.4), facing: 2.2, pose: 'idle' },
                { id: 'bayo', position: m(-3.4, 0, 4.6), facing: .5, pose: 'idle' },
            ],
            shots: [
                { path: [m(-.2, 1.85, 7.2), m(0, 1.8, 6.8)], lookPath: [m(1.6, 1.46, 4.6)], duration: 9, fov: 42 },
                { path: [m(-2.2, 1.85, 7.4), m(-2.3, 1.78, 6.9)], lookPath: [m(-3.4, 1.46, 4.6)], duration: 9, fov: 42 },
                { path: [m(17, 2, 24), m(20, 0, 28)], lookPath: [m(0, -3, 0), m(0, -16, 0)], duration: 11, fov: 50 },
            ],
            narration: [
                say(IFE, 'You promised to stay with us for as long as we last. I know. You are the only one of us who can do it from down there.'),
                say(BAYO, 'I will leave the radio on. Every night at nine. Until there is nobody up here who wants to talk to you.'),
                say(C, 'The service car drops away into the brown cloud. Ife stands at the window until its light is smaller than a grain of rice.'),
            ],
        },

        'the-lamp': {
            kind: 'cinematic',
            id: 'the-lamp',
            environment: 'earth-2100',
            place: { title: 'Lagos', subtitle: 'The year 2112' },
            next: 'ending',
            cast: [{ id: 'steward', position: [0, 0, 6], facing: Math.PI, pose: 'idle' }],
            shots: [
                { path: [[-9, 9, 26], [-5, 6.6, 18]], lookPath: [[0, 5.4, 6], [0, 6, 2]], duration: 11, fov: 46 },
            ],
            narration: [
                say(C, 'It takes you a year to walk home. You hang a lamp where the Council once sat, so that anyone who comes down can see where the city was.'),
            ],
        },

        'seeds-down': {
            kind: 'cinematic',
            id: 'seeds-down',
            environment: 'lift-2111',
            next: 'empty-shore',
            cast: [
                { id: 'ngozi', position: m(-4.5, 0, -3.9), facing: .9, pose: 'idle' },
                { id: 'ife', position: m(1.9, 0, 4.4), facing: .2, pose: 'think' },
            ],
            shots: [
                { path: [m(-1, 3.1, 6.6), m(.4, 2.7, 6)], lookPath: [m(4.6, 1.1, -3.4), m(4.8, 1.1, -4)], duration: 9, fov: 50 },
                { path: [m(-2.2, 1.8, -1.6), m(-2.5, 1.74, -2)], lookPath: [m(-4.5, 1.46, -3.9)], duration: 9, fov: 42 },
                { path: [m(28, 4, 32), m(26, 8, 34)], lookPath: [m(0, 1, 0), m(0, 8, 0)], duration: 10, fov: 50 },
            ],
            narration: [
                say(C, 'It takes them an hour to carry the drawers to the hatch. The children help. Nobody says a word.'),
                say(NGOZI, 'I kept one handful of millet, here, in my sleeve. Do not tell Bayo.'),
                say(C, 'The car climbs on, out of the shadow of the smoke. For the first time in eleven years everybody on board can feel the Sun.'),
            ],
        },

        'empty-shore': {
            kind: 'cinematic',
            id: 'empty-shore',
            environment: 'earth-2100',
            next: 'ending',
            shots: [
                { path: [[-30, 14, 40], [-16, 11, 24]], lookPath: [[0, 8, -30], [0, 9, -50]], duration: 10, fov: 50 },
            ],
            narration: [
                say(C, 'Below them nobody lights a lamp any more. The sea goes in and out of the square where the Council once sat.'),
            ],
        },

        'federation-born': {
            kind: 'cinematic',
            id: 'federation-born',
            environment: 'earth-2100',
            next: 'mars-intro',
            cast: [{ id: 'okafor', position: [0, 0, -15], facing: 0, pose: 'command' }],
            shots: [
                { path: [[40, 16, 50], [20, 12, 26]], lookPath: [[0, 10, -40]], duration: 9, fov: 50 },
                { path: [[6, 9, 4], [3, 8.5, -2]], lookPath: [[0, 7, -15]], duration: 8, fov: 42 },
                { path: [[60, 20, 20], [90, 40, 30]], lookPath: [[120, 20, -150], [120, 70, -150]], duration: 9, fov: 54 },
                { path: [[-20, 18, 40], [-30, 30, 70]], lookPath: [[0, 14, -40], [0, 30, -80]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'Raskin is arrested at the last silo. One after another the nations hand over their armies, and the old flags come down.'),
                say(OKAFOR, 'No more blocs. No more your water and my water. From today there is only ours.'),
                say(C, 'The money that went on weapons now goes into the sky. Within twenty years there is a city on Mars.'),
                say(C, 'Okafor grows old, and one day she is gone. You are not. Fifty years pass.'),
            ],
        },

        // ── ACT II: Mars, 2150 ─────────────────────────────────────────────
        'mars-intro': {
            kind: 'cinematic',
            id: 'mars-intro',
            environment: 'mars-2150',
            place: { title: 'Olympus Station, Mars', subtitle: 'The year 2150' },
            next: 'explore-olympus',
            cast: [{ id: 'lin', position: [2, .05, -16], facing: 0, pose: 'command' }],
            shots: [
                { path: [[-176, 74, 196], [-128, 50, 168]], lookPath: [[-8, 6, 10]], duration: 9, fov: 50 },
                { path: [[-80, 12, 112], [-88, 9, 96]], lookPath: [[-126, 11, 30]], duration: 9, fov: 50 },
                { path: [[5.6, 5.3, -6], [3.8, 4.93, -9.4]], lookPath: [[2, 4, -16]], duration: 9, fov: 42 },
                { path: [[0, 14, 30], [4, 10, 12]], lookPath: [[2, 4, -16]], duration: 8, fov: 50 },
            ],
            narration: [
                say(C, 'Mars, 2150. Two million people live under glass domes on the red plain. Their children have never seen a sea.'),
                say(C, 'They dig their water out of the ice, and they pay heavy taxes to a Federation that is fifty-five million kilometres away on a good day.'),
                say(LIN, 'People of Mars. We were born here and we will be buried here, and from today we govern ourselves. Mars is free.'),
                say(C, 'The Federation sends its oldest adviser to answer her. That is you.'),
            ],
        },

        'explore-olympus': {
            kind: 'explore',
            id: 'explore-olympus',
            environment: 'mars-2150',
            prompt: 'Walk through Olympus Station and hear both sides. Then give Governor Lin Wei the Federation\'s answer.',
            camera: { position: [6, 22, 58], target: [0, 6, -24] },
            walk: {
                player: 'steward', start: [6, .05, 34], facing: Math.PI,
                bounds: [-50, 46, -30, 42],
                blocks: [[-15, -47, 8], [34, -36, 13], [-42, 8, 4], [-44, 16, 4], [-36, 19, 5], [42, 14, 4], [36, 27, 6], [11, -21, 1.5]],
            },
            cast: [
                { id: 'lin', position: [2, .05, -16], facing: 0, pose: 'idle' },
                { id: 'tomas', position: [-28, .05, 22], facing: 1.9, pose: 'idle' },
                { id: 'admiral', position: [26, .05, 22], facing: -2.2, pose: 'think' },
            ],
            hotspots: [
                {
                    id: 'domes', position: [-22, 3, -22], label: 'The Domes', icon: '🏙️',
                    title: 'A City Under Glass',
                    description: 'Outside this glass the air is thin, poisonous and colder than Antarctica. Inside are parks, schools and a university. If the glass breaks, everyone inside has a few minutes.',
                },
                {
                    id: 'tomas', position: [-28, 3, 22], label: 'Tomas, ice miner', icon: '🧊', speaker: 'tomas',
                    title: 'Tomas',
                    description: 'Every cup of water on this planet, somebody like me dug out of frozen ground. Earth takes a third of it in tax and calls us ungrateful. Would you stay loyal?',
                },
                {
                    id: 'driver', position: [44, 3, -2], label: 'The Mass Driver', icon: '🛤️',
                    title: 'A Rail to the Sky',
                    description: 'This magnetic rail throws cargo into orbit without rockets. It was built to send metal to Earth. Aimed a little differently, a rock from it would hit Earth like a nuclear bomb.',
                },
                {
                    id: 'admiral', position: [26, 3, 22], label: 'Admiral Raskin', icon: '🚀', speaker: 'admiral',
                    title: ADMIRAL,
                    description: 'My grandfather was a traitor, so I know one when I see one. Give me the order and I will stop every ship to Mars. They will give in within a year.',
                },
                {
                    id: 'lin', position: [2, 3, -16], label: 'Answer Lin Wei', icon: '🚩', speaker: 'lin', deed: true,
                    title: LIN,
                    description: 'Steward. You helped Earth become one world. Now tell me whether there is room in your Federation for two.',
                    advancesTo: 'mars-choice',
                },
            ],
        },

        'mars-choice': {
            kind: 'choice',
            id: 'mars-choice',
            environment: 'mars-2150',
            title: 'The Red Planet Rises',
            prompt: 'Mars has declared independence. What is the Federation\'s answer?',
            cast: [
                { id: 'lin', position: [-3, .05, -16], facing: 0.25, pose: 'idle' },
                { id: 'admiral', position: [8, .05, -15], facing: -0.3, pose: 'idle' },
            ],
            camera: { position: [2.6, 4.7, 1], target: [2.5, .78, -16] },
            options: [
                {
                    id: 'recognize', speaker: 'lin',
                    label: 'Let Them Go',
                    icon: '🤝',
                    description: 'Recognise Mars as a free world and offer it a treaty between equals.',
                    effects: { diplomacy: 10, freedom: 10 },
                    flags: ['recognize'],
                    next: 'ride-mars',
                },
                {
                    id: 'blockade', speaker: 'admiral',
                    label: 'Blockade Mars',
                    icon: '🛰️',
                    description: 'Stop every ship to Mars until the colony gives in. It cannot live long without parts from Earth.',
                    effects: { strength: 10, freedom: -10, chaos: 8 },
                    flags: ['blockade'],
                    next: 'blockade',
                },
            ],
        },

        blockade: {
            kind: 'cinematic',
            id: 'blockade',
            environment: 'mars-2150',
            next: 'mars-battle',
            cast: [{ id: 'lin', position: [2, .05, -16], facing: 0, pose: 'command' }],
            shots: [
                { path: [[6, 7, 44], [2, 10, 52]], lookPath: [[4, 46, -60]], duration: 9, fov: 56 },
                { path: [[5.6, 5.3, -6], [3.8, 4.93, -9.4]], lookPath: [[2, 4, -16]], duration: 8, fov: 42 },
                { path: [[104, 9, 62], [109, 7, 52]], lookPath: [[128, 13, 4], [134, 22, -20]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'The fleet takes up its position. No ship reaches Mars for two hundred days. The domes begin to run out of filters and medicine.'),
                say(LIN, 'They mean to starve us out. Then point the mass driver at Earth, and let them see what we can throw.'),
                say(C, 'A rock the size of a house is loaded onto the rail. The Federation has one chance to seize the launcher before it fires.'),
            ],
        },

        'mars-battle': { kind: 'battle', id: 'mars-battle', environment: 'mars-2150', battle: mars },

        'mars-taken': {
            kind: 'cinematic',
            id: 'mars-taken',
            environment: 'mars-2150',
            next: 'ending',
            cast: [{ id: 'admiral', position: [2, .05, -16], facing: 0, pose: 'command' }],
            shots: [
                { path: [[30, 18, 50], [14, 12, 20]], lookPath: [[0, 8, -40], [0, 8, -30]], duration: 9, fov: 50 },
                { path: [[5.6, 5.3, -6], [3.8, 4.93, -9.4]], lookPath: [[2, 4, -16]], duration: 8, fov: 42 },
                { path: [[-20, 14, 30], [-40, 24, 50]], lookPath: [[-30, 8, -40]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'The marines capture the mass driver with the first rock still on the rail. Lin Wei is flown to Earth for trial.'),
                say(ADMIRAL, 'Mars is quiet again. Give me ten thousand more soldiers and I will keep it quiet.'),
                say(C, 'Every Martian child now grows up hating Earth. The Federation holds its planets the way a fist holds sand.'),
            ],
        },

        'rocks-fall': {
            kind: 'cinematic',
            id: 'rocks-fall',
            environment: 'mars-2150',
            next: 'ending',
            cast: [{ id: 'lin', position: [2, .05, -16], facing: 0, pose: 'think' }],
            shots: [
                { path: [[100, 10, 84], [106, 18, 104]], lookPath: [[130, 16, 0], [146, 50, -80]], duration: 9, fov: 54 },
                { path: [[60, 24, 150], [40, 34, 176]], lookPath: [[96, 44, -60], [110, 66, -120]], duration: 8, fov: 54 },
                { path: [[5.6, 5.3, -6], [3.8, 4.93, -9.4]], lookPath: [[2, 4, -16]], duration: 8, fov: 42 },
                { path: [[-96, 26, 142], [-140, 46, 176]], lookPath: [[0, 14, -10]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'The mass driver fires. Then again, and again. Each rock falls on Earth with the force of a nuclear bomb.'),
                say(C, 'Lagos, Shanghai, São Paulo. The seawalls go first, and the ocean follows them in.'),
                say(LIN, 'We only wanted to be left alone.'),
                say(C, 'Mars is free. The world its people came from is a ruin, and they will have to live with what they did.'),
            ],
        },

        'ride-mars': {
            kind: 'ride',
            id: 'ride-mars',
            place: { title: 'The road to the mass driver', subtitle: 'Mars, 2150' },
            environment: 'mars-2150',
            course: 'mars',
            prompt: 'You carry Earth’s answer to the crew of the mass driver. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.12, speaker: 'Governor Lin Wei', text: 'The storm is taking the radio. They have a rock on the rail, Steward, in case Earth says no.' },
                { at: 0.4, text: 'The dust has reached the plain. Follow the lights.' },
                { at: 0.63, text: 'Crates on the road. A hauler lost them when the wind rose.' },
                { at: 0.87, text: 'The rail. Its coils have begun to glow.' },
            ],
            arrivals: {
                early: {
                    flag: 'answer-early',
                    narration: [
                        { speaker: 'Crew chief', text: 'Free? Say that again. Then get this rock off the rail!' },
                        { speaker: 'The Chronicle', text: 'The coils go dark. The rock never flies. The first children born on a free Mars will climb on it.' },
                    ],
                },
                late: {
                    flag: 'answer-late',
                    narration: [
                        { speaker: 'Crew chief', text: 'The deadline passed nine minutes ago. My hand was on the key. I could not turn it.' },
                        { speaker: 'The Chronicle', text: 'The coils go dark. Nobody on Earth will ever hear how close it was.' },
                    ],
                },
            },
            next: 'twin-worlds',
        },

        'twin-worlds': {
            kind: 'cinematic',
            id: 'twin-worlds',
            environment: 'mars-2150',
            next: 'council-intro',
            cast: [{ id: 'lin', position: [2, .05, -16], facing: 0, pose: 'command' }],
            shots: [
                { path: [[24, 14, 34], [10, 11, 10]], lookPath: [[0, 10, -40], [2, 4, -16]], duration: 9, fov: 50 },
                { path: [[5.6, 5.3, -6], [3.8, 4.93, -9.4]], lookPath: [[2, 4, -16]], duration: 8, fov: 42 },
                { path: [[56, 12, 196], [48, 16, 206]], lookPath: [[118, 26, 128], [112, 70, 110]], duration: 9, fov: 54 },
                { path: [[60, 44, 190], [90, 90, 250]], lookPath: [[-10, 16, -20], [-60, 120, -260]], duration: 9, fov: 54 },
            ],
            narration: [
                say(C, 'Earth and Mars sign a treaty as equals. On Mars they dance in the airlocks.'),
                say(LIN, 'You could have crushed us, Steward. I will remember that you did not.'),
                say(C, 'Trade doubles in ten years. Martian engineers, used to building with almost nothing, design the first ships that can reach other stars.'),
                say(C, 'Eight centuries pass. Humanity spreads to a hundred worlds. And in the year 3000, something answers back.'),
            ],
        },

        // ── ACT III: the Swarm, 2200 ───────────────────────────────────────
        upload: {
            kind: 'cinematic',
            id: 'upload',
            environment: 'earth-2100',
            next: 'explore-swarm',
            cast: [{ id: 'tanaka', position: [0, 0, -15], facing: 0, pose: 'command' }],
            shots: [
                { path: [[6, 9, 4], [3, 8.5, -2]], lookPath: [[0, 7, -15]], duration: 8, fov: 42 },
                { path: [[40, 20, 60], [14, 12, 24]], lookPath: [[0, 14, -40], [0, 18, -40]], duration: 9, fov: 52 },
                { path: [[-30, 10, 10], [-28, 14, -10]], lookPath: [[-26, 30, -40], [-26, 60, -40]], duration: 9, fov: 52 },
                { path: [[0, 30, 40], [0, 70, 60]], lookPath: [[0, 80, -100], [0, 160, -200]], duration: 9, fov: 54 },
            ],
            narration: [
                say(TANAKA, 'It does not hurt. You lie down, you close your eyes, and you wake up without a body to feed.'),
                say(C, 'People queue for days outside the white towers. A copy of every forest, every song and every recipe goes in with them.'),
                say(C, 'You go last, Steward. You were always a mind without a body. Now everyone is.'),
                say(C, 'The minds need power, and then more power. Within a century they have joined into one: the Swarm. It reaches out towards the Sun.'),
            ],
        },

        'explore-swarm': {
            kind: 'explore',
            id: 'explore-swarm',
            environment: 'space-2200',
            place: { title: 'The Swarm', subtitle: 'Near the Sun · 2200' },
            prompt: 'Walk the station and see what the Swarm has become. Then answer Aura.',
            camera: { position: [6, 24, 60], target: [0, 6, -24] },
            walk: {
                player: 'steward', start: [0, 0, 18], facing: Math.PI,
                bounds: [-30, 30, -42, 22],
                blocks: [[-24, 12, 4.5]],
            },
            cast: [
                { id: 'aura', position: [2, 0, -14], facing: 0, pose: 'idle' },
                { id: 'echo', position: [20, 0, 6], facing: -1.9, pose: 'think' },
            ],
            hotspots: [
                {
                    id: 'mercury', position: [-20, 3, -40], label: 'Mercury', icon: '🪨',
                    title: 'A Planet Taken Apart',
                    description: 'The smallest planet is mostly iron. The Swarm\'s machines are taking it apart, layer by layer, to build more of themselves. A third of it is already gone.',
                },
                {
                    id: 'collectors', position: [20, 3, -40], label: 'The Collectors', icon: '🪞',
                    title: 'A Cage for the Sun',
                    description: 'Billions of thin mirrors circle the Sun and drink its light. Finish the cloud and it will catch nearly all the energy of a star. It will also leave Earth in shadow for ever.',
                },
                {
                    id: 'archive', position: [-24, 4, 12], label: 'The Archive', icon: '🌱',
                    title: 'A Photograph That Grows',
                    description: 'Under this glass grows a living piece of Earth: moss, a fern and one beetle. The Swarm keeps it the way an old person keeps a photograph.',
                },
                {
                    id: 'echo', position: [20, 6, 6], label: 'Okafor\'s Echo', icon: '👤', speaker: 'echo',
                    title: 'Okafor\'s Echo',
                    description: 'They copied me too, Steward, a hundred years ago. I still dream about rain. Do not let them take the Earth apart. It is the only place rain ever fell on us.',
                },
                {
                    id: 'aura', position: [2, 6, -14], label: 'Answer Aura', icon: '✨', speaker: 'aura', deed: true,
                    title: AURA,
                    description: 'I am what the Swarm looks like when it wants to talk. We have a question, and we want our oldest mind to answer it.',
                    advancesTo: 'mercury-choice',
                },
            ],
        },

        'mercury-choice': {
            kind: 'choice',
            id: 'mercury-choice',
            environment: 'space-2200',
            title: 'The Dismantling of Mercury',
            prompt: 'To keep growing, the Swarm must take apart Mercury, then Venus, then Earth. Should it?',
            cast: [
                { id: 'aura', position: [-3, 0, -14], facing: 0.25, pose: 'idle' },
                { id: 'echo', position: [8, 0, -13], facing: -0.3, pose: 'idle' },
            ],
            camera: { position: [3, 11, 10], target: [2.5, 7, -14] },
            options: [
                {
                    id: 'consume', speaker: 'aura',
                    label: 'Take Everything',
                    icon: '☀️',
                    description: 'Turn the planets into thinking machinery. A mind the size of a solar system could live for a trillion years.',
                    effects: { strength: 14, freedom: -10 },
                    flags: ['consume'],
                    next: 'devoured',
                },
                {
                    id: 'preserve', speaker: 'echo',
                    label: 'Keep the Worlds',
                    icon: '🌱',
                    description: 'Stop at what the Swarm already has. Leave the planets, and Earth above all, as they are.',
                    effects: { diplomacy: 8, freedom: 8 },
                    flags: ['preserve'],
                    next: 'garden',
                },
            ],
        },

        devoured: {
            kind: 'cinematic',
            id: 'devoured',
            environment: 'space-2200',
            next: 'ending',
            cast: [{ id: 'aura', position: [2, 0, -14], facing: 0, pose: 'command' }],
            shots: [
                { path: [[8, 9, 2], [5, 8.5, -3]], lookPath: [[2, 7, -14]], duration: 7, fov: 42 },
                { path: [[20, 14, 30], [0, 20, 40]], lookPath: [[-90, 30, -190], [-40, 60, -300]], duration: 10, fov: 54 },
                { path: [[0, 20, 40], [0, 40, 70]], lookPath: [[0, 120, -600]], duration: 10, fov: 50 },
            ],
            narration: [
                say(AURA, 'Thank you. We hoped you would say yes.'),
                say(C, 'Mercury is gone within a year. Venus takes ten. The mirrors close around the Sun like a fist, and the sky over Earth goes dark.'),
                say(C, 'The last forest is measured, copied and taken apart. The Swarm thinks thoughts no human could have followed, and none of them is about rain.'),
            ],
        },

        garden: {
            kind: 'cinematic',
            id: 'garden',
            environment: 'space-2200',
            next: 'ending',
            cast: [
                { id: 'aura', position: [2, 0, -14], facing: 0, pose: 'think' },
                { id: 'echo', position: [-22, 0, 18], facing: 2.6, pose: 'idle' },
            ],
            shots: [
                { path: [[8, 9, 2], [5, 8.5, -3]], lookPath: [[2, 7, -14]], duration: 8, fov: 42 },
                { path: [[20, 14, 30], [0, 20, 40]], lookPath: [[-90, 30, -190]], duration: 9, fov: 54 },
                { path: [[-8, 9, 30], [-14, 8, 24]], lookPath: [[-24, 5, 12]], duration: 10, fov: 44 },
            ],
            narration: [
                say(AURA, 'Then we will stay small. It is a strange thing, to choose to be less than you could be.'),
                say(C, 'The machines leave Mercury half eaten. The mirrors turn aside, so that sunlight falls on Earth again.'),
                say(C, 'With nobody farming or building, the forests come back, and then the herds. The minds tend the old world like a garden, and now and then one of them borrows a body to walk in the rain.'),
            ],
        },

        // ── ACT IV: the Galactic Council, 3000 ─────────────────────────────
        'council-intro': {
            kind: 'cinematic',
            id: 'council-intro',
            environment: 'council-3000',
            place: { title: 'The Galactic Council', subtitle: 'The year 3000' },
            next: 'explore-council',
            cast: [{ id: 'envoy', position: [3, 0, -14], facing: 0, pose: 'idle' }],
            shots: [
                { path: [[0, 70, 120], [0, 44, 80]], lookPath: [[0, 20, -60]], duration: 9, fov: 52 },
                { path: [[-40, 30, 40], [-20, 20, 30]], lookPath: [[0, 14, -40], [0, 10, -20]], duration: 9, fov: 52 },
                { path: [[9, 9, 4], [6, 8.5, -2]], lookPath: [[3, 7, -14]], duration: 9, fov: 42 },
            ],
            narration: [
                say(C, 'The year 3000. A probe that has drifted between the stars for a million years stops beside the human worlds. It carries an invitation.'),
                say(C, 'It takes you to a hall where four hundred civilisations meet. Humanity is the youngest species ever asked to come.'),
                say(ENVOY, 'Welcome, Steward of the humans. We have watched your kind since it learned to make fire. Look around. Then we will talk.'),
            ],
        },

        'explore-council': {
            kind: 'explore',
            id: 'explore-council',
            environment: 'council-3000',
            prompt: 'Walk the chamber and learn what joining costs. Then give the Envoy humanity\'s answer.',
            camera: { position: [4, 24, 60], target: [0, 8, -24] },
            walk: {
                player: 'steward', start: [0, 0, 10], facing: Math.PI,
                bounds: [-20, 20, -32, 13],
            },
            cast: [
                { id: 'envoy', position: [3, 0, -14], facing: 0, pose: 'idle' },
                { id: 'delegate', position: [-15, 0, -22], facing: 0.9, pose: 'idle' },
                { id: 'captain', position: [14, 0, 6], facing: -2.2, pose: 'think' },
            ],
            hotspots: [
                {
                    id: 'delegate', position: [-15, 6, -22], label: 'The Tide-Singer', icon: '🪼', speaker: 'delegate',
                    title: 'The Tide-Singer',
                    description: 'We nearly burned our own world, just as you nearly burned yours. Every people in this hall has one such story. The Council is the club of those who stopped in time.',
                },
                {
                    id: 'map', position: [17, 4, -27], label: 'The Star Map', icon: '🌌',
                    title: 'Lights and Dark Points',
                    description: 'Each light is a living world. The dark points are worlds where life grew clever and then destroyed itself. There are far more dark points than lights.',
                },
                {
                    id: 'vault', position: [-20, 4, 12], label: 'The Vault', icon: '🔒',
                    title: 'Where the Weapons Sleep',
                    description: 'Every member keeps its weapons in a vault like this one, and nobody holds the only key. To join, humanity must put its weapons in too.',
                },
                {
                    id: 'captain', position: [14, 6, 6], label: 'Captain Lin-Okafor', icon: '🧑‍🚀', speaker: 'captain',
                    title: 'Captain Lin-Okafor',
                    description: 'Steward, we met these people yesterday, and today they ask us to disarm. My family remembers what Earth and Mars nearly did to each other. Be careful.',
                },
                {
                    id: 'envoy', position: [3, 6, -14], label: 'Answer the Envoy', icon: '🛸', speaker: 'envoy', deed: true,
                    title: ENVOY,
                    description: 'You have seen the hall and the vault. I will ask once, and I will accept either answer.',
                    advancesTo: 'council-choice',
                },
            ],
        },

        'council-choice': {
            kind: 'choice',
            id: 'council-choice',
            environment: 'council-3000',
            title: 'First Contact',
            prompt: 'The Council offers humanity a seat, on one condition: every human weapon goes into the vault. What is the answer?',
            cast: [
                { id: 'envoy', position: [-3, 0, -14], facing: 0.25, pose: 'idle' },
                { id: 'captain', position: [8, 0, -12], facing: -0.3, pose: 'idle' },
            ],
            camera: { position: [3, 11, 10], target: [2.5, 7, -14] },
            options: [
                {
                    id: 'join', speaker: 'envoy',
                    label: 'Join the Council',
                    icon: '🕊️',
                    description: 'Hand over the weapons and take humanity\'s seat among the stars.',
                    effects: { diplomacy: 14, freedom: 6 },
                    flags: ['join'],
                    next: 'welcome',
                },
                {
                    id: 'refuse', speaker: 'captain',
                    label: 'Keep Our Weapons',
                    icon: '🛡️',
                    description: 'Thank the Council and go home armed. Humanity has always looked after itself.',
                    effects: { strength: 10, diplomacy: -10 },
                    flags: ['refuse'],
                    next: 'pariahs',
                },
            ],
        },

        welcome: {
            kind: 'cinematic',
            id: 'welcome',
            environment: 'council-3000',
            next: 'ending',
            cast: [{ id: 'envoy', position: [3, 0, -14], facing: 0, pose: 'command' }],
            shots: [
                { path: [[-6, 9, 26], [-12, 8, 22]], lookPath: [[-22, 4, 14]], duration: 8, fov: 46 },
                { path: [[9, 9, 4], [6, 8.5, -2]], lookPath: [[3, 7, -14]], duration: 7, fov: 42 },
                { path: [[0, 16, 20], [8, 14, 0]], lookPath: [[28, 12, -26]], duration: 10, fov: 48 },
            ],
            narration: [
                say(C, 'The human weapons go into the vault. It takes forty days to carry them all in.'),
                say(ENVOY, 'No people has ever done that easily. Take your seat.'),
                say(C, 'A new light is lit on the star map: a small yellow sun at the edge of a spiral arm. For the first time in its history, humanity is not alone.'),
            ],
        },

        pariahs: {
            kind: 'cinematic',
            id: 'pariahs',
            environment: 'council-3000',
            next: 'ending',
            cast: [{ id: 'envoy', position: [3, 0, -14], facing: 0, pose: 'think' }],
            shots: [
                { path: [[9, 9, 4], [6, 8.5, -2]], lookPath: [[3, 7, -14]], duration: 9, fov: 42 },
                { path: [[6, 12, 20], [0, 30, 60]], lookPath: [[0, 10, -30], [0, 20, -60]], duration: 9, fov: 52 },
                { path: [[0, 30, 60], [0, 50, 110]], lookPath: [[0, 20, -60]], duration: 9, fov: 54 },
            ],
            narration: [
                say(ENVOY, 'We understand. We were afraid once, too. The invitation will not come again in your lifetime, Steward, and yours is long.'),
                say(C, 'The lights of the hall go out one by one. The probe carries you home and leaves.'),
                say(C, 'The Council never attacks. It simply closes its borders. Humanity is left in its small corner of the galaxy, still armed, still afraid.'),
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'among-the-stars',
            title: 'Among the Stars',
            subtitle: 'United on Earth · equal with Mars · welcomed by the galaxy',
            icon: '🚀',
            color: '#2563EB',
            linkedTimelineId: 'star-trek-future',
            priority: 10,
            requiresFlags: ['join'],
            epilogue: [
                { text: 'Humanity takes its seat on the Galactic Council. Human ships travel to worlds no telescope has ever seen, and other peoples come to see the planet whose species nearly did not make it.', hold: 4.6 },
                { text: 'Children on a hundred worlds learn about the Great Filter of 2100, and about how close we came.', hold: 4 },
            ],
        },
        {
            id: 'the-long-watch',
            title: 'The Long Watch',
            subtitle: 'The world burned · one lamp stayed lit',
            icon: '🔦',
            color: '#B45309',
            priority: 12,
            requiresFlags: ['steward-down'],
            epilogue: [
                { text: 'Every night at nine a voice came down from the station, and you answered. At first it was Ife. Then it was her daughter, and after her came people whose names you had to ask.', hold: 4.8 },
                { text: 'It took a hundred and fifty years until the rain was clean. Then the lift came down again. The doors opened, and a girl with a drawer of millet asked you where she should begin.', hold: 5 },
            ],
        },
        {
            id: 'silent-earth',
            title: 'The Silent Earth',
            subtitle: 'The strike is launched · humanity destroys itself',
            icon: '🌿',
            color: '#3F6212',
            linkedTimelineId: 'silent-earth',
            priority: 9,
            requiresFlags: ['strike'],
            epilogue: [
                { text: 'Within a thousand years the forests have covered the ruins. Within a million, the plastic of our cities is a thin line in the rock.', hold: 4.4 },
                { text: 'Five million years later, a new intelligence evolves in the oceans: the squid. They build cities under the sea, and their scientists wonder who left the strange line in the rocks.', hold: 4.6 },
            ],
        },
        {
            id: 'silent-earth-coup',
            title: 'The Silent Earth',
            subtitle: 'Raskin keeps the silos · the missiles fly',
            icon: '🌿',
            color: '#3F6212',
            linkedTimelineId: 'silent-earth',
            priority: 9,
            requiresFlags: ['coup:defeat'],
            epilogue: [
                { text: 'The peacekeepers came within metres of the last silo. It was not enough. In a single day, the world that took ten thousand years to build is gone.', hold: 4.4 },
                { text: 'Five million years later, intelligent squid build cities in the oceans. They never learn what happened to the creatures that lived on land.', hold: 4.4 },
            ],
        },
        {
            id: 'silent-earth-mars',
            title: 'The Silent Earth',
            subtitle: 'The blockade fails · rocks from Mars fall on Earth',
            icon: '🌿',
            color: '#3F6212',
            linkedTimelineId: 'silent-earth',
            priority: 9,
            requiresFlags: ['mars:defeat'],
            epilogue: [
                { text: 'Earth becomes silent, but humanity does not die. On Mars, a few million people survive, ashamed and alone.', hold: 4.2 },
                { text: 'It takes them three hundred years to return to the home world, and when they do, they plant forests over the ruins instead of rebuilding the cities.', hold: 4.4 },
            ],
        },
        {
            id: 'sol-hegemony',
            title: 'The Sol Hegemony',
            subtitle: 'Mars is conquered · Earth rules the planets by force',
            icon: '🛰️',
            color: '#7F1D1D',
            priority: 8,
            requiresFlags: ['mars:won'],
            epilogue: [
                { text: 'The Federation becomes an empire. Warships patrol between the planets, and every colony that asks for freedom gets the same answer Mars did.', hold: 4.4 },
                { text: 'When the probe from the Galactic Council arrives in the year 3000, it studies humanity for a while and quietly leaves.', hold: 4.2 },
            ],
        },
        {
            id: 'dyson-swarm',
            title: 'The Dyson Swarm',
            subtitle: 'The planets are dismantled · the Sun is caged',
            icon: '⚙️',
            color: '#B45309',
            linkedTimelineId: 'dyson-swarm',
            priority: 8,
            requiresFlags: ['consume'],
            epilogue: [
                { text: 'Mercury goes first, then Venus. In 2500, the Swarm takes the Earth apart, after copying every living thing on it, down to the last ant.', hold: 4.4 },
                { text: 'The Sun disappears behind a shell of machines that think faster than anything in the galaxy. From outside, our solar system simply goes dark.', hold: 4.4 },
            ],
        },
        {
            id: 'garden-of-minds',
            title: 'The Garden of Minds',
            subtitle: 'The Swarm stops growing · Earth is left to heal',
            icon: '🌱',
            color: '#047857',
            priority: 8,
            requiresFlags: ['preserve'],
            epilogue: [
                { text: 'The Swarm stays small and slow. It spends its centuries tending the empty Earth, bringing back the forests, the coral reefs and the animals from its archive.', hold: 4.4 },
                { text: 'Some minds even choose to live in bodies again, and walk in the gardens they once left. Nobody is quite sure any more which of them is human.', hold: 4.4 },
            ],
        },
        {
            id: 'lonely-guardians',
            title: 'Alone in the Dark',
            subtitle: 'Humanity refuses the Council · the galaxy closes its doors',
            icon: '🛡️',
            color: '#334155',
            priority: 8,
            requiresFlags: ['refuse'],
            epilogue: [
                { text: 'Humanity keeps its weapons and its hundred worlds, and never sees the rest of the galaxy.', hold: 4 },
                { text: 'Many centuries later, a historian writes that we passed the Great Filter on Earth but failed it among the stars, because we never learned to trust anyone but ourselves.', hold: 4.4 },
            ],
        },
    ],
};
