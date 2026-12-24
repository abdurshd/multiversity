/* Rise of Hitler interactive episode: Munich 1923 → the 1924 trial → Berlin 1933 → the Wolf's Lair 1944.
   The player steps into the shoes of four people who each had a real chance to stop the Nazi
   movement: a police lieutenant, a judge, the President and Colonel von Stauffenberg.
   Hitler himself is never shown, and neither are Nazi symbols, by design. */
import type { BattleConfig, ExperienceScript, NarrationLine } from '../types';

const POLICE = { side: 'player' as const, color: '#3f5b4d', accentColor: '#9fc3a8', helmet: 'kepi' as const };
const PUTSCH = { side: 'enemy' as const, color: '#6d6650', accentColor: '#a39a74', helmet: 'stahlhelm' as const };
const SA = { side: 'enemy' as const, color: '#7a5a36', accentColor: '#b48a52', helmet: 'kepi' as const };
const RESERVE = { side: 'player' as const, color: '#666b55', accentColor: '#b8c09a', helmet: 'stahlhelm' as const };
const SS = { side: 'enemy' as const, color: '#34383b', accentColor: '#7c8488', helmet: 'stahlhelm' as const };

/** Odeonsplatz, Munich, 9 November 1923. */
const odeon: BattleConfig = {
    id: 'odeon',
    name: 'The Cordon at the Feldherrnhalle',
    era: 'modern',
    orders: 'street',
    theme: 'colonial',
    objective: 'You command the Bavarian State Police at the Feldherrnhalle. Hold the cordon and stop the march before it reaches the War Ministry.',
    player: { ...POLICE, name: 'Bavarian State Police', infantry: 86, cavalry: 10, archers: 24, attack: 1.02, defense: 1.22 },
    enemy: { ...PUTSCH, name: 'Putschist column', infantry: 132, cavalry: 0, archers: 22, attack: 1.08, defense: 0.98 },
    onVictory: 'putsch-fails',
    onDefeat: 'putsch-wins',
    events: [
        {
            id: 'ludendorff',
            atTime: 8,
            title: 'The General in Front',
            prompt: 'General Erich Ludendorff, the most famous soldier of the World War, walks at the head of the column. The marchers are betting that no policeman will dare to fire on him.',
            options: [
                {
                    id: 'stand-fast',
                    label: 'Nobody Passes',
                    icon: '🛡️',
                    description: 'The order is the same for a general as for anyone else. The line locks shields and rifles and stays where it is.',
                    effects: { strength: 3, freedom: 2 },
                    mod: { defenseMult: 1.22 },
                },
                {
                    id: 'arrest-him',
                    label: 'Let Him Through, Then Arrest Him',
                    icon: '🤝',
                    description: 'Open a gap for the old man alone, close it behind him and take him into custody. The marchers lose their figurehead.',
                    effects: { diplomacy: 3 },
                    mod: { moraleShift: -0.12, enemyAttackMult: 0.88 },
                },
            ],
        },
        {
            id: 'reinforcements',
            atTime: 26,
            title: 'Green Police from the Residenz',
            prompt: 'A second company of State Police comes running out of the Residenz palace, where it has spent the night guarding the government quarter.',
            options: [
                {
                    id: 'flank',
                    label: 'Into Their Flank',
                    icon: '↪️',
                    description: 'Send the company down the side of the palace and into the flank of the column.',
                    effects: { strength: 3 },
                    mod: { flankCavalry: 6, attackMult: 1.1 },
                },
                {
                    id: 'second-line',
                    label: 'A Second Line',
                    icon: '🧱',
                    description: 'Form a second cordon behind the first, so that nobody who breaks through gets any further.',
                    mod: { defenseMult: 1.2 },
                },
            ],
        },
        {
            id: 'wavering',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'The Cordon Wavers',
            prompt: 'Some of your men are young and have never been under fire. A few look back towards the square, where the crowd is shouting at them.',
            options: [
                {
                    id: 'lieutenant',
                    label: 'Officers to the Front',
                    icon: '🎖️',
                    description: 'The lieutenants step into the front rank themselves. Nobody wants to be the first to run.',
                    effects: { strength: 2 },
                    mod: { moraleShift: 0.3 },
                },
                {
                    id: 'fall-back',
                    label: 'Back to the Steps',
                    icon: '↩️',
                    description: 'Pull the line back onto the steps of the Feldherrnhalle, where the marchers have to climb to reach you.',
                    mod: { defenseMult: 1.25 },
                },
            ],
        },
    ],
};

/** In front of the Reichstag, March 1933. */
const sa: BattleConfig = {
    id: 'sa',
    name: 'The Battle for the Reichstag',
    era: 'modern',
    orders: 'street',
    theme: 'colonial',
    objective: 'Your police and army units stand in front of the Reichstag. Hold the building and break the storm troopers who have come to take it.',
    player: { ...POLICE, name: 'Prussian Police and Reichswehr', infantry: 110, cavalry: 12, archers: 30, attack: 1.0, defense: 1.18 },
    enemy: { ...SA, name: 'SA storm troopers', infantry: 165, cavalry: 0, archers: 22, attack: 1.05, defense: 0.92 },
    onVictory: 'sa-crushed',
    onDefeat: 'dictatorship',
    events: [
        {
            id: 'auxiliary',
            atTime: 9,
            title: 'Police Armbands',
            prompt: 'Göring has sworn in fifty thousand storm troopers as "auxiliary police". Some of your men no longer know who is police and who is not.',
            options: [
                {
                    id: 'void',
                    label: 'The Order Is Void',
                    icon: '📜',
                    description: 'Read out the President\'s decree cancelling the appointments. Anyone in an armband who attacks the Reichstag is a criminal.',
                    effects: { freedom: 4 },
                    mod: { attackMult: 1.12 },
                },
                {
                    id: 'army',
                    label: 'Bring Up the Army',
                    icon: '🪖',
                    description: 'The Reichswehr guard regiment from Moabit marches in behind the police.',
                    effects: { strength: 3 },
                    mod: { flankCavalry: 6 },
                },
            ],
        },
        {
            id: 'crowd',
            atTime: 30,
            title: 'The Workers Come Out',
            prompt: 'The trade unions call a general strike, as they did in 1920 to defeat the Kapp Putsch. Thousands of Berliners walk towards the square.',
            options: [
                {
                    id: 'welcome',
                    label: 'Open the Square',
                    icon: '✊',
                    description: 'Let the crowds stand behind your line. The storm troopers suddenly face a city, not a few policemen.',
                    effects: { freedom: 4, diplomacy: 2 },
                    mod: { moraleShift: 0.2, enemyAttackMult: 0.9 },
                },
                {
                    id: 'keep-clear',
                    label: 'Keep Civilians Out',
                    icon: '🚧',
                    description: 'A street battle is no place for crowds. Close the bridges and keep the people back.',
                    mod: { defenseMult: 1.15 },
                },
            ],
        },
        {
            id: 'line-bending',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'The Line Bends',
            prompt: 'The storm troopers have got into the Tiergarten and are working round your flank.',
            options: [
                {
                    id: 'steps',
                    label: 'Hold the Steps',
                    icon: '🏛️',
                    description: 'Fall back to the portico of the Reichstag and hold the doors.',
                    mod: { defenseMult: 1.25 },
                },
                {
                    id: 'mounted',
                    label: 'Mounted Police',
                    icon: '🐎',
                    description: 'Send the mounted squadrons into the trees to clear the flank.',
                    effects: { strength: 2 },
                    mod: { moraleShift: 0.25, attackMult: 1.05 },
                },
            ],
        },
    ],
};

