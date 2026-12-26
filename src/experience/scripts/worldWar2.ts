/* World War II interactive episode: Munich 1938 → six realities. The player
   leads the Allies. No Nazi symbols are shown; German forces appear only in
   field grey with the plain cross on their vehicles. */
import type { BattleConfig, Beat, CameraShot, ExperienceScript, Vec3 } from '../types';

/** Metres on the quays of Harwich and Scapa Flow, which stand above the water. */
const pier = (x: number, y: number, z: number): Vec3 => [x * 2.84, 8.5 + y * 2.84, z * 2.84];
const focus = (position: Vec3, target: Vec3): CameraShot => ({ path: [position, position], lookPath: [target], duration: 1 });

const CZECH_1938 = { side: 'player' as const, color: '#71835d', accentColor: '#bf543c', helmet: 'adrian' as const };
const BRITISH_DESERT = { side: 'player' as const, color: '#baa46f', accentColor: '#aa593d', helmet: 'brodie' as const };
const US_1944 = { side: 'player' as const, color: '#798452', accentColor: '#658193', helmet: 'm1' as const };
const GERMAN_GREY = { side: 'enemy' as const, color: '#48525b', accentColor: '#b0a18a', helmet: 'stahlhelm' as const };
const AFRIKA_KORPS = { side: 'enemy' as const, color: '#66727b', accentColor: '#ac9b83', helmet: 'stahlhelm' as const };

/**
 * The Czechoslovak border, October 1938, in the reality where Britain and France
 * refuse to sign at Munich. The Czechoslovak army holds its new concrete forts.
 */
const sudeten: BattleConfig = {
    id: 'sudeten',
    name: 'The Battle of the Border Forts',
    era: 'ww2',
    theme: 'colonial',
    objective:
        "1 October 1938. There was no deal at Munich, and the German army has crossed the border. Czechoslovakia has 1.25 million men under arms and a chain of new concrete forts in the mountains. Hold the line until France and Britain can strike from the west.",
    player: { ...CZECH_1938, name: 'Czechoslovak Army', infantry: 120, cavalry: 10, archers: 36, attack: 1.0, defense: 1.25 },
    enemy: { ...GERMAN_GREY, name: 'German Second and Tenth Armies', infantry: 150, cavalry: 16, archers: 30, attack: 1.15, defense: 1.0 },
    onVictory: 'explore-truce',
    onDefeat: 'czech-falls',
    events: [
        {
            id: 'luftwaffe',
            atTime: 9,
            title: 'Bombers Over the Mountains',
            prompt: "German bombers are hitting the roads behind your forts. The French army has mobilised on the Maginot Line, but it has not yet attacked.",
            options: [
                {
                    id: 'man-forts',
                    label: 'Into the Forts',
                    icon: '🛡',
                    description: 'Pull the men into the concrete and let the bombs fall on empty roads.',
                    effects: { strength: 3 },
                    mod: { defenseMult: 1.25 },
                },
                {
                    id: 'call-paris',
                    label: 'Call on Paris',
                    icon: '📞',
                    description: "Beg France to attack the half-built Siegfried Line now, while most of Germany's army is here in the east.",
                    effects: { diplomacy: 5 },
                    mod: { enemyAttackMult: 0.9 },
                },
            ],
        },
        {
            id: 'generals-plot',
            atTime: 28,
            title: "The Generals' Plot",
            prompt: "Rumours reach Prague that the chief of the German General Staff, Franz Halder, and other officers were ready to arrest Hitler if he dragged Germany into a war it could lose.",
            options: [
                {
                    id: 'counter-attack',
                    label: 'Counter-Attack',
                    icon: '⚔️',
                    description: 'Show the German generals that this war cannot be won. Send the tanks and the reserves forward.',
                    effects: { strength: 4 },
                    mod: { attackMult: 1.15, catapultBarrage: 10 },
                },
                {
                    id: 'broadcast',
                    label: 'Broadcast to Germany',
                    icon: '📻',
                    description: "Tell German soldiers by radio that Britain and France are now at war with them, and that their generals know it.",
                    effects: { diplomacy: 4 },
                    mod: { enemyAttackMult: 0.88 },
                },
            ],
        },
        {
            id: 'last-line',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'The Forts Are Surrounded',
            prompt: 'German pioneers with flamethrowers have reached the first bunkers. Behind you lies the open plain of Bohemia.',
            options: [
                {
                    id: 'hold-forts',
                    label: 'Fight from Every Bunker',
                    icon: '🧱',
                    description: 'Every fort fights on alone. They were built for exactly this.',
                    effects: { strength: 3 },
                    mod: { defenseMult: 1.3 },
                },
                {
                    id: 'moravia',
                    label: 'Fall Back to Moravia',
                    icon: '↩️',
                    description: 'Give up the mountains, save the army, and fight on the next ridge.',
                    mod: { moraleShift: 0.25 },
                },
            ],
        },
    ],
};

/** The Second Battle of El Alamein, 23 October – 4 November 1942. */
function alamein(): BattleConfig {
    return {
        id: 'alamein',
        name: 'The Second Battle of El Alamein',
        era: 'ww2',
        theme: 'colonial',
        objective:
            "23 October 1942, 9:40 in the evening. Rommel's army is dug in behind half a million mines, sixty kilometres from Alexandria. Break through the minefields and destroy the Panzer Army Africa before it can reach the Suez Canal.",
        player: { ...BRITISH_DESERT, name: 'British Eighth Army', infantry: 130, cavalry: 16, archers: 34, attack: 1.0, defense: 1.0 },
        enemy: { ...AFRIKA_KORPS, name: 'Panzer Army Africa', infantry: 125, cavalry: 14, archers: 34, attack: 1.05, defense: 1.3 },
        onVictory: 'alamein-won',
        onDefeat: 'alamein-lost',
        events: [
            {
                id: 'lightfoot',
                atTime: 6,
                title: 'Operation Lightfoot',
                prompt: 'Nearly nine hundred guns are lined up wheel to wheel. Behind them, the sappers are waiting to clear paths through the "Devil\'s Gardens", the German minefields.',
                options: [
                    {
                        id: 'barrage',
                        label: 'Open Fire',
                        icon: '💥',
                        description: 'The biggest British barrage since 1918 lights up the desert for twenty minutes.',
                        effects: { strength: 4 },
                        mod: { catapultBarrage: 16 },
                    },
                    {
                        id: 'sappers',
                        label: 'Sappers First',
                        icon: '🧭',
                        description: 'Let the engineers clear wide lanes with mine detectors before the tanks go in. Slower, but fewer tanks will be lost to mines.',
                        effects: { diplomacy: 2 },
                        mod: { defenseMult: 1.2, enemyAttackMult: 0.92 },
                    },
                ],
            },
            {
                id: 'rommel-returns',
                atTime: 26,
                title: 'Rommel Returns',
                prompt: 'Rommel was in an Austrian hospital when the battle began. He has flown back to Africa and is gathering his panzers for a counter-attack.',
                options: [
                    {
                        id: 'supercharge',
                        label: 'Operation Supercharge',
                        icon: '🛡️',
                        description: 'Throw the armoured divisions at one narrow point and smash through, whatever it costs.',
                        effects: { strength: 4 },
                        mod: { attackMult: 1.2, flankCavalry: 8 },
                    },
                    {
                        id: 'crumbling',
                        label: 'Keep Crumbling',
                        icon: '⛏',
                        description: "Montgomery's plan: wear down the Axis infantry bit by bit and let Rommel waste his tanks attacking you.",
                        mod: { defenseMult: 1.15, enemyAttackMult: 0.9 },
                    },
                ],
            },
            {
                id: 'no-retreat',
                whenMoraleBelow: { side: 'player', value: 0.5 },
                title: 'The Breakthrough Stalls',
                prompt: 'Burning tanks fill the lanes through the minefields. The armoured commanders want to pull back and wait.',
                options: [
                    {
                        id: 'monty-order',
                        label: '"No Withdrawal"',
                        icon: '🎖',
                        description: 'Montgomery has promised there will be no more retreats. The tanks go forward again.',
                        effects: { strength: 3 },
                        mod: { moraleShift: 0.3, attackMult: 1.05 },
                    },
                    {
                        id: 'desert-air-force',
                        label: 'Call the Desert Air Force',
                        icon: '✈️',
                        description: 'Send the bombers over the German anti-tank guns, wave after wave.',
                        mod: { catapultBarrage: 12 },
                    },
                ],
            },
        ],
    };
}

/**
 * Omaha Beach, 6 June 1944. The weather choice at Southwick and the outcome
 * at El Alamein both change how strong the German defence is.
 */
