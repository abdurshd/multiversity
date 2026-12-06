/* Future Earth interactive episode: the Great Filter (2100) → Mars (2150) or the Swarm (2200)
   → the Galactic Council (3000). The player is the Steward, the adviser who stays with
   humanity across nine centuries. Every character here is invented. */
import type { BattleConfig, ExperienceScript } from '../types';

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

export const futureEarthScript: ExperienceScript = {
    chapterId: 'future-earth',
    title: 'The Steward',
    era: 'Lagos · 2100',
    startBeat: 'intro',
    initialStats: { chaos: 55, freedom: 50, diplomacy: 45, strength: 45 },
    defaultEnding: 'among-the-stars',

    characters: {
        okafor: {
            id: 'okafor', name: 'Amara Okafor', role: 'Secretary-General of the Emergency Council',
            face: '', skin: '#7a4a32', hair: '#1d1714',
            outfit: 'statesman', robe: '#2f5d8a', accent: '#e8c35a', breeches: '#25384f',
        },
        raskin: {
            id: 'raskin', name: 'Viktor Raskin', role: 'General of the Northern Bloc',
            face: '', skin: '#e2b49a', hair: '#8a8580',
            outfit: 'peaked-cap', hat: '#2c3036', robe: '#3a3f46', accent: '#ff6a3a', breeches: '#2c3036',
        },
        lin: {
            id: 'lin', name: 'Lin Wei', role: 'Governor of the Mars colony',
            face: '', skin: '#e6c09e', hair: '#1c1814',
            outfit: 'frock-coat', robe: '#a8563a', accent: '#ffcf8a', breeches: '#6e3a28',
        },
        aura: {
            id: 'aura', name: 'Aura', role: 'The voice of the Swarm',
            face: '', skin: '#cfe4f2', hair: '#e8f4ff',
            outfit: 'frock-coat', robe: '#d8e6f2', accent: '#64c8ff', breeches: '#b8c8d8',
        },
        envoy: {
            id: 'envoy', name: 'The Envoy', role: 'Speaker of the Galactic Council',
            face: '', skin: '#7f9fd0', hair: '#5a6aa0',
            outfit: 'statesman', robe: '#3a2a6a', accent: '#c8a8ff', breeches: '#2a1f4a',
        },
    },

    beats: {
        // ── ACT I: the Great Filter, 2100 ──────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'earth-2100',
            next: 'explore-summit',
            shots: [
                { path: [[-70, 50, 110], [-30, 30, 70], [0, 18, 44]], lookPath: [[0, 10, -80], [0, 8, -60], [0, 6, -30]], duration: 19, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Lagos, the year 2100. The world is three degrees warmer than when your great-grandparents were born. The sea has risen a metre, and a wall forty metres high keeps it out of the city.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Rivers that fed billions of people are drying up. The last big freshwater reserves lie under the Sahara, and three power blocs claim them.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'You are the Steward, the adviser the Emergency Council trusts most. The decisions you help make here will echo for nine hundred years.', hold: 4.2 },
            ],
        },

        'explore-summit': {
            kind: 'explore',
            id: 'explore-summit',
            environment: 'earth-2100',
            prompt: 'Look around the summit, then go to the war room where the Council is waiting.',
            camera: { position: [8, 30, 72], target: [0, 6, -24] },
            hotspots: [
                {
                    id: 'seawall',
                    position: [-20, 9, -56],
                    closeUp: { path: [[-8, 14, -20]], lookPath: [[-20, 10, -60]], duration: 1 },
                    label: 'The Seawall',
                    icon: '🌊',
                    title: 'Holding Back the Sea',
                    description: 'Half of Lagos would be under water without this wall. Cities that could not afford one, from Dhaka to Miami, have already lost whole districts. Every year the storms get stronger.',
                },
                {
                    id: 'camp',
                    position: [-38, 5, 16],
                    closeUp: { path: [[-18, 12, 34]], lookPath: [[-40, 3, 12]], duration: 1 },
                    label: 'The Camp',
                    icon: '⛺',
                    title: 'Climate Refugees',
                    description: 'Four hundred million people have had to leave their homes because of heat, drought or floods. This camp alone holds two hundred thousand. Many of them come from places that have become too hot to live in during the summer.',
                },
                {
                    id: 'solar',
                    position: [40, 5, 14],
                    closeUp: { path: [[22, 12, 34]], lookPath: [[42, 2, 10]], duration: 1 },
                    label: 'The Solar Fields',
                    icon: '☀️',
                    title: 'Too Late, but Not Too Little',
                    description: 'The world finally stopped burning coal and oil in the 2070s. Clean power is cheap now. But the carbon already in the air will keep the planet hot for centuries, so the damage has to be lived with.',
                },
                {
                    id: 'war-room',
                    position: [0, 6, -24],
                    closeUp: { path: [[4, 11, -4]], lookPath: [[0, 6, -26]], duration: 1 },
                    label: 'The War Room',
                    icon: '🗺️',
                    title: 'The Council Is Waiting',
                    description: 'Secretary-General Amara Okafor has called the Council together. General Viktor Raskin of the Northern Bloc has brought a plan of his own, and he is not asking for permission.',
                    advancesTo: 'filter-choice',
                },
            ],
        },

        'filter-choice': {
            kind: 'choice',
            id: 'filter-choice',
            environment: 'earth-2100',
            title: 'The Great Filter',
            prompt: 'Raskin wants to strike first and take the water. Okafor wants every nation to give up its army to one world government. A third group says humanity should leave its bodies behind. What do you advise?',
            cast: [
                { id: 'okafor', position: [-4, 0, -20], facing: 0.25, pose: 'command' },
                { id: 'raskin', position: [5, 0, -20], facing: -0.25, pose: 'think' },
            ],
            camera: { position: [1, 11, 12], target: [0, 7, -20] },
            options: [
                {
                    id: 'unify',
                    label: 'One World Federation',
                    icon: '🌍',
                    description: 'Every nation hands its army and its water to a single Federation. Raskin will not accept it quietly.',
                    effects: { diplomacy: 10, freedom: -4 },
                    flags: ['unify'],
                    next: 'coup-battle',
                },
                {
                    id: 'upload',
                    label: 'Leave Our Bodies Behind',
                    icon: '💾',
                    description: 'Copy every human mind into machines that need no water, no food and no planet. Bodies are what we are fighting over.',
                    effects: { strength: 8, chaos: 6 },
                    flags: ['upload'],
                    next: 'upload',
                },
                {
                    id: 'strike',
                    label: 'Strike First',
                    icon: '☢️',
                    description: 'Back Raskin. Whoever strikes first keeps the water, and the others will not dare to answer.',
                    effects: { strength: 10, chaos: 20 },
                    flags: ['strike'],
                    next: 'great-silence',
                },
            ],
        },

        'coup-battle': { kind: 'battle', id: 'coup-battle', environment: 'earth-2100', battle: coup },

        'great-silence': {
            kind: 'cinematic',
            id: 'great-silence',
            environment: 'earth-2100',
            next: 'ending',
            shots: [
                { path: [[30, 20, 60], [10, 30, 90]], lookPath: [[0, 20, -120], [0, 30, -200]], duration: 13, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The missiles fly. The other blocs were not as helpless as Raskin promised. Within a day, every great city on Earth is gone.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The smoke blocks out the sun for years. The few survivors live in the ruins, and the seawall, with nobody left to repair it, slowly falls into the sea.', hold: 4.4 },
            ],
        },

        'federation-born': {
            kind: 'cinematic',
            id: 'federation-born',
            environment: 'earth-2100',
            next: 'mars-intro',
            shots: [
                { path: [[40, 16, 50], [16, 12, 24]], lookPath: [[0, 10, -40], [0, 12, -40]], duration: 12, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Raskin is arrested at the last silo. One after another, the nations hand over their armies, and the old flags come down. The blue flag of the Federation goes up in their place.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'The water is shared. The money that went on weapons now goes into the sky. Within twenty years, there is a city on Mars.', hold: 4.2 },
            ],
        },

        // ── ACT II: Mars, 2150 ─────────────────────────────────────────────
        'mars-intro': {
            kind: 'cinematic',
            id: 'mars-intro',
            environment: 'mars-2150',
            next: 'explore-olympus',
            cast: [{ id: 'lin', position: [2, 0, -16], facing: 0, pose: 'command' }],
            shots: [
                { path: [[-50, 34, 80], [-20, 20, 40], [4, 11, 10]], lookPath: [[0, 8, -60], [0, 8, -40], [2, 7, -16]], duration: 16, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Mars, 2150. Two million people live in Olympus Station, under glass domes on the red plain. Their grandchildren have never seen Earth.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'They grow their own food, mine their own water from the ice, and pay heavy taxes to a Federation forty million kilometres away. Today Governor Lin Wei declares Mars independent.', hold: 4.6 },
            ],
        },

        'explore-olympus': {
            kind: 'explore',
            id: 'explore-olympus',
            environment: 'mars-2150',
            prompt: 'Look around Olympus Station, then speak to Governor Lin Wei.',
            camera: { position: [6, 26, 66], target: [0, 6, -24] },
            hotspots: [
                {
                    id: 'domes',
                    position: [-26, 9, -32],
                    closeUp: { path: [[-10, 14, -6]], lookPath: [[-28, 8, -36]], duration: 1 },
                    label: 'The Domes',
                    icon: '🏙️',
                    title: 'A City Under Glass',
                    description: 'Outside the domes the air is thin and poisonous and colder than Antarctica. Inside there are parks, schools and a university. If the glass breaks, everyone inside has two minutes to reach shelter.',
                },
                {
                    id: 'mass-driver',
                    position: [34, 10, -22],
                    closeUp: { path: [[18, 14, 4]], lookPath: [[38, 12, -26]], duration: 1 },
                    label: 'The Mass Driver',
                    icon: '🛤️',
                    title: 'A Gun Pointed at the Sky',
                    description: 'This magnetic rail throws cargo into orbit without rockets. It was built to export metal to Earth. Aimed differently, a rock thrown from it would hit Earth like a nuclear bomb.',
                },
                {
                    id: 'ice-mine',
                    position: [-36, 5, 12],
                    closeUp: { path: [[-18, 12, 32]], lookPath: [[-38, 3, 8]], duration: 1 },
                    label: 'The Ice Mine',
                    icon: '🧊',
                    title: 'Water from Under the Sand',
                    description: 'Every drop of water on Mars is dug out of frozen ground and melted. The colonists have learned to waste nothing, and they see Earth as rich and careless.',
                },
                {
                    id: 'governor',
                    position: [2, 6, -14],
                    closeUp: { path: [[5, 10, 4]], lookPath: [[2, 6, -16]], duration: 1 },
                    label: 'Governor Lin Wei',
                    icon: '🪐',
                    title: 'The Governor Is Waiting',
                    description: 'Lin Wei was born on Mars. She has sent her declaration to Earth and is waiting for the Federation\'s answer, which is yours to give.',
                    advancesTo: 'mars-choice',
                },
            ],
        },

        'mars-choice': {
            kind: 'choice',
            id: 'mars-choice',
            environment: 'mars-2150',
            title: 'The Red Planet Rises',
            prompt: 'Mars has declared independence. The Federation President asks what Earth should do.',
            cast: [{ id: 'lin', position: [2, 0, -16], facing: 0, pose: 'command' }],
            camera: { position: [4, 11, 8], target: [2, 7, -16] },
            options: [
                {
                    id: 'recognize',
                    label: 'Let Them Go',
                    icon: '🤝',
                    description: 'Recognise Mars as an independent world and offer it a treaty between equals.',
                    effects: { diplomacy: 10, freedom: 6 },
                    flags: ['recognize'],
                    next: 'twin-worlds',
                },
                {
                    id: 'blockade',
                    label: 'Blockade Mars',
                    icon: '🚀',
                    description: 'Stop every ship going to Mars until the colony gives in. They cannot live long without parts from Earth.',
                    effects: { strength: 10, chaos: 12 },
                    flags: ['blockade'],
                    next: 'mars-battle',
                },
            ],
        },

        'mars-battle': { kind: 'battle', id: 'mars-battle', environment: 'mars-2150', battle: mars },

        'mars-taken': {
            kind: 'cinematic',
            id: 'mars-taken',
            environment: 'mars-2150',
            next: 'ending',
            shots: [
                { path: [[30, 18, 50], [12, 12, 20]], lookPath: [[0, 8, -40], [0, 8, -36]], duration: 12, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The marines capture the mass driver before it can fire. Lin Wei is put on trial on Earth, and a Federation governor moves into her office.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Mars stays part of the Federation. But every Martian child now grows up hating Earth, and the Federation needs more soldiers every year to hold the planets it rules.', hold: 4.4 },
            ],
        },

        'rocks-fall': {
            kind: 'cinematic',
            id: 'rocks-fall',
            environment: 'mars-2150',
            next: 'ending',
            shots: [
                { path: [[20, 10, 30], [40, 30, 70]], lookPath: [[30, 30, -40], [20, 80, -120]], duration: 12, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The mass driver fires. Then again, and again. Each rock falls on Earth with the force of a nuclear bomb.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Earth\'s cities burn. Mars has won its independence, but the home world of humanity is a ruin, and the Martians have to live with what they did.', hold: 4.4 },
            ],
        },

        'twin-worlds': {
            kind: 'cinematic',
            id: 'twin-worlds',
            environment: 'mars-2150',
            next: 'council-intro',
            cast: [{ id: 'lin', position: [2, 0, -16], facing: 0, pose: 'command' }],
            shots: [
                { path: [[20, 14, 30], [6, 10, 6]], lookPath: [[0, 10, -40], [2, 7, -16]], duration: 12, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Earth and Mars sign a treaty as equals. Trade doubles within ten years. Martian engineers, used to building with almost nothing, design the first ships that can reach other stars.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Over the next eight centuries, humanity spreads to a hundred worlds. And in the year 3000, something answers back.', hold: 4.2 },
            ],
        },

        // ── ACT III-A: the Swarm, 2200 ─────────────────────────────────────
        upload: {
            kind: 'cinematic',
            id: 'upload',
            environment: 'earth-2100',
            next: 'explore-swarm',
            shots: [
                { path: [[40, 20, 60], [14, 12, 24]], lookPath: [[0, 14, -40], [0, 18, -40]], duration: 13, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The great upload begins. People queue for days to lie down in white rooms and wake up as minds inside the machine. A copy of every forest and every song goes with them.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'The machines need power, and then more power. Within a century the minds have become one: the Swarm. It reaches out towards the Sun.', hold: 4.4 },
            ],
        },

        'explore-swarm': {
            kind: 'explore',
            id: 'explore-swarm',
            environment: 'space-2200',
            prompt: 'Look around the Swarm\'s station near the Sun, then speak to Aura.',
            camera: { position: [6, 24, 60], target: [0, 6, -24] },
            hotspots: [
                {
                    id: 'mercury',
                    position: [-34, 14, -60],
                    closeUp: { path: [[-14, 16, -20]], lookPath: [[-40, 16, -70]], duration: 1 },
                    label: 'Mercury',
                    icon: '🪨',
                    title: 'A Planet for Parts',
                    description: 'The smallest planet is made mostly of iron. The Swarm\'s machines have started to take it apart, layer by layer, to build more of themselves.',
                },
                {
                    id: 'collectors',
                    position: [32, 14, -50],
                    closeUp: { path: [[16, 16, -12]], lookPath: [[36, 16, -56]], duration: 1 },
                    label: 'The Collectors',
                    icon: '☀️',
                    title: 'Catching the Sun',
                    description: 'Billions of thin mirrors circle the Sun and catch its light. Together they would form a Dyson swarm, a cloud that harvests almost all the energy of a star.',
                },
                {
                    id: 'archive',
                    position: [-24, 5, 12],
                    closeUp: { path: [[-10, 10, 28]], lookPath: [[-26, 4, 8]], duration: 1 },
                    label: 'The Archive',
                    icon: '🌱',
                    title: 'What We Were',
                    description: 'Inside this glass case grows a living piece of Earth: moss, a fern, a beetle. The Swarm keeps it the way an old person keeps a photograph.',
                },
                {
                    id: 'aura',
                    position: [2, 6, -12],
                    closeUp: { path: [[5, 10, 6]], lookPath: [[2, 6, -14]], duration: 1 },
                    label: 'Aura',
                    icon: '✨',
                    title: 'The Voice of the Swarm',
                    description: 'Aura is the face the Swarm shows when it wants to talk to itself. It wants to ask its oldest adviser one question.',
                    advancesTo: 'mercury-choice',
                },
            ],
        },

        'mercury-choice': {
            kind: 'choice',
            id: 'mercury-choice',
            environment: 'space-2200',
            title: 'The Dismantling of Mercury',
            prompt: 'To grow, the Swarm needs all of Mercury, and after Mercury, the Earth. Aura asks: should the Swarm keep growing?',
            cast: [{ id: 'aura', position: [2, 0, -14], facing: 0, pose: 'think' }],
            camera: { position: [4, 11, 8], target: [2, 7, -14] },
            options: [
                {
                    id: 'consume',
                    label: 'Take Everything',
                    icon: '⚙️',
                    description: 'Take Mercury apart, then Venus, then Earth. Turn the whole solar system into thinking machinery.',
                    effects: { strength: 12, chaos: 8 },
                    flags: ['consume'],
                    next: 'ending',
                },
                {
                    id: 'preserve',
                    label: 'Keep the Worlds',
                    icon: '🌱',
                    description: 'Stop at what the Swarm has. Leave the planets, and Earth above all, as they are.',
                    effects: { freedom: 10, diplomacy: 4 },
                    flags: ['preserve'],
                    next: 'ending',
                },
            ],
        },

        // ── ACT III-B: the Galactic Council, 3000 ──────────────────────────
        'council-intro': {
            kind: 'cinematic',
            id: 'council-intro',
            environment: 'council-3000',
            next: 'explore-council',
            cast: [{ id: 'envoy', position: [3, 0, -14], facing: 0, pose: 'idle' }],
            shots: [
                { path: [[0, 60, 110], [0, 30, 60], [4, 12, 12]], lookPath: [[0, 20, -60], [0, 12, -30], [3, 7, -14]], duration: 17, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The year 3000. A probe that has drifted through the galaxy for a million years stops beside the human worlds. It carries an invitation.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'You travel with it to the Galactic Council, where four hundred civilisations meet. Humanity is the youngest species ever invited.', hold: 4.2 },
            ],
        },

        'explore-council': {
            kind: 'explore',
            id: 'explore-council',
            environment: 'council-3000',
            prompt: 'Look around the Council chamber, then answer the Envoy.',
            camera: { position: [4, 24, 60], target: [0, 8, -24] },
            hotspots: [
                {
                    id: 'delegates',
                    position: [-28, 9, -22],
                    closeUp: { path: [[-12, 14, 2]], lookPath: [[-30, 8, -26]], duration: 1 },
                    label: 'The Delegates',
                    icon: '👽',
                    title: 'Four Hundred Peoples',
                    description: 'Some of the delegates breathe methane. Some are a single mind spread across a thousand bodies. All of them have survived their own Great Filter, and most of them remember species that did not.',
                },
                {
                    id: 'starmap',
                    position: [28, 11, -24],
                    closeUp: { path: [[12, 14, 0]], lookPath: [[30, 12, -28]], duration: 1 },
                    label: 'The Star Map',
                    icon: '🌌',
                    title: 'The Silent Stars',
                    description: 'The dark points on the map are worlds where life once flourished and then destroyed itself. There are far more of them than lit ones.',
                },
                {
                    id: 'vault',
                    position: [-22, 5, 14],
                    closeUp: { path: [[-8, 10, 30]], lookPath: [[-24, 4, 10]], duration: 1 },
                    label: 'The Vault',
                    icon: '🔒',
                    title: 'The Price of Entry',
                    description: 'Every member has placed its weapons in a vault like this one. To join, humanity must do the same and trust strangers it has known for a single day.',
                },
                {
                    id: 'envoy',
                    position: [3, 6, -12],
                    closeUp: { path: [[6, 10, 6]], lookPath: [[3, 6, -14]], duration: 1 },
                    label: 'The Envoy',
                    icon: '📜',
                    title: 'The Envoy Is Waiting',
                    description: 'The Envoy speaks for the whole Council. It has been very patient with you, and it is waiting for an answer.',
                    advancesTo: 'council-choice',
                },
            ],
        },

        'council-choice': {
            kind: 'choice',
            id: 'council-choice',
            environment: 'council-3000',
            title: 'First Contact',
            prompt: 'The Council invites humanity to join, on one condition: every human weapon goes into the vault. What should humanity answer?',
            cast: [{ id: 'envoy', position: [3, 0, -14], facing: 0, pose: 'idle' }],
            camera: { position: [4, 11, 8], target: [3, 7, -14] },
            options: [
                {
                    id: 'join',
                    label: 'Join the Council',
                    icon: '🕊️',
                    description: 'Hand over the weapons and take humanity\'s seat among the stars.',
                    effects: { diplomacy: 12, freedom: 4 },
                    flags: ['join'],
                    next: 'ending',
                },
                {
                    id: 'refuse',
                    label: 'Keep Our Weapons',
                    icon: '🛡️',
                    description: 'Thank the Council and go home armed. Humanity has always looked after itself.',
                    effects: { strength: 10, chaos: 6 },
                    flags: ['refuse'],
                    next: 'pariahs',
                },
            ],
        },

        pariahs: {
            kind: 'cinematic',
            id: 'pariahs',
            environment: 'council-3000',
            next: 'ending',
            shots: [
                { path: [[6, 12, 20], [0, 40, 90]], lookPath: [[0, 10, -30], [0, 20, -60]], duration: 12, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Envoy bows and the lights of the chamber go out one by one. The probe takes you home and leaves.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'The Council does not attack. It simply closes its borders, and humanity is left alone in its small corner of the galaxy, still armed, still afraid.', hold: 4.4 },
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