/** The Bendlerblock, Berlin, 20 July 1944. */
const bendler: BattleConfig = {
    id: 'bendler',
    name: 'Valkyrie in Berlin',
    era: 'modern',
    orders: 'street',
    theme: 'colonial',
    objective: 'Hitler is dead. You command the Replacement Army units loyal to the plot. Take the government quarter before the SS can restore the regime.',
    player: { ...RESERVE, name: 'Replacement Army', infantry: 125, cavalry: 0, archers: 30, attack: 1.06, defense: 1.0 },
    enemy: { ...SS, name: 'SS and Guard Battalion', infantry: 135, cavalry: 0, archers: 30, attack: 1.06, defense: 1.08 },
    onVictory: 'valkyrie-wins',
    onDefeat: 'valkyrie-crushed',
    events: [
        {
            id: 'remer',
            atTime: 9,
            title: 'Major Remer\'s Doubt',
            prompt: 'Major Otto Ernst Remer commands the Guard Battalion. Goebbels tells him the Führer is alive and orders him to arrest the plotters. Remer hesitates.',
            options: [
                {
                    id: 'proof',
                    label: 'Show Him the Truth',
                    icon: '📻',
                    description: 'Send an officer who was at the Wolf\'s Lair to tell Remer what he saw. Without Hitler, Remer has no one to be loyal to.',
                    effects: { diplomacy: 3 },
                    mod: { enemyAttackMult: 0.85, moraleShift: 0.1 },
                },
                {
                    id: 'arrest-goebbels',
                    label: 'Arrest Goebbels',
                    icon: '🚓',
                    description: 'Send troops straight to the Propaganda Ministry before Goebbels can make any more calls.',
                    effects: { strength: 3 },
                    mod: { attackMult: 1.15 },
                },
            ],
        },
        {
            id: 'radio',
            atTime: 28,
            title: 'The Radio Station',
            prompt: 'The national radio is still broadcasting the regime\'s version: an attempt on the Führer has failed. Every hour it runs, more officers drift back to the regime.',
            options: [
                {
                    id: 'broadcast',
                    label: 'Seize the Transmitter',
                    icon: '📡',
                    description: 'Take the broadcasting house and tell Germany the truth: Hitler is dead and the war will end.',
                    effects: { freedom: 4 },
                    mod: { moraleShift: 0.25 },
                },
                {
                    id: 'armour',
                    label: 'Bring In the Armour School',
                    icon: '🛡️',
                    description: 'The tank school at Krampnitz has orders to come into the city. Make sure they come for you.',
                    effects: { strength: 3 },
                    mod: { attackMult: 1.12, defenseMult: 1.1 },
                },
            ],
        },
        {
            id: 'courtyard',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'Shots in the Courtyard',
            prompt: 'Officers inside the Bendlerblock who are loyal to the regime have taken up arms against the plotters.',
            options: [
                {
                    id: 'secure',
                    label: 'Secure the Building',
                    icon: '🏢',
                    description: 'Disarm everyone inside before the fighting spreads through the corridors.',
                    mod: { defenseMult: 1.25 },
                },
                {
                    id: 'press-on',
                    label: 'Press On Regardless',
                    icon: '⚔️',
                    description: 'The government quarter matters more than the building. Leave a few men and push the rest forward.',
                    effects: { strength: 2 },
                    mod: { attackMult: 1.1, moraleShift: 0.15 },
                },
            ],
        },
    ],
};

const C = 'The Chronicle';
const say = (speaker: string, text: string): NarrationLine => ({ speaker, text });
const SERGEANT = 'Sergeant Brandl';
const HAEFTEN = 'Werner von Haeften';

