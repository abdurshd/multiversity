/* Cold War interactive episode: the Berlin Airlift (1948) → the Cuban Missile Crisis (1962)
   → the submarine B-59 (1962) → the false alarm of 1983 → Reykjavik (1986). The player advises the American president, and is twice
   a Soviet officer who must say yes or no: Vasili Arkhipov and Stanislav Petrov. */
import type { BattleConfig, ExperienceScript, WalkZone } from '../types';

const US = { side: 'player' as const, color: '#566b48', accentColor: '#a9c48e', helmet: 'm1' as const };
const MARINES = { side: 'player' as const, color: '#4d6352', accentColor: '#9ec6a8', helmet: 'm1' as const };
const SOVIET = { side: 'enemy' as const, color: '#8a7f55', accentColor: '#c4473c', helmet: 'kepi' as const };
const CUBA = { side: 'enemy' as const, color: '#6c7148', accentColor: '#c0463a', helmet: 'kepi' as const };

/** What stands in the way in the hall of Serpukhov-15: eighteen consoles, three desks, the booth, the exchange and the stores. */
const HALL: WalkZone['blocks'] = [
    ...[-26, -12.6, .9].flatMap(z => [-27.4, -18.9, -10.4, 10.4, 18.9, 27.4].map((x): [number, number, number] => [x, z, 4.2])),
    [-4.6, 16.4, 2.6], [0, 16.4, 2.6], [4.6, 16.4, 2.6], [25.4, 26, 2.6], [31, 26, 2.6], [40, -19, 4], [40, -11.6, 4], [-40, 4, 3.6], [-40, 11, 3.6],
    ...[-31, -26, -21, -16, -11].map((z): [number, number, number] => [-44, z, 3]), ...[2, 6, 10, 14, 18].map((z): [number, number, number] => [44, z, 2.6]),
];

/** What stands in the way inside B-59, from the torpedo racks to the bunks: 4.5 units are a metre, the bow is at -z. */
const BOAT: WalkZone['blocks'] = [
    ...[-34, -38, -42, -46, -50, -54, -58, -62].flatMap((z): [number, number, number][] => [[-7.8, z, 3.4], [7.8, z, 3.4]]),
    ...[-27, 22.5].flatMap((z): [number, number, number][] => [[-5.5, z, 2.1], [5.5, z, 2.1]]), [5, -23, 1.3], [5, 26.4, 1.3],
    [0, -10.35, 1.5], [5.7, .4, 1.9], [5.7, 5.9, 1.9], [5.8, -18.9, 1.8], [-7.2, -18.5, 3.2], [-5.8, .9, 1.4], [-4.8, -6.75, 1.4], [-3.8, -15.75, 1.4], [-5.2, 18.4, 1.5],
    [-6.2, 32.8, 2], [-6.2, 42.7, 2], [-6.8, 51, 1.9], [3.9, -38.7, 1.2], [-4.1, -53.5, 1.2],
];

/** The Helmstedt autobahn checkpoint, summer 1948. */
const convoy: BattleConfig = {
    id: 'convoy',
    name: 'The Armed Convoy',
    era: 'ww2',
    theme: 'colonial',
    objective: 'You command the armed convoy on the autobahn to Berlin. Force your way past the Soviet checkpoint and keep the road open.',
    player: { ...US, name: 'US Army convoy', infantry: 100, cavalry: 14, archers: 26, attack: 1.04, defense: 1.0 },
    enemy: { ...SOVIET, name: 'Soviet Group of Forces', infantry: 130, cavalry: 16, archers: 30, attack: 1.06, defense: 1.12 },
    onVictory: 'convoy-through',
    onDefeat: 'berlin-lost',
    events: [
        {
            id: 'roadblock',
            atTime: 9,
            title: 'Tanks Across the Road',
            prompt: 'Soviet tanks have rolled across the autobahn. Their officer says the road is closed "for technical repairs".',
            options: [
                {
                    id: 'push',
                    label: 'Push Through',
                    icon: '🛡️',
                    description: 'Send the engineers forward with the tanks to clear the roadblock under fire.',
                    effects: { strength: 4, chaos: 6 },
                    mod: { attackMult: 1.15 },
                },
                {
                    id: 'air-cover',
                    label: 'Fighters Overhead',
                    icon: '✈️',
                    description: 'Call the P-80 jets from the American zone to fly low over the checkpoint.',
                    effects: { strength: 2 },
                    mod: { catapultBarrage: 10 },
                },
            ],
        },
        {
            id: 'reinforce',
            atTime: 28,
            title: 'More Divisions Coming',
            prompt: 'Soviet reinforcements are moving up from Magdeburg. Every hour the road stays blocked, the Soviet position gets stronger.',
            options: [
                {
                    id: 'flank',
                    label: 'Around the Flank',
                    icon: '↪️',
                    description: 'Send the armoured cavalry off the road and through the fields.',
                    effects: { strength: 3 },
                    mod: { flankCavalry: 6 },
                },
                {
                    id: 'dig-in',
                    label: 'Hold the Road',
                    icon: '🧱',
                    description: 'Dig in along the autobahn and make them come to you.',
                    mod: { defenseMult: 1.2 },
                },
            ],
        },
        {
            id: 'wavering',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'The Convoy Stalls',
            prompt: 'Burning trucks block the road behind you. Washington is on the radio asking whether to call it off.',
            options: [
                {
                    id: 'keep-going',
                    label: 'Keep Going',
                    icon: '🎖️',
                    description: 'General Clay told Washington the Soviets would back down. Prove him right.',
                    effects: { strength: 2 },
                    mod: { moraleShift: 0.3 },
                },
                {
                    id: 'regroup',
                    label: 'Regroup',
                    icon: '↩️',
                    description: 'Pull the trucks into a defensive ring and wait for the guns to come up.',
                    mod: { defenseMult: 1.25 },
                },
            ],
        },
    ],
};

/** The invasion of Cuba, October 1962. */
const cuba: BattleConfig = {
    id: 'cuba',
    name: 'Operation Plan 316',
    era: 'ww2',
    theme: 'colonial',
    objective: 'You command the Marines landing west of Havana. Get off the beach and reach the missile sites before the missiles can be fired.',
    player: { ...MARINES, name: 'US Marines and 82nd Airborne', infantry: 125, cavalry: 14, archers: 30, attack: 1.08, defense: 1.0 },
    enemy: { ...CUBA, name: 'Cuban and Soviet forces', infantry: 150, cavalry: 12, archers: 30, attack: 1.0, defense: 1.15 },
    onVictory: 'luna-choice',
    onDefeat: 'invasion-fails',
    events: [
        {
            id: 'militia',
            atTime: 9,
            title: 'Every Cuban a Soldier',
            prompt: 'The CIA said the Cubans would welcome the invasion. Instead, a quarter of a million militiamen have been mobilised, and they are fighting for every village.',
            options: [
                {
                    id: 'naval-guns',
                    label: 'Naval Gunfire',
                    icon: '🚢',
                    description: 'The battleships offshore shell the defences in front of the beach.',
                    effects: { strength: 3, chaos: 4 },
                    mod: { catapultBarrage: 14 },
                },
                {
                    id: 'paratroopers',
                    label: 'Drop the 82nd',
                    icon: '🪂',
                    description: 'Paratroopers land behind the beaches to cut the roads to Havana.',
                    effects: { strength: 3 },
                    mod: { flankCavalry: 6, attackMult: 1.05 },
                },
            ],
        },
        {
            id: 'soviets',
            atTime: 28,
            title: 'Not Militia',
            prompt: 'The men in the trenches ahead wear Soviet uniforms. American intelligence estimated ten thousand Soviet troops on the island. The real number is forty-two thousand.',
            options: [
                {
                    id: 'press',
                    label: 'Press the Attack',
                    icon: '⚔️',
                    description: 'The missile sites must be taken before anyone can launch.',
                    effects: { strength: 3 },
                    mod: { attackMult: 1.15 },
                },
                {
                    id: 'secure-beach',
                    label: 'Secure the Beachhead',
                    icon: '🧱',
                    description: 'Hold what you have and land the tanks before going further.',
                    mod: { defenseMult: 1.2 },
                },
            ],
        },
        {
            id: 'heat',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'Casualties Mounting',
            prompt: 'The Pentagon planned for eighteen thousand American casualties in the first ten days. You are ahead of the estimate.',
            options: [
                {
                    id: 'reserves',
                    label: 'Land the Reserves',
                    icon: '🎖️',
                    description: 'Commit the second wave now, while there is still a beach to land on.',
                    effects: { strength: 2 },
                    mod: { moraleShift: 0.3 },
                },
                {
                    id: 'dig',
                    label: 'Dig In',
                    icon: '⛏️',
                    description: 'Fortify the beachhead and wait for air superiority.',
                    mod: { defenseMult: 1.25 },
                },
            ],
        },
    ],
};