function omaha(weather: 'go' | 'delay', alameinWon: boolean): BattleConfig {
    const delayed = weather === 'delay';
    return {
        id: 'omaha',
        name: 'Omaha Beach',
        era: 'ww2',
        theme: 'colonial',
        objective: delayed
            ? alameinWon
                ? "The landing has come weeks late. Rommel has had time to bring a panzer division to the coast and lay thousands more mines. Get off the beach and up the bluffs, or the invasion fails."
                : "July 1944. With fewer landing craft after El Alamein, the Allies face a coast reinforced during the delay. Get off the beach and reach the bluffs."
            : alameinWon
                ? "6 June 1944, 6:30 in the morning. The sea is rough and the bombers missed the bunkers, but the Germans did not expect a landing in this weather. Get off the beach and up the bluffs before the tide comes in."
                : "6 June 1944, 6:30 in the morning. Rommel, who was never beaten in Africa, has turned this coast into a wall of mines, obstacles and bunkers. Get off the beach and up the bluffs before the tide comes in.",
        player: { ...US_1944, name: 'US 1st and 29th Infantry Divisions', infantry: 140, cavalry: 10, archers: 30, attack: alameinWon ? 1.0 : 0.95, defense: 1.0 },
        enemy: {
            ...GERMAN_GREY,
            name: delayed ? '352nd Division and 21st Panzer' : '352nd and 716th Infantry Divisions',
            // tuned per variant: a delay costs surprise, a lost desert war costs men and landing craft
            infantry: delayed ? (alameinWon ? 120 : 118) : alameinWon ? 112 : 110,
            cavalry: delayed ? 8 : alameinWon ? 0 : 6,
            archers: delayed || !alameinWon ? 40 : 44,
            attack: 1.05,
            defense: delayed ? 1.5 : alameinWon ? 1.45 : 1.4,
        },
        onVictory: 'liberation',
        onDefeat: 'dday-fails',
        events: [
            {
                id: 'dd-tanks',
                atTime: 6,
                title: 'The Swimming Tanks',
                prompt: 'Thirty-two Sherman tanks have canvas floatation screens so they can swim ashore from five kilometres out. The waves are a metre and a half high.',
                options: [
                    {
                        id: 'launch-at-sea',
                        label: 'Launch Them at Sea',
                        icon: '🌊',
                        description: 'Stick to the plan and launch them far out, out of range of the coastal guns.',
                        effects: { chaos: 4 },
                        mod: { moraleShift: -0.05 },
                    },
                    {
                        id: 'land-on-beach',
                        label: 'Carry Them to the Beach',
                        icon: '🛡️',
                        description: 'Keep the tanks on the landing craft and drop them straight onto the sand, under fire.',
                        effects: { strength: 3 },
                        mod: { flankCavalry: 6 },
                    },
                ],
            },
            {
                id: 'destroyers',
                atTime: 24,
                title: 'Destroyers Close In',
                prompt: "From the bridge of their ships, destroyer captains can see the infantry pinned on the sand. Their orders say not to come so close to the shore.",
                options: [
                    {
                        id: 'close-in',
                        label: 'Come In Close',
                        icon: '🚢',
                        description: 'Bring the destroyers within a kilometre of the beach, scraping the sandbanks, and shoot at the bunkers point-blank.',
                        effects: { strength: 4 },
                        mod: { catapultBarrage: 16 },
                    },
                    {
                        id: 'bangalore',
                        label: 'Blow the Wire',
                        icon: '🧨',
                        description: 'Engineers push Bangalore torpedoes under the wire, and small groups climb the bluffs between the strongpoints.',
                        effects: { chaos: 2 },
                        mod: { attackMult: 1.15 },
                    },
                ],
            },
            {
                id: 'pinned',
                whenMoraleBelow: { side: 'player', value: 0.5 },
                title: 'Pinned at the Shingle',
                prompt: 'Thousands of men are lying behind a low bank of stones, and the tide is rising behind them. Offshore, General Bradley is thinking about sending the next waves somewhere else.',
                options: [
                    {
                        id: 'get-off-beach',
                        label: '"Get Off This Beach!"',
                        icon: '🎖',
                        description: 'Colonel George Taylor: "Two kinds of people are staying on this beach: the dead and those who are going to die. Now let\'s get the hell out of here!"',
                        effects: { strength: 4 },
                        mod: { moraleShift: 0.3, attackMult: 1.1 },
                    },
                    {
                        id: 'dig-in',
                        label: 'Hold On and Wait',
                        icon: '⛏',
                        description: 'Dig in behind the shingle and wait for the next wave and the navy\'s guns.',
                        mod: { defenseMult: 1.25 },
                    },
                ],
            },
        ],
    };
}