export const hitlerRiseScript: ExperienceScript = {
    chapterId: 'hitler-rise',
    title: 'The Republic\'s Last Line',
    era: 'Munich · 1923',
    startBeat: 'intro',
    initialStats: { chaos: 60, freedom: 45, diplomacy: 40, strength: 30 },
    defaultEnding: 'downfall',

    characters: {
        godin: {
            id: 'godin', name: 'Lieutenant Michael von Godin', role: 'Bavarian State Police, twenty-seven years old',
            face: '', outfit: 'peaked-cap', hat: '#34493e', robe: '#3f5b4d', accent: '#c9b26a', breeches: '#34493e',
        },
        sergeant: {
            id: 'sergeant', name: SERGEANT, role: 'Bavarian State Police',
            face: '', outfit: 'peaked-cap', hat: '#34493e', robe: '#46624f', accent: '#9fc3a8', breeches: '#34493e',
        },
        pensioner: {
            id: 'pensioner', name: 'Herr Lechner', role: 'Retired schoolteacher',
            face: '', outfit: 'homburg', hat: '#2c2a28', robe: '#57504a', accent: '#8a7f70', breeches: '#3a3632',
        },
        neithardt: {
            id: 'neithardt', name: 'Judge Georg Neithardt', role: 'Presiding judge of the People\'s Court in Munich',
            face: '', outfit: 'frock-coat', robe: '#17181b', accent: '#e9e4d6', breeches: '#17181b',
        },
        reporter: {
            id: 'reporter', name: 'Hans Brenner', role: 'Reporter for a Berlin newspaper',
            face: '', outfit: 'frock-coat', robe: '#5a4a3a', accent: '#b9a27c', breeches: '#3d3329',
        },
        layjudge: {
            id: 'layjudge', name: 'A Lay Judge', role: 'One of three citizens on the bench',
            face: '', outfit: 'frock-coat', robe: '#2f3136', accent: '#8a8d96', breeches: '#2f3136',
        },
        hindenburg: {
            id: 'hindenburg', name: 'Paul von Hindenburg', role: 'Field marshal and President of the Reich',
            face: '/images/chapters/hitler-rise/faces/paul-von-hindenburg.webp',
            outfit: 'frock-coat', robe: '#2d2f33', accent: '#8a6d3b', breeches: '#2a2b2e',
        },
        papen: {
            id: 'papen', name: 'Franz von Papen', role: 'Former chancellor and the President\'s favourite',
            face: '', outfit: 'frock-coat', robe: '#33302d', accent: '#a9a294', breeches: '#4a4640',
        },
        schleicher: {
            id: 'schleicher', name: 'Kurt von Schleicher', role: 'General and chancellor',
            face: '', outfit: 'peaked-cap', hat: '#5d6150', robe: '#62664f', accent: '#b6303a', breeches: '#55594a',
        },
        stresemann: {
            id: 'stresemann', name: 'Gustav Stresemann', role: 'Foreign Minister, Nobel Peace Prize 1926',
            face: '/images/chapters/hitler-rise/faces/gustav-stresemann.webp',
            outfit: 'frock-coat', robe: '#26272b', accent: '#7a7d86', breeches: '#3a3b40',
        },
        goebbels: {
            id: 'goebbels', name: 'Joseph Goebbels', role: 'Nazi propaganda chief',
            face: '/images/chapters/hitler-rise/faces/joseph-goebbels.webp',
            outfit: 'frock-coat', robe: '#3b3732', accent: '#5a4b3d', breeches: '#2e2b28',
        },
        stauffenberg: {
            id: 'stauffenberg', name: 'Claus von Stauffenberg', role: 'Colonel, chief of staff of the Replacement Army',
            face: '',
            outfit: 'peaked-cap', hat: '#5d6150', robe: '#62664f', accent: '#b6303a', breeches: '#55594a',
        },
        haeften: {
            id: 'haeften', name: HAEFTEN, role: 'Lieutenant, Stauffenberg\'s aide',
            face: '', outfit: 'peaked-cap', hat: '#5d6150', robe: '#686c55', accent: '#9aa07c', breeches: '#55594a',
        },
        fellgiebel: {
            id: 'fellgiebel', name: 'Erich Fellgiebel', role: 'General, chief of army signals',
            face: '', outfit: 'peaked-cap', hat: '#5d6150', robe: '#5c604b', accent: '#c9b26a', breeches: '#55594a',
        },
    },

    beats: {
        // ── ACT I: Munich, 9 November 1923. You are Lieutenant von Godin ───
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'munich-1923',
            place: { title: 'Munich', subtitle: '9 November 1923' },
            next: 'explore-munich',
            cast: [{ id: 'godin', position: [0, 0, 6], facing: 0.25, pose: 'idle' }],
            shots: [
                { path: [[-13, 13, 54], [-7, 9.5, 37]], lookPath: [[1, 10, -28], [0, 8, -30]], duration: 9, fov: 50 },
                { path: [[-20, 8, 20], [-10, 7, 10]], lookPath: [[-16, 3, -3], [-16, 3, -3]], duration: 8, fov: 46 },
                { path: [[20, 14, 36], [8, 10, 20]], lookPath: [[0, 6, -32], [0, 6, -32]], duration: 8, fov: 50 },
                { path: [[24, 22, 60], [12, 14, 40]], lookPath: [[0, 8, 0], [0, 7, -4]], duration: 8, fov: 52 },
                { path: [[7, 8, 21], [3, 7.5, 16]], lookPath: [[0, 6.5, 6], [0, 6.5, 6]], duration: 9, fov: 40 },
            ],
            narration: [
                say(C, 'Munich, November 1923. Germany lost the World War five years ago, and now its money has lost all value. A loaf of bread costs two hundred billion marks.'),
                say(C, 'Last night, in a beer hall across the river, a thirty-four-year-old agitator called Adolf Hitler fired a pistol at the ceiling and declared the government overthrown.'),
                say(C, 'This morning two thousand of his followers are marching into the city centre. Some of them carry rifles.'),
                say(C, 'In this story you will stand in four pairs of shoes. Each of these four people had a real chance to stop him.'),
                say(C, 'First, you are Michael von Godin, twenty-seven years old, a lieutenant in the Bavarian State Police. Your orders are to block this square.'),
            ],
        },

        'explore-munich': {
            kind: 'explore',
            id: 'explore-munich',
            environment: 'munich-1923',
            prompt: 'Walk across Odeonsplatz and hear what Munich thinks. Then take command of the cordon at the Feldherrnhalle.',
            camera: { position: [4, 24, 74], target: [0, 9, -26] },
            walk: {
                player: 'godin', start: [0, 0, 6], facing: Math.PI,
                bounds: [-31, 37, -27, 54],
                blocks: [[-16, -3, 5], [-26, -30, 6], [-22, 22, 7.5], [24, 8, 8.5], [26, -14, 6.5], [-20, -18, 5], [-24, -20, 1.6], [24, -20, 1.6], [-24, 10, 1.6], [24, 10, 1.6], [-24, 40, 1.6], [24, 40, 1.6], [-9.5, -6, 2.4], [15, -21, 2.4]],
            },
            cast: [
                { id: 'pensioner', position: [-9.5, 0, -6], facing: 0.9, pose: 'idle' },
                { id: 'sergeant', position: [15, 0, -21], facing: -0.3, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'pensioner', position: [-9.5, 6, -6], label: 'Herr Lechner and his cart', icon: '💸', speaker: 'pensioner',
                    title: 'Herr Lechner',
                    description: 'Good morning, Lieutenant. This cart of banknotes is my pension for forty years of teaching. Today it buys one loaf of bread. The men who are marching promise to punish whoever did this to us.',
                },
                {
                    id: 'crowd', position: [15, 6, -4], label: 'The Crowd', icon: '👥',
                    title: 'Whose Side Is Munich On?',
                    description: 'Many people on the square are cheering for the marchers. They believe that Germany\'s army was never beaten in 1918, only betrayed by politicians at home. It is a lie, and Hitler repeats it in every speech.',
                },
                {
                    id: 'residenz', position: [-30, 7, 24], label: 'The Residenz', icon: '🏰',
                    title: 'A Promise Made at Gunpoint',
                    description: 'Last night Bavaria\'s leader, Gustav von Kahr, promised at gunpoint to join the putsch. As soon as he was free he took it back, and ordered the police and the army to stop the march.',
                },
                {
                    id: 'sergeant', position: [15, 6, -21], label: SERGEANT, icon: '🛡️', speaker: 'sergeant',
                    title: SERGEANT,
                    description: 'A hundred and thirty of us, sir, and two thousand of them. General Ludendorff is walking in their front row. Half my lads grew up with his picture on the wall.',
                },
                {
                    id: 'cordon', position: [0, 5, -29], label: 'Take Command of the Cordon', icon: '⚔️',
                    title: 'The Feldherrnhalle',
                    description: 'The street narrows here, beside the Feldherrnhalle. If the column gets past this point it reaches the War Ministry, and the rebels inside will join it.',
                    advancesTo: 'putsch-approach',
                },
            ],
        },

        'putsch-approach': {
            kind: 'cinematic',
            id: 'putsch-approach',
            environment: 'munich-1923',
            next: 'putsch-choice',
            cast: [
                { id: 'godin', position: [-2, 0, -25], facing: 0, pose: 'command' },
                { id: 'sergeant', position: [6, 0, -26], facing: 0, pose: 'idle' },
            ],
            shots: [
                { path: [[-10, 8, 0], [-7, 6.8, 7]], lookPath: [[0, 6, 50], [0, 5.4, 46]], duration: 9, fov: 48 },
                { path: [[8, 7, -10], [5, 6.5, -16]], lookPath: [[1, 6, -26], [1, 6, -26]], duration: 8, fov: 42 },
            ],
            narration: [
                say(C, 'Half past twelve. They come up the street eight abreast, singing. Hitler walks in the front row, arm in arm with the men beside him.'),
                say(SERGEANT, 'They are not stopping, sir. What are your orders?'),
            ],
        },

        'putsch-choice': {
            kind: 'choice',
            id: 'putsch-choice',
            environment: 'munich-1923',
            title: 'The column is coming',
            prompt: 'Two thousand men are thirty steps from your line. What is your order, Lieutenant?',
            cast: [
                { id: 'godin', position: [-2, 0, -25], facing: 0, pose: 'think' },
                { id: 'sergeant', position: [6, 0, -26], facing: 0, pose: 'idle' },
            ],
            camera: { position: [6, 13, 18], target: [0, 6, -30] },
            options: [
                {
                    id: 'hold', historical: true,
                    label: 'Hold the Line',
                    icon: '🛡️',
                    description: 'Nobody passes. If they push into the cordon, your men fire.',
                    effects: { strength: 4, freedom: 2 },
                    flags: ['hold'],
                    next: 'odeon-battle',
                },
                {
                    id: 'let-pass',
                    label: 'Step Aside',
                    icon: '🚶',
                    description: 'They are war veterans, and a famous general leads them. Open the line and let the politicians sort it out.',
                    effects: { chaos: 15, freedom: -10 },
                    flags: ['let-pass'],
                    next: 'putsch-wins',
                },
                {
                    id: 'arrest-leaders', speaker: 'sergeant',
                    label: 'Seize the Front Row',
                    icon: '🚓',
                    description: 'Order your men not to shoot. Go in with rifle butts and drag the leaders out of the front row alive.',
                    effects: { strength: 3, diplomacy: 2 },
                    flags: ['early-arrest'],
                    next: 'early-arrest',
                },
            ],
        },

        'odeon-battle': { kind: 'battle', id: 'odeon-battle', environment: 'munich-1923', battle: odeon },

        'early-arrest': {
            kind: 'cinematic',
            id: 'early-arrest',
            environment: 'munich-1923',
            next: 'trial-intro',
            shots: [
                { path: [[-18, 9, 34], [-8, 7, 14]], lookPath: [[0, 6, -18], [0, 5, -26]], duration: 11, fov: 50 },
            ],
            narration: [
                say(C, 'Your men wade into the front row. Ribs are broken, but nobody fires. Hitler and Ludendorff are dragged behind the police line in handcuffs.'),
                say(C, 'Without its leaders the column melts away down the street. Nobody has died, so the movement gets no martyrs to build a legend on.'),
            ],
        },

        'putsch-fails': {
            kind: 'cinematic',
            id: 'putsch-fails',
            environment: 'munich-1923',
            next: 'trial-intro',
            shots: [
                { path: [[10, 10, 26], [4, 8, 6]], lookPath: [[0, 4, -24], [0, 4, -30]], duration: 12, fov: 50 },
            ],
            narration: [
                say(C, 'Somebody fires. Then everybody does. It lasts less than a minute. Twenty men lie dead on the cobbles, and four of them are yours.'),
                say(C, 'Hitler is pulled down so hard that his shoulder is dislocated. He crawls to a car and flees. Two days later he is arrested at a friend\'s house in the country.'),
                say(C, 'The putsch is over. Now a court must decide what a republic does with a man who tried to destroy it.'),
            ],
        },

        'putsch-wins': {
            kind: 'cinematic',
            id: 'putsch-wins',
            environment: 'munich-1923',
            next: 'ending',
            shots: [
                { path: [[0, 14, 40], [0, 9, 4]], lookPath: [[0, 8, -40], [0, 7, -44]], duration: 12, fov: 50 },
            ],
            narration: [
                say(C, 'Your line opens. The column pours through to the War Ministry, and the soldiers inside come out to join it.'),
                say(C, 'By evening Hitler and Ludendorff stand on the balcony of the Residenz and announce a national government. Next, they say, comes the march on Berlin.'),
            ],
        },

        // ── ACT II: the trial, 1924. You are Judge Neithardt ───────────────
        'trial-intro': {
            kind: 'cinematic',
            id: 'trial-intro',
            environment: 'munich-court-1924',
            place: { title: 'The People\'s Court, Munich', subtitle: '1 April 1924' },
            next: 'explore-court',
            cast: [{ id: 'neithardt', position: [0, 0, -4], facing: 0, pose: 'idle' }],
            shots: [
                { path: [[0, 12, 27], [0, 10, 18]], lookPath: [[0, 6, -10], [0, 6, -10]], duration: 9, fov: 50 },
                { path: [[9, 8, 9], [6, 7.5, 5]], lookPath: [[0, 6.5, -4], [0, 6.5, -4]], duration: 9, fov: 42 },
                { path: [[-2, 9, 12], [-6, 8, 8]], lookPath: [[-15, 4, 1], [-15, 4, 1]], duration: 8, fov: 46 },
            ],
            narration: [
                say(C, 'Five months later. The trial of Adolf Hitler for high treason has lasted twenty-four days. Today the court gives its verdict.'),
                say(C, 'You are now Georg Neithardt, the presiding judge. Like many judges of your time, you have little love for the Republic you serve.'),
                say(C, 'Before you sit down to pass sentence, walk through your courtroom once more.'),
            ],
        },

        'explore-court': {
            kind: 'explore',
            id: 'explore-court',
            environment: 'munich-court-1924',
            prompt: 'Walk the courtroom and weigh the case. Then take your seat and pass sentence.',
            camera: { position: [0, 11, 20], target: [0, 5.2, -10] },
            walk: {
                player: 'neithardt', start: [0, 0, 1], facing: Math.PI,
                bounds: [-16, 17, -7.5, 3.4],
                blocks: [[-15.5, 1.6, 5.6], [8, -3, 4.8], [15.5, 1, 2.3], [-6.5, -7.5, 2.3]],
            },
            cast: [
                { id: 'reporter', position: [15.5, 0, 1], facing: -1.1, pose: 'idle' },
                { id: 'layjudge', position: [-6.5, 0, -7.5], facing: 0.4, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'dock', position: [-12, 5.5, -1.2], label: 'The Dock', icon: '🪑',
                    title: 'A Stage, Not a Dock',
                    description: 'You have let the accused speak for four hours at a stretch. He does not defend himself. He attacks the Republic, and newspapers all over Germany print every word.',
                },
                {
                    id: 'reporter', position: [15.5, 6, 1], label: 'A reporter from Berlin', icon: '📰', speaker: 'reporter',
                    title: 'Hans Brenner',
                    description: 'Your Honour, six weeks ago nobody north of Bavaria had heard of this man. Now he is on my front page every morning. A hard sentence ends the story. A soft one makes him a hero.',
                },
                {
                    id: 'law', position: [8, 5, -3], label: 'The Law Book', icon: '📖',
                    title: 'What the Law Demands',
                    description: 'The law is plain. High treason carries up to life in prison. And a foreigner who is convicted of it must be deported. The accused is an Austrian citizen.',
                },
                {
                    id: 'layjudge', position: [-6.5, 6, -7.5], label: 'A lay judge', icon: '⚖️', speaker: 'layjudge',
                    title: 'A Lay Judge',
                    description: 'We three citizens on the bench have talked it over, Herr Direktor. The man is a patriot with a war medal. We will vote guilty only if the sentence is a mild one.',
                },
                {
                    id: 'bench', position: [0, 6.5, -9.4], label: 'Take Your Seat and Pass Sentence', icon: '🔨',
                    title: 'The Verdict',
                    description: 'The courtroom rises. Whatever you say next will be in every German newspaper tomorrow morning.',
                    advancesTo: 'trial',
                },
            ],
        },

        trial: {
            kind: 'choice',
            id: 'trial',
            environment: 'munich-court-1924',
            title: 'The judge\'s sentence',
            prompt: 'Guilty of high treason. What sentence do you pass, Judge Neithardt?',
            cast: [
                { id: 'neithardt', position: [0, 0, -6.5], facing: 0, pose: 'think' },
                { id: 'layjudge', position: [-7, 0, -6], facing: 0.5, pose: 'idle' },
                { id: 'reporter', position: [9, 0, -1], facing: -0.7, pose: 'idle' },
            ],
            camera: { position: [0, 11, 20], target: [0, 5.2, -10] },
            options: [
                {
                    id: 'lenient', historical: true, speaker: 'layjudge',
                    label: 'Five Years, Early Parole',
                    icon: '⚖️',
                    description: 'The lowest sentence the law allows, in a comfortable fortress, with parole after six months. No deportation.',
                    effects: { chaos: 8, freedom: -4 },
                    flags: ['lenient'],
                    next: 'lenient-outcome',
                },
                {
                    id: 'deport',
                    label: 'Deport Him to Austria',
                    icon: '🛂',
                    description: 'Apply the law as it is written. He serves his sentence and is then expelled from Germany for good.',
                    effects: { diplomacy: 3, strength: 3 },
                    flags: ['deport', 'contained'],
                    next: 'quiet-years',
                },
                {
                    id: 'full-term', speaker: 'reporter',
                    label: 'Full Term, No Parole',
                    icon: '🔒',
                    description: 'Treat the attack on the Republic as the crime it was. He serves every day of a long sentence, in an ordinary prison.',
                    effects: { strength: 4, freedom: 2 },
                    flags: ['full-term', 'contained'],
                    next: 'quiet-years',
                },
            ],
        },

        'lenient-outcome': {
            kind: 'cinematic',
            id: 'lenient-outcome',
            environment: 'munich-court-1924',
            next: 'golden-years',
            cast: [{ id: 'neithardt', position: [0, 0, -6.5], facing: 0, pose: 'command' }],
            shots: [
                { path: [[4, 9, 14], [2, 8, 6]], lookPath: [[0, 6.5, -6.5], [0, 6.5, -6.5]], duration: 9, fov: 44 },
                { path: [[-4, 11, 22], [0, 12, 26]], lookPath: [[-6, 4, 2], [0, 5, -4]], duration: 12, fov: 50 },
            ],
            narration: [
                say(C, 'Five years, with parole after six months. The public benches cheer. You do not deport him, because, you write, he thinks and feels like a German.'),
                say(C, 'He spends less than nine months in a comfortable cell at Landsberg. He receives visitors and dictates a book. He calls it Mein Kampf, which means My Struggle.'),
                say(C, 'He walks out before Christmas with one lesson learned. Next time he will not march against the Republic. He will get himself voted into it.'),
            ],
        },

        // ── ACT III: Berlin, 1933. You are President Hindenburg ────────────
        'golden-years': {
            kind: 'cinematic',
            id: 'golden-years',
            environment: 'berlin-1933',
            place: { title: 'Berlin', subtitle: '1924 to 1932' },
            next: 'study-intro',
            cast: [{ id: 'stresemann', position: [-4, 0, -14], facing: 0.2, pose: 'idle' }],
            shots: [
                { path: [[20, 26, 70], [8, 16, 40]], lookPath: [[0, 20, -60], [0, 16, -56]], duration: 9, fov: 52 },
                { path: [[4, 9, 10], [2, 8, 4]], lookPath: [[-4, 6, -14]], duration: 9, fov: 48 },
                { path: [[-24, 12, 30], [-14, 10, 16]], lookPath: [[0, 14, -58], [0, 12, -56]], duration: 9, fov: 50 },
                { path: [[14, 20, 56], [22, 26, 72]], lookPath: [[0, 14, -56], [0, 18, -60]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'For five years it hardly seems to matter. A new currency ends the inflation, American loans rebuild the factories, and Berlin becomes one of the liveliest cities on Earth.'),
                say(C, 'The foreign minister, Gustav Stresemann, makes peace with France and wins the Nobel Peace Prize. In the election of 1928 the Nazis get less than three votes in a hundred.'),
                say(C, 'Then, in October 1929, Stresemann dies of a stroke. Three weeks later Wall Street crashes, and the American loans stop.'),
                say(C, 'By 1932 six million Germans have no work. Desperate people vote for the extremes, and the Nazis become the largest party in the Reichstag.'),
            ],
        },

        'study-intro': {
            kind: 'cinematic',
            id: 'study-intro',
            environment: 'reich-office-1933',
            place: { title: 'The President\'s Palace, Berlin', subtitle: '28 January 1933' },
            next: 'explore-study',
            cast: [
                { id: 'hindenburg', position: [0, 0, 9], facing: 0, pose: 'idle' },
                { id: 'papen', position: [-9, 0, 5], facing: 0.9, pose: 'idle' },
                { id: 'schleicher', position: [9, 0, 4], facing: -0.9, pose: 'idle' },
            ],
            shots: [
                { path: [[5, 9, 24], [3, 8.5, 20]], lookPath: [[0, 7, 9], [0, 7, 9]], duration: 9, fov: 42 },
                { path: [[0, 13, 30], [0, 11, 26]], lookPath: [[0, 6, -4], [0, 6, -4]], duration: 9, fov: 50 },
                { path: [[-2, 9, 22], [2, 9, 22]], lookPath: [[-9, 6.5, 5], [9, 6.5, 4]], duration: 9, fov: 44 },
            ],
            narration: [
                say(C, 'You are now Paul von Hindenburg: field marshal, war hero and President of Germany. You are eighty-five years old.'),
                say(C, 'No chancellor can find a majority in the Reichstag. Under the constitution, you alone choose the next one.'),
                say(C, 'Two men are waiting in your study, and each has a plan. Hear them both.'),
            ],
        },

        'explore-study': {
            kind: 'explore',
            id: 'explore-study',
            environment: 'reich-office-1933',
            prompt: 'Walk your study and hear both men out. Then sit down at your desk and decide.',
            camera: { position: [0, 10, 20], target: [1, 7, -6] },
            walk: {
                player: 'hindenburg', start: [0, 0, 9], facing: Math.PI,
                bounds: [-16, 17, 0.6, 13],
                blocks: [[-9, 5, 2.4], [9, 4, 2.4]],
            },
            cast: [
                { id: 'papen', position: [-9, 0, 5], facing: 0.9, pose: 'idle' },
                { id: 'schleicher', position: [9, 0, 4], facing: -0.9, pose: 'idle' },
            ],
            hotspots: [
                {
                    id: 'reports', position: [-5, 5.2, -2.6], label: 'The Morning Reports', icon: '📄',
                    title: 'Six Million Without Work',
                    description: 'One German worker in three has no job. Banks have failed, and families queue at soup kitchens. Communists and Nazi storm troopers fight in the streets every week.',
                },
                {
                    id: 'chart', position: [21, 8, 7], label: 'The Election Chart', icon: '📉',
                    title: 'The Nazi Vote Is Falling',
                    description: 'In July the Nazis won thirty-seven per cent. In November they lost two million votes and fell to thirty-three. Their party is almost bankrupt. Some people think the wave has already broken.',
                },
                {
                    id: 'papen', position: [-9, 6, 5], label: 'Franz von Papen', icon: '🎩', speaker: 'papen',
                    title: 'Franz von Papen',
                    description: 'Make Hitler chancellor, Herr Reichspräsident, and make me his deputy. Only three Nazis in a cabinet of eleven. We have hired him. In two months we will have pushed him so far into a corner that he squeaks.',
                },
                {
                    id: 'schleicher', position: [9, 6, 4], label: 'General von Schleicher', icon: '🎖️', speaker: 'schleicher',
                    title: 'Kurt von Schleicher',
                    description: 'Do not give that man the keys. Dissolve the Reichstag, put off the elections and let me govern with the army. Yes, it breaks the constitution. It also keeps him out.',
                },
                {
                    id: 'desk', position: [5, 5.2, -2.6], label: 'Sit Down and Decide', icon: '🖋️',
                    title: 'The President Decides',
                    description: 'Both men stand in front of your desk and wait. You swore an oath to protect this constitution.',
                    advancesTo: 'hindenburg-choice',
                },
            ],
        },

        'hindenburg-choice': {
            kind: 'choice',
            id: 'hindenburg-choice',
            environment: 'reich-office-1933',
            title: 'The President\'s decision',
            prompt: 'Germany needs a chancellor. Whose plan do you sign, Herr Reichspräsident?',
            cast: [
                { id: 'hindenburg', position: [2, 0, -8], facing: 0.05, pose: 'think' },
                { id: 'papen', position: [-9.5, 0, 0.5], facing: 0.7, pose: 'idle' },
                { id: 'schleicher', position: [11, 0, 0.5], facing: -0.7, pose: 'idle' },
            ],
            camera: { position: [0, 10, 20], target: [1, 7, -6] },
            options: [
                {
                    id: 'appoint', historical: true, speaker: 'papen',
                    label: 'Appoint Hitler',
                    icon: '🤝',
                    description: 'Make him chancellor in a cabinet of conservatives. Papen promises to keep him under control.',
                    effects: { chaos: 12, freedom: -12 },
                    flags: ['appointed'],
                    next: 'torchlight',
                },
                {
                    id: 'schleicher', speaker: 'schleicher',
                    label: 'Rule with the Army',
                    icon: '🪖',
                    description: 'Suspend the Reichstag and let General von Schleicher govern by emergency decree, with soldiers behind him.',
                    effects: { strength: 8, freedom: -8 },
                    flags: ['schleicher'],
                    next: 'army-rule',
                },
            ],
        },

        'army-rule': {
            kind: 'cinematic',
            id: 'army-rule',
            environment: 'berlin-1933',
            next: 'ending',
            shots: [
                { path: [[24, 14, 30], [12, 10, 10]], lookPath: [[0, 12, -56], [0, 10, -58]], duration: 11, fov: 50 },
            ],
            narration: [
                say(C, 'You sign. Soldiers occupy the Reichstag and the party offices. The extremists call for an uprising, but the army has the guns.'),
                say(C, 'Germany is now ruled by generals. It is a harsh and unfree country, but it builds no death camps.'),
            ],
        },

        'quiet-years': {
            kind: 'cinematic',
            id: 'quiet-years',
            environment: 'berlin-1933',
            place: { title: 'Berlin', subtitle: '1924 to 1932' },
            next: 'republic-test',
            cast: [{ id: 'stresemann', position: [-4, 0, -14], facing: 0.2, pose: 'idle' }],
            shots: [
                { path: [[20, 26, 70], [8, 16, 40]], lookPath: [[0, 20, -60], [0, 16, -56]], duration: 9, fov: 52 },
                { path: [[4, 9, 10], [2, 8, 4]], lookPath: [[-4, 6, -14]], duration: 9, fov: 48 },
                { path: [[-24, 12, 30], [-14, 10, 16]], lookPath: [[0, 14, -58], [0, 12, -56]], duration: 9, fov: 50 },
                { path: [[14, 20, 56], [22, 26, 72]], lookPath: [[0, 14, -56], [0, 18, -60]], duration: 9, fov: 52 },
            ],
            narration: [
                say(C, 'Without its best speaker the Nazi party breaks into quarrelling groups. A new currency ends the inflation, and Gustav Stresemann makes peace with France.'),
                say(C, 'But the Great Depression comes all the same. In 1929 Stresemann dies and Wall Street crashes. By 1932 six million Germans have no work.'),
                say(C, 'Communists and nationalists fight in the streets. The Republic meets its hardest test without Hitler, but not without enemies.'),
                say(C, 'You are now President Paul von Hindenburg, eighty-five years old. The Reichstag cannot agree on anything, and the next move is yours.'),
            ],
        },

        'republic-test': {
            kind: 'choice',
            id: 'republic-test',
            environment: 'reich-office-1933',
            title: 'The President\'s decision',
            prompt: 'Six million people without work, and a parliament that cannot agree. How do you govern, Herr Reichspräsident?',
            cast: [
                { id: 'hindenburg', position: [2, 0, -8], facing: 0.05, pose: 'think' },
                { id: 'schleicher', position: [11, 0, 0.5], facing: -0.7, pose: 'idle' },
            ],
            camera: { position: [0, 10, 20], target: [1, 7, -6] },
            options: [
                {
                    id: 'public-works',
                    label: 'A Grand Coalition and Public Works',
                    icon: '🏗️',
                    description: 'Bring the Social Democrats and the moderate right into one government. Borrow money and put the unemployed to work building roads and houses.',
                    effects: { freedom: 6, diplomacy: 5 },
                    flags: ['public-works'],
                    next: 'republic-holds',
                },
                {
                    id: 'decree-rule', speaker: 'schleicher',
                    label: 'Govern by Decree',
                    icon: '📜',
                    description: 'Cut spending to balance the budget. When the Reichstag refuses, rule by emergency decree with the army behind you.',
                    effects: { strength: 5, freedom: -6 },
                    flags: ['decree-rule'],
                    next: 'army-rule',
                },
            ],
        },

        'republic-holds': {
            kind: 'cinematic',
            id: 'republic-holds',
            environment: 'berlin-1933',
            next: 'ending',
            shots: [
                { path: [[-20, 18, 60], [-6, 11, 26]], lookPath: [[0, 18, -58], [0, 14, -56]], duration: 12, fov: 50 },
            ],
            narration: [
                say(C, 'The coalition barely survives its first winter. But the work programmes bring wages back into millions of homes, and by 1935 the worst is over.'),
                say(C, 'The extremists lose votes at every election. The Republic that so many people had written off lives to see its twentieth birthday.'),
            ],
        },

        torchlight: {
            kind: 'cinematic',
            id: 'torchlight',
            environment: 'berlin-fire-1933',
            place: { title: 'Berlin', subtitle: '30 January 1933' },
            next: 'reichstag-fire',
            shots: [
                { path: [[-34, 12, 34], [-20, 9, 26]], lookPath: [[0, 6, 14], [6, 6, 14]], duration: 10, fov: 50 },
                { path: [[20, 20, 50], [10, 14, 36]], lookPath: [[0, 16, -58], [0, 12, -40]], duration: 10, fov: 52 },
            ],
            narration: [
                say(C, 'At noon on 30 January 1933 you swear in Adolf Hitler as chancellor of Germany.'),
                say(C, 'That night his storm troopers march through Berlin with torches for hours. Papen believes he has hired Hitler. In truth, Hitler has hired him.'),
            ],
        },

        'reichstag-fire': {
            kind: 'cinematic',
            id: 'reichstag-fire',
            environment: 'berlin-fire-1933',
            place: { title: 'The Reichstag', subtitle: '27 February 1933' },
            next: 'decree-choice',
            cast: [{ id: 'goebbels', position: [10, 0, -6], facing: -0.5, pose: 'command' }],
            shots: [
                { path: [[30, 18, 60], [14, 12, 26]], lookPath: [[0, 26, -60], [0, 20, -58]], duration: 10, fov: 52 },
                { path: [[18, 8, 10], [16, 7, 4]], lookPath: [[10, 6, -6]], duration: 9, fov: 46 },
                { path: [[-12, 10, 20], [-8, 12, 30]], lookPath: [[0, 24, -60], [0, 26, -60]], duration: 8, fov: 52 },
            ],
            narration: [
                say(C, 'Four weeks later, on the night of 27 February, the Reichstag is on fire. The police find a young Dutch communist inside.'),
                say(C, 'Before the flames are out, the Nazi leaders call it the start of a communist revolution. Joseph Goebbels, their propaganda chief, makes sure every newspaper says so.'),
                say(C, 'The next morning Hitler brings a paper to your desk.'),
            ],
        },

        'decree-choice': {
            kind: 'choice',
            id: 'decree-choice',
            environment: 'reich-office-1933',
            title: 'The emergency decree',
            prompt: 'This decree ends freedom of speech, of the press and of assembly, and allows arrest without trial. Do you sign it?',
            cast: [{ id: 'hindenburg', position: [2, 0, -8], facing: 0.05, pose: 'think' }],
            camera: { position: [0, 10, 20], target: [1, 7, -6] },
            options: [
                {
                    id: 'sign', historical: true,
                    label: 'Sign the Decree',
                    icon: '✒️',
                    description: 'It is only until the danger has passed, they tell you. Sign, and let the police do their work.',
                    effects: { chaos: 10, freedom: -20, strength: 6 },
                    flags: ['decree'],
                    next: 'dictatorship',
                },
                {
                    id: 'refuse',
                    label: 'Refuse, and Disarm the Storm Troopers',
                    icon: '🛑',
                    description: 'Demand a real investigation of the fire. Take away the storm troopers\' police powers and order the army to guard the Reichstag.',
                    effects: { freedom: 8, chaos: 8 },
                    flags: ['refuse-decree'],
                    next: 'sa-battle',
                },
            ],
        },

        'sa-battle': { kind: 'battle', id: 'sa-battle', environment: 'berlin-1933', battle: sa },

        'sa-crushed': {
            kind: 'cinematic',
            id: 'sa-crushed',
            environment: 'berlin-1933',
            next: 'ending',
            shots: [
                { path: [[-14, 16, 50], [-4, 10, 18]], lookPath: [[0, 16, -58], [0, 12, -56]], duration: 12, fov: 50 },
            ],
            narration: [
                say(C, 'The storm troopers break against the police lines, and the army stays loyal to you. You dismiss Hitler. The Nazi leaders are charged with insurrection.'),
                say(C, 'The Republic is wounded and will need years to heal. But it has shown that it can defend itself.'),
            ],
        },

        dictatorship: {
            kind: 'cinematic',
            id: 'dictatorship',
            environment: 'berlin-1933',
            next: 'war-years',
            cast: [{ id: 'goebbels', position: [8, 0, -10], facing: -0.4, pose: 'command' }],
            shots: [
                { path: [[26, 20, 48], [14, 14, 20]], lookPath: [[0, 18, -58], [0, 14, -56]], duration: 10, fov: 52 },
                { path: [[14, 8, 8], [12, 7, 2]], lookPath: [[8, 6, -10]], duration: 9, fov: 46 },
                { path: [[-20, 10, 30], [-10, 8, 24]], lookPath: [[4, 5, 14], [8, 5, 14]], duration: 9, fov: 50 },
            ],
            narration: [
                say(C, 'The decree becomes law. Within days thousands of communists and social democrats are in prison, and the rights it suspends are never given back.'),
                say(C, 'On 23 March the Reichstag votes to let Hitler make laws without it. Only the Social Democrats vote no. Their leader, Otto Wels, says: you can take our freedom and our lives, but not our honour.'),
                say(C, 'Every other party is banned. Jewish Germans are driven out of their jobs and schools. When President Hindenburg dies in 1934, the army swears its oath to Hitler in person.'),
            ],
        },

        // ── ACT IV: the Wolf's Lair, 1944. You are Colonel von Stauffenberg ─
        'war-years': {
            kind: 'cinematic',
            id: 'war-years',
            environment: 'berlin-1944',
            place: { title: 'Germany', subtitle: '1939 to 1944' },
            next: 'wolf-intro',
            shots: [
                { path: [[30, 26, 50], [16, 18, 26]], lookPath: [[0, 12, -60], [0, 10, -60]], duration: 10, fov: 52 },
                { path: [[-26, 9, 34], [-22, 8, 26]], lookPath: [[-28, 2, 20], [-10, 10, -60]], duration: 10, fov: 50 },
            ],
            narration: [
                say(C, 'In 1939 Hitler starts a world war. His regime murders six million Jews in the Holocaust, and millions of other people beside them.'),
                say(C, 'By the summer of 1944 the war is lost and German cities are burning. Still he will not stop.'),
                say(C, 'A group of army officers has decided that only one way is left. They will kill him.'),
            ],
        },

        'wolf-intro': {
            kind: 'cinematic',
            id: 'wolf-intro',
            environment: 'wolfsschanze-1944',
            place: { title: 'The Wolf\'s Lair, East Prussia', subtitle: '20 July 1944' },
            next: 'explore-wolfsschanze',
            cast: [
                { id: 'stauffenberg', position: [4, 0, 10], facing: 0.1, pose: 'idle' },
                { id: 'haeften', position: [14, 0, 9], facing: -0.9, pose: 'idle' },
            ],
            shots: [
                { path: [[8, 9, 24], [6, 8, 20]], lookPath: [[4, 7, 10], [4, 7, 10]], duration: 9, fov: 42 },
                { path: [[0, 13, 28], [0, 11, 22]], lookPath: [[0, 4, -2], [0, 4, -2]], duration: 9, fov: 50 },
                { path: [[8, 9, 22], [10, 8.5, 20]], lookPath: [[14, 7, 9], [14, 7, 9]], duration: 8, fov: 42 },
            ],
            narration: [
                say(C, 'You are now Colonel Claus von Stauffenberg. In Africa you lost your right hand, two fingers of your left hand and one eye.'),
                say(C, 'You are the only plotter who is allowed into Hitler\'s daily briefing. In your briefcase are two packets of explosive.'),
                say(HAEFTEN, 'Colonel, they have moved the briefing forward by half an hour. We must be quick.'),
            ],
        },

        'explore-wolfsschanze': {
            kind: 'explore',
            id: 'explore-wolfsschanze',
            environment: 'wolfsschanze-1944',
            prompt: 'Walk through the briefing hut and check it. Then decide what to do with the briefcase.',
            camera: { position: [2, 13, 24], target: [0, 4, -4] },
            walk: {
                player: 'stauffenberg', start: [4, 0, 10], facing: Math.PI,
                bounds: [-17, 17, 2.4, 13],
                blocks: [[-7, 3, 2.6], [-1, 3.4, 2.6], [14, 9, 2.3], [-13, 10, 2.3]],
            },
            cast: [
                { id: 'haeften', position: [14, 0, 9], facing: -0.9, pose: 'idle' },
                { id: 'fellgiebel', position: [-13, 0, 10], facing: 0.9, pose: 'think' },
            ],
            hotspots: [
                {
                    id: 'windows', position: [-20, 8, 6], label: 'The Open Windows', icon: '🪟',
                    title: 'A Wooden Hut on a Hot Day',
                    description: 'Today\'s briefing has been moved out of the concrete bunker and into this wooden hut, and every window is open. In a sealed bunker the blast would kill everyone. In here, much of it will escape.',
                },
                {
                    id: 'table', position: [7, 5.4, -1], label: 'The Map Table', icon: '🗺️',
                    title: 'Two Oak Supports',
                    description: 'The long map table stands on two thick blocks of oak instead of legs. Anything left on the wrong side of one will be shielded from the blast.',
                },
                {
                    id: 'fellgiebel', position: [-13, 6, 10], label: 'General Fellgiebel', icon: '☎️', speaker: 'fellgiebel',
                    title: 'Erich Fellgiebel',
                    description: 'When I hear the explosion I will cut every telephone line out of this place. Berlin must act within the hour. If they hesitate, we all hang.',
                },
                {
                    id: 'haeften', position: [14, 6, 9], label: 'Lieutenant von Haeften', icon: '🧪', speaker: 'haeften',
                    title: HAEFTEN,
                    description: 'We only had time to set the fuse on one packet, Colonel. The second is still in my bag. Once a fuse is set, the acid needs about ten minutes to eat through the wire.',
                },
                {
                    id: 'briefcase', position: [3.2, 3, 2.4], label: 'Pick Up the Briefcase', icon: '💼',
                    title: '12:37',
                    description: 'The briefing has started without you. A sergeant is standing in the doorway, telling you to hurry.',
                    advancesTo: 'valkyrie-choice',
                },
            ],
        },

        'valkyrie-choice': {
            kind: 'choice',
            id: 'valkyrie-choice',
            environment: 'wolfsschanze-1944',
            title: 'Stauffenberg\'s choice',
            prompt: 'One packet is armed, and the meeting has begun. What do you do, Colonel?',
            cast: [
                { id: 'stauffenberg', position: [4, 0, 5], facing: -0.3, pose: 'think' },
                { id: 'haeften', position: [9.5, 0, 6], facing: -0.8, pose: 'idle' },
            ],
            camera: { position: [6, 9, 22], target: [2, 6, 0] },
            options: [
                {
                    id: 'one-charge', historical: true,
                    label: 'Go In with One Charge',
                    icon: '⏱️',
                    description: 'There is no more time. Carry the briefcase in as it is, put it down near Hitler and leave to take a telephone call.',
                    effects: { chaos: 6 },
                    flags: ['one-charge'],
                    next: 'bomb-fails',
                },
                {
                    id: 'two-charges', speaker: 'haeften',
                    label: 'Arm the Second Packet',
                    icon: '💣',
                    description: 'Make the sergeant wait. Set the second fuse, and stay at the table long enough to keep the briefcase on Hitler\'s side of the oak support.',
                    effects: { strength: 6, chaos: 10 },
                    flags: ['two-charges'],
                    next: 'bomb-kills',
                },
            ],
        },

        'bomb-fails': {
            kind: 'cinematic',
            id: 'bomb-fails',
            environment: 'wolfsschanze-1944',
            next: 'ending',
            shots: [
                { path: [[12, 12, 26], [6, 9, 14]], lookPath: [[0, 4, -2], [0, 3, -4]], duration: 12, fov: 50 },
            ],
            narration: [
                say(C, 'You set the briefcase under the table and leave to take a call. An officer finds it in his way and pushes it behind the oak support.'),
                say(C, 'At 12:42 it explodes. Four men die. Hitler walks out with burst eardrums and torn trousers.'),
                say(C, 'In Berlin your friends hesitate for hours. That night you are shot in the courtyard of the army headquarters. About two hundred people linked to the plot are executed.'),
            ],
        },

        'bomb-kills': {
            kind: 'cinematic',
            id: 'bomb-kills',
            environment: 'wolfsschanze-1944',
            next: 'bendler-battle',
            shots: [
                { path: [[12, 12, 26], [6, 9, 14]], lookPath: [[0, 4, -2], [0, 3, -4]], duration: 11, fov: 50 },
            ],
            narration: [
                say(C, 'At 12:42 two kilograms of explosive go off a few steps from Hitler, with nothing in between. Adolf Hitler is dead.'),
                say(C, 'You fly to Berlin, where Operation Valkyrie has begun. The reserve army is ordered to take the capital. But the SS is not beaten yet.'),
            ],
        },

        'bendler-battle': { kind: 'battle', id: 'bendler-battle', environment: 'berlin-1944', battle: bendler },

        'valkyrie-wins': {
            kind: 'cinematic',
            id: 'valkyrie-wins',
            environment: 'berlin-1944',
            next: 'ending',
            shots: [
                { path: [[-15, 6, 6], [-9, 6.5, -8]], lookPath: [[4, 10, -62], [2, 11, -66]], duration: 12, fov: 54 },
                { path: [[3, 5, -20], [1.4, 7, -30]], lookPath: [[0, 12, -70], [0, 18, -72]], duration: 11, fov: 52 },
            ],
            narration: [
                say(C, 'By midnight the army holds the government quarter. Himmler is under arrest, and the radio announces that Germany will ask for an armistice.'),
                say(C, 'The Allies still demand unconditional surrender. But the death camps are opened months earlier than in our history, and the war in Europe ends that autumn.'),
            ],
        },

        'valkyrie-crushed': {
            kind: 'cinematic',
            id: 'valkyrie-crushed',
            environment: 'berlin-1944',
            next: 'ending',
            shots: [
                { path: [[17, 5.4, 2], [11, 5.8, -10]], lookPath: [[-4, 10, -60], [-2, 9, -66]], duration: 12, fov: 54 },
            ],
            narration: [
                say(C, 'The SS holds Berlin. Heinrich Himmler names himself Hitler\'s successor and blames the army for the killing. Hundreds of officers are shot.'),
                say(C, 'Hitler is dead, but his regime fights on, and now it has a martyr.'),
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'republic-endures',
            title: 'The Republic Endures',
            subtitle: 'Hitler is stopped in time · German democracy survives',
            icon: '🕊️',
            color: '#2563EB',
            linkedTimelineId: 'art-school-timeline',
            priority: 10,
            requiresFlags: ['public-works'],
            epilogue: [
                { text: 'There is no Third Reich, no Second World War in Europe, and no Holocaust. Tens of millions of people who died in our history live out their lives.', hold: 4.4 },
                { text: 'Germany stays a difficult, divided democracy, but a democracy. Its scientists, many of them Jewish, are never forced to flee, and Berlin remains one of the great cities of the world.', hold: 4.4 },
                { text: 'Adolf Hitler is remembered, if at all, as a failed putschist from the 1920s.', hold: 3.6 },
            ],
        },
        {
            id: 'republic-defended',
            title: 'The Republic Endures',
            subtitle: 'The emergency decree is refused · the SA is broken',
            icon: '🕊️',
            color: '#2563EB',
            linkedTimelineId: 'art-school-timeline',
            priority: 10,
            requiresFlags: ['sa:won'],
            epilogue: [
                { text: 'In this world the Republic finds its nerve at the last possible moment. The Nazi leaders go to prison, and their voters drift back to the old parties as the economy recovers.', hold: 4.4 },
                { text: 'There is no Holocaust and no Second World War in Europe. A free Germany grows up with the memory of how close it came.', hold: 4 },
            ],
        },
        {
            id: 'beer-hall',
            title: 'The Beer Hall Victory',
            subtitle: 'The putsch succeeds · Hitler takes power in 1923',
            icon: '🍺',
            color: '#B91C1C',
            linkedTimelineId: 'beer-hall-success',
            priority: 10,
            requiresFlags: ['odeon:defeat'],
            epilogue: [
                { text: 'The march on Berlin plunges Germany into civil war. France and Belgium, already occupying the Ruhr, send their armies deeper into Germany.', hold: 4.4 },
                { text: 'Hitler\'s regime comes ten years early, before Germany has rebuilt its army. It is violent and short-lived, and the country is partitioned by its neighbours.', hold: 4.4 },
            ],
        },
        {
            id: 'beer-hall-open',
            title: 'The Beer Hall Victory',
            subtitle: 'The police step aside · Hitler takes power in 1923',
            icon: '🍺',
            color: '#B91C1C',
            linkedTimelineId: 'beer-hall-success',
            priority: 10,
            requiresFlags: ['let-pass'],
            epilogue: [
                { text: 'The march on Berlin plunges Germany into civil war. France and Belgium, already occupying the Ruhr, send their armies deeper into Germany.', hold: 4.4 },
                { text: 'Hitler\'s regime comes ten years early, before Germany has rebuilt its army. It is violent and short-lived, and the country is partitioned by its neighbours.', hold: 4.4 },
            ],
        },
        {
            id: 'generals',
            title: 'The Generals\' Republic',
            subtitle: 'The army takes control · the Nazis never reach power',
            icon: '🪖',
            color: '#57534E',
            priority: 9,
            requiresFlags: ['schleicher'],
            epilogue: [
                { text: 'Germany is ruled by soldiers and civil servants. Newspapers are censored and communists are jailed, but there are no death camps and no war of conquest.', hold: 4.4 },
                { text: 'In the 1940s the generals hand power back to an elected parliament, the way several European dictatorships of the 1930s eventually did.', hold: 4 },
            ],
        },
        {
            id: 'generals-decree',
            title: 'The Generals\' Republic',
            subtitle: 'Rule by decree · the army takes control',
            icon: '🪖',
            color: '#57534E',
            priority: 9,
            requiresFlags: ['decree-rule'],
            epilogue: [
                { text: 'Without Hitler, the Nazis never become a mass movement, but the Republic still dies. Germany is ruled by soldiers and civil servants for twenty years.', hold: 4.4 },
                { text: 'It is a cold, unfree country, but it starts no world war and builds no death camps.', hold: 4 },
            ],
        },
        {
            id: 'valkyrie',
            title: 'Valkyrie Succeeds',
            subtitle: 'Hitler is killed on 20 July 1944 · the war ends early',
            icon: '🎯',
            color: '#059669',
            linkedTimelineId: 'assassination-success',
            priority: 10,
            requiresFlags: ['bendler:won'],
            epilogue: [
                { text: 'The war in Europe ends about eight months early. In our history, more German soldiers died in those last ten months than in all the years of the war before, and hundreds of thousands of prisoners died in the camps.', hold: 5 },
                { text: 'Stauffenberg and his fellow conspirators are honoured in Germany as the men who tried to end the war, as they are in our history, but here they succeeded.', hold: 4.4 },
            ],
        },
        {
            id: 'himmler-reich',
            title: 'The Reich Without Hitler',
            subtitle: 'The bomb kills Hitler · the SS crushes the coup',
            icon: '⚫',
            color: '#3F3F46',
            priority: 10,
            requiresFlags: ['bendler:defeat'],
            epilogue: [
                { text: 'Himmler\'s regime fights on until the spring of 1945, when Germany is overrun from east and west, much as it was in our history.', hold: 4.4 },
                { text: 'The bomb changed who gave the orders, but not the end of the war. A regime is more than one man.', hold: 4 },
            ],
        },
        {
            id: 'downfall', historical: true,
            title: 'The Downfall',
            subtitle: 'Valkyrie fails · the war goes on to May 1945',
            icon: '🕯️',
            color: '#7F1D1D',
            priority: 5,
            epilogue: [
                { text: 'The war goes on for ten more months. Hitler kills himself in his Berlin bunker on 30 April 1945, and Germany surrenders a week later.', hold: 4.4 },
                { text: 'The war in Europe has killed more than forty million people. Six million Jews were murdered in the Holocaust. Germany is divided for forty-five years.', hold: 4.6 },
                { text: 'The Weimar Republic was not destroyed by one man. It fell because, at each turning point, the people who could have stopped him chose not to.', hold: 4.4 },
            ],
        },
    ],
};
