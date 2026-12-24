/* Cold War interactive episode: the Berlin Airlift (1948) → the Cuban Missile Crisis (1962)
   → Reykjavik (1986). The player advises the American president at each turning point. */
import type { BattleConfig, ExperienceScript } from '../types';

const US = { side: 'player' as const, color: '#566b48', accentColor: '#a9c48e', helmet: 'm1' as const };
const MARINES = { side: 'player' as const, color: '#4d6352', accentColor: '#9ec6a8', helmet: 'm1' as const };
const SOVIET = { side: 'enemy' as const, color: '#8a7f55', accentColor: '#c4473c', helmet: 'kepi' as const };
const CUBA = { side: 'enemy' as const, color: '#6c7148', accentColor: '#c0463a', helmet: 'kepi' as const };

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

    characters: {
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
                    id: 'candy',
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
                    next: 'airlift',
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
                { path: [[24, 7, 20], [19, 5.2, -6]], lookPath: [[8, 4, -40], [7, 5, -58]], duration: 12, fov: 52 },
                { path: [[-9, 4.6, -92], [-3, 6.2, -84]], lookPath: [[9, 5, -50], [11, 4.4, -44]], duration: 11, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Soviet tanks pull back. Stalin is not ready to fight America, which still has the only atomic bomb. The trucks roll into West Berlin, and the blockade collapses.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'But both sides have now fired on each other in the middle of Europe. The arms race starts faster, and the next crisis will be more dangerous.', hold: 4 },
            ],
        },

        'berlin-lost': {
            kind: 'cinematic',
            id: 'berlin-lost',
            environment: 'berlin-1948',
            next: 'ending',
            shots: [
                { path: [[-30, 20, 60], [-10, 14, 30]], lookPath: [[0, 6, -50], [0, 6, -56]], duration: 12, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Western garrisons leave Berlin. The whole city becomes the capital of a Soviet-run East Germany, and Stalin learns that pressure works.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Across Western Europe, people begin to wonder whether America will defend them either. Communist parties in France and Italy grow stronger every year.', hold: 4.2 },
            ],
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
                    id: 'chiefs',
                    position: [-8, 6, 2],
                    closeUp: { path: [[0, 9, 14]], lookPath: [[-8, 6, 0]], duration: 1 },
                    label: 'The Joint Chiefs',
                    icon: '🎖️',
                    title: '"Fry It"',
                    description: 'General Curtis LeMay, head of the Air Force, wants to bomb the sites and invade. He tells Kennedy that a blockade would be "almost as bad as the appeasement at Munich".',
                },
                {
                    id: 'president',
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
            next: 'ending',
            cast: [{ id: 'castro', position: [6, 0, -10], facing: -0.3, pose: 'command' }],
            shots: [
                { path: [[17, 5.6, 9], [11, 4.6, 0]], lookPath: [[-2, 15, -56], [2, 10, -40]], duration: 12, fov: 50 },
                { path: [[-27, 4.4, -28], [-24, 5, -38]], lookPath: [[-15, 15, -60], [-16, 23, -60]], duration: 11, fov: 54 },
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
            next: 'black-saturday',
            shots: [
                { path: [[-64, 13, 14], [-54, 10, 6]], lookPath: [[2, 5, -110], [8, 4, -120]], duration: 10, fov: 50 },
                { path: [[30, 5, 16], [24, 4, 6]], lookPath: [[6, 4, -40], [8, 4, -34]], duration: 9, fov: 50 },
                { path: [[34, 6, -2], [28, 5, -8]], lookPath: [[8, 5, -26], [8, 5, -25]], duration: 9, fov: 42 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On 24 October, Soviet freighters approach the quarantine line. American destroyers wait for them. In Washington, Secretary of State Dean Rusk whispers: "We\'re eyeball to eyeball, and I think the other fellow just blinked." The ships stop and turn back.', hold: 5 },
                { speaker: 'The Chronicle', text: 'But under the sea, things go wrong. American destroyers drop practice depth charges to force a Soviet submarine, B-59, to surface. Its crew cannot reach Moscow, and the captain believes the war has started.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'He orders the submarine\'s nuclear torpedo to be prepared. Launching it needs the agreement of three officers. One of them, Vasili Arkhipov, says no.', hold: 4.2 },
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
            cast: [{ id: 'castro', position: [6, 0, -10], facing: -0.3, pose: 'command' }],
            shots: [
                { path: [[20, 16, 30], [10, 10, 10]], lookPath: [[0, 8, -40], [4, 6, -14]], duration: 12, fov: 50 },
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
                { path: [[0, 40, 90], [0, 60, 140]], lookPath: [[0, 20, -80], [0, 30, -120]], duration: 12, fov: 55 },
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
            next: 'explore-reykjavik',
            cast: [{ id: 'khrushchev', position: [0, 0, -9], facing: 0, pose: 'idle' }],
            shots: [
                { path: [[10, 11, 20], [4, 9, 10]], lookPath: [[0, 7, -10], [0, 7, -9]], duration: 10, fov: 50 },
                { path: [[3, 9, 4], [2, 8.5, 1]], lookPath: [[0, 7, -9]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On Sunday 28 October, Moscow Radio reads out Khrushchev\'s answer: the missiles will be dismantled and sent home. The world has never been closer to nuclear war, and both leaders know it.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'They install a hotline between Washington and Moscow and ban nuclear tests in the atmosphere. But the arms race goes on. By the 1980s, the two sides have more than sixty thousand nuclear warheads.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'In 1983, a Soviet officer named Stanislav Petrov sees his screens report five American missiles on their way. He decides it is a false alarm, and he is right. In 1985, a new Soviet leader, Mikhail Gorbachev, says the madness has to stop.', hold: 4.8 },
            ],
        },

        // ── ACT III: Reykjavik, October 1986 ───────────────────────────────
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
                    id: 'press',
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
                    id: 'leaders',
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
            next: 'ending',
            shots: [
                { path: [[30, 18, 60], [10, 11, 24]], lookPath: [[0, 10, -50], [0, 8, -44]], duration: 13, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Reykjavik looks like a failure, but it is not. The trust built there leads a year later to the first treaty that destroys a whole class of nuclear missiles.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Gorbachev stops propping up the communist governments of Eastern Europe. On 9 November 1989, crowds in Berlin climb onto the Wall that has divided their city since 1961, and start to tear it down.', hold: 4.6 },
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
                { text: 'But it was not bloodless. Tens of millions died in wars fought by others in Korea, Vietnam, Afghanistan, Angola and elsewhere. And about twelve thousand nuclear warheads still exist today.', hold: 4.6 },
            ],
        },
    ],
};