/** Southwick House, 4–5 June 1944, built twice: once after a victory at El Alamein, once after a defeat. */
function southwick(alameinWon: boolean): Record<string, Beat> {
    const s = alameinWon ? '' : '-b';
    return {
        [`southwick-intro${s}`]: {
            kind: 'cinematic',
            id: `southwick-intro${s}`,
            environment: 'southwick-1944',
            next: `explore-southwick${s}`,
            shots: [
                { path: [[12, 9.2, 31], [5, 7.8, 24]], lookPath: [[0, 6.1, -18]], duration: 8, fov: 53 },
                { path: [[-21, 5.4, 22], [-15, 5, 19]], lookPath: [[11, 3.4, -8]], duration: 8, fov: 50 },
                { path: [[7.7, 5.3, 7], [6.9, 5.1, 4.8]], lookPath: [[1, 4.1, -12]], duration: 8, fov: 47 },
            ],
            narration: alameinWon
                ? [
                    { speaker: 'The Chronicle', text: 'Southwick House, near Portsmouth, 4 June 1944. More than six thousand ships and a hundred and fifty thousand men are waiting to cross the English Channel to Normandy.', hold: 4 },
                    { speaker: 'The Chronicle', text: 'After Midway and El Alamein, the Allies have the initiative everywhere. The Red Army is advancing in the east, and Rome is about to fall.', hold: 3.6 },
                    { speaker: 'The Chronicle', text: 'But a gale is blowing in the Channel, and the invasion has already been postponed once. General Dwight D. Eisenhower, Supreme Allied Commander, has to decide alone.', hold: 4 },
                ]
                : [
                    { speaker: 'The Chronicle', text: 'Southwick House, near Portsmouth, 4 June 1944. The Allied fleet waits off the coast for word from Eisenhower.', hold: 4 },
                    { speaker: 'The Chronicle', text: 'The war in Africa dragged on into 1943, and men and landing craft that should be here are still in the Mediterranean. Rommel, the hero of Egypt, now commands the defences of the French coast.', hold: 4 },
                    { speaker: 'The Chronicle', text: 'A gale is blowing in the Channel, and the invasion has already been postponed once. General Dwight D. Eisenhower, Supreme Allied Commander, has to decide alone.', hold: 4 },
                ],
        },
        [`explore-southwick${s}`]: {
            kind: 'explore',
            id: `explore-southwick${s}`,
            environment: 'southwick-1944',
            prompt: 'Southwick House, 4 June. Review the forecast or speak to Eisenhower.',
            camera: { position: [12, 10, 29], target: [0, 6, -23] },
            hotspots: [
                {
                    id: 'map-room', person: true,
                    position: [-11, 6.7, -25],
                    label: 'The Map Room',
                    icon: '🗺',
                    title: 'Group Captain Stagg',
                    description: 'The chief weather forecaster, a Scottish scientist named James Stagg, has spotted a gap in the storms. He thinks the wind will drop for about thirty-six hours on 6 June. The American forecasters disagree with him.',
                },
                {
                    id: 'fleet',
                    position: [5.8, 10, -29],
                    closeUp: { path: [[31, 39, 184]], lookPath: [[-16, 34, 232]], duration: 1 },
                    label: 'The Fleet',
                    icon: '🚢',
                    title: 'Operation Neptune',
                    description: 'Battleships, minesweepers, troop ships and thousands of landing craft. Some convoys have already sailed and had to be called back. Men have been sealed on board their ships for days, seasick and waiting.',
                },
                {
                    id: 'tides',
                    position: [14, 5.4, -25],
                    label: 'Tides and Moon',
                    icon: '🌙',
                    title: 'Only Three Days a Month',
                    description: 'The landing needs a low tide at dawn, to expose the beach obstacles, and a bright moon the night before for the paratroopers. That happens on 5, 6 and 7 June. The next chance is two weeks away.',
                },
                {
                    id: 'note',
                    position: [-12, 3, -15],
                    label: 'A Note in a Pocket',
                    icon: '✉️',
                    title: '"The Fault Is Mine Alone"',
                    description: 'Eisenhower has written a short message to read out if the landings fail: "If any blame or fault attaches to the attempt it is mine alone." He keeps it in his wallet.',
                    effects: { diplomacy: 2 },
                },
                {
                    id: 'ike', person: true,
                    position: [1, 6.2, -12],
                    closeUp: { path: [[6.9, 5.1, 6]], lookPath: [[1, 4.1, -12]], duration: 1 },
                    label: 'Eisenhower',
                    icon: '⭐',
                    title: 'The Supreme Commander',
                    description: alameinWon
                        ? "A small-town boy from Kansas who had never commanded troops in battle until 1942. His job is less to fight than to keep the British, the Americans, the Canadians and the Free French working together."
                        : "A small-town boy from Kansas who had never commanded troops in battle until 1942. The long fight in Africa has cost him men and landing craft. He knows the beaches will be harder than planned.",
                    advancesTo: `dday-choice${s}`,
                },
            ],
        },
        [`dday-choice${s}`]: {
            kind: 'choice',
            id: `dday-choice${s}`,
            environment: 'southwick-1944',
            title: 'Southwick House · 5 June, 4:15 a.m.',
            prompt: alameinWon
                ? 'Rain is lashing the windows. Stagg says the break in the weather will come. The commanders are silent, waiting for Eisenhower.'
                : 'The fleet is short of landing craft after the long war in Africa. Stagg expects a brief break in the storm. Can Eisenhower risk the crossing?',
            camera: { position: [4, 7.4, 12.6], target: [0.4, 0.8, -4.5] },
            options: [
                {
                    id: 'go', historical: true,
                    label: '"OK, We\'ll Go"',
                    icon: '✅',
                    description: 'Trust the forecast. The invasion sails tonight and lands on the morning of 6 June.',
                    effects: { strength: 6, chaos: 4 },
                    flags: ['go-june-6'],
                    next: `omaha-landing${s}`,
                },
                {
                    id: 'delay',
                    label: 'Wait for Better Weather',
                    icon: '⏳',
                    description: 'The risk is too great. Unload the men and wait for the next good tides in two weeks.',
                    effects: { diplomacy: 2, chaos: 6 },
                    flags: ['delayed'],
                    next: `storm${s}`,
                },
            ],
        },
        [`storm${s}`]: {
            kind: 'cinematic',
            id: `storm${s}`,
            environment: 'channel-1944',
            next: `omaha-delay${s}`,
            shots: [
                { path: [[17, 6.5, 30], [11, 7.6, 25]], lookPath: [[-9, 4.5, -26]], duration: 9, fov: 52 },
                { path: [[62, 13, 24], [50, 17, 16]], lookPath: [[-10, 9, -46]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On 19 June, the date of the next good tides, the worst Channel storm in forty years blows for four days. The invasion is postponed again, into July.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Some troops have been briefed and then kept waiting for weeks. German intelligence picks up hints of the plan, and Rommel moves a panzer division up to the Normandy coast.', hold: 4 },
            ],
        },
        [`omaha-landing${s}`]: {
            kind: 'cinematic',
            id: `omaha-landing${s}`,
            environment: 'normandy-1944',
            next: `ride-omaha${s}`,
            shots: [
                { path: [[-14, 4.2, 127], [-14, 5.6, 116]], lookPath: [[-23, 2.3, 101], [-22, 3, 94]], duration: 8, fov: 52 },
                { path: [[-8, 9, 72], [-8, 17, 57]], lookPath: [[2, 12, -54]], duration: 8, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: alameinWon
                    ? 'Normandy, 6 June 1944. Paratroopers have dropped inland in the night. At dawn the navy opens fire, and the landing craft head for five beaches: Utah, Omaha, Gold, Juno and Sword.'
                    : 'Normandy, dawn on 6 June 1944. Some landing craft are still in the Mediterranean after the long war in Africa. A smaller first wave heads for Omaha.', hold: 4 },
                { speaker: 'The Chronicle', text: 'At Omaha, the bombers have dropped their loads too far inland in the cloud. The bunkers on the bluffs are untouched, and German machine gunners are waiting.', hold: 4 },
            ],
        },
        [`ride-omaha${s}`]: {
            kind: 'ride', id: `ride-omaha${s}`, environment: 'normandy-1944', course: 'omaha', next: `omaha-go${s}`,
            place: { title: 'Off Omaha Beach', subtitle: '6 June 1944, before half past six' },
            prompt: 'You steer a landing craft with thirty men aboard. A and D turn the wheel, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.17, speaker: 'Young soldier', text: 'Is it far? I only want to stand on something that keeps still.' },
                { at: 0.36, speaker: 'Sergeant', text: 'Those are our battleships. Heads down, boys, and keep your rifles dry.' },
                { at: 0.53, speaker: 'Sergeant', text: 'The tide is carrying us east. Steer against it, coxswain.' },
                { at: 0.75, text: 'Steel and timber, half under water. Mines are tied to the posts.' },
                { at: 0.94, speaker: 'Sergeant', text: 'Sand! Stand by the ramp!' },
            ],
            arrivals: {
                early: {
                    flag: 'omaha-boat-early',
                    narration: [
                        { speaker: 'Sergeant', text: 'Ramp down! Go, and keep apart!' },
                        { speaker: 'The Chronicle', text: 'Thirty men wade towards the sand. You have to turn back at once, because the next thirty are already waiting at the ship.' },
                    ],
                },
                late: {
                    flag: 'omaha-boat-late',
                    narration: [
                        { speaker: 'Sergeant', text: 'This is not our stretch of beach. Never mind. Ramp down!' },
                        { speaker: 'The Chronicle', text: 'The tide has carried most of the boats too far east this morning. Hardly anyone on the sand stands where the plan had put him.' },
                    ],
                },
            },
        },
        [`omaha-go${s}`]: { kind: 'battle', id: `omaha-go${s}`, environment: 'normandy-1944', battle: omaha('go', alameinWon) },
        [`omaha-delay${s}`]: { kind: 'battle', id: `omaha-delay${s}`, environment: 'normandy-1944', battle: omaha('delay', alameinWon) },
    };
}

export const worldWar2Script: ExperienceScript = {
    chapterId: 'world-war-2',
    title: 'Their Finest Hour',
    era: 'Munich · 1938',
    startBeat: 'intro',
    initialStats: { chaos: 50, freedom: 40, diplomacy: 45, strength: 35 },
    defaultEnding: 'allied-victory',

    memories: [
        { when: 'omaha-boat-early', text: 'The coxswain made nine trips that day. He never found out how many of the first thirty came home.' },
        { when: 'omaha-boat-late', text: 'Years later, two men from the same landing craft met by chance at a railway station. What both of them remembered was how young the boy at the wheel had been.' },
        { when: 'raised-sandbags', text: 'The sandbags before Parliament rotted in their first winter and were filled again. One warden always claimed that the lowest row had been laid by a passer-by.' },
        { when: 'tea-for-number-88', text: 'The mug from Harwich turned up again, with a chipped rim. On the bottom somebody had scratched a number: 88.' },
        { when: 'soup-for-the-prisoner', text: 'A baker in Zwickau put caraway in his potato soup. When people asked him where he had learned that, he said: from an officer.' },
    ],

    characters: {
        churchill: {
            id: 'churchill', name: 'Winston Churchill', role: 'Member of Parliament, Prime Minister from May 1940',
            face: '/images/chapters/world-war-2/faces/winston-churchill.webp',
            outfit: 'homburg', skin: '#efc3a6', hair: '#c9b8a0', robe: '#1f2026', accent: '#2a3a6a', breeches: '#2a2a30',
        },
        rathbone: {
            id: 'rathbone', name: 'Eleanor Rathbone', role: 'Independent Member of Parliament', face: '',
            outfit: 'frock-coat', skin: '#e6c2aa', hair: '#c9c4ba', robe: '#25262c', accent: '#d9d4c8', breeches: '#25262c',
        },
        roosevelt: {
            id: 'roosevelt', name: 'Franklin D. Roosevelt', role: '32nd President of the United States',
            face: '/images/chapters/world-war-2/faces/franklin-d-roosevelt.webp',
            outfit: 'frock-coat', skin: '#e9c0a2', hair: '#9a948c', robe: '#2b3040', accent: '#3a3a44', breeches: '#2b3040',
        },
        eisenhower: {
            id: 'eisenhower', name: 'Dwight D. Eisenhower', role: 'Supreme Allied Commander in Europe',
            face: '/images/chapters/world-war-2/faces/dwight-d-eisenhower.webp',
            outfit: 'peaked-cap', skin: '#ecbf9e', hair: '#b8a68a', hat: '#6b6a48', robe: '#5f5d40', accent: '#4a3624', breeches: '#7a6e52',
        },
        montgomery: {
            id: 'montgomery', name: 'Bernard Montgomery', role: 'Commander of the British Eighth Army',
            face: '/images/chapters/world-war-2/faces/bernard-montgomery.webp',
            outfit: 'beret', skin: '#e6b898', hair: '#8a7a64', robe: '#a8946a', accent: '#b33a2a', breeches: '#8e7c56',
        },
        rommel: {
            id: 'rommel', name: 'Erwin Rommel', role: 'Commander of the Panzer Army Africa',
            face: '/images/chapters/world-war-2/faces/erwin-rommel.webp',
            outfit: 'peaked-cap', skin: '#e4b494', hair: '#6b5a48', hat: '#8a8466', robe: '#9a8c62', accent: '#3a3a36', breeches: '#8a7e5a',
        },
    },

    beats: {
        // ── ACT I: London, September 1938 ─────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'london-1940',
            next: 'explore-london',
            shots: [
                { path: [[6, 7.4, 47], [0, 6, 42.5]], lookPath: [[-13, 6.4, 24], [-12.5, 5.6, 26]], duration: 8, fov: 52 },
                { path: [[8, 12, 99], [14, 10, 87]], lookPath: [[12, 12, -27]], duration: 6, fov: 43 },
                { path: [[25, 5.6, 44], [28.6, 5, 41]], lookPath: [[34, 5.6, 24], [34, 5, 27]], duration: 8, fov: 48 },
                { path: [[9, 4.8, 14], [8, 4.6, 10]], lookPath: [[4, 4.35, -4]], duration: 8, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'London, September 1938. Families collect gas masks as Britain prepares for a war it is still trying to avoid.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Adolf Hitler, the dictator of Germany, demands the Sudetenland, the mountain border region of Czechoslovakia where three million German speakers live. He says it is his last territorial demand.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Prime Minister Neville Chamberlain is flying to Munich to meet Hitler, Mussolini and the French premier Daladier. The Czechoslovaks have not been invited to the meeting about their own country.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Winston Churchill, a backbench MP, warns that the next demand will follow soon enough. At Munich, will Britain and France give up the Sudetenland or stand with Czechoslovakia?', hold: 4.4 },
            ],
        },

        'explore-london': {
            kind: 'explore',
            id: 'explore-london',
            environment: 'london-1940',
            prompt: 'Look around Westminster. Speak to Churchill when you’re ready for Munich.',
            camera: { position: [36, 26, 115], target: [22, 19, -23] },
            deeds: [
                {
                    id: 'sandbag', at: [11.4, 1.21, 12], verb: 'Pick up a sandbag',
                    carry: { thing: 'sandbag', to: [9, 0.16, -8.6], verb: 'Add it to the wall' },
                    flag: 'raised-sandbags', name: 'Air-raid warden',
                    reply: 'Filled in Hyde Park this morning, where they are digging the trenches. If the bombers come, this door will hold a little longer than the rest.',
                },
            ],
            murmurs: [
                { id: 'somme', kind: 'suit-hat', at: [21.4, 0.16, 14.6], facing: -0.8, clip: 'wait', tint: '#4a4d55', line: 'I still have my helmet from the Somme. I hoped my boy would never ask for it.' },
                { id: 'masks', kind: 'coat-woman', at: [1.6, 0.16, 9], facing: 0.7, clip: 'wait', tint: '#6a4f58', line: 'We tried on our gas masks last night. They had none small enough for the baby.' },
            ],
            hotspots: [
                {
                    id: 'commons',
                    position: [-2, 25, -24],
                    label: 'Parliament',
                    icon: '🏛',
                    title: 'The House of Commons',
                    description: 'Most MPs, and most of the country, want peace at almost any price. They remember the trenches of 1914 to 1918, and they have been told that "the bomber will always get through" and could flatten London in days.',
                },
                {
                    id: 'big-ben',
                    position: [54, 46, -24],
                    look: [66, 49, -32],
                    label: 'Big Ben',
                    icon: '🕰',
                    title: 'Time Running Out',
                    description: 'Britain began to rearm only a few years ago. The first Spitfire fighters reached an RAF squadron in August 1938. Radar stations are still being built along the coast. Every year of peace means more aircraft.',
                    effects: { strength: 2 },
                },
                {
                    id: 'balloons',
                    position: [36, 7, -10],
                    label: 'Air-Raid Defences',
                    icon: '🎈',
                    title: 'Ready for the Bombers',
                    description: 'Barrage balloons on steel cables to stop low-flying bombers, anti-aircraft guns, sandbags, and thirty-eight million gas masks given out in a single week of crisis.',
                    effects: { chaos: 2 },
                },
                {
                    id: 'czechs',
                    position: [-12, 5, -10],
                    label: 'Czechoslovakia',
                    icon: '🇨🇿',
                    title: 'A Faraway Country',
                    description: 'Chamberlain called it "a quarrel in a faraway country between people of whom we know nothing". But Czechoslovakia is a democracy with a modern army of thirty-five divisions, the Škoda arms works, and a line of concrete forts along its mountain border, all inside the Sudetenland.',
                    effects: { diplomacy: 2 },
                },
                {
                    id: 'churchill', person: 'churchill',
                    position: [4, 6.45, -4],
                    label: 'Churchill',
                    icon: '🎩',
                    title: 'The Voice in the Wilderness',
                    description: 'Churchill is sixty-three and out of office. He is said to have summed up Munich in one line: "You were given the choice between war and dishonour. You chose dishonour, and you will have war." He wants Britain and France to stand by the Czechs now.',
                    advancesTo: 'munich-choice',
                },
            ],
        },

        'munich-choice': {
            kind: 'choice',
            id: 'munich-choice',
            environment: 'london-1940',
            title: 'The Munich Agreement · 29 September 1938',
            prompt: 'Hitler will take the Sudetenland on 1 October, with or without an agreement. Britain and France must decide whether to sign it.',
            camera: { position: [12, 5.3, 16], target: [4, 3.6, -5] },
            options: [
                {
                    id: 'appease', historical: true,
                    label: 'Sign at Munich',
                    icon: '📜',
                    description: 'Give Hitler the Sudetenland in return for his promise of peace. Britain gets another year to build fighters and radar.',
                    effects: { diplomacy: 6, chaos: -4, strength: 4 },
                    flags: ['appeased'],
                    next: 'peace-for-our-time',
                },
                {
                    id: 'resist',
                    label: 'Stand by Czechoslovakia',
                    icon: '🦁',
                    description: 'Refuse to sign. If Germany attacks, Britain and France go to war, now, alongside the Czechoslovak army and its forts.',
                    effects: { freedom: 8, chaos: 10, strength: 2 },
                    flags: ['resisted'],
                    next: 'sudeten-intro',
                },
            ],
        },

        // ── Branch: war in 1938 ───────────────────────────────────────────
        'sudeten-intro': {
            kind: 'cinematic',
            id: 'sudeten-intro',
            environment: 'sudeten-1938',
            next: 'sudeten-battle',
            shots: [
                { path: [[-43, 5.4, 57], [-37, 5, 59.5]], lookPath: [[-10, 5, 73], [-6, 5.4, 74]], duration: 8, fov: 50 },
                { path: [[17, 6, 50], [26, 13, 34], [30, 27, 8]], lookPath: [[0, 5, 78], [0, 4, 70]], duration: 9, fov: 52 },
                { path: [[47, 11.5, 97], [42, 9.4, 90]], lookPath: [[10, 3, 30], [6, 3, 24]], duration: 8, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Chamberlain flies home with no agreement. Britain and France mobilise. On 1 October 1938, German troops cross the Czechoslovak border anyway.', hold: 4 },
                { speaker: 'The Chronicle', text: 'In the forest, German troops encounter a line of concrete forts. The Czechoslovak army is dug in. Its allies have yet to attack from the west.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'In Berlin, a group of generals has secretly agreed that if Hitler starts a war he cannot win, they will arrest him. Now the Czechoslovaks must hold.', hold: 4 },
            ],
        },
        'sudeten-battle': { kind: 'battle', id: 'sudeten-battle', environment: 'sudeten-1938', battle: sudeten },
        // ── Three weeks in the forts: two quiet nights ───────────────────
        'explore-truce': {
            kind: 'explore',
            id: 'explore-truce',
            environment: 'sudeten-1938',
            place: { title: 'The Border Forts, Bohemia', subtitle: '23 October 1938, before dawn' },
            prompt: 'You are a Czech lieutenant, and you speak German. After three weeks of fighting a major has come through the wire with a white towel. Look around, then hear him.',
            camera: { position: [26, 11, 44], target: [2, 3, 74] },
            deeds: [
                {
                    id: 'soup', at: [-14.2, 1.5, 61], verb: 'Take the soup',
                    carry: { thing: 'flask', to: [8, 0.1, 62.4], verb: 'Give it to the prisoner' },
                    flag: 'soup-for-the-prisoner', name: 'The prisoner',
                    reply: 'Soup, with meat in it! We have had none since Dresden. You know, you are the first Czech I have ever talked to. I had expected something else.',
                },
            ],
            murmurs: [
                { id: 'corporal', kind: 'adrian', at: [-1.4, 0.1, 66.4], facing: 0.4, clip: 'wait', tint: '#6f7b52', line: 'Three weeks, Lieutenant. In the newspapers they gave us three days.' },
                { id: 'gunner', kind: 'adrian', at: [20.4, 0.1, 61.6], facing: 2.6, clip: 'look', tint: '#67734c', line: 'It is so quiet that I can hear the brook. I had forgotten that there was a brook.' },
            ],
            hotspots: [
                {
                    id: 'prisoner', person: true, position: [9.4, 3.2, 64], closeUp: focus([4.6, 4, 58], [9.4, 1.6, 64]),
                    label: 'The Prisoner', icon: '🧣', title: 'Nineteen, from Zwickau',
                    description: '"They told us you would throw flowers," he says. He has a hole in his boot and a letter that he wants posted. He asks if you will shoot him now or in the morning.',
                },
                {
                    id: 'fort', position: [-3, 4.4, 70], closeUp: focus([-7, 4, 66], [0, 4, 80]),
                    label: 'The Blockhouse', icon: '🧱', title: 'Marks in Chalk',
                    description: 'Outside, the concrete is pitted by three weeks of shells. Inside there are marks in chalk by the door: one for each day, and next to them, smaller, one for each man.',
                    effects: { strength: 2 },
                },
                {
                    id: 'telephone', person: true, position: [15.6, 2.6, 60.4], closeUp: focus([10, 4, 55], [15.6, 1.4, 60.4]),
                    label: 'The Field Telephone', icon: '☎️', title: 'Prague on the Line',
                    description: 'Headquarters has set the counter-attack for six. The French are in the Saarland. For the first time the men over there are short of everything: petrol, shells, sleep.',
                },
                {
                    id: 'major', person: true, position: [0.4, 3.6, 56.4], closeUp: focus([5.4, 4, 62], [0.4, 2, 56]),
                    label: 'The Major with the Towel', icon: '🏳️', title: 'Forty-Eight Hours',
                    description: '"There are officers in Berlin who will arrest him," he says. "General Halder has the order in his desk. But if you attack at six, every regiment they need will be on its way here. Give us two quiet nights."',
                    advancesTo: 'truce-choice',
                },
            ],
        },
        'truce-choice': {
            kind: 'choice',
            id: 'truce-choice',
            environment: 'sudeten-1938',
            title: 'The Forts · Two Quiet Nights',
            prompt: 'It could be the end of Hitler. It could be a trick to bring up guns. The attack is set for six o\'clock.',
            camera: { position: [7.4, 4.6, 65.4], target: [0.2, 2.4, 55.6] },
            options: [
                {
                    id: 'hold-fire', label: '"Nobody Fires Until Tuesday."', icon: '🤫',
                    description: 'Tell Prague what you have heard, put your name under it and keep the guns quiet for two nights. If he is lying, the forts will pay for it.',
                    effects: { diplomacy: 8, chaos: -6 }, flags: ['held-fire'], next: 'hitler-falls',
                },
                {
                    id: 'strike-on', label: '"We Attack at Six."', icon: '⚔️',
                    description: 'Use the one good hour that this war has given you. The major goes down to the cellar with the other prisoners.',
                    effects: { strength: 6, chaos: 8 }, flags: ['struck-on'], next: 'czech-falls',
                },
            ],
        },
        'hitler-falls': {
            kind: 'cinematic',
            id: 'hitler-falls',
            environment: 'sudeten-1938',
            next: 'terms-choice',
            shots: [
                { path: [[-40, 5.4, 56], [-34, 7, 50]], lookPath: [[-14, 4.6, 70], [-8, 5, 74]], duration: 8, fov: 50 },
                { path: [[-27, 4.5, -81], [-26, 4.0, -83.8]], lookPath: [[-30, 1.7, -86.8]], duration: 8, fov: 43 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The border forts hold for three weeks. French divisions push into the Saarland, and the Royal Navy blockades Germany\'s ports. The war Hitler promised would be short is going badly.', hold: 4 },
                { speaker: 'The Chronicle', text: 'In November, General Halder and his fellow officers act. Hitler is arrested in the Reich Chancellery, and the new military government asks for an armistice.', hold: 4 },
            ],
        },
        'terms-choice': {
            kind: 'choice',
            id: 'terms-choice',
            environment: 'sudeten-1938',
            title: 'Armistice · Who Signs for Germany?',
            prompt: 'Hitler is in a cell. The generals want to keep two things: the army, and the government. The Czech delegate asks you, because you have looked these men in the eye.',
            camera: { position: [-24.9, 5.5, -83], target: [-31.4, 2.3, -95] },
            options: [
                {
                    id: 'free-vote', label: '"First, They Vote Again."', icon: '🗳️',
                    description: 'No peace until the prisons are open and every banned party is back on the ballot paper. The generals may get up from the table, and then the war goes on.',
                    effects: { freedom: 12, chaos: 4 }, flags: ['free-vote'], next: 'first-ballot',
                },
                {
                    id: 'army-state', label: '"Let the Generals Govern."', icon: '🎖',
                    description: 'Sign tonight, and nobody dies tomorrow. The officers who built Hitler\'s army keep it, and promise to behave.',
                    effects: { strength: 6, freedom: -8, chaos: -4 }, flags: ['army-state'], next: 'generals-sign',
                },
            ],
        },
        'first-ballot': {
            kind: 'cinematic',
            id: 'first-ballot',
            environment: 'sudeten-1938',
            next: 'ending',
            shots: [
                { path: [[-30.2, 4.9, -84.4], [-31, 4.7, -85.2]], lookPath: [[-35.6, 3.1, -92.4]], fov: 44, duration: 8 },
                { path: [[-34, 5, 58], [-29, 5.4, 55]], lookPath: [[-14, 3.6, 68], [-10, 4, 72]], fov: 48, duration: 8 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The generals get up from the table twice. The third time they stay seated. An old Social Democrat is brought from a camp to read the paper, and he reads every line.', hold: 4 },
                { speaker: 'The Chronicle', text: 'In the forts the men hear it on the field telephone. The boy from Zwickau asks what one does with a ballot paper. He has never held one.', hold: 3.8 },
            ],
        },
        'generals-sign': {
            kind: 'cinematic',
            id: 'generals-sign',
            environment: 'sudeten-1938',
            next: 'ending',
            shots: [
                { path: [[-27, 5, -84.2], [-27.8, 4.8, -85]], lookPath: [[-30.6, 3, -97]], fov: 40, duration: 8 },
                { path: [[22, 5, 58], [18, 5.4, 55]], lookPath: [[8, 3.4, 70]], fov: 48, duration: 8 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'It takes eleven minutes. They use their own pens. One of them asks whether the army may keep its new tanks, and somebody says: we shall see.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'The guns are silent before supper. On the other side of the wire men are singing too. It could be the same song.', hold: 3.6 },
            ],
        },
        'czech-falls': {
            kind: 'cinematic',
            id: 'czech-falls',
            environment: 'sudeten-1938',
            next: 'cabinet-1940',
            shots: [
                { path: [[-33, 6, 45], [-27, 7, 48]], lookPath: [[-8, 6, 76]], duration: 8, fov: 52 },
                { path: [[25, 9.5, 36], [17, 10.5, 34]], lookPath: [[0, 4.4, 62], [-6, 5, 66]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The forts are outflanked and Czechoslovakia falls by the end of the year. The French attack in the west stops at the first German fortifications. The generals\' plot never happens.', hold: 4 },
                { speaker: 'The Chronicle', text: 'The war drags on. Poland is overrun in 1939. In May 1940 the German army bursts through the Ardennes, Chamberlain resigns, and Winston Churchill becomes Prime Minister. Six weeks later France has collapsed, and the British army is trapped at Dunkirk.', hold: 4.2 },
            ],
        },

        // ── Branch: appeasement ──────────────────────────────────────────
        'peace-for-our-time': {
            kind: 'cinematic',
            id: 'peace-for-our-time',
            environment: 'london-1940',
            next: 'cabinet-1940',
            shots: [
                { path: [[14, 9.4, 46], [9.6, 7.6, 38]], lookPath: [[2, 7.6, 16], [3.4, 6, 20]], duration: 9, fov: 47 },
                { path: [[40, 5.6, 42], [37, 5, 39.6]], lookPath: [[31, 5.2, 27], [32, 4.6, 29]], duration: 8, fov: 48 },
                { path: [[11, 5.8, 15], [8, 4.7, 11]], lookPath: [[4, 4.35, -4]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Chamberlain lands at Heston airfield waving a piece of paper signed by Hitler. That evening he tells cheering crowds that he has brought "peace for our time".', hold: 4 },
                { speaker: 'The Chronicle', text: 'Six months later, German troops march into Prague. In September 1939 they invade Poland, and Britain and France declare war.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'In May 1940 the German army bursts through the Ardennes. On 10 May, the day the attack began, Winston Churchill became Prime Minister. Six weeks later France has collapsed, and the British army is trapped at Dunkirk.', hold: 4.2 },
            ],
        },

        // ── ACT II: May 1940 ─────────────────────────────────────────────
        'cabinet-1940': {
            kind: 'choice',
            id: 'cabinet-1940',
            environment: 'london-1940',
            title: 'The War Cabinet · 28 May 1940',
            prompt: 'The Foreign Secretary, Lord Halifax, wants to ask Mussolini to find out what peace terms Hitler would offer. Most of the army is trapped on the beaches of Dunkirk. Churchill must answer him.',
            camera: { position: [4, 7.4, 12.4], target: [0.4, 0.6, -4] },
            options: [
                {
                    id: 'negotiate',
                    label: 'Ask for Terms',
                    icon: '🕊',
                    description: 'Save the army and the Empire while there is still something to save. Hitler has hinted he would leave Britain alone.',
                    effects: { diplomacy: 6, freedom: -12, chaos: -6 },
                    flags: ['negotiated-1940'],
                    next: 'halifax-peace',
                },
                {
                    id: 'fight-on', historical: true,
                    label: '"We Shall Never Surrender"',
                    icon: '✌️',
                    description: '"If this long island story of ours is to end at last, let it end only when each one of us lies choking in his own blood upon the ground." Britain fights on alone.',
                    effects: { freedom: 8, strength: 6, chaos: 6 },
                    flags: ['fought-on'],
                    next: 'battle-of-britain',
                },
            ],
        },
        'halifax-peace': {
            kind: 'cinematic',
            id: 'halifax-peace',
            environment: 'london-1940',
            next: 'explore-harwich',
            shots: [
                { path: [[5, 5, 11], [4.2, 4.4, 9]], lookPath: [[-0.9, 3.7, -3.5]], duration: 8, fov: 46 },
                { path: [[4.9, 7.7, 7.8], [3.6, 6.5, 6.4]], lookPath: [[0, 2.7, 0]], duration: 8, fov: 43 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Churchill is outvoted and resigns. Lord Halifax becomes Prime Minister and signs a peace that leaves Britain its fleet and its empire, and leaves the continent to Hitler.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'The United States, with no ally left in Europe, stays out of the war in the west. Germany turns all its strength east, against the Soviet Union.', hold: 4 },
            ],
        },
        // ── The peace of 1940: the list, then the fleet ──────────────────
        'explore-harwich': {
            kind: 'explore',
            id: 'explore-harwich',
            environment: 'harwich-1940',
            place: { title: 'Harwich, Parkeston Quay', subtitle: '21 July 1940' },
            prompt: 'You are a clerk of the Aliens Department. The peace with Germany has a clause about "named persons", and the names are on your table. Look around the quay first.',
            camera: { position: pier(10, 7, 23), target: pier(0, 1, -4) },
            walk: { player: 'witness', start: pier(0, 0.02, 17.4), facing: Math.PI, bounds: [-35, 53, -13.6, 57], blocks: [
                [15.4, 4, 3.4], [25, 26.1, 3.6], [2.8, -12.8, 2.6], [48.4, 46.6, 9.6], [49.4, -3, 5.6], [-11.4, 6.8, 0.9], [17, 19.3, 0.9], [56.8, 11.4, 0.9],
                ...[-1.9, 4.1, 10.1, 16.1, 22.1, 28.1].map((z): [number, number, number] => [-31, z * 2.84, 0.8]),
            ] },
            cast: [{ id: 'rathbone', position: pier(-1.2, 0, 4.6), facing: 0.3, pose: 'idle' }],
            deeds: [
                {
                    id: 'tea', at: pier(8.6, 0.95, 9.4), verb: 'Take a mug of tea',
                    carry: { thing: 'mug', to: pier(-8.8, 0, 4.6), verb: 'Give it to the boy' },
                    flag: 'tea-for-number-88', name: 'The boy with number 88',
                    reply: 'Thank you, miss. Is it true that we go home now? My mother does not write any more. I would like better to stay here.',
                },
            ],
            murmurs: [
                { id: 'constable', kind: 'police', at: pier(5.4, 0, 11.6), facing: -0.4, clip: 'wait', tint: '#3c4452', line: 'I stood at this gate when they came, in thirty-eight. I carried some of them. Nobody told me I would be standing here again.' },
                { id: 'professor', kind: 'suit-elder', at: pier(-5.8, 0, 7.4), facing: 0.9, clip: 'look', tint: '#4d4a46', line: 'I taught chemistry in Leipzig for thirty years. Now I am a clause.' },
            ],
            hotspots: [
                {
                    id: 'children', position: pier(-10.2, 1.2, 6), closeUp: focus(pier(-6.4, 1.8, 8.6), pier(-10.6, 0.7, 5.4)),
                    label: 'The Bench by the Shed', icon: '🧳', title: 'Numbers on a String',
                    description: 'Ten thousand children came to Britain in nine months, most of them over this quay, each with one case and a number on a string. This week some foster parents had a letter from London, and have brought them back.',
                    effects: { freedom: -2 },
                },
                {
                    id: 'rathbone', position: pier(-1.2, 1.6, 4.6), closeUp: focus(pier(0.6, 1.7, 7.2), pier(-1.2, 1.4, 4.6)),
                    label: 'Eleanor Rathbone, MP', icon: '👒', title: 'The Member for the Refugees', speaker: 'rathbone',
                    description: 'Do not say "procedure" to me, young woman. I asked in the House what happens to a child on that list, and the Minister looked at his papers. He knows. So do you, or you would have slept last night.',
                },
                {
                    id: 'captain', position: pier(6.9, 1.7, -3.6), closeUp: focus(pier(3.6, 1.8, -0.6), pier(7.4, 1.3, -3.8)),
                    label: 'The Dutch Mate', icon: '⚓', title: 'Steam by Evening',
                    description: 'The freighter has no home port since May. She has coal for Canada, an empty hold and no papers for passengers. "The captain counts crates," says the mate. "He does not count heads. We sail with the tide, at nine."',
                },
                {
                    id: 'list', position: pier(5.4, 1.2, 1.4), closeUp: focus(pier(3.4, 1.9, 4.2), pier(5.4, 0.8, 1.4)),
                    label: 'Your Table', icon: '📄', title: 'Four Hundred and Twelve Names',
                    description: 'Typed in triplicate. Professors, trade union men, two rabbis, a cabaret singer. Number 88 is nine years old. France had to sign the same clause in June. The German commission\'s car is due at six.',
                    advancesTo: 'list-choice',
                },
            ],
        },
        'list-choice': {
            kind: 'choice',
            id: 'list-choice',
            environment: 'harwich-1940',
            title: 'Harwich · The Clause About Named Persons',
            prompt: 'The commission\'s car is at the dock gate. What happens to the list?',
            camera: { position: pier(8.8, 2.4, 6.4), target: pier(1.6, 1, -2.4) },
            options: [
                {
                    id: 'hand-list', label: '"It Is the Law Now."', icon: '📋',
                    description: 'Give the commission its copy. If Britain breaks the peace in the first month, the bombers are an hour away.',
                    effects: { freedom: -14, diplomacy: 3 }, flags: ['handed-list'], next: 'list-handed-over',
                },
                {
                    id: 'lose-list', label: '"What List?"', icon: '🔥',
                    description: 'Put the names in the fire and the people in the hold. It will cost you your post, and perhaps your freedom.',
                    effects: { freedom: 10, chaos: 6, diplomacy: -5 }, flags: ['lost-list'], next: 'list-lost',
                },
            ],
        },
        'list-handed-over': {
            kind: 'cinematic',
            id: 'list-handed-over',
            environment: 'harwich-1940',
            next: 'fleet-choice',
            shots: [
                { path: [pier(-5.4, 2, 9.8), pier(-4.6, 1.9, 9.4)], lookPath: [pier(2.4, 1.2, 4.6)], fov: 46, duration: 8 },
                { path: [pier(-6, 1.3, 8.4), pier(-6.6, 1.1, 7.8)], lookPath: [pier(-9.8, 0.5, 4.8)], fov: 42, duration: 8 },
                { path: [pier(-9.7, 1.5, 3.3), pier(-9.5, 1.45, 3.6)], lookPath: [pier(-8.3, 1.05, 6.6)], fov: 46, duration: 8 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The names are read out beside a lorry. It takes fifty minutes. Some people answer in English, to show how well they have learned it.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'By ten the quay is empty. Whatever was too heavy to carry has stayed on the stones.', hold: 3.6 },
                { speaker: 'Eleanor Rathbone', text: 'Four hundred and twelve, Mr Speaker. I ask the House to write that number down. One day somebody will ask us what we knew.', hold: 3.8 },
            ],
        },
        'list-lost': {
            kind: 'cinematic',
            id: 'list-lost',
            environment: 'harwich-1940',
            next: 'fleet-choice',
            shots: [
                { path: [pier(-2.6, 2, 3.6), pier(-2.2, 1.9, 2.7)], lookPath: [pier(1.4, 1.5, -4)], fov: 48, duration: 8 },
                { path: [pier(-1.6, 1.9, 1), pier(-1.2, 1.8, 0.2)], lookPath: [pier(4.6, 1.6, -30)], fov: 40, duration: 8 },
                { path: [pier(-3.7, 1.6, 1.4), pier(-3.4, 1.55, 1.5)], lookPath: [pier(-0.8, 1.2, 2.6)], fov: 42, duration: 8 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Nobody runs. The constable at the gangway studies the tide table. "Mind the step," he says, four hundred and twelve times.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'The freighter goes out without lights. Eleanor Rathbone stays on the edge of the quay until there is nothing left to see.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'A clerk, a fire, and a constable who prefers to look at the cranes. In the report it says: list spoiled by rain.', hold: 3.8 },
            ],
        },
        'fleet-choice': {
            kind: 'choice',
            id: 'fleet-choice',
            environment: 'scapa-1941',
            place: { title: 'Scapa Flow, Orkney', subtitle: '24 May 1941' },
            title: 'Scapa Flow · The Last Fleet',
            prompt: 'After a year of peace, Berlin wants the Home Fleet disarmed under German inspectors within ten days. The government in London says yes. Admiral Tovey has asked his captains to the pier.',
            camera: { position: pier(4.6, 2.6, 3.6), target: pier(-2.4, 1.6, -4.6) },
            options: [
                {
                    id: 'sail-west', label: '"Signal: Follow Me."', icon: '⚓',
                    description: 'Take the fleet to Canada without orders. It is mutiny, and the families ashore will pay for it. But Hitler will never have these ships.',
                    effects: { strength: 10, freedom: 8, chaos: 8 }, flags: ['fleet-sailed'], next: 'fleet-sails',
                },
                {
                    id: 'lie-at-anchor', label: '"We Obey Parliament."', icon: '📜',
                    description: 'Stay at the buoys and let the inspectors aboard. In this same bay the German fleet sank itself in 1919 rather than be handed over.',
                    effects: { diplomacy: 4, strength: -12, freedom: -6 }, flags: ['fleet-stayed'], next: 'fleet-stays',
                },
            ],
        },
        'fleet-sails': {
            kind: 'cinematic',
            id: 'fleet-sails',
            environment: 'scapa-1941',
            next: 'ending',
            shots: [
                { path: [pier(8.4, 3.2, 3.6), pier(7.2, 3, 2.6)], lookPath: [pier(-4, 2.4, -14)], fov: 46, duration: 8 },
                { path: [pier(30, 9, -60), pier(24, 8, -74)], lookPath: [pier(-60, 8, -260)], fov: 44, duration: 9 },
                { path: [pier(-3.2, 3.2, 8.6), pier(-2.2, 3, 7.8)], lookPath: [pier(8, 0.5, -7)], fov: 50, duration: 9 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At four in the morning one lamp blinks from the flagship: follow me. On the pier the men who stay behind take off their caps, and then somebody starts to cheer.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'For six days nobody ashore knows where the Home Fleet is. Berlin threatens, London begs. The wireless rooms hear all of it and answer nothing.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Halifax, Nova Scotia. The whole town is on the quay. In Washington, Roosevelt reads the signal twice, and asks which dockyards on the east coast have room.', hold: 4 },
            ],
        },
        'fleet-stays': {
            kind: 'cinematic',
            id: 'fleet-stays',
            environment: 'scapa-1941',
            next: 'ending',
            shots: [
                { path: [pier(4.6, 1.9, 8.4), pier(4.2, 1.8, 9)], lookPath: [pier(-0.6, 1.2, 0)], fov: 44, duration: 8 },
                { path: [pier(4.4, 1.75, -5.7), pier(4, 1.7, -5.5)], lookPath: [pier(-0.6, 1.2, -1.6)], fov: 42, duration: 8 },
                { path: [pier(7.6, 2.4, -1.6), pier(6.8, 2.2, -2)], lookPath: [pier(2.4, -0.8, -8.6)], fov: 46, duration: 9 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'They pay the crews off on a Tuesday. The men come down the pier with their kitbags, and no band plays.', hold: 3.4 },
                { speaker: 'The Chronicle', text: 'The inspectors are polite men in raincoats. They count shells. They open every drawer in the code room, and find that somebody has swept it very clean.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'That night a herring boat goes out without nets: nineteen men, one sextant and a crate of signal books. They steer north-west by the stars.', hold: 3.8 },
            ],
        },

        'battle-of-britain': {
            kind: 'choice',
            id: 'battle-of-britain',
            environment: 'london-1940',
            title: 'The Battle of Britain · August 1940',
            prompt: 'The Luftwaffe is bombing the RAF\'s airfields and radar stations every day to clear the sky for an invasion. Fighter Command is losing pilots faster than it can train them.',
            camera: { position: [3, 7.8, 12.4], target: [0, 2.2, -8] },
            options: [
                {
                    id: 'radar-defense',
                    label: 'Trust the Dowding System',
                    icon: '📡',
                    description: 'Radar, observers and a control room in a bunker guide each squadron to the raiders. Spend every fighter on defending the airfields.',
                    effects: { strength: 6, chaos: -2 },
                    flags: ['radar'],
                    next: 'the-few',
                },
                {
                    id: 'vengeance',
                    label: 'Bomb Berlin',
                    icon: '💣',
                    description: 'Send Bomber Command to hit the German capital. It will do little damage, but it will make Hitler furious.',
                    effects: { chaos: 8, strength: 2 },
                    flags: ['bombed-berlin'],
                    next: 'the-blitz',
                },
            ],
        },
        'the-few': {
            kind: 'cinematic',
            id: 'the-few',
            environment: 'london-1940',
            next: 'pearl-harbor',
            shots: [
                { path: [[20, 16, 22], [7, 18, 12]], lookPath: [[1, 25, -42], [9, 31, -47]], duration: 8, fov: 60 },
                { path: [[8, 4.6, 13], [7.8, 4.8, 10]], lookPath: [[4, 4.1, -4]], duration: 8, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Radar sees every raid forming over France. The fighters meet the bombers again and again, and the Luftwaffe loses almost two aircraft for every one the RAF loses.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Churchill tells the Commons: "Never in the field of human conflict was so much owed by so many to so few." In September, Hitler quietly postpones the invasion of Britain.', hold: 4.2 },
            ],
        },
        'the-blitz': {
            kind: 'cinematic',
            id: 'the-blitz',
            environment: 'london-1940',
            next: 'pearl-harbor',
            shots: [
                { path: [[-2, 13, 62], [2, 11, 47]], lookPath: [[8, 14, -17]], duration: 8, fov: 59 },
                { path: [[-3, 4.9, 36], [-5, 3.7, 31]], lookPath: [[-12, 2.2, 20]], duration: 8, fov: 51 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'After the RAF raids Berlin, the Luftwaffe shifts its attacks to London. On 7 September, bombers set the city’s docks ablaze. The raids spread to other British cities.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'But the battered RAF airfields get the rest they need. The fighters recover, the invasion never comes, and Londoners sleep in the Underground and carry on.', hold: 4 },
            ],
        },

        // ── ACT III: the Pacific ─────────────────────────────────────────
        'pearl-harbor': {
            kind: 'cinematic',
            id: 'pearl-harbor',
            environment: 'london-1940',
            next: 'explore-midway',
            shots: [
                { path: [[2, 13, 46], [2, 12, 36]], lookPath: [[0, 23, -81]], duration: 8, fov: 50 },
                { path: [[5.3, 5.4, -25], [3.7, 5.1, -28]], lookPath: [[0, 4.2, -41]], duration: 8, fov: 46 },
                { path: [[-4.2, 5, -23], [-2.8, 5.3, -27]], lookPath: [[1, 4.2, -42]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Sunday 7 December 1941. Japanese carrier planes attack the US Pacific Fleet at Pearl Harbor in Hawaii. Eight battleships are sunk or damaged and more than two thousand Americans are killed.', hold: 4.2 },
                { speaker: 'Franklin D. Roosevelt', text: '"Yesterday, December 7, 1941, a date which will live in infamy, the United States of America was suddenly and deliberately attacked."', hold: 4 },
                { speaker: 'The Chronicle', text: 'Four days later, Hitler declares war on the United States too. But the American aircraft carriers were at sea that morning, and every one of them survived.', hold: 4 },
            ],
        },
        'explore-midway': {
            kind: 'explore',
            id: 'explore-midway',
            environment: 'midway-1942',
            prompt: 'June 1942. Explore the carrier deck, then open the report on the Japanese fleet.',
            camera: { position: [16, 21, -81], target: [2, 13, -26] },
            hotspots: [
                {
                    id: 'codebreakers',
                    position: [11.2, 24, 6],
                    look: [12.5, 24, 3],
                    label: 'Codebreakers',
                    icon: '🔐',
                    title: '"AF Is Short of Water"',
                    description: 'In a basement at Pearl Harbor, Joseph Rochefort\'s team has partly broken the Japanese navy\'s code. To prove that the target "AF" is Midway, they had the island radio a fake message about a broken water plant. Days later, the Japanese reported that "AF" was short of water.',
                    effects: { strength: 3 },
                },
                {
                    id: 'dauntless',
                    position: [-5, 13, -52],
                    label: 'Dive Bombers',
                    icon: '✈️',
                    title: 'The Dauntless',
                    description: 'Slow and old-fashioned, the SBD Dauntless can dive almost straight down onto a ship from four kilometres up. If the bombers catch the Japanese carriers with planes and fuel on their decks, a single bomb can be fatal.',
                },
                {
                    id: 'yorktown', person: true,
                    position: [-11, 13, 14],
                    label: 'Repair Crews',
                    icon: '🔧',
                    title: 'Seventy-Two Hours',
                    description: 'The carrier Yorktown was badly damaged at the Coral Sea a month ago. The repair should have taken three months. Fourteen hundred workers patched her up in about three days.',
                },
                {
                    id: 'kido-butai',
                    position: [23, 20, 8],
                    look: [90, 12, -20],
                    closeUp: { path: [[60, 22, 104]], lookPath: [[138, 9, 224]], duration: 1 },
                    label: 'The Japanese Fleet',
                    icon: '🎌',
                    title: 'Kido Butai',
                    description: 'Four of the six carriers that struck Pearl Harbor, Akagi, Kaga, Soryu and Hiryu, are heading for Midway with an invasion force behind them. Admiral Yamamoto hopes to lure the last American carriers into a trap.',
                    effects: { chaos: 3 },
                    advancesTo: 'midway-choice',
                },
            ],
        },
        'midway-choice': {
            kind: 'choice',
            id: 'midway-choice',
            environment: 'midway-1942',
            title: 'Northeast of Midway · 4 June 1942',
            prompt: 'A scout plane has spotted the Japanese carriers. Their planes are bombing Midway island. The US fleet has three carriers against four.',
            camera: { position: [16, 17, -73], target: [0, 12, -26] },
            options: [
                {
                    id: 'ambush', historical: true,
                    label: 'Launch Everything Now',
                    icon: '🎯',
                    description: 'Strike first, at long range, while the Japanese planes are refuelling after the raid on Midway. Some of the slow torpedo bombers may not come back.',
                    effects: { strength: 8, chaos: 4 },
                    flags: ['midway-ambush'],
                    next: 'midway-victory',
                },
                {
                    id: 'caution',
                    label: 'Save the Carriers',
                    icon: '🛡',
                    description: 'Pull back towards Hawaii. These are the only carriers America has in the Pacific, and they cannot be risked against a bigger fleet.',
                    effects: { diplomacy: 2, chaos: 6 },
                    flags: ['midway-caution'],
                    next: 'midway-defeat',
                },
            ],
        },
        'midway-victory': {
            kind: 'cinematic',
            id: 'midway-victory',
            environment: 'midway-1942',
            next: 'alamein-intro',
            shots: [
                { path: [[42, 19, 48], [25, 24, 52]], lookPath: [[8, 19, 132], [4, 19, 150]], duration: 8, fov: 57 },
                { path: [[56, 35, 65], [65, 44, 92]], lookPath: [[5, 21, 153]], duration: 8, fov: 57 },
                { path: [[74, 43, 98], [82, 54, 93]], lookPath: [[17, 28, 187]], duration: 8, fov: 58 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The torpedo bombers attack first and are almost wiped out. But they pull the Japanese fighters down to sea level.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'At 10:22 a.m., American dive bombers arrive overhead. In five minutes, three Japanese carriers are burning. The fourth, Hiryu, is wrecked that afternoon.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Japan has lost four carriers and hundreds of veteran airmen it can never replace. Six months after Pearl Harbor, the tide in the Pacific has turned.', hold: 4 },
            ],
        },
        'midway-defeat': {
            kind: 'cinematic',
            id: 'midway-defeat',
            environment: 'midway-1942',
            next: 'ending',
            shots: [
                { path: [[44, 20, -90], [58, 28, -109]], lookPath: [[4, 10, -52], [-3, 10, -2]], duration: 8, fov: 55 },
                { path: [[76, 45, -125], [100, 59, -152]], lookPath: [[-4, 11, -4]], duration: 8, fov: 55 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The carriers turn away. Midway falls to a Japanese landing, and Japanese planes can now reach Hawaii. Pearl Harbor has to be abandoned as a fleet base.', hold: 4 },
                { speaker: 'The Chronicle', text: 'With no American fleet to stop them, the Japanese cut the sea route to Australia. Washington decides that the war against Germany must come first.', hold: 4 },
            ],
        },

        // ── ACT IV: the desert ───────────────────────────────────────────
        'alamein-intro': {
            kind: 'cinematic',
            id: 'alamein-intro',
            environment: 'el-alamein',
            next: 'alamein-battle',
            shots: [
                { path: [[-34, 7.5, -108], [-6, 9.5, -106]], lookPath: [[26, 6.4, -146], [34, 6, -150]], duration: 9, fov: 50 },
                { path: [[11, 6.2, 88], [7, 5.4, 84.5]], lookPath: [[-3, 4.4, 66], [-2.4, 4.3, 68]], duration: 9, fov: 48 },
                { path: [[21, 6.6, -45], [16.6, 5.4, -49.5]], lookPath: [[5, 4, -70], [7.4, 4.2, -67]], duration: 9, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Egypt, October 1942. Field Marshal Erwin Rommel, "the Desert Fox", has chased the British army back across North Africa to a railway halt called El Alamein. Beyond it lie Alexandria and the Suez Canal.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The new commander of the British Eighth Army, General Bernard Montgomery, has spent two months gathering tanks, guns and men. He has more of everything, and he knows it.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Rommel is short of fuel, and he is sick. He has gone home to Austria for treatment. In his absence, his army has laid half a million mines.', hold: 4 },
            ],
        },
        'alamein-battle': { kind: 'battle', id: 'alamein-battle', environment: 'el-alamein', battle: alamein() },
        'alamein-won': {
            kind: 'cinematic',
            id: 'alamein-won',
            environment: 'el-alamein',
            next: 'southwick-intro',
            shots: [
                { path: [[33, 13.5, 33], [20, 15.5, 27]], lookPath: [[2, 3, -16], [-9, 4, -26]], duration: 9, fov: 48 },
                { path: [[8.6, 5.4, 85], [6.4, 5, 82]], lookPath: [[-1.6, 4.5, 70]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'After twelve days, Rommel\'s line breaks. Days later, American and British troops land in Morocco and Algeria. By May 1943, the Axis armies in Africa have surrendered.', hold: 4 },
                { speaker: 'Winston Churchill', text: '"Now this is not the end. It is not even the beginning of the end. But it is, perhaps, the end of the beginning."', hold: 4 },
            ],
        },
        'alamein-lost': {
            kind: 'cinematic',
            id: 'alamein-lost',
            environment: 'el-alamein',
            next: 'southwick-intro-b',
            shots: [
                { path: [[34, 8, -6], [26, 7.4, -10]], lookPath: [[8, 4.4, -34], [2, 4.4, -34]], duration: 8, fov: 50 },
                { path: [[17.6, 5.6, -48], [15, 5.2, -51.4]], lookPath: [[8.6, 4.4, -65]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'British tanks stall in the minefields. Rommel holds El Alamein, prolonging the fighting in North Africa well into 1943.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Men, tanks and landing craft that were meant for France are kept in the Mediterranean. Rommel returns to Europe a hero, and Hitler gives him the job of defending the Atlantic coast.', hold: 4.2 },
            ],
        },

        // ── ACT V: D-Day (two versions, after victory or defeat in the desert) ─
        ...southwick(true),
        ...southwick(false),

        liberation: {
            kind: 'cinematic',
            id: 'liberation',
            environment: 'normandy-1944',
            next: 'ending',
            shots: [
                { path: [[27, 8, 24], [19, 12, 9]], lookPath: [[8, 5, -42]], duration: 8, fov: 54 },
                { path: [[37, 33, -88], [29, 35, -96]], lookPath: [[8, 7, 16], [4, 9, 44]], duration: 8, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'By nightfall, the Americans have climbed the bluffs and the five beaches are held. Paris is liberated in August. The Red Army, which has done most of the fighting, drives on Berlin from the east.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Hitler kills himself in his bunker on 30 April 1945, and Germany surrenders a week later. Japan surrenders in August, after atomic bombs destroy Hiroshima and Nagasaki.', hold: 4.2 },
            ],
        },
        'dday-fails': {
            kind: 'cinematic',
            id: 'dday-fails',
            environment: 'normandy-1944',
            next: 'ending',
            shots: [
                { path: [[-4, 8, 57], [-24, 8, 53]], lookPath: [[-16, 4, 76], [-20, 3, 80]], duration: 8, fov: 54 },
                { path: [[-1, 12, 60], [-1, 18, 64]], lookPath: [[-17, 5, 112], [-19, 5, 125]], duration: 8, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Americans lose Omaha. Troops on the other beaches are pinned down and cut off. Eisenhower reads his note: “If any blame or fault attaches to the attempt it is mine alone.”', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'It will take the western Allies at least a year to try again. The Red Army does not wait for them.', hold: 3.6 },
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'no-appeasement',
            title: 'No Appeasement',
            subtitle: 'War in 1938 · the forts hold · Hitler falls',
            icon: '🦁',
            color: '#759CE7',
            linkedTimelineId: 'no-appeasement',
            priority: 10,
            requiresFlags: ['sudeten:won', 'held-fire'],
            epilogue: [
                { text: 'The "short war" of 1938 lasts only a few months. Germany\'s new military rulers give back the Sudetenland and Austria, and the Nazi party is banned.', hold: 3.8 },
                { text: 'There is no Holocaust. Six million Jews, and millions of others, live out their lives. There is no Blitz, no Pearl Harbor and no atomic bomb dropped on a city.', hold: 4 },
                { text: 'Churchill becomes the man who was right, and 30 September is remembered in Prague as the day democracies found their nerve.', hold: 3.6 },
                { when: 'free-vote', text: 'In March 1939 Germans stand in line to vote. The gates of Dachau are opened in front of the newsreel cameras, and the first man out asks what day it is.' },
            ],
        },
        {
            id: 'nazi-europe',
            title: 'The Lights Go Out',
            subtitle: 'Britain makes peace in 1940 · Hitler rules Europe',
            icon: '🕯',
            color: '#B0B6C2',
            priority: 10,
            requiresFlags: ['negotiated-1940'],
            epilogue: [
                { text: 'With Britain out of the war, Germany throws everything at the Soviet Union in 1941. The fighting in the east is even more terrible, and the Holocaust goes on unseen behind a sealed continent.', hold: 4.2 },
                { text: 'Britain keeps its fleet but lives on Hitler\'s terms, its newspapers careful and its refugees sent home. America arms itself and waits.', hold: 3.8 },
                { text: 'Churchill was right in May 1940: a peace with Hitler was only a slower defeat.', hold: 3.2 },
                { when: 'lost-list', text: 'Four hundred and twelve people grow old in Canada. Every July a postcard comes to Harwich, for a clerk who was dismissed for carelessness.' },
                { when: 'handed-list', text: 'A carbon copy of the list turns up in 1970 in a cellar of the Home Office. Somebody had put a pencil cross against number 88, and then rubbed it out.' },
            ],
        },
        {
            id: 'fleet-overseas',
            title: 'The Fleet in Exile',
            subtitle: 'Britain signs · the Royal Navy sails to Canada',
            icon: '⚓',
            color: '#7FA3B8',
            priority: 11,
            requiresFlags: ['negotiated-1940', 'fleet-sailed'],
            epilogue: [
                { text: 'The government in London calls them mutineers and stops their pay. In Canada they find coal, welders and forty thousand volunteers.', hold: 3.6 },
                { text: 'Behind the German front in the east the murder of the Jews goes on, village by village and camp by camp. No ship can reach them. That is part of the price of this peace.', hold: 4.2 },
                { text: 'America joins the war in 1943, because there is still a fleet to join. When the landing boats go in at last, the oldest sailors know the coast. It is their own.', hold: 4 },
                { when: 'lost-list', text: 'The interpreter on the flagship is thirteen by then, and calls himself Harry. In his pocket he keeps a string with the number 88.' },
                { when: 'handed-list', text: 'A carbon copy of the list turns up in 1970 in a cellar of the Home Office. Somebody had put a pencil cross against number 88, and then rubbed it out.' },
            ],
        },
        {
            id: 'generals-peace',
            title: 'The Generals\' Peace',
            subtitle: 'Hitler falls in 1938 · his army stays',
            icon: '🎖',
            color: '#9A9A6E',
            priority: 11,
            requiresFlags: ['sudeten:won', 'held-fire', 'army-state'],
            epilogue: [
                { text: 'The Nazi party is banned, and the laws against the Jews are "under review". They stay under review for six years. Every third Jewish family leaves, but in daylight, and with its furniture.', hold: 4.2 },
                { text: 'In 1944 the generals want Danzig back, and they get a war for it: five months, four hundred thousand dead. People call it terrible. Nobody in that world knows the other one.', hold: 4.2 },
                { text: 'The Czech forts never fire again. School classes count the chalk marks by the door.', hold: 3.2 },
            ],
        },
        {
            id: 'japan-wins-pacific',
            title: 'Empire of the Rising Sun',
            subtitle: 'The carriers turn back at Midway · Japan rules the Pacific',
            icon: '🌅',
            color: '#DB8271',
            linkedTimelineId: 'japan-wins-pacific',
            priority: 10,
            requiresFlags: ['midway-caution'],
            epilogue: [
                { text: 'America fights Germany first and is forced to accept a truce in the Pacific in 1944. Japan keeps most of its conquests, from Manchuria to the Dutch East Indies.', hold: 4 },
                { text: 'The "Greater East Asia Co-Prosperity Sphere" is run from Tokyo for decades, with brutal occupations and wars of resistance in China, Korea and Southeast Asia.', hold: 4 },
            ],
        },
        {
            id: 'd-day-fails',
            title: 'Overlord Fails',
            subtitle: 'Omaha Beach is lost · Stalin reaches the Rhine',
            icon: '⚓',
            color: '#C98178',
            linkedTimelineId: 'd-day-fails',
            priority: 10,
            requiresFlags: ['omaha:defeat'],
            epilogue: [
                { text: 'The Red Army takes Berlin in the spring of 1945, then keeps going. By the time the western Allies are ready to land again, Soviet tanks have reached the Rhine.', hold: 4 },
                { text: 'Most of Europe falls behind the Iron Curtain. Britain stands alone again, this time facing Stalin.', hold: 3.6 },
            ],
        },
        {
            id: 'allied-victory', historical: true,
            title: 'Their Finest Hour',
            subtitle: 'The history you know: D-Day, victory, and a world rebuilt',
            icon: '🎖',
            color: '#82BD9F',
            priority: 8,
            epilogue: [
                { text: 'More than seventy million people have died, among them six million Jews murdered in the Holocaust. Europe and East Asia lie in ruins.', hold: 4 },
                { text: 'The victors found the United Nations in 1945 and try the Nazi leaders at Nuremberg. The Marshall Plan rebuilds Western Europe.', hold: 3.8 },
                { text: 'But Europe is split down the middle by an Iron Curtain, and the two superpowers that won the war begin a Cold War that will last almost half a century.', hold: 4 },
            ],
        },
    ],
};