export const coldWarScript: ExperienceScript = {
    chapterId: 'cold-war',
    title: 'On the Brink',
    era: 'Berlin · 1948',
    startBeat: 'intro',
    initialStats: { chaos: 40, freedom: 50, diplomacy: 45, strength: 50 },
    defaultEnding: 'wall-falls',

    memories: [
        { when: 'petrov-quiet', text: 'Stanislav Petrov lived in a small flat near Moscow until 2017. When people called him a hero, he answered that he had only been the right man in the right place.' },
        { when: 'petrov-wait', text: 'Nobody ever thanked Stanislav Petrov for the quarter of an hour in which he said neither yes nor no.' },
        { when: 'near-miss', text: 'The major who looked at the radar once more never spoke about it. His name is in no book.' },
        { when: 'airlift-smooth', text: 'Gail Halvorsen, the first pilot to drop sweets on handkerchiefs, kept coming back to Berlin until he was very old. Grandparents who had once stood on the rubble queued to shake his hand.' },
        { when: 'airlift-rough', text: 'A foreman at Tempelhof cut two pairs of shoe soles from a burst aircraft tyre. His daughters wore them until the blockade was over.' },
        { when: 'b59-refused', text: 'Vasili Arkhipov hardly ever spoke about that afternoon in B-59, not even to his wife.' },
        { when: 'b59-waited', text: 'An hour is missing from the log of B-59. Nobody ever asked Vasili Arkhipov what he had been waiting for.' },
        { when: 'b59-stopped', text: 'Only a handful of men knew that Vasili Arkhipov had first said yes. They kept it to themselves.' },
        { when: 'b59-water', unless: 'b59-launch', text: 'The sailor with the headphones forgot the depth and the date. He never forgot the officer who carried a mug of water to him through the whole boat.' },
        { when: 'b59-valve', unless: 'b59-launch', text: 'One valve on B-59 stayed as it was until the boat was scrapped. An officer had shut it with his own hands, and nobody wanted to touch it.' },
        { when: 'let-them-fetch', text: 'More than a hundred schools in the east were named after Egon Schultz. When the files were opened, his mother learned whose bullet it had been.' },
        { when: 'closed-tunnel', text: 'A teacher named Egon Schultz retired in Rostock after forty years. He sometimes told his classes about a night when he had been sent to guard a lavatory.' },
        { when: 'carried-clay', text: 'In a cellar in Bernauer Strasse the clay is still lying where the students emptied it. Somebody has pressed a shoe into it, a small one.' },
        { when: 'held-out-the-phone', text: 'An operator at the ministry kept the line from Bornholmer Strasse open the whole night. He said later that it had sounded like the sea.' },
        { when: 'raised-the-barrier', text: 'Harald Jäger was out of work a year later and sold newspapers from a kiosk. Some of those who bought one had walked past him that night.' },
        { when: 'called-soldiers', text: 'One of the nineteen-year-olds kept the cartridges he was given that night. All thirty are still in the box.' },
        { when: 'daughter-west', text: 'In a bakery in Hamburg a doll without a left arm sat on the shelf above the rolls. Nobody was allowed to dust it.' },
        { when: 'daughter-east', text: 'Karl’s daughter became a teacher and never left Berlin. Every evening there were two plates on the kitchen table.' },
        { when: 'carried-her-bundle', text: 'She ate the bread from her bundle on the second day. The cloth she kept for the rest of her life.' },
        { when: 'elbe-lifted', text: 'The cap of a lieutenant hung on the barrier over the Elbe until the concrete came. A builder took it home.' },
        { when: 'elbe-obeyed', text: 'Martin Kruse was promoted for the bridge. He asked to be posted somewhere without water.' },
        { when: 'returned-bundle', text: 'In the bundle that a guard handed back on the Elbe there were a christening robe and a coffee mill. Both are still in use.' },
    ],

    characters: {
        'karl-1962': { id: 'karl-1962', name: 'Karl', role: 'Baker from Berlin', face: '', outfit: 'suit', robe: '#5c6470', accent: '#8a8478' },
        'local-berlin-1948': { id: 'local-berlin-1948', name: 'Karl', role: 'Baker in Berlin', face: '', outfit: 'suit', robe: '#5c6470', accent: '#8a8478' },
        kruse: { id: 'kruse', name: 'Martin Kruse', role: 'Lieutenant of the border police on the Elbe', face: '', outfit: 'suit', robe: '#5c6470', accent: '#8a8478' },
        jaeger: { id: 'jaeger', name: 'Harald Jäger', role: 'Lieutenant colonel at the Bornholmer Strasse crossing', face: '', outfit: 'suit', robe: '#5c6470', accent: '#8a8478' },
        digger: { id: 'digger', name: 'Peter Lindner', role: 'Engineering student in West Berlin', face: '', outfit: 'suit', robe: '#5c6470', accent: '#8a8478' },
        truman: {
            id: 'truman', name: 'Harry S. Truman', role: '33rd President of the United States',
            face: '/images/chapters/cold-war/faces/harry-s-truman.webp',
            outfit: 'homburg', hat: '#4d4a44', robe: '#3a3e4a', accent: '#6a2a2a', breeches: '#3a3e4a',
        },
        kennedy: {
            id: 'kennedy', name: 'John F. Kennedy', role: '35th President of the United States',
            face: '/images/chapters/cold-war/faces/john-f-kennedy.webp',
            outfit: 'frock-coat', robe: '#2b3242', accent: '#7a8aa6', breeches: '#2b3242',
        },
        khrushchev: {
            id: 'khrushchev', name: 'Nikita Khrushchev', role: 'First Secretary of the Soviet Communist Party',
            face: '/images/chapters/cold-war/faces/nikita-khrushchev.webp',
            outfit: 'frock-coat', robe: '#4a4c4f', accent: '#b8323a', breeches: '#4a4c4f',
        },
        castro: {
            id: 'castro', name: 'Fidel Castro', role: 'Leader of revolutionary Cuba',
            face: '/images/chapters/cold-war/faces/fidel-castro.webp',
            outfit: 'peaked-cap', hat: '#5c6140', robe: '#636845', accent: '#3d4229', breeches: '#5c6140',
        },
        arkhipov: { id: 'arkhipov', name: 'Vasili Arkhipov', role: 'Chief of staff of the submarine flotilla', face: '', outfit: 'suit', robe: '#d9d2bd', accent: '#1f2a3c', breeches: '#1f2a3c' },
        savitsky: { id: 'savitsky', name: 'Valentin Savitsky', role: 'Captain of the submarine B-59', face: '', outfit: 'peaked-cap', hat: '#1f2a3c', robe: '#c9c4b2', accent: '#1f2a3c', breeches: '#1f2a3c' },
        maslennikov: { id: 'maslennikov', name: 'Ivan Maslennikov', role: 'Political officer of B-59', face: '', outfit: 'suit', robe: '#4a4f45', accent: '#b5a14a' },
        listener: { id: 'listener', name: 'Hydrophone operator', role: 'Listens to the sea for B-59', face: '', outfit: 'suit', robe: '#d9d2bd', accent: '#1f2a3c' },
        petrov: {
            id: 'petrov', name: 'Stanislav Petrov', role: 'Lieutenant colonel, Soviet missile warning service',
            face: '', outfit: 'suit', robe: '#6a6c48', accent: '#b5a14a', breeches: '#2f3a4a',
        },
        operator: { id: 'operator', name: 'Satellite operator', role: 'Senior lieutenant at Serpukhov-15', face: '', outfit: 'suit', robe: '#6a6c48', accent: '#b5a14a' },
        observer: { id: 'observer', name: 'Observer', role: 'Watches the picture from the satellite', face: '', outfit: 'suit', robe: '#6a6c48', accent: '#b5a14a' },
        'radar-officer': { id: 'radar-officer', name: 'Radar officer', role: 'Speaks for the stations on the ground', face: '', outfit: 'suit', robe: '#6a6c48', accent: '#b5a14a' },
        'line-officer': { id: 'line-officer', name: 'Telephone officer', role: 'Keeps the line to Moscow open', face: '', outfit: 'suit', robe: '#6a6c48', accent: '#b5a14a' },
        reagan: {
            id: 'reagan', name: 'Ronald Reagan', role: '40th President of the United States',
            face: '/images/chapters/cold-war/faces/ronald-reagan.webp',
            outfit: 'frock-coat', robe: '#2d3340', accent: '#8a2e36', breeches: '#2d3340',
        },
        gorbachev: {
            id: 'gorbachev', name: 'Mikhail Gorbachev', role: 'General Secretary of the Soviet Communist Party',
            face: '/images/chapters/cold-war/faces/mikhail-gorbachev.webp',
            outfit: 'frock-coat', robe: '#3c3f44', accent: '#5f6670', breeches: '#3c3f44',
        },
    },

    beats: {
        // ── ACT I: Berlin, 1948 ────────────────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'berlin-1948',
            next: 'explore-berlin',
            shots: [
                { path: [[-13, 11.6, 54], [-16, 14, 46], [0, 14, 30]], lookPath: [[-14, 8.44, -26], [0, 8, -50], [0, 6, -40]], duration: 19, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Berlin, June 1948. Three years after Hitler\'s defeat, the city is still mostly rubble, and it lies a hundred and sixty kilometres inside the Soviet zone of Germany.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The wartime allies have fallen out. Churchill has warned of an "iron curtain" across Europe. Now Stalin has closed every road, railway and canal into the western half of Berlin, to force the Americans, British and French out.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Two million people have food for thirty-six days and coal for forty-five. You will advise three American presidents across forty years of the Cold War. The first is Harry Truman.', hold: 4.2 },
            ],
        },

        'explore-berlin': {
            kind: 'explore',
            id: 'explore-berlin',
            environment: 'berlin-1948',
            prompt: 'Look around Tempelhof airfield, then go to the map room to brief the President.',
            camera: { position: [10, 30, 70], target: [0, 6, -30] },
            hotspots: [
                {
                    id: 'skymaster',
                    position: [-16, 6, -20],
                    closeUp: { path: [[-4, 10, 4]], lookPath: [[-18, 5, -24]], duration: 1 },
                    label: 'The Skymaster',
                    icon: '✈️',
                    title: 'Ten Tonnes per Flight',
                    description: 'A C-54 Skymaster can carry about ten tonnes of flour, coal or medicine. Feeding West Berlin takes at least four thousand tonnes a day. Could the city really be supplied from the air, for a whole winter?',
                },
                {
                    id: 'candy', person: true,
                    position: [26, 6, 8],
                    closeUp: { path: [[16, 9, 26]], lookPath: [[28, 6, 4]], duration: 1 },
                    label: 'Children on the Rubble',
                    icon: '🍫',
                    title: 'The Candy Bomber',
                    description: 'Children gather at the end of the runway to watch the planes. A young pilot, Gail Halvorsen, starts dropping chocolate to them on tiny handkerchief parachutes. Berliners call the planes "raisin bombers".',
                },
                {
                    id: 'rubble',
                    position: [-34, 6, 16],
                    closeUp: { path: [[-20, 9, 32]], lookPath: [[-36, 5, 12]], duration: 1 },
                    label: 'The Ruins',
                    icon: '🧱',
                    title: 'Three Years After the War',
                    description: 'Berliners whose city was bombed by the Allies now depend on those same Allies to survive. Their mayor, Ernst Reuter, tells a crowd of three hundred thousand: "People of the world, look upon this city!"',
                },
                {
                    id: 'map-room',
                    position: [0, 6, -40],
                    closeUp: { path: [[4, 10, -18]], lookPath: [[0, 6, -42]], duration: 1 },
                    label: 'The Map Room',
                    icon: '🗺️',
                    title: 'Truman Must Decide',
                    description: 'General Lucius Clay, the American governor in Germany, wants to send an armed convoy down the autobahn to break the blockade. The Air Force thinks an airlift might work. Some in Washington say Berlin is not worth a war.',
                    advancesTo: 'berlin-choice',
                },
            ],
        },

        'berlin-choice': {
            kind: 'choice',
            id: 'berlin-choice',
            environment: 'berlin-1948',
            title: 'Truman\'s decision',
            prompt: 'West Berlin is cut off. How should the United States respond to the blockade?',
            cast: [{ id: 'truman', position: [2, 0, -24], facing: 0, pose: 'think' }],
            camera: { position: [4, 12, 6], target: [2, 7, -24] },
            options: [
                {
                    id: 'airlift', historical: true,
                    label: 'Supply the City by Air',
                    icon: '✈️',
                    description: 'Fly in everything two million people need, without firing a shot. If the Soviets want to stop it, they will have to shoot down unarmed planes.',
                    effects: { diplomacy: 6, freedom: 4 },
                    flags: ['airlift'],
                    next: 'ride-tempelhof',
                },
                {
                    id: 'convoy',
                    label: 'Send an Armed Convoy',
                    icon: '🛡️',
                    description: 'General Clay\'s plan: an armoured column drives down the autobahn and dares the Soviets to stop it.',
                    effects: { strength: 6, chaos: 10 },
                    flags: ['convoy'],
                    next: 'convoy-battle',
                },
                {
                    id: 'withdraw',
                    label: 'Leave Berlin',
                    icon: '🏳️',
                    description: 'The city cannot be defended. Negotiate a dignified withdrawal and save the effort for western Germany.',
                    effects: { chaos: 8, freedom: -10 },
                    flags: ['withdraw'],
                    next: 'berlin-lost',
                },
            ],
        },

        'convoy-battle': { kind: 'battle', id: 'convoy-battle', environment: 'berlin-1948', battle: convoy },

        'convoy-through': {
            kind: 'cinematic',
            id: 'convoy-through',
            environment: 'berlin-1948',
            next: 'cuba-intro',
            shots: [
                { path: [[38.56, 5.52, -2.64], [33.76, 4.56, -5.52]], lookPath: [[20.8, 2.88, -24.24]], duration: 8, fov: 50 },
                { path: [[-34.36, 5.52, 25.2], [-30.04, 4.2, 21.84]], lookPath: [[-31, 2.16, 1.2]], duration: 8, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Soviet tanks pull back. Stalin is not ready to fight America, which still has the only atomic bomb. The trucks roll into West Berlin, and the blockade collapses.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'But both sides have now fired on each other in the middle of Europe. The arms race starts faster, and the next crisis will be more dangerous.', hold: 4 },
            ],
        },

        'explore-last-planes': {
            kind: 'explore',
            id: 'explore-last-planes',
            environment: 'berlin-1948',
            place: { title: 'Tempelhof, Berlin', subtitle: 'The last evening' },
            prompt: 'You are Karl, the baker. Bring your daughter’s bundle to the plane, then speak to the man with the list.',
            camera: { position: [10, 30, 70], target: [0, 6, -30] },
            walk: { player: 'local-berlin-1948', start: [4, 0.16, 17], facing: 3.1416, bounds: [-34, 30, -37, 22], blocks: [[-6, -10, 4], [-12, 6, 3], [-5, -2, 4]] },
            deeds: [
                {
                    id: 'bundle-plane', at: [11, 0.16, 11], verb: 'Take her bundle',
                    carry: { thing: 'bundle', to: [-11, 0.16, -19], verb: 'Put it by the plane' },
                    flag: 'carried-her-bundle', name: 'Your daughter',
                    reply: 'You put the bread on top, Papa. I can smell it.',
                },
            ],
            murmurs: [
                { id: 'daughter', kind: 'girl', at: [7, 0.16, 8], facing: 2.8, clip: 'look', tint: '#8a5f55', line: 'Forty-one. That was forty-one, Papa. None of them came back.' },
            ],
            hotspots: [
                {
                    id: 'plane-crew', person: true, position: [-13.5, 6, -15.5], label: 'The Pilot', icon: '✈️',
                    title: 'Forty Seats',
                    description: '"Forty on this one, forty on the next, and then the lights go out. I came here to fly flour, mister. Now I only fly away."',
                },
                {
                    id: 'plane-ovens', person: true, position: [25, 6, 7], label: 'Your Neighbours', icon: '🍞',
                    title: 'Bread for Tomorrow',
                    description: '"Are you leaving, Karl? No? Good. Somebody has to bake. The Russians eat bread too."',
                },
                {
                    id: 'plane-flag', position: [-33, 6, 15], look: [-56, 4, 40], label: 'The Fence', icon: '🚩',
                    title: 'Two Million Stay',
                    description: 'There are two thousand seats and two million people. Behind the fence nobody shouts. They count the planes, as they did in the war.',
                },
                {
                    id: 'plane-list', person: true, position: [-1.5, 6, -35.6], label: 'The Man with the List', icon: '📋',
                    title: 'One Line Left',
                    description: '"You baked for the garrison for three years, so you are on my list. But I have one line left, not two. Who is flying, you or the girl?"',
                    advancesTo: 'seats-choice',
                },
            ],
        },

        'seats-choice': {
            kind: 'choice',
            id: 'seats-choice',
            environment: 'berlin-1948',
            title: 'One line left',
            prompt: 'The engines are running. She is nine years old and has an aunt in Hamburg. What do you say to the man with the list?',
            camera: { position: [-27, 7.4, -1], target: [-17, 4.4, -20] },
            options: [
                {
                    id: 'daughter-flies',
                    label: 'Write Her Name', icon: '✈️',
                    description: 'She will be safe, and she will be angry with you. Lift her up the steps before you think about it again.',
                    effects: { freedom: 4, chaos: 2 },
                    flags: ['daughter-west'],
                    next: 'explore-elbe',
                },
                {
                    id: 'daughter-stays',
                    label: 'Go Home Together', icon: '🏠',
                    description: 'Give the line to somebody else. Whatever comes, there will be two of you at the kitchen table.',
                    effects: { diplomacy: 2, freedom: -2 },
                    flags: ['daughter-east'],
                    next: 'explore-elbe',
                },
            ],
        },

        'explore-elbe': {
            kind: 'explore',
            id: 'explore-elbe',
            environment: 'elbe-1961',
            place: { title: 'The bridge over the Elbe', subtitle: 'August 1961' },
            prompt: 'Thirteen years later. You are Lieutenant Kruse, and this is the last bridge to the west. See who is waiting, then answer the telephone.',
            camera: { position: [4, 21.4, -33], target: [0, 13.4, 20] },
            walk: { player: 'kruse', start: [1, 9.9, -15], facing: 0, bounds: [-34, 34, -31, 2.4], blocks: [[-24.3, 0.5, 2.2], [-9.9, -0.9, 2.2], [15.3, 0, 2.2], [26.6, 0.9, 2.2], [-27.5, -17.6, 2.2], [28.8, -19.8, 2.2], [-20.7, -16.2, 6], [20.7, -16.2, 6], [-9.9, -27.9, 1.6], [9.9, -27.9, 1.6], [-9.9, -4.5, 1.6], [9.9, -4.5, 1.6]] },
            deeds: [
                {
                    id: 'bundle-back', at: [-14.5, 9.9, -5.5], verb: 'Pick up the bundle',
                    carry: { thing: 'bundle', to: [3, 9.9, 1.8], verb: 'Give it back' },
                    flag: 'returned-bundle', name: 'A mother',
                    reply: 'Your man threw it over there. He said we would not need it. Thank you.',
                },
            ],
            hotspots: [
                {
                    id: 'elbe-karl', person: true, position: [-4, 17, 6], label: 'A Baker from Berlin', icon: '🧳',
                    title: 'Flour under His Nails',
                    description: '"I have baked for everybody, Lieutenant. For Berlin in the bombing, for the Americans, for your officers. I am no danger to anyone. I would only like to see the other side once."',
                },
                {
                    id: 'elbe-tower', person: true, position: [-24.3, 17, .4], label: 'The Guard from the Tower', icon: '🔦',
                    title: 'Too Many to Count',
                    description: '"Three thousand since this morning, Comrade Lieutenant. They come by train, by bicycle and on foot. The factories in Berlin are standing still because nobody is left to run them."',
                },
                {
                    id: 'elbe-west', position: [5, 16, -33], look: [2, 14, -400], label: 'The Other End', icon: '🌉',
                    title: 'Ninety Metres',
                    description: 'Over there stands a van with coffee. Somebody waves a white cloth. It has been waving since yesterday.',
                },
                {
                    id: 'elbe-phone', position: [-20.7, 17, -10], label: 'The Telephone', icon: '☎️',
                    title: 'From Noon',
                    description: '"From noon the bridge is closed, Kruse, for good. The concrete comes at six. Until then nobody crosses. If they push, you know what the rifles are for."',
                    advancesTo: 'elbe-choice',
                },
            ],
        },

        'elbe-choice': {
            kind: 'choice',
            id: 'elbe-choice',
            environment: 'elbe-1961',
            title: 'Until noon',
            prompt: 'It is ten minutes to twelve. There are four hundred people in front of the barrier and eight young men behind it. They are all looking at you.',
            cast: [{ id: 'kruse', position: [2, 9.9, -5.6], facing: 0.1, pose: 'think' }],
            camera: { position: [5, 20.4, -24], target: [-3, 14.4, 12] },
            options: [
                {
                    id: 'elbe-lift',
                    label: 'Lift the Barrier', icon: '🚧',
                    description: 'Noon is in ten minutes. Until then the order says nothing at all. Ten minutes are enough for four hundred people who do not dawdle.',
                    effects: { freedom: 12, chaos: 4 },
                    flags: ['elbe-lifted'],
                    next: 'elbe-open',
                },
                {
                    id: 'elbe-obey',
                    label: 'Obey', icon: '🧱',
                    description: 'You did not write the order. Send them home before anybody gets hurt, and hope that somebody will understand it one day.',
                    effects: { strength: 6, freedom: -10 },
                    flags: ['elbe-obeyed'],
                    next: 'elbe-shut',
                },
            ],
        },

        'elbe-open': {
            kind: 'cinematic',
            id: 'elbe-open',
            environment: 'elbe-1961',
            place: { title: 'The bridge over the Elbe', subtitle: 'Ten minutes to noon' },
            next: 'ending',
            byFlag: [['daughter-west', 'elbe-open-daughter']],
            shots: [
                { path: [[-22, 24, 34], [-14, 20, 26]], lookPath: [[2, 14, -8], [2, 13, -26]], duration: 10, fov: 50 },
                { path: [[7, 16.6, -30], [6, 16.4, -52]], lookPath: [[0, 15, -120], [0, 15, -150]], duration: 11, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Nobody runs. They walk, as if running might wake somebody. A boy pulls a cart with a clock on it, and the clock says ten to twelve all the way.', hold: 5.4 },
                { speaker: 'The Chronicle', text: 'At noon the bridge is empty. Eight guards look at their lieutenant, and he looks at the other bank. Then he puts his cap on the barrier and goes too.', hold: 5.4 },
            ],
        },

        'elbe-open-daughter': {
            kind: 'cinematic',
            id: 'elbe-open-daughter',
            environment: 'elbe-1961',
            next: 'ending',
            cast: [{ id: 'karl-1962', position: [1.2, 9.9, -258], facing: 2.8416, pose: 'idle' }],
            shots: [
                { path: [[-6, 17, -236], [-4.4, 16.7, -240]], lookPath: [[1.2, 15.4, -258], [1.4, 15.6, -262]], duration: 11, fov: 40 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At the western end a young woman has been waving a white cloth since yesterday. It is an apron. She is twenty-two and has a bakery in Hamburg.', hold: 5 },
                { speaker: 'The Chronicle', text: 'Karl holds out the doll that she gave him when she was nine. She says that he has grown thin, and that he is late.', hold: 4.8 },
            ],
        },

        'elbe-shut': {
            kind: 'cinematic',
            id: 'elbe-shut',
            environment: 'elbe-1961',
            next: 'ending',
            shots: [
                { path: [[20, 18, -22], [14, 17.4, -14]], lookPath: [[-4, 15, 18], [-6, 15, 26]], duration: 10, fov: 48 },
                { path: [[-4, 40, -60], [-4, 46, -80]], lookPath: [[0, 10, 20], [0, 10, 40]], duration: 11, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Slowly they pick up their suitcases. A baker in a white cap stays the longest. He looks at the other bank until it is too dark to see it.', hold: 5.2 },
                { speaker: 'The Chronicle', text: 'At six comes the concrete. From now on the west is a bank of the river with lights on it.', hold: 4.4 },
            ],
        },

        'berlin-lost': {
            kind: 'cinematic',
            id: 'berlin-lost',
            environment: 'berlin-1948',
            next: 'explore-last-planes',
            shots: [
                { path: [[2.16, 5.52, 39.68], [6.96, 4.32, 36.8]], lookPath: [[7.44, 2.64, 16.64]], duration: 8, fov: 47 },
                { path: [[66.32, 5.04, 40.72], [62.96, 4.32, 36.88]], lookPath: [[62.24, 3.12, 20.08]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Western garrisons leave Berlin. The whole city becomes the capital of a Soviet-run East Germany, and Stalin learns that pressure works.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Across Western Europe, people begin to wonder whether America will defend them either. Communist parties in France and Italy grow stronger every year.', hold: 4.2 },
            ],
        },

        'ride-tempelhof': {
            kind: 'ride', id: 'ride-tempelhof', environment: 'berlin-1948', course: 'airlift', next: 'airlift',
            place: { title: 'The air corridor to Berlin', subtitle: 'October 1948' },
            prompt: 'You fly ten tonnes of coal into Berlin. Follow the plane ahead: A and D bank, W goes down, S climbs. Or hold the mouse where you want to fly.',
            calls: [
                { at: 0.15, speaker: 'Co-pilot', text: 'Soviet Yaks. They only want to see if we blink. Hold your course.' },
                { at: 0.33, speaker: 'Berlin radar', text: 'Big Easy two-four, you are right in the corridor. Come down through the cloud.' },
                { at: 0.53, text: 'Berlin. Whole streets without roofs, and two million people waiting for coal.' },
                { at: 0.72, speaker: 'Flight engineer', text: 'The children are on the rubble again. Press Space and I let the handkerchiefs go.' },
                { at: 0.825, speaker: 'Co-pilot', text: 'Over the fence. Now S, nose up, gently!' },
            ],
            arrivals: {
                early: {
                    flag: 'airlift-smooth',
                    narration: [
                        { speaker: 'Foreman', text: 'Coal! Get the doors open. In ten minutes she is empty and on her way back.' },
                        { speaker: 'The Chronicle', text: 'The next plane is already over the rooftops. The children of Tempelhof call them raisin bombers.' },
                    ],
                },
                late: {
                    flag: 'airlift-rough',
                    narration: [
                        { speaker: 'Foreman', text: 'That was a hard one. The tyre is finished, but the coal does not mind.' },
                        { speaker: 'The Chronicle', text: 'Not every flight ends this well. About a hundred people lose their lives in accidents during the airlift. The planes keep coming.' },
                    ],
                },
            },
        },
        airlift: {
            kind: 'cinematic',
            id: 'airlift',
            environment: 'berlin-1948',
            next: 'cuba-intro',
            shots: [
                { path: [[40, 16, 40], [20, 10, 10]], lookPath: [[-20, 14, -40], [-10, 8, -30]], duration: 13, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'For eleven months, American and British planes land in West Berlin around the clock, at one point every forty-five seconds. They bring in more than two million tonnes of supplies.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'In May 1949 Stalin gives up and lifts the blockade. A year later he has the atomic bomb too. The two superpowers now face each other with weapons that could end the world.', hold: 4.4 },
            ],
        },

        // ── ACT II: thirteen days, October 1962 ────────────────────────────
        'cuba-intro': {
            kind: 'cinematic',
            id: 'cuba-intro',
            environment: 'white-house-1962',
            next: 'explore-excomm',
            cast: [{ id: 'kennedy', position: [0, 0, -8], facing: 0, pose: 'think' }],
            shots: [
                { path: [[14, 12, 22], [6, 10, 14]], lookPath: [[0, 6, -10], [0, 6, -8]], duration: 9, fov: 52 },
                { path: [[3, 9, 6], [2, 8.5, 2]], lookPath: [[0, 7, -8]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Washington, 16 October 1962. A U-2 spy plane has photographed something new in the hills of western Cuba: launch sites for Soviet nuclear missiles, a hundred and fifty kilometres from Florida.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Nikita Khrushchev, the Soviet leader, sent them in secret, to protect Fidel Castro\'s revolution and to answer the American missiles in Turkey. Within days they could hit Washington.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'President John F. Kennedy gathers his closest advisers in the Cabinet Room. They will be called the ExComm.', hold: 3.6 },
            ],
        },

        'explore-excomm': {
            kind: 'explore',
            id: 'explore-excomm',
            environment: 'white-house-1962',
            prompt: 'Study the evidence in the Cabinet Room, then give the President your advice.',
            camera: { position: [4, 15, 24], target: [0, 5, -6] },
            cast: [{ id: 'kennedy', position: [0, 0, -9], facing: 0, pose: 'think' }],
            hotspots: [
                {
                    id: 'photos',
                    position: [-14, 8, -12],
                    closeUp: { path: [[-6, 9, 2]], lookPath: [[-15, 8, -14]], duration: 1 },
                    label: 'The U-2 Photographs',
                    icon: '📸',
                    title: 'Canvas Tents and Long Shapes',
                    description: 'To most people the photographs show fields and trucks. The analysts see launch erectors, fuel trailers and tents long enough for a twenty-metre missile. Some sites will be ready to fire within days.',
                },
                {
                    id: 'range-map',
                    position: [14, 8, -12],
                    closeUp: { path: [[6, 9, 2]], lookPath: [[15, 8, -14]], duration: 1 },
                    label: 'The Range Map',
                    icon: '🎯',
                    title: 'Two Rings',
                    description: 'The smaller ring shows the missiles already in Cuba: they can reach Washington, Dallas and Atlanta. The larger ring shows longer-range missiles on their way. Those could reach almost every city in the United States.',
                },
                {
                    id: 'chiefs', person: true,
                    position: [-8, 6, 2],
                    closeUp: { path: [[0, 9, 14]], lookPath: [[-8, 6, 0]], duration: 1 },
                    label: 'The Joint Chiefs',
                    icon: '🎖️',
                    title: '"Fry It"',
                    description: 'General Curtis LeMay, head of the Air Force, wants to bomb the sites and invade. He tells Kennedy that a blockade would be "almost as bad as the appeasement at Munich".',
                },
                {
                    id: 'president', person: 'kennedy',
                    position: [0, 6, -6],
                    closeUp: { path: [[3, 9, 6]], lookPath: [[0, 7, -9]], duration: 1 },
                    label: 'The President',
                    icon: '🇺🇸',
                    title: 'What Would Khrushchev Do?',
                    description: 'Kennedy keeps asking one question: if we do this, what will they do next? He has read a book about how the great powers stumbled into the First World War, and he is afraid of the same mistake.',
                    advancesTo: 'cuba-choice',
                },
            ],
        },

        'cuba-choice': {
            kind: 'choice',
            id: 'cuba-choice',
            environment: 'white-house-1962',
            title: 'Kennedy\'s decision',
            prompt: 'Soviet missiles are being installed in Cuba. Kennedy asks for your advice.',
            cast: [{ id: 'kennedy', position: [0, 0, -9], facing: 0, pose: 'think' }],
            camera: { position: [2, 10, 16], target: [0, 7, -8] },
            options: [
                {
                    id: 'quarantine', historical: true,
                    label: 'Blockade the Island',
                    icon: '⚓',
                    description: 'Ring Cuba with warships and stop any more missiles arriving. Call it a "quarantine", because a blockade is an act of war. It buys time for Khrushchev to back down.',
                    effects: { diplomacy: 6, strength: 3 },
                    flags: ['quarantine'],
                    next: 'quarantine',
                },
                {
                    id: 'airstrike',
                    label: 'Bomb and Invade',
                    icon: '💥',
                    description: 'The Joint Chiefs\' plan: destroy the missile sites from the air, then land a hundred and fifty thousand troops.',
                    effects: { strength: 8, chaos: 15 },
                    flags: ['airstrike'],
                    next: 'cuba-battle',
                },
                {
                    id: 'accept',
                    label: 'Live With the Missiles',
                    icon: '🤷',
                    description: 'American missiles in Turkey already sit next to the Soviet Union. A missile is a missile, wherever it is fired from. Protest, but do nothing.',
                    effects: { chaos: 6, strength: -8 },
                    flags: ['accept'],
                    next: 'missiles-stay',
                },
            ],
        },

        'missiles-stay': {
            kind: 'cinematic',
            id: 'missiles-stay',
            environment: 'cuba-1962',
            next: 'tunnel-intro',
            cast: [{ id: 'castro', position: [6, 0, -10], facing: -0.3, pose: 'command' }],
            shots: [
                { path: [[21, 5.4, 18], [15, 4.4, 8]], lookPath: [[2, 9, -40], [3, 8, -36]], duration: 12, fov: 50 },
                { path: [[10, 4, -27], [6, 4.6, -38]], lookPath: [[-13, 12, -60], [-15, 19, -60]], duration: 11, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The missiles become operational at the end of October. Castro announces that Cuba is now protected by the nuclear umbrella of the Soviet Union.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Khrushchev concludes that Kennedy is weak. Within a year he moves on Berlin again, and this time the West has no answer.', hold: 4 },
            ],
        },

        quarantine: {
            kind: 'cinematic',
            id: 'quarantine',
            environment: 'caribbean-1962',
            next: 'b59-intro',
            shots: [
                { path: [[-64, 13, 14], [-54, 10, 6]], lookPath: [[2, 5, -110], [8, 4, -120]], duration: 10, fov: 50 },
                { path: [[30, 5, 16], [24, 4, 6]], lookPath: [[6, 4, -40], [8, 4, -34]], duration: 9, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On 24 October, Soviet freighters approach the quarantine line. American destroyers wait for them. In Washington, Secretary of State Dean Rusk whispers: "We\'re eyeball to eyeball, and I think the other fellow just blinked." The ships stop and turn back.', hold: 5 },
                { speaker: 'The Chronicle', text: 'But under the sea, things go wrong. American destroyers drop practice depth charges to force a Soviet submarine, B-59, to surface. Its crew cannot reach Moscow, and the captain believes the war has started.', hold: 4.6 },
            ],
        },

        // ── B-59, the afternoon of 27 October ──────────────────────────────
        'b59-intro': {
            kind: 'cinematic',
            id: 'b59-intro',
            environment: 'b59-1962',
            place: { title: 'Submarine B-59', subtitle: 'Sargasso Sea, 27 October 1962' },
            next: 'explore-b59',
            cast: [{ id: 'savitsky', position: [-2.6, 0, -5.6], facing: .5, pose: 'command' }, { id: 'arkhipov', position: [2.6, 0, -4.2], facing: -.5, pose: 'idle' }],
            shots: [
                { path: [[-1.6, 8.8, 19], [-.8, 8.4, 11]], lookPath: [[1.4, 6.6, -12], [1, 6.8, -12]], duration: 9, fov: 50 },
                { path: [[1.4, 8.6, 56], [.6, 8.2, 47]], lookPath: [[-1.6, 5.4, 26], [-1.4, 5.4, 22]], duration: 9, fov: 52 },
                { path: [[4.6, 8, 4.4], [3.4, 8.1, 3.4]], lookPath: [[-2.8, 7.5, -6], [-2.7, 7.6, -6]], duration: 7, fov: 36 },
                { path: [[-3.6, 9.2, -50], [-2.6, 8.9, -54]], lookPath: [[6, 7, -61], [6.4, 7.1, -62.4]], duration: 9, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'You are Vasili Arkhipov, chief of staff of the submarine flotilla, on board B-59. For days there has been no word from Moscow.', hold: 4 },
                { speaker: 'The Chronicle', text: 'The batteries are almost empty, and the fans are off. It is forty-eight degrees in here. Each man gets one glass of water a day.', hold: 4 },
                { speaker: 'Valentin Savitsky', text: 'Like sitting in an iron barrel, and somebody outside has a hammer!', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'In the bow lies a torpedo with a purple nose. The Americans above have no idea that it is there.', hold: 4 },
            ],
        },

        'explore-b59': {
            kind: 'explore',
            id: 'explore-b59',
            environment: 'b59-1962',
            prompt: 'Walk through the boat. Then give the captain your answer.',
            camera: { position: [0, 9.2, 60], target: [0, 6, 40] },
            walk: { player: 'arkhipov', start: [0, 0, 49], facing: Math.PI, bounds: [-6.2, 6.2, -60, 55], blocks: BOAT },
            deeds: [
                {
                    id: 'water', at: [6.2, 3.96, 29.6], verb: 'Take a mug of water', hold: 1.2, flag: 'b59-water', speaker: 'listener',
                    carry: { thing: 'mug', to: [3.2, 0, -17.6], verb: 'Give him the water', hold: .8 },
                    reply: 'For me? But that is your glass for today, Comrade Captain.',
                },
                {
                    id: 'valve', at: [6, 0, 41.8], verb: 'Shut the valve', hold: 2.6, flag: 'b59-valve', speaker: 'arkhipov',
                    reply: 'There. One thing on this boat that does what it is told.',
                },
            ],
            hotspots: [
                {
                    id: 'b59-heat', position: [8.6, 6, 50.4], label: 'The Thermometer', icon: '🌡️',
                    title: 'Forty-Eight Degrees',
                    description: 'By the motors it is over sixty. Men stand watch there for half an hour, and then the next one is carried out. Nobody talks. Talking uses up the air.',
                },
                {
                    id: 'b59-ears', person: true, position: [5.2, 6, -18.9], label: 'The Hydrophone', icon: '🎧', speaker: 'listener',
                    title: 'Five Bangs',
                    description: 'Destroyers, Comrade Captain, all round us. The bangs come in fives. Then a pause, then five again. If they want to hit us, why do they count?',
                },
                {
                    id: 'b59-political', person: true, position: [-3.6, 6, -15.75], label: 'The Political Officer', icon: '⭐', speaker: 'maslennikov',
                    title: 'Two Voices',
                    description: 'I am with the captain. On any other boat that would be enough. But you are on this one, Vasili Alexandrovich, so it takes three of us.',
                },
                {
                    id: 'b59-special', position: [5.4, 6, -50], label: 'The Special Torpedo', icon: '☢️',
                    title: 'The Purple Nose',
                    description: 'Its warhead is almost as strong as the bomb that fell on Hiroshima. One officer looks after it. He has slept beside it since they left the Arctic, with a pistol on his belt.',
                },
                {
                    id: 'b59-captain', position: [-4.4, 6, -6.75], label: 'The Captain', icon: '⚓', speaker: 'savitsky',
                    title: 'Perhaps It Has Started',
                    description: 'No orders, no radio, and they are beating on my boat. Maybe the war has already begun up there, while we turn somersaults down here! I want that torpedo ready. Maslennikov says yes. And you?',
                    advancesTo: 'b59-choice',
                },
            ],
        },

        'b59-choice': {
            kind: 'choice',
            id: 'b59-choice',
            environment: 'b59-1962',
            title: 'The Third Voice',
            prompt: 'The captain wants the special torpedo made ready. The political officer agrees. Without your word, nothing happens.',
            cast: [{ id: 'savitsky', position: [-2.4, 0, -5.4], facing: .35, pose: 'command' }, { id: 'arkhipov', position: [2.5, 0, -5.8], facing: -.35, pose: 'think' }],
            camera: { position: [.6, 8.8, 12.6], target: [0, 6.6, -10] },
            options: [
                {
                    id: 'b59-refuse', historical: true,
                    label: 'Say No',
                    icon: '✋',
                    description: 'Go up instead, into the middle of their guns, and find out whether there is a war at all.',
                    effects: { diplomacy: 6, chaos: -4 },
                    flags: ['b59-refused'],
                    next: 'b59-no',
                },
                {
                    id: 'b59-wait',
                    label: 'Ask for One More Hour',
                    icon: '⏳',
                    description: 'Say neither yes nor no, and let tempers cool. But the air is bad, and men are fainting.',
                    effects: { chaos: 3 },
                    flags: ['b59-waited'],
                    next: 'b59-deep',
                },
                {
                    id: 'b59-agree',
                    label: 'Say Yes',
                    icon: '☢️',
                    description: 'If the war has begun, you may be the last who can still answer. He is the captain, and he is no fool.',
                    effects: { chaos: 14, strength: 4 },
                    flags: ['b59-agreed'],
                    next: 'b59-ready',
                },
            ],
        },

        'b59-no': {
            kind: 'cinematic',
            id: 'b59-no',
            environment: 'b59-1962',
            next: 'b59-night',
            cast: [{ id: 'savitsky', position: [-2.4, 0, -5.4], facing: 1.2, pose: 'command' }, { id: 'arkhipov', position: [2.5, 0, -5.8], facing: -1.3, pose: 'command' }],
            shots: [
                { path: [[-.6, 8.8, 12], [-.4, 8.5, 8]], lookPath: [[0, 6.8, -8], [0, 7, -8]], duration: 9, fov: 46 },
                { path: [[-3.6, 8.5, 1.8], [-2.6, 8.3, .8]], lookPath: [[2.6, 7.5, -6], [2.6, 7.6, -6]], duration: 8, fov: 34 },
                { path: [[4.4, 8.1, .6], [3.4, 8.1, 0]], lookPath: [[-2.6, 7.6, -5.6], [-2.5, 7.6, -5.5]], duration: 7, fov: 34 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'He orders the submarine\'s nuclear torpedo to be prepared. Launching it needs the agreement of three officers. One of them, Vasili Arkhipov, says no.', hold: 4.2 },
                { speaker: 'Vasili Arkhipov', text: 'They count, Valentin. Five, and a pause. A man who wants to kill you does not knock first. We go up.', hold: 4 },
                { speaker: 'Valentin Savitsky', text: 'And if you are wrong, I will never be able to tell you so. All right. Blow the tanks!', hold: 3.6 },
            ],
        },

        'b59-deep': {
            kind: 'cinematic',
            id: 'b59-deep',
            environment: 'b59-1962',
            next: 'b59-night',
            cast: [{ id: 'savitsky', position: [1.4, 0, -13.4], facing: 2.2, pose: 'idle' }, { id: 'arkhipov', position: [-1.6, 0, -8], facing: 2.6, pose: 'think' }],
            shots: [
                { path: [[1.2, 7.4, 55], [.6, 7, 49]], lookPath: [[-2.6, 4, 36], [-2.4, 4, 34]], duration: 9, fov: 48 },
                { path: [[-3.4, 8.2, -10.6], [-2.4, 8, -11.6]], lookPath: [[5, 6, -19], [5.2, 6, -19]], duration: 8, fov: 38 },
                { path: [[4.4, 8, -21.4], [3.8, 8, -20.4]], lookPath: [[1.2, 7.5, -13], [1.2, 7.5, -13]], duration: 7, fov: 42 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Another hour in the dark. Two men faint at the motors. Outside it goes on: five bangs, a pause, five bangs.', hold: 4 },
                { speaker: 'Hydrophone operator', text: 'Comrade Captain, it is a signal. I think they are knocking.', hold: 3.4 },
                { speaker: 'Valentin Savitsky', text: 'Knocking! Then somebody had better open the door. Blow the tanks!', hold: 3.4 },
            ],
        },

        'b59-ready': {
            kind: 'cinematic',
            id: 'b59-ready',
            environment: 'b59-1962',
            next: 'b59-last',
            cast: [{ id: 'savitsky', position: [-2.4, 0, -5.4], facing: .3, pose: 'command' }, { id: 'arkhipov', position: [2.5, 0, -7.4], facing: -.6, pose: 'idle' }],
            shots: [
                { path: [[3, 8.2, 3.4], [1.8, 8.2, 2]], lookPath: [[-2.4, 7.5, -5.6], [-2.4, 7.6, -5.6]], duration: 7, fov: 38 },
                { path: [[-1.2, 8.9, -36], [-.6, 8.5, -41]], lookPath: [[2.2, 6.6, -60], [2.2, 6.6, -62]], duration: 10, fov: 48 },
            ],
            narration: [
                { speaker: 'Valentin Savitsky', text: 'Tube one! We may die, but we will not disgrace our fleet!', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'The torpedo slides into its tube. The officer who sleeps beside it turns his key. Now everybody is looking at the captain, and the captain is looking at you.', hold: 4.4 },
            ],
        },

        'b59-last': {
            kind: 'choice',
            id: 'b59-last',
            environment: 'b59-1962',
            title: 'Tube One',
            prompt: 'One order is still missing. You gave your word a minute ago. You can take it back.',
            cast: [{ id: 'savitsky', position: [-2.4, 0, -5.4], facing: .45, pose: 'command' }, { id: 'arkhipov', position: [2.5, 0, -5.8], facing: -.35, pose: 'think' }],
            camera: { position: [-.8, 8.6, 11.4], target: [0, 6.6, -10] },
            options: [
                {
                    id: 'b59-stop',
                    label: 'Take It Back',
                    icon: '✋',
                    description: 'Say in front of the whole crew that you were wrong. He may not listen any more.',
                    effects: { diplomacy: 3, chaos: 6 },
                    flags: ['b59-stopped'],
                    next: 'b59-stopped',
                },
                {
                    id: 'b59-fire',
                    label: 'Let Him Give the Order',
                    icon: '🚀',
                    description: 'Four destroyers and an aircraft carrier are above you. It will be over in a few minutes, for them and for you.',
                    effects: { chaos: 45, strength: 6 },
                    flags: ['b59-launch'],
                    next: 'b59-fired',
                },
            ],
        },

        'b59-stopped': {
            kind: 'cinematic',
            id: 'b59-stopped',
            environment: 'b59-1962',
            next: 'b59-night',
            cast: [{ id: 'savitsky', position: [-2.4, 0, -5.4], facing: 1.2, pose: 'idle' }, { id: 'arkhipov', position: [2.5, 0, -5.8], facing: -1.3, pose: 'command' }],
            shots: [
                { path: [[-3.6, 8.5, 1.8], [-2.6, 8.3, .8]], lookPath: [[2.6, 7.5, -6], [2.6, 7.6, -6]], duration: 8, fov: 34 },
                { path: [[4.4, 8.1, .6], [3.4, 8.1, 0]], lookPath: [[-2.6, 7.6, -5.6], [-2.5, 7.6, -5.5]], duration: 9, fov: 36 },
            ],
            narration: [
                { speaker: 'Vasili Arkhipov', text: 'Stop. I said yes, and now I say no. If this is a war, Valentin, it can wait ten minutes for us.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'For a while only the dripping of the pipes can be heard. Then the captain lowers his hand. "Pull it out of the tube," he says. "And blow the tanks."', hold: 4.4 },
            ],
        },

        'b59-fired': {
            kind: 'cinematic',
            id: 'b59-fired',
            environment: 'b59-1962',
            next: 'b59-flash',
            cast: [{ id: 'savitsky', position: [-2.4, 0, -5.4], facing: .3, pose: 'idle' }, { id: 'arkhipov', position: [2.5, 0, -5.8], facing: -.35, pose: 'think' }],
            shots: [
                { path: [[-.6, 8.9, -40], [-.2, 8.6, -44]], lookPath: [[2, 6.6, -62], [2, 6.6, -64]], duration: 7, fov: 46 },
                { path: [[-3.4, 8.2, -10.6], [-2.4, 8, -11.6]], lookPath: [[5, 6, -19], [5.2, 6, -19]], duration: 8, fov: 38 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The boat gives a jump as the torpedo leaves.', hold: 3 },
                { speaker: 'The Chronicle', text: 'The sailor at the hydrophone follows it with his ears. He counts the seconds aloud. Then he tears the headphones off his head.', hold: 4.2 },
            ],
        },

        'b59-flash': {
            kind: 'cinematic',
            id: 'b59-flash',
            environment: 'sargasso-1962',
            next: 'exchange',
            shots: [
                { path: [[0, 9, 60], [0, 14, 80]], lookPath: [[20, 90, -400], [24, 130, -400]], duration: 11, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Where the American ships were, the sea stands up. In Washington nobody asks which captain it was, or how long he had been without orders. Before evening the bombers are on their way to Cuba.', hold: 5 },
            ],
        },

        'b59-night': {
            kind: 'cinematic',
            id: 'b59-night',
            environment: 'sargasso-1962',
            place: { title: 'Sargasso Sea', subtitle: '27 October 1962, night' },
            next: 'black-saturday',
            shots: [
                { path: [[-34, 9, 66], [-25, 12, 52]], lookPath: [[2, 12, 14], [3, 14, 16]], duration: 10, fov: 50 },
                { path: [[-14, 25, -8], [-10, 25, -2]], lookPath: [[28, 13, 24], [36, 12, 27]], duration: 9, fov: 48 },
                { path: [[51, 13.6, 29], [54, 13, 28.6]], lookPath: [[68, 11.4, 27], [68, 11.6, 27]], duration: 9, fov: 44 },
                { path: [[14, 23, 28], [11, 22.6, 26]], lookPath: [[0, 20.8, 19.4], [0, 21, 19.4]], duration: 7, fov: 32 },
                { path: [[-40, 20, -56], [-52, 27, -78]], lookPath: [[4, 10, 14], [6, 10, 24]], duration: 10, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'B-59 comes up into the night, in the middle of the American ships. The hatch opens, and the men breathe.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Searchlights, aircraft, guns. No war. And over the water comes music.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'On the deck of a destroyer a jazz band is playing. The sailors of B-59 talked about it for the rest of their lives.', hold: 4.2 },
                { speaker: 'Valentin Savitsky', text: 'They are asking whether we need help. Tell them: no. We are only getting some air.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'What lies in the bow of the boat, America will learn forty years later. Tonight, in the White House, nobody knows how close it was.', hold: 4.4 },
            ],
        },

        'black-saturday': {
            kind: 'choice',
            id: 'black-saturday',
            environment: 'white-house-1962',
            title: 'Black Saturday',
            prompt: '27 October. A U-2 has been shot down over Cuba and the pilot is dead. Khrushchev has sent two letters: one offers to remove the missiles if America promises not to invade Cuba; the second also demands the American missiles out of Turkey.',
            cast: [{ id: 'kennedy', position: [0, 0, -9], facing: 0, pose: 'think' }],
            camera: { position: [2, 10, 16], target: [0, 7, -8] },
            options: [
                {
                    id: 'secret-deal', historical: true,
                    label: 'A Secret Deal',
                    icon: '🤝',
                    description: 'Accept the first letter in public. In private, Robert Kennedy tells the Soviet ambassador that the missiles in Turkey will go within months, as long as it stays secret.',
                    effects: { diplomacy: 10, chaos: -10 },
                    flags: ['secret-deal'],
                    next: 'detente',
                },
                {
                    id: 'strike',
                    label: 'Strike the Missile Sites',
                    icon: '💥',
                    description: 'The Soviets have killed an American pilot. Bomb the anti-aircraft sites and the missiles, and send in the Marines.',
                    effects: { strength: 8, chaos: 18 },
                    flags: ['strike'],
                    next: 'cuba-battle',
                },
            ],
        },

        'cuba-battle': { kind: 'battle', id: 'cuba-battle', environment: 'cuba-1962', battle: cuba },

        'invasion-fails': {
            kind: 'cinematic',
            id: 'invasion-fails',
            environment: 'cuba-1962',
            next: 'ending',
            shots: [
                { path: [[19.3, 5.5, 10.3], [14.5, 4.3, 13.7]], lookPath: [[13.5, 2.6, 34.8]], duration: 8, fov: 48 },
                { path: [[-10.68, 4.56, -18.16], [-13.08, 3.96, -21.52]], lookPath: [[-14.52, 4.08, -41.2]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The beachhead is thrown back into the sea. For the second time in eighteen months, Castro has defeated an American invasion, and this time the whole world watched.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The missiles stay in Cuba. America\'s allies quietly begin to make their own arrangements with Moscow.', hold: 4 },
            ],
        },

        'luna-choice': {
            kind: 'choice',
            id: 'luna-choice',
            environment: 'white-house-1962',
            title: 'The flash at Guantánamo',
            prompt: 'The Marines have reached the missile sites. Then a Soviet commander, cut off from Moscow, fires a short-range nuclear rocket at the American base at Guantánamo. Nobody in Washington knew the Soviets had such weapons in Cuba. The Joint Chiefs want to retaliate.',
            cast: [{ id: 'kennedy', position: [0, 0, -9], facing: 0, pose: 'think' }],
            camera: { position: [2, 10, 16], target: [0, 7, -8] },
            options: [
                {
                    id: 'retaliate',
                    label: 'Retaliate',
                    icon: '☢️',
                    description: 'A nuclear attack must be answered in kind. Launch on the Soviet bases in Cuba, and put Strategic Air Command on alert for the rest.',
                    effects: { chaos: 40, strength: 10 },
                    flags: ['retaliate'],
                    next: 'exchange',
                },
                {
                    id: 'hold-fire',
                    label: 'Call Moscow First',
                    icon: '☎️',
                    description: 'Hold every bomber on the ground. Get a message to Khrushchev: this was not an order from the Kremlin, was it? Then stop.',
                    effects: { diplomacy: 10, chaos: 10 },
                    flags: ['hold-fire'],
                    next: 'hold-fire',
                },
            ],
        },

        exchange: {
            kind: 'cinematic',
            id: 'exchange',
            environment: 'cuba-1962',
            next: 'ending',
            shots: [
                { path: [[1, 4.6, -6], [5, 7, 10]], lookPath: [[2, 30, -68], [0, 84, -120]], duration: 13, fov: 62 },
                { path: [[4, 9, 16], [-1, 15, 40]], lookPath: [[-16, 96, -320], [-20, 118, -420]], duration: 13, fov: 60 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The American strike on Cuba is answered from the Soviet Union. Missiles cross the Arctic in both directions. Nobody remembers afterwards who ordered what.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Within an hour, the cities of the northern hemisphere are burning.', hold: 3.6 },
            ],
        },

        'hold-fire': {
            kind: 'cinematic',
            id: 'hold-fire',
            environment: 'white-house-1962',
            next: 'ending',
            cast: [{ id: 'kennedy', position: [0, 0, -9], facing: 0, pose: 'think' }],
            shots: [
                { path: [[8, 10, 16], [3, 9, 8]], lookPath: [[0, 7, -8], [0, 7, -9]], duration: 12, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'For nine hours, the world waits. Then a message arrives from Moscow: the launch was not authorised, the commander has been arrested, and every Soviet soldier will leave Cuba.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Thousands of Americans are dead at Guantánamo. But the war stops there, because one president refused to answer the bomb with a bomb.', hold: 4.2 },
            ],
        },

        detente: {
            kind: 'cinematic',
            id: 'detente',
            environment: 'white-house-1962',
            next: 'tunnel-intro',
            cast: [{ id: 'khrushchev', position: [0, 0, -9], facing: 0, pose: 'idle' }],
            shots: [
                { path: [[10, 11, 20], [4, 9, 10]], lookPath: [[0, 7, -10], [0, 7, -9]], duration: 10, fov: 50 },
                { path: [[3, 9, 4], [2, 8.5, 1]], lookPath: [[0, 7, -9]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On Sunday 28 October, Moscow Radio reads out Khrushchev\'s answer: the missiles will be dismantled and sent home. The world has never been closer to nuclear war, and both leaders know it.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'They install a hotline between Washington and Moscow and ban nuclear tests in the atmosphere. But the arms race goes on. By the 1980s, the two sides have more than sixty thousand nuclear warheads.', hold: 4.6 },
            ],
        },

        // ── ACT III: Serpukhov-15, the night of 26 September 1983 ──────────
        'tunnel-intro': {
            kind: 'cinematic',
            id: 'tunnel-intro',
            environment: 'tunnel-1964',
            place: { title: 'Bernauer Strasse, West Berlin', subtitle: 'October 1964' },
            next: 'explore-tunnel',
            shots: [
                { path: [[17, 23, 30], [11, 22, 21]], lookPath: [[0, 17.5, -6], [1, 17, -12]], duration: 11, fov: 54 },
                { path: [[10, 20.6, 0.6], [8, 20.4, -2.4]], lookPath: [[2.4, 15.4, -11], [2.2, 16.4, -11]], duration: 10, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Berlin, October 1964. For three years a wall has run through the city, and in Bernauer Strasse it runs in front of people’s doors.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'In the cellar of an empty bakery students have been digging for half a year. Their tunnel is a hundred and forty-five metres long. It ends in the east, under a shed in a back yard.', hold: 5.2 },
            ],
        },

        'explore-tunnel': {
            kind: 'explore',
            id: 'explore-tunnel',
            environment: 'tunnel-1964',
            prompt: 'You are Peter, one of the diggers. Clear away the clay, hear what Fuchs has to say, then climb down.',
            camera: { position: [4, 23.5, 31], target: [-1, 17, -10] },
            walk: { player: 'digger', start: [-3, 14.4, 11], facing: 3.1416, bounds: [-22, 22, -19, 33], blocks: [[2.7, -9.9, 5.4], [-10.8, -4.5, 2.3], [-10.8, 19.8, 2.3], [16.2, -4.5, 2.3], [16.2, 19.8, 2.3], [19.4, -14.4, 7.4], [20.7, 2.7, 6.6], [20.3, 13, 5.6], [-19.8, -19.4, 6.4], [-18.5, 22.5, 2], [9.5, 16.2, 2], [-13, 22, 2], [8.6, 27, 2], [-6, -14.4, 2.6], [-17.6, 26, 4.4], [12.6, 33.2, 3.2], [-3.6, 31.4, 4.6]] },
            deeds: [
                {
                    id: 'clay-box', at: [-6, 14.4, -10.6], verb: 'Take the box of clay',
                    carry: { thing: 'clay', to: [12.4, 14.4, 6.4], verb: 'Empty it' },
                    flag: 'carried-clay', name: 'One of the diggers',
                    reply: 'Good. Not one bucket may leave this house. A bakery that throws out earth is not a bakery.',
                },
            ],
            hotspots: [
                {
                    id: 'tun-fuchs', position: [-18.5, 21.6, 22.5], label: 'Wolfgang Fuchs', icon: '🔑',
                    title: 'One Word',
                    description: '"Everybody over there has been told one word: Tokyo. Who says it, you take to the ladder. Who does not say it has got the wrong yard, and you know nothing about any ladder."',
                },
                {
                    id: 'tun-list', position: [8.6, 20.5, 27], label: 'The List', icon: '📋',
                    title: 'Somebody’s Mother',
                    description: '"Number nine is my mother. She is sixty-eight and has told her neighbours that she is going to the opera. I told her to wear trousers. She said that one does not wear trousers to the opera."',
                },
                {
                    id: 'tun-phone', position: [-15.4, 19.6, 28], label: 'The Telephone', icon: '☎️',
                    title: 'The Man on the Roof',
                    description: 'On a roof across the street somebody lies with binoculars and looks over the Wall. As long as the telephone is silent, the street over there is empty.',
                },
                {
                    id: 'tun-down', position: [2.7, 19.6, -9.9], label: 'The Shaft', icon: '🪜',
                    title: 'Climb Down',
                    description: 'Twelve metres down, then a hundred and forty-five on your stomach, with one bulb every ten steps. At the other end you will stand in the yard and wait for the word.',
                    advancesTo: 'tokio-yard',
                },
            ],
        },

        'tokio-yard': {
            kind: 'cinematic',
            id: 'tokio-yard',
            environment: 'tunnel-1964',
            place: { title: 'Strelitzer Strasse 55, East Berlin', subtitle: 'The night of 4 October 1964' },
            next: 'tokio-choice',
            cast: [{ id: 'digger', position: [-17, 0, -20], facing: 1.1, pose: 'idle' }],
            shots: [
                { path: [[34, 38, 30], [25, 27, 22]], lookPath: [[-16, 5, -16], [-20, 5, -20]], duration: 11, fov: 50 },
                { path: [[-6, 8.6, -9], [-9, 8.2, -13]], lookPath: [[-27, 5.4, -27], [-28, 5, -28]], duration: 10, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Strelitzer Strasse 55, on the other side. The way out is an old lavatory in the corner of the yard. They come in twos and threes, in their Sunday shoes, and whisper the name of a city where none of them has ever been.', hold: 6 },
                { speaker: 'The Chronicle', text: 'The first night goes well. In the second, shortly after midnight, a few are still on their way.', hold: 4.2 },
            ],
        },

        'tokio-choice': {
            kind: 'choice',
            id: 'tokio-choice',
            environment: 'tunnel-1964',
            title: 'Two men without the word',
            prompt: 'Two men in civilian clothes stand in the passage. They do not know the word. They would like to come too, they say, but first they must fetch a friend.',
            cast: [{ id: 'digger', position: [-6.5, 0, 6], facing: 0.35, pose: 'think' }],
            camera: { position: [-17, 11.6, -17], target: [1, 6, 24] },
            options: [
                {
                    id: 'let-them-fetch', historical: true,
                    label: 'Let Them Fetch Him', icon: '🤝',
                    description: 'Everybody here has somebody he will not leave behind. That is what the tunnel is for. Give them ten minutes.',
                    effects: { freedom: 8, chaos: 6 },
                    flags: ['let-them-fetch'],
                    next: 'tunnel-57',
                },
                {
                    id: 'close-the-tunnel',
                    label: 'Close the Tunnel at Once', icon: '🚪',
                    description: 'Who does not know the word has been sent by nobody. Nod kindly, wait until they are round the corner, and pull the boards shut. Whoever is still on the way will come too late.',
                    effects: { strength: 4, freedom: 2 },
                    flags: ['closed-tunnel'],
                    next: 'tunnel-51',
                },
            ],
        },

        'tunnel-57': {
            kind: 'cinematic',
            id: 'tunnel-57',
            environment: 'tunnel-1964',
            next: 'petrov-intro',
            byFlag: [['accept', 'ending']],
            cast: [{ id: 'digger', position: [-7, 14.4, -13.6], facing: 0.5, pose: 'idle' }],
            shots: [
                { path: [[17, 22, -15], [13.6, 21.4, -10]], lookPath: [[-1, 18.6, 8], [-3, 18.6, 14]], duration: 11, fov: 52 },
                { path: [[-13, 21, 31], [-9, 20.8, 27]], lookPath: [[2, 18.6, 4], [3, 18.4, -6]], duration: 11, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'They come back with soldiers. In the dark yard shots are fired. The helpers get away through the tunnel, and in the bakery fifty-seven people stand under four bulbs and cannot believe it.', hold: 6 },
                { speaker: 'The Chronicle', text: 'In the yard lies a young guard, Egon Schultz, twenty-one years old, a teacher from Rostock. The east says that the diggers murdered him. The bullet came from a comrade’s rifle. That is written down as well, and locked away.', hold: 6.8 },
            ],
        },

        'tunnel-51': {
            kind: 'cinematic',
            id: 'tunnel-51',
            environment: 'tunnel-1964',
            next: 'petrov-intro',
            byFlag: [['accept', 'ending']],
            cast: [{ id: 'digger', position: [-7, 14.4, -13.6], facing: 0.5, pose: 'idle' }],
            shots: [
                { path: [[17, 22, -15], [13.6, 21.4, -10]], lookPath: [[-1, 18.6, 8], [-3, 18.6, 14]], duration: 11, fov: 52 },
                { path: [[-20, 21.2, 20], [-17, 20.8, 16]], lookPath: [[0, 18.4, 4], [2.6, 17.6, -4]], duration: 11, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The boards close. Ten minutes later boots run through the yard and find a lavatory. No shot is fired. A young guard, a teacher from Rostock, writes in his report that somebody must have made a mistake.', hold: 6.2 },
                { speaker: 'The Chronicle', text: 'In the bakery fifty-one people stand under four bulbs. Six are missing. They came round the corner in their good shoes, saw the soldiers, and walked on as if they lived there.', hold: 6 },
            ],
        },

        'petrov-intro': {
            kind: 'cinematic',
            id: 'petrov-intro',
            environment: 'serpukhov-1983',
            place: { title: 'Serpukhov-15', subtitle: '26 September 1983, midnight' },
            next: 'explore-serpukhov',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'idle' }],
            shots: [
                { path: [[30, 23, 38], [16, 17, 31]], lookPath: [[-4, 8, -24], [-2, 11, -40]], duration: 10, fov: 54 },
                { path: [[15.5, 8, 9], [14.5, 7.4, -3]], lookPath: [[-3, 5.4, -16], [-4, 6, -26]], duration: 9, fov: 48 },
                { path: [[-7.5, 8.6, 10.5], [-4.6, 8.3, 12.4]], lookPath: [[0, 6.6, 21.4], [0, 7.1, 21.4]], duration: 9, fov: 40 },
                { path: [[3.4, 9.6, 31], [2.6, 10, 26]], lookPath: [[0, 14, -42], [0, 17, -42]], duration: 9, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'A hundred kilometres south of Moscow, a bunker listens to the sky. New satellites called Oko, the Eye, watch the American missile fields day and night.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'It is a nervous month. Three weeks ago a Soviet fighter shot down a Korean airliner, flight 007, with 269 people on board. Each side now expects the worst of the other.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'You are Lieutenant Colonel Stanislav Petrov, an engineer. You were not even meant to be on duty tonight.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'At a quarter past midnight the sirens go off. The red board says: launch. One American missile is on its way, and Moscow must hear from you within minutes.', hold: 4 },
            ],
        },

        'explore-serpukhov': {
            kind: 'explore',
            id: 'explore-serpukhov',
            environment: 'serpukhov-1983',
            prompt: 'Is it true? Ask the people who can tell you, then go back to your desk and decide.',
            camera: { position: [4, 24, 40], target: [0, 8, -20] },
            walk: { player: 'petrov', start: [8.6, 0, 28], facing: Math.PI, bounds: [-42, 42, -38, 38.4], blocks: HALL },
            deeds: [{
                id: 'log', at: [-13, 0, 22.6], verb: 'Write', hold: 2.4, flag: 'log-kept', speaker: 'petrov',
                reply: 'Quarter past midnight, launch. The telephone in one hand, the intercom in the other. Where is my third hand?',
            }],
            hotspots: [
                {
                    id: 'oko-machine', position: [5.85, 6, -3.4], label: 'The Satellite Operator', icon: '🛰️', speaker: 'operator',
                    title: 'Reliability: Highest',
                    description: 'The satellite sees the flame of a rocket engine over Montana, Comrade Lieutenant Colonel. I have run the check twice. The computer gives this launch its highest mark for reliability.',
                },
                {
                    id: 'oko-eyes', position: [33, 6, -7], label: 'The Visual Check', icon: '👁️', speaker: 'observer',
                    title: 'No Bright Point',
                    description: 'We watch the edge of the Earth with our own eyes. A rocket should be a bright point above it, and we see no point. But the line between day and night runs just there. I cannot swear to it.',
                },
                {
                    id: 'oko-radar', position: [-19.8, 6, -34.9], label: 'The Radar Officer', icon: '📡', speaker: 'radar-officer',
                    title: 'An Empty Sky',
                    description: 'Our radars on the ground see nothing. But they cannot look over the horizon. If the missiles are real, we will see them in a quarter of an hour, and then it is too late to answer.',
                },
                {
                    id: 'oko-line', position: [-32.4, 6, 14.9], label: 'The Line to Moscow', icon: '☎️', speaker: 'line-officer',
                    title: 'Yes or No',
                    description: 'The General Staff is on the line. They want a yes or a no. What you say goes to the Minister of Defence, and then to Comrade Andropov. Nobody up there will have time to check it.',
                },
                {
                    id: 'chief', position: [28.4, 6, 26], label: 'The Commander\'s Desk', icon: '🪑',
                    title: 'The Instruction',
                    description: 'Your commander is at home, asleep. On his desk lies the instruction for a night like this: report every launch at once. You know it by heart. You helped to write it.',
                },
                {
                    id: 'command-post', position: [0, 6, 19], label: 'Your Desk', icon: '🔴',
                    title: 'Five Missiles',
                    description: 'The board now counts five. If America wanted to start a war, would it send five missiles, and not a thousand? The telephone is in your hand, and the whole hall is looking at you.',
                    advancesTo: 'petrov-choice',
                },
            ],
        },

        'petrov-choice': {
            kind: 'choice',
            id: 'petrov-choice',
            environment: 'serpukhov-1983',
            title: 'Petrov\'s decision',
            prompt: 'Five American missiles, say the satellites. No radar can see them. Moscow wants an answer now.',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'think' }],
            camera: { position: [7.4, 10.6, 32], target: [-1.6, 9.6, -12] },
            options: [
                {
                    id: 'false-alarm', historical: true,
                    label: 'Report a False Alarm',
                    icon: '📞',
                    description: 'Nobody starts a war with five missiles, and you do not trust this new system. If you are wrong, the first bomb falls in twenty minutes.',
                    effects: { diplomacy: 6, chaos: -8 },
                    flags: ['petrov-quiet'],
                    next: 'petrov-quiet',
                },
                {
                    id: 'wait-radar',
                    label: 'Wait for the Radars',
                    icon: '📡',
                    description: 'Tell Moscow that you cannot confirm it yet. In a quarter of an hour the radars will know. If the missiles are real, there will be no time left to answer them.',
                    effects: { chaos: 6 },
                    flags: ['petrov-wait'],
                    next: 'petrov-wait',
                },
                {
                    id: 'report-attack',
                    label: 'Report an Attack',
                    icon: '🚨',
                    description: 'Follow the instruction. The computer is certain, and it is not your job to doubt it. Let the men above you decide.',
                    effects: { strength: 4, chaos: 20 },
                    flags: ['petrov-alarm'],
                    next: 'petrov-alarm',
                },
            ],
        },

        'petrov-quiet': {
            kind: 'cinematic',
            id: 'petrov-quiet',
            environment: 'serpukhov-1983',
            next: 'explore-reykjavik',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'idle' }],
            shots: [
                { path: [[-5.6, 8.8, 11.4], [-3.4, 8.4, 13.2]], lookPath: [[0, 7, 21.4], [0, 7.4, 21.4]], duration: 9, fov: 38 },
                { path: [[-20, 9, 8], [-13, 8, 0]], lookPath: [[2, 13, -42], [2, 14, -42]], duration: 9, fov: 50 },
                { path: [[12, 13, 34], [7, 11, 30]], lookPath: [[-2, 8, -10], [-1, 9, -20]], duration: 10, fov: 50 },
                { path: [[9, 8.6, 12], [15, 10, 9]], lookPath: [[0, 6.4, 22], [0, 6, 23]], duration: 10, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: '"It is a false alarm," Petrov tells the General Staff. He is not certain. Later he will say that he thought the chances were fifty-fifty.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Now there is nothing to do but wait. The minutes pass. The radars stay empty, and no bomb falls.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Months later the engineers find the reason: sunlight on high clouds had looked to the satellites like the flames of five rockets. Petrov is neither rewarded nor really punished. He is told off for the gaps in his log book.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'In 1985 the Soviet Union gets a new leader. Mikhail Gorbachev says that this madness has to stop, and a year later he flies to Reykjavik to meet President Reagan.', hold: 4.2 },
            ],
        },

        'petrov-wait': {
            kind: 'cinematic',
            id: 'petrov-wait',
            environment: 'serpukhov-1983',
            next: 'explore-reykjavik',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'think' }],
            shots: [
                { path: [[-5.6, 8.8, 11.4], [-3.4, 8.4, 13.2]], lookPath: [[0, 7, 21.4], [0, 7.4, 21.4]], duration: 9, fov: 38 },
                { path: [[-30, 8.4, -24], [-27, 8, -27]], lookPath: [[-18, 6.4, -36], [-17, 6.6, -37]], duration: 9, fov: 44 },
                { path: [[12, 13, 34], [7, 11, 30]], lookPath: [[-2, 8, -10], [-1, 9, -20]], duration: 10, fov: 50 },
                { path: [[9, 8.6, 12], [15, 10, 9]], lookPath: [[0, 6.4, 22], [0, 6, 23]], duration: 10, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Petrov asks for time. Moscow does not like the answer. All over the country, missile crews are woken and sent to their posts.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'The longest quarter of an hour of his life goes by. Nobody in the hall speaks. Everyone watches the radar.', hold: 4 },
                { speaker: 'The Chronicle', text: 'It stays empty. The five missiles were sunlight on high clouds. Petrov was right to wait, but he held up a report to the General Staff, and soon he is moved to a quieter post.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'In 1985 the Soviet Union gets a new leader. Mikhail Gorbachev says that this madness has to stop, and a year later he flies to Reykjavik to meet President Reagan.', hold: 4.2 },
            ],
        },

        'petrov-alarm': {
            kind: 'cinematic',
            id: 'petrov-alarm',
            environment: 'serpukhov-1983',
            next: 'last-call',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'command' }],
            shots: [
                { path: [[-27, 8.6, 25], [-29, 8, 19]], lookPath: [[-34, 5.6, 10], [-36, 5.4, 7]], duration: 9, fov: 46 },
                { path: [[-5.6, 8.8, 11.4], [-3.4, 8.4, 13.2]], lookPath: [[0, 7, 21.4], [0, 7.4, 21.4]], duration: 9, fov: 38 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Petrov does what the instruction says. In less than three minutes his report climbs from the bunker to the General Staff, and from there to the marshals.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Crews put their keys into the locks. Submarines are called on the radio. Then an officer in Moscow comes back on the line with one last question.', hold: 4.2 },
            ],
        },

        'last-call': {
            kind: 'choice',
            id: 'last-call',
            environment: 'serpukhov-1983',
            title: 'One last question',
            prompt: '"Comrade Lieutenant Colonel, do you confirm the attack?" If you say yes, nobody will ask again.',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'think' }],
            camera: { position: [-7.4, 10.6, 32], target: [1.6, 9.6, -12] },
            options: [
                {
                    id: 'take-back',
                    label: 'Take It Back',
                    icon: '✋',
                    description: 'Say that no radar sees them and that you were too quick. It may cost you your rank. It may already be too late.',
                    effects: { diplomacy: 4, chaos: 8 },
                    flags: ['near-miss'],
                    next: 'petrov-near-miss',
                },
                {
                    id: 'confirm-launch',
                    label: 'Confirm the Attack',
                    icon: '☢️',
                    description: 'The computer has not changed its mind. If you doubt it now and the missiles are real, your country dies without an answer.',
                    effects: { chaos: 40, strength: 6 },
                    flags: ['launch-1983'],
                    next: 'answer-1983',
                },
            ],
        },

        'petrov-near-miss': {
            kind: 'cinematic',
            id: 'petrov-near-miss',
            environment: 'serpukhov-1983',
            next: 'explore-reykjavik',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'think' }],
            shots: [
                { path: [[-5.6, 8.8, 11.4], [-3.4, 8.4, 13.2]], lookPath: [[0, 7, 21.4], [0, 7.4, 21.4]], duration: 9, fov: 38 },
                { path: [[-20, 9, 8], [-13, 8, 0]], lookPath: [[2, 13, -42], [2, 14, -42]], duration: 10, fov: 50 },
                { path: [[12, 13, 34], [7, 11, 30]], lookPath: [[-2, 8, -10], [-1, 9, -20]], duration: 10, fov: 50 },
                { path: [[9, 8.6, 12], [15, 10, 9]], lookPath: [[0, 6.4, 22], [0, 6, 23]], duration: 10, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The correction goes back up the line. But the alarm had a head start. Some crews hear the second message, and some do not.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'In one command post a major has the order to launch in front of him, and decides to look at the radar once more. Nobody told him to. That is all that saves the world tonight. It is luck.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'The five missiles were sunlight on high clouds. Petrov is arrested in the morning and set free in the spring. The newspapers never print a word about it.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'In 1985 the Soviet Union gets a new leader. Mikhail Gorbachev says that this madness has to stop, and a year later he flies to Reykjavik to meet President Reagan.', hold: 4.2 },
            ],
        },

        'answer-1983': {
            kind: 'cinematic',
            id: 'answer-1983',
            environment: 'serpukhov-1983',
            next: 'ending',
            cast: [{ id: 'petrov', position: [0, 0, 21.4], facing: Math.PI, pose: 'idle' }],
            shots: [
                { path: [[0, 12, 4], [0, 13, -8]], lookPath: [[0, 14.4, -42], [0, 14.4, -42]], duration: 10, fov: 52 },
                { path: [[-14, 10, -14], [-8, 11, -18]], lookPath: [[4, 14, -42], [3, 14.6, -42]], duration: 9, fov: 48 },
                { path: [[3.4, 9.6, 31], [2.6, 10, 27]], lookPath: [[0, 10, -42], [0, 12, -42]], duration: 10, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Moscow does not wait for the radars. Hundreds of missiles leave their silos, from the forests west of Moscow to the Pacific coast.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'The Americans see them rise, and these are real. Within minutes the answer is on its way. On the map the lines cross over the North Pole.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Then the hall falls silent. The first five missiles should have landed long ago. The radars still cannot find them.', hold: 4.4 },
            ],
        },

        // ── ACT IV: Reykjavik, October 1986 ────────────────────────────────
        'explore-reykjavik': {
            kind: 'explore',
            id: 'explore-reykjavik',
            environment: 'reykjavik-1986',
            prompt: 'Explore Höfði House, where the two leaders are meeting, then join President Reagan.',
            camera: { position: [14, 18, 56], target: [0, 8, -20] },
            hotspots: [
                {
                    id: 'house',
                    position: [-14, 10, -26],
                    closeUp: { path: [[-4, 12, -2]], lookPath: [[-14, 9, -30]], duration: 1 },
                    label: 'Höfði House',
                    icon: '🏠',
                    title: 'A Haunted House',
                    description: 'The Icelandic government chose a white wooden house on the shore for the summit. Locals say it is haunted, and for two days the most powerful men on Earth sit at a small table in its front room.',
                },
                {
                    id: 'press', person: true,
                    position: [26, 5, 6],
                    closeUp: { path: [[14, 9, 24]], lookPath: [[28, 5, 2]], duration: 1 },
                    label: 'The Press',
                    icon: '📰',
                    title: 'Three Thousand Journalists',
                    description: 'Reykjavik has more reporters than hotel rooms. They stand outside in the cold rain waiting for news, and the first rumours say the two leaders are talking about abolishing nuclear weapons altogether.',
                },
                {
                    id: 'sdi',
                    position: [-28, 5, 10],
                    closeUp: { path: [[-16, 9, 26]], lookPath: [[-30, 6, 6]], duration: 1 },
                    label: '"Star Wars"',
                    icon: '🛰️',
                    title: 'The Strategic Defense Initiative',
                    description: 'Reagan dreams of a shield in space that would shoot down missiles before they land. Gorbachev fears it would let America strike first without fear of revenge. Everything at Reykjavik depends on this one programme.',
                },
                {
                    id: 'leaders', person: true,
                    position: [2, 6, -10],
                    closeUp: { path: [[6, 10, 8]], lookPath: [[2, 7, -12]], duration: 1 },
                    label: 'The Two Leaders',
                    icon: '🤝',
                    title: 'The Final Session',
                    description: 'On the second afternoon, Gorbachev makes an astonishing offer: eliminate all strategic nuclear weapons within ten years. There is one condition: research on Star Wars must stay in the laboratory.',
                    advancesTo: 'reykjavik-choice',
                },
            ],
        },

        'reykjavik-choice': {
            kind: 'choice',
            id: 'reykjavik-choice',
            environment: 'reykjavik-1986',
            title: 'Reagan\'s decision',
            prompt: 'Gorbachev will abolish nuclear weapons if America confines Star Wars to the laboratory. Reagan turns to you.',
            cast: [
                { id: 'reagan', position: [-3, 0, -12], facing: 0.25, pose: 'think' },
                { id: 'gorbachev', position: [4, 0, -12], facing: -0.25, pose: 'command' },
            ],
            camera: { position: [1, 11, 12], target: [0, 7, -12] },
            options: [
                {
                    id: 'hold-sdi', historical: true,
                    label: 'Keep Star Wars',
                    icon: '🛰️',
                    description: 'Reagan will not give up the space shield. The summit ends without a deal, and the leaders leave Höfði House grim-faced.',
                    effects: { strength: 6, diplomacy: -4 },
                    flags: ['hold-sdi'],
                    next: 'wall-falls',
                },
                {
                    id: 'grand-bargain',
                    label: 'Abolish the Bombs',
                    icon: '🕊️',
                    description: 'Accept. Put Star Wars back in the laboratory and sign the most radical disarmament agreement in history.',
                    effects: { diplomacy: 14, chaos: -12 },
                    flags: ['grand-bargain'],
                    next: 'new-dawn',
                },
            ],
        },

        'wall-falls': {
            kind: 'cinematic',
            id: 'wall-falls',
            environment: 'berlin-1948',
            next: 'bornholmer-intro',
            shots: [
                { path: [[30, 18, 60], [10, 11, 24]], lookPath: [[0, 10, -50], [0, 8, -44]], duration: 13, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Reykjavik looks like a failure, but it is not. The trust built there leads a year later to the first treaty that destroys a whole class of nuclear missiles.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Gorbachev stops propping up the communist governments of Eastern Europe. On 9 November 1989, crowds in Berlin climb onto the Wall that has divided their city since 1961, and start to tear it down.', hold: 4.6 },
            ],
        },

        'bornholmer-intro': {
            kind: 'cinematic',
            id: 'bornholmer-intro',
            environment: 'bornholmer-1989',
            place: { title: 'Bornholmer Strasse, East Berlin', subtitle: '9 November 1989' },
            next: 'explore-bornholmer',
            cast: [{ id: 'jaeger', position: [-3, 0, -5.4], facing: 0.2, pose: 'idle' }],
            shots: [
                { path: [[-13, 15.5, 74], [-7, 12.4, 50]], lookPath: [[0, 8, 4], [0, 8, -10]], duration: 11, fov: 52 },
                { path: [[12, 9, -24], [8, 8.6, -17]], lookPath: [[-1, 7.4, 20], [-2, 7.4, 30]], duration: 11, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'It began a few hours earlier, with a slip of paper. At a press conference in East Berlin a tired man reads out that people may travel. From when? "As far as I know, at once."', hold: 6 },
                { speaker: 'The Chronicle', text: 'At the bridge in Bornholmer Strasse, Lieutenant Colonel Harald Jäger hears it on television, over his supper. He has served here for twenty-five years. Nobody has told him anything.', hold: 5.8 },
            ],
        },

        'explore-bornholmer': {
            kind: 'explore',
            id: 'explore-bornholmer',
            environment: 'bornholmer-1989',
            prompt: 'You are Harald Jäger. Speak to your men and to the people at the barrier. Then ring the ministry once more.',
            camera: { position: [4, 11.6, -33], target: [0, 4, 20] },
            walk: { player: 'jaeger', start: [1, 0, -15], facing: 0, bounds: [-34, 34, -31, 2.4], blocks: [[-24.3, 0.5, 2.2], [-9.9, -0.9, 2.2], [15.3, 0, 2.2], [26.6, 0.9, 2.2], [-27.5, -17.6, 2.2], [28.8, -19.8, 2.2], [-20.7, -16.2, 6], [20.7, -16.2, 6], [-9.9, -27.9, 1.6], [9.9, -27.9, 1.6], [-9.9, -4.5, 1.6], [9.9, -4.5, 1.6]] },
            deeds: [
                {
                    id: 'hold-phone', at: [13.6, 0, -13.4], verb: 'Hold out the receiver', hold: 1.6,
                    flag: 'held-out-the-phone', name: 'The ministry',
                    reply: 'What is that noise, Jäger? Is that people? All of that?',
                },
            ],
            hotspots: [
                {
                    id: 'born-crowd', person: true, position: [3, 8, 6], label: 'The People at the Barrier', icon: '📣',
                    title: '"Open the Gate!"',
                    description: '"He said it on television! At once, he said! We only want to look, we have to be at work at six!" An hour ago there were eighty of them. Now you cannot see the end.',
                },
                {
                    id: 'born-guard', position: [15.3, 8, -1], label: 'A Young Guard', icon: '🪖',
                    title: 'What if They Push?',
                    description: '"What do we do if they push, Comrade Lieutenant Colonel? My brother is out there. I can see him. He has seen me too."',
                },
                {
                    id: 'born-bridge', position: [-4, 8, -33], look: [0, 5, -340], label: 'The Bridge', icon: '🌉',
                    title: 'Nobody on It',
                    description: 'Behind you lies the bridge, lit and empty, as on every night for twenty-eight years. At the other end somebody has set up a camera and is waiting too.',
                },
                {
                    id: 'born-phone', position: [-20.7, 8, -10], label: 'The Telephone', icon: '☎️',
                    title: '"Is He Afraid?"',
                    description: 'There is no new order. Then you hear somebody at the ministry ask in the background whether this Jäger is able to judge the situation, or whether he is simply afraid.',
                    advancesTo: 'bornholmer-choice',
                },
            ],
        },

        'bornholmer-choice': {
            kind: 'choice',
            id: 'bornholmer-choice',
            environment: 'bornholmer-1989',
            title: 'Half past ten',
            prompt: 'Twenty thousand people, a few dozen guards, and no order. What do you do?',
            cast: [{ id: 'jaeger', position: [2, 0, -6.6], facing: 0.1, pose: 'think' }],
            camera: { position: [5, 10.6, -24], target: [-3, 5, 12] },
            options: [
                {
                    id: 'loudest-first', historical: true,
                    label: 'Let Out the Loudest', icon: '🛂',
                    description: 'That is what the ministry advises: let the worst shouters go, and stamp across the photograph, so that they can never come back.',
                    effects: { chaos: 4, freedom: 2 },
                    flags: ['loudest-first'],
                    next: 'bornholmer-valve',
                },
                {
                    id: 'open-for-all',
                    label: 'Open for Everybody', icon: '🚧',
                    description: 'You have asked often enough. If nobody will decide, then somebody who sees their faces will.',
                    effects: { freedom: 12, diplomacy: 4 },
                    flags: ['opened-early'],
                    next: 'explore-barrier',
                },
                {
                    id: 'call-soldiers',
                    label: 'Call for Soldiers', icon: '📞',
                    description: 'You swore an oath, and the bridge is yours. Ask the barracks for a company and hold it until the morning, when somebody will have to decide.',
                    effects: { strength: 6, chaos: 8, freedom: -4 },
                    flags: ['called-soldiers'],
                    next: 'bornholmer-late-open',
                },
            ],
        },

        'bornholmer-valve': {
            kind: 'cinematic',
            id: 'bornholmer-valve',
            environment: 'bornholmer-1989',
            next: 'explore-barrier',
            cast: [{ id: 'jaeger', position: [3, 0, -4], facing: 0.1, pose: 'idle' }],
            shots: [
                { path: [[20, 13, -14], [15, 11, -8]], lookPath: [[0, 7, 10], [-3, 7, 18]], duration: 11, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'It works for twenty minutes. Then everybody has seen that the barrier can move, and the shouting is twice as loud.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'A young couple come back. They only went to look, their children are asleep at home. Their passports are stamped across the photograph. "But we live here", says the woman.', hold: 5.6 },
            ],
        },

        'explore-barrier': {
            kind: 'explore',
            id: 'explore-barrier',
            environment: 'bornholmer-1989',
            prompt: 'Half past eleven. Go to the barrier.',
            camera: { position: [4, 11.6, -33], target: [0, 4, 20] },
            walk: { player: 'jaeger', start: [-1, 0, -19], facing: 0, bounds: [-34, 34, -31, 2.4], blocks: [[-24.3, 0.5, 2.2], [-9.9, -0.9, 2.2], [15.3, 0, 2.2], [26.6, 0.9, 2.2], [-27.5, -17.6, 2.2], [28.8, -19.8, 2.2], [-20.7, -16.2, 6], [20.7, -16.2, 6], [-9.9, -27.9, 1.6], [9.9, -27.9, 1.6], [-9.9, -4.5, 1.6], [9.9, -4.5, 1.6]] },
            deeds: [
                {
                    id: 'raise', at: [-22, 0, -2.2], verb: 'Raise the barrier', hold: 2,
                    flag: 'raised-the-barrier', name: 'A voice in the crowd',
                    reply: 'He is opening it. He is really opening it!',
                },
            ],
            hotspots: [
                {
                    id: 'barrier-men', position: [-9.9, 8, -1], label: 'Your Men', icon: '🪖',
                    title: 'Nobody Says a Word',
                    description: 'They have all taken their hands off their belts. One of them has opened the top button of his coat. It is the first time you have seen that in twenty-five years.',
                },
                {
                    id: 'barrier-aside', position: [23, 8, -6], label: 'Step Aside', icon: '🚶',
                    title: 'Twenty-Eight Years',
                    description: 'There is nothing left for you to do here. You take one step to the side.',
                    advancesTo: 'bornholmer-open',
                },
            ],
        },

        'bornholmer-open': {
            kind: 'cinematic',
            id: 'bornholmer-open',
            environment: 'bornholmer-1989',
            place: { title: 'On the bridge', subtitle: 'Shortly before midnight' },
            next: 'ending',
            byFlag: [['closed-tunnel', 'bornholmer-open-six']],
            cast: [{ id: 'jaeger', position: [-31, 0, -12], facing: 1.6, pose: 'idle' }],
            shots: [
                { path: [[-30, 14, 14], [-24, 11.4, 0]], lookPath: [[2, 6, -34], [3, 7, -60]], duration: 10, fov: 52 },
                { path: [[7, 8.6, -150], [8, 9.4, -172]], lookPath: [[-3, 7.6, -110], [-3, 7.6, -120]], duration: 12, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'They walk, then they run, then they walk again, because they want it to last. Strangers hold each other. Somebody kisses a guard on the cap.', hold: 5.4 },
                { speaker: 'The Chronicle', text: 'Harald Jäger stands beside the road and does not know where to put his hands. Not one shot has been fired.', hold: 4.6 },
            ],
        },

        'bornholmer-late-open': {
            kind: 'cinematic',
            id: 'bornholmer-late-open',
            environment: 'bornholmer-1989',
            next: 'ending',
            byFlag: [['closed-tunnel', 'bornholmer-open-six']],
            cast: [{ id: 'jaeger', position: [-31, 0, -12], facing: 1.6, pose: 'idle' }],
            shots: [
                { path: [[-30, 14, 14], [-24, 11.4, 0]], lookPath: [[2, 6, -34], [3, 7, -60]], duration: 10, fov: 52 },
                { path: [[7, 8.6, -150], [8, 9.4, -172]], lookPath: [[-3, 7.6, -110], [-3, 7.6, -120]], duration: 12, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The lorries come at two in the morning. The soldiers are nineteen years old. They climb down, look for a long time at the people behind the barrier, and find two teachers and an uncle.', hold: 5.8 },
                { speaker: 'The Chronicle', text: 'By then every other crossing in the city is open. At ten past two Harald Jäger lifts the last barrier in Berlin himself, and nobody has been hurt.', hold: 5.4 },
            ],
        },

        'bornholmer-open-six': {
            kind: 'cinematic',
            id: 'bornholmer-open-six',
            environment: 'bornholmer-1989',
            next: 'ending',
            shots: [
                { path: [[9, 8.8, -196], [6, 8.4, -208]], lookPath: [[-2, 7.4, -170], [-2, 7.4, -180]], duration: 12, fov: 42 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At the western end an old couple stop a taxi. They have an address on a slip of paper, folded very small: Bernauer Strasse 97, the bakery.', hold: 5.2 },
                { speaker: 'The Chronicle', text: '"We were expected there", says the man, "in October 1964. We had the word, but we came six minutes late."', hold: 5 },
            ],
        },

        'new-dawn': {
            kind: 'cinematic',
            id: 'new-dawn',
            environment: 'reykjavik-1986',
            next: 'ending',
            cast: [
                { id: 'reagan', position: [-3, 0, -12], facing: 0.4, pose: 'command' },
                { id: 'gorbachev', position: [4, 0, -12], facing: -0.4, pose: 'command' },
            ],
            shots: [
                { path: [[12, 6.4, 13], [8.5, 5.4, 4]], lookPath: [[-7, 7, -24], [-6, 6.4, -20]], duration: 13, fov: 50 },
                { path: [[-9, 5, 3], [-6.5, 4.7, -2]], lookPath: [[4, 6, -20], [2.4, 5.4, -14]], duration: 11, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The two leaders walk out of Höfði House together and announce that the nuclear age is ending. Their advisers are horrified. The rest of the world is stunned.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Over the next ten years, factories on both sides take thousands of warheads apart. The money saved goes into a joint mission to Mars.', hold: 4 },
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'nuclear-war',
            title: 'Nuclear Apocalypse',
            subtitle: 'The Cuban crisis turns into a nuclear exchange',
            icon: '☢️',
            color: '#7F1D1D',
            linkedTimelineId: 'nuclear-war',
            priority: 10,
            requiresFlags: ['retaliate'],
            epilogue: [
                { text: 'Hundreds of millions die in the first day. The smoke from burning cities blocks out the sun, and crops fail across the world for years.', hold: 4.4 },
                { text: 'Civilisation survives in the southern hemisphere, in places like Australia, Argentina and southern Africa. The Cold War is over, because there is nothing left to fight over.', hold: 4.4 },
            ],
        },
        {
            id: 'nuclear-war-b59',
            title: 'Nuclear Apocalypse',
            subtitle: 'It began with one torpedo from a boat without orders',
            icon: '☢️',
            color: '#7F1D1D',
            linkedTimelineId: 'nuclear-war',
            priority: 12,
            requiresFlags: ['b59-launch'],
            epilogue: [
                { text: 'The three officers in the control room were sure that the war had already begun. It began with them.', hold: 4.2 },
                { text: 'The Americans had told Moscow what five small bangs meant: come up, we will not shoot. Nobody had passed it on to the boats.', hold: 4.4 },
                { text: 'Hundreds of millions die in the first day. The smoke of the burning cities hides the sun, and for years the harvests fail.', hold: 4.4 },
            ],
        },
        {
            id: 'nuclear-war-1983',
            title: 'Nuclear Apocalypse',
            subtitle: 'A false alarm is answered with real missiles',
            icon: '☢️',
            color: '#7F1D1D',
            linkedTimelineId: 'nuclear-war',
            priority: 11,
            requiresFlags: ['launch-1983'],
            camera: { position: [4, 13, 14], target: [0, 13.4, -42], fov: 52 },
            epilogue: [
                { text: 'The missiles that the satellites saw were sunlight on clouds. The ones that answered them were real.', hold: 4.4 },
                { text: 'The two sides have more than fifty thousand warheads. Smoke from the burning cities hides the sun, and in the north nothing ripens for years.', hold: 4.4 },
                { text: 'The records of that night burn with everything else. Nobody who survives ever learns how it began.', hold: 4.4 },
            ],
        },
        {
            id: 'scarred-peace',
            title: 'The Day After Guantánamo',
            subtitle: 'One nuclear weapon is used · the war stops there',
            icon: '🌫️',
            color: '#78716C',
            priority: 10,
            requiresFlags: ['hold-fire'],
            epilogue: [
                { text: 'The ruins of Guantánamo become a memorial that every world leader is expected to visit. Pictures of the mushroom cloud over Cuba hang in classrooms around the world.', hold: 4.4 },
                { text: 'Terrified by how close they came, the superpowers agree to deep cuts in their arsenals in the 1960s. Fear, it turns out, can be a teacher.', hold: 4.2 },
            ],
        },
        {
            id: 'soviet-victory',
            title: 'Red World',
            subtitle: 'Kennedy backs down · the missiles stay in Cuba',
            icon: '🚩',
            color: '#B91C1C',
            linkedTimelineId: 'soviet-victory',
            priority: 9,
            requiresFlags: ['accept'],
            epilogue: [
                { text: 'America\'s allies conclude that its promises are worthless. West Germany seeks its own deal with Moscow, and NATO slowly comes apart.', hold: 4.4 },
                { text: 'The Soviet Union, rich in confidence if not in goods, dominates Europe for decades. Its economy is still weak, and it will not last forever, but it lasts much longer than in our history.', hold: 4.4 },
            ],
        },
        {
            id: 'soviet-victory-cuba',
            title: 'Red World',
            subtitle: 'The invasion of Cuba fails · the missiles stay',
            icon: '🚩',
            color: '#B91C1C',
            linkedTimelineId: 'soviet-victory',
            priority: 9,
            requiresFlags: ['cuba:defeat'],
            epilogue: [
                { text: 'Defeated in the Caribbean, America turns inward. Its allies conclude that its power is a bluff, and NATO slowly comes apart.', hold: 4.4 },
                { text: 'The Soviet Union dominates Europe for decades. Its economy is still weak, and it will not last forever, but it lasts much longer than in our history.', hold: 4.2 },
            ],
        },
        {
            id: 'soviet-victory-berlin',
            title: 'Red World',
            subtitle: 'The West abandons Berlin in 1948',
            icon: '🚩',
            color: '#B91C1C',
            linkedTimelineId: 'soviet-victory',
            priority: 9,
            requiresFlags: ['withdraw'],
            epilogue: [
                { text: 'Without Berlin, there is no symbol of Western resistance in the East and no airlift to remember. Communists win elections in Italy, and France leans towards neutrality.', hold: 4.4 },
                { text: 'The Iron Curtain moves west, to the Rhine. The Soviet Union dominates Europe for two generations.', hold: 4 },
            ],
        },
        {
            id: 'soviet-victory-convoy',
            title: 'Red World',
            subtitle: 'The armed convoy is beaten · Berlin is lost',
            icon: '🚩',
            color: '#B91C1C',
            linkedTimelineId: 'soviet-victory',
            priority: 9,
            requiresFlags: ['convoy:defeat'],
            epilogue: [
                { text: 'The burned-out convoy on the autobahn becomes a symbol of American weakness. The Western garrisons leave Berlin, and Communists win elections in Italy.', hold: 4.4 },
                { text: 'The Iron Curtain moves west, to the Rhine. The Soviet Union dominates Europe for two generations.', hold: 4 },
            ],
        },
        {
            id: 'coexistence',
            title: 'Coexistence',
            subtitle: 'Reykjavik ends the nuclear age',
            icon: '🕊️',
            color: '#0E7490',
            linkedTimelineId: 'peaceful-coexistence',
            priority: 8,
            requiresFlags: ['grand-bargain'],
            epilogue: [
                { text: 'By 1996 the last strategic warhead has been dismantled. The Soviet Union still changes, slowly and painfully, but without the fear that once hung over every crisis.', hold: 4.4 },
                { when: 'log-kept', text: 'In this story the log book of 26 September 1983 is complete. The commission found nothing to blame Petrov for, and nothing to thank him for either.', hold: 4.2 },
                { text: 'In 2001 an American and a Soviet cosmonaut step onto Mars together. Children born that year have never heard an air-raid siren.', hold: 4.2 },
            ],
        },
        {
            id: 'wall-falls', historical: true,
            title: 'The Wall Comes Down',
            subtitle: 'The Cold War ends without a war',
            icon: '🧱',
            color: '#047857',
            priority: 6,
            epilogue: [
                { text: 'Germany is reunited in 1990. A year later, the Soviet Union itself breaks up into fifteen countries. The Cold War ends with hardly a shot fired between the superpowers.', hold: 4.6 },
                { when: 'log-kept', text: 'In this story the log book of 26 September 1983 is complete. The commission found nothing to blame Petrov for, and nothing to thank him for either.', hold: 4.2 },
                { text: 'But it was not bloodless. Tens of millions died in wars fought by others in Korea, Vietnam, Afghanistan, Angola and elsewhere. And about twelve thousand nuclear warheads still exist today.', hold: 4.6 },
            ],
        },
    ],
};
