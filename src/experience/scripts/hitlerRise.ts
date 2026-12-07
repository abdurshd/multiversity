/* Rise of Hitler interactive episode: Munich 1923 → Berlin 1933 → the Wolf's Lair 1944.
   The player stands beside the people who could have stopped the Nazi movement at three
   turning points. Nazi symbols are never shown, by design. */
import type { BattleConfig, ExperienceScript } from '../types';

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
    objective: 'You command the police and army units the President has sent to the Reichstag. Hold the building and break the storm troopers who have come to take it.',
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

export const hitlerRiseScript: ExperienceScript = {
    chapterId: 'hitler-rise',
    title: 'The Republic\'s Last Line',
    era: 'Munich · 1923',
    startBeat: 'intro',
    initialStats: { chaos: 60, freedom: 45, diplomacy: 40, strength: 30 },
    defaultEnding: 'downfall',

    characters: {
        hindenburg: {
            id: 'hindenburg', name: 'Paul von Hindenburg', role: 'Field marshal and President of the Reich',
            face: '/images/chapters/hitler-rise/faces/paul-von-hindenburg.webp',
            outfit: 'frock-coat', robe: '#2d2f33', accent: '#8a6d3b', breeches: '#2a2b2e',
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
    },

    beats: {
        // ── ACT I: Munich, November 1923 ───────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'munich-1923',
            next: 'explore-munich',
            shots: [
                { path: [[14, 30, 92], [6, 17, 52], [2, 11, 26]], lookPath: [[0, 18, -50], [0, 13, -46], [0, 9, -40]], duration: 19, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Munich, November 1923. Germany is five years into a republic that many of its own citizens never wanted. The money has collapsed: a loaf of bread costs two hundred billion marks, and wages are paid twice a day so they can be spent before lunch.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Last night, in a beer hall across the river, a thirty-four-year-old agitator named Adolf Hitler fired a pistol into the ceiling and declared a "national revolution". He held the leaders of Bavaria at gunpoint until they promised to join him.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'They escaped in the night and ordered the police to stop him. This morning, about two thousand of his followers are marching on the city centre.', hold: 4 },
                { speaker: 'The Chronicle', text: 'You will stand at three moments where the Republic could still have been saved. The first is here, at the Feldherrnhalle.', hold: 3.8 },
            ],
        },

        'explore-munich': {
            kind: 'explore',
            id: 'explore-munich',
            environment: 'munich-1923',
            prompt: 'Look around Odeonsplatz, then join the police cordon at the Feldherrnhalle.',
            camera: { position: [4, 24, 74], target: [0, 9, -26] },
            hotspots: [
                {
                    id: 'banknotes',
                    position: [-16, 3, -2],
                    closeUp: { path: [[-6, 8, 12]], lookPath: [[-16, 2, -3]], duration: 1 },
                    label: 'A Cart of Banknotes',
                    icon: '💸',
                    title: 'Hyperinflation',
                    description: 'In 1914 a dollar bought four marks. This month it buys four trillion. Families who saved all their lives have lost everything, and they blame the Republic. People like the men marching today promise to punish whoever is responsible.',
                },
                {
                    id: 'residenz',
                    position: [-28, 6, 6],
                    closeUp: { path: [[-8, 12, 22]], lookPath: [[-30, 10, 2]], duration: 1 },
                    label: 'The Residenz',
                    icon: '🏰',
                    title: 'A Government Held Hostage',
                    description: 'Gustav von Kahr, who governs Bavaria, spent last night at gunpoint in the beer hall and gave his word to join the putsch. Released on his honour, he broke it within hours and ordered the police and the army to resist.',
                },
                {
                    id: 'theatine',
                    position: [26, 6, -30],
                    closeUp: { path: [[10, 12, -6]], lookPath: [[28, 14, -36]], duration: 1 },
                    label: 'The Crowd',
                    icon: '👥',
                    title: 'Whose Side Is Munich On?',
                    description: 'Many people on the square cheer the marchers. Bavaria is full of veterans who believe the army was "stabbed in the back" in 1918 by politicians in Berlin, a lie that Hitler repeats in every speech.',
                },
                {
                    id: 'cordon',
                    position: [0, 4, -30],
                    closeUp: { path: [[4, 9, -6]], lookPath: [[0, 5, -32]], duration: 1 },
                    label: 'The Police Cordon',
                    icon: '🛡️',
                    title: 'About a Hundred Policemen',
                    description: 'Barely a hundred officers of the Bavarian State Police block the narrow way past the Feldherrnhalle. Behind them is the War Ministry, where the putschists want to link up with their comrades inside. The column is minutes away.',
                    advancesTo: 'putsch-choice',
                },
            ],
        },

        'putsch-choice': {
            kind: 'choice',
            id: 'putsch-choice',
            environment: 'munich-1923',
            title: 'The column is coming',
            prompt: 'Two thousand men are marching towards the cordon, some of them armed. What should the police do?',
            camera: { position: [6, 13, 18], target: [0, 6, -30] },
            options: [
                {
                    id: 'hold', historical: true,
                    label: 'Hold the Cordon',
                    icon: '🛡️',
                    description: 'Stand across the street at the Feldherrnhalle and stop the march, by force if necessary.',
                    effects: { strength: 4, freedom: 2 },
                    flags: ['hold'],
                    next: 'odeon-battle',
                },
                {
                    id: 'let-pass',
                    label: 'Let Them Pass',
                    icon: '🚶',
                    description: 'Nobody wants to fire on veterans. Step aside and leave the politicians to sort it out.',
                    effects: { chaos: 15, freedom: -10 },
                    flags: ['let-pass'],
                    next: 'putsch-wins',
                },
                {
                    id: 'arrest-leaders',
                    label: 'Arrest the Leaders First',
                    icon: '🚓',
                    description: 'Send detectives to seize Hitler, Göring and Ludendorff at the beer hall before the column can form up.',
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
            next: 'trial',
            shots: [
                { path: [[-18, 9, 34], [-8, 7, 14]], lookPath: [[0, 6, -18], [0, 5, -26]], duration: 11, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At dawn, police detectives walk into the beer hall, where the putschists are asleep among the tables. Hitler, Göring and the other leaders are arrested before the march can begin. Not a shot is fired.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Without martyrs, there is no legend of the "fallen heroes of the Feldherrnhalle". The leaders will go on trial in Munich in February.', hold: 4 },
            ],
        },

        'putsch-fails': {
            kind: 'cinematic',
            id: 'putsch-fails',
            environment: 'munich-1923',
            next: 'trial',
            shots: [
                { path: [[10, 10, 26], [4, 8, 6]], lookPath: [[0, 4, -24], [0, 4, -30]], duration: 12, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The column breaks at the cordon. As in our history, sixteen marchers and four policemen lie dead on the cobbles. Hitler dislocates his shoulder in the fall and is driven away. He is arrested two days later.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Ludendorff walks straight through the police line and is taken into custody. The putsch is over in less than a minute. The question now is what the Republic will do with the men who tried to overthrow it.', hold: 4.2 },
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
                { speaker: 'The Chronicle', text: 'The cordon opens and the column pours into the War Ministry. By evening, Hitler and Ludendorff have declared a "national government" from the balcony of the Residenz.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'They mean to march on Berlin, the way Mussolini marched on Rome a year earlier. This time, the army in Bavaria goes with them.', hold: 4 },
            ],
        },

        // ── The trial, Munich 1924 ─────────────────────────────────────────
        trial: {
            kind: 'choice',
            id: 'trial',
            environment: 'munich-court-1924',
            title: 'The judge\'s sentence',
            prompt: 'Hitler has used the trial as a stage and the newspapers have printed every word. Judge Georg Neithardt must decide his punishment for high treason.',
            camera: { position: [0, 11, 20], target: [0, 5.2, -10] },
            options: [
                {
                    id: 'lenient', historical: true,
                    label: 'Five Years, Early Parole',
                    icon: '⚖️',
                    description: 'The minimum sentence, in comfortable fortress confinement, with parole after a few months for good behaviour.',
                    effects: { chaos: 8, freedom: -4 },
                    flags: ['lenient'],
                    next: 'golden-years',
                },
                {
                    id: 'deport',
                    label: 'Deport Him to Austria',
                    icon: '🛂',
                    description: 'Hitler is an Austrian citizen. The law says a foreigner convicted of treason must be expelled from Germany. Apply the law.',
                    effects: { diplomacy: 3, strength: 3 },
                    flags: ['deport', 'contained'],
                    next: 'quiet-years',
                },
                {
                    id: 'full-term',
                    label: 'Full Term, No Parole',
                    icon: '🔒',
                    description: 'Treat the attack on the Republic as the crime it was. Every day of the sentence is served, in an ordinary prison.',
                    effects: { strength: 4, freedom: 2 },
                    flags: ['full-term', 'contained'],
                    next: 'quiet-years',
                },
            ],
        },

        // ── ACT II: the Republic's good years, and the crash ──────────────
        'golden-years': {
            kind: 'cinematic',
            id: 'golden-years',
            environment: 'berlin-1933',
            next: 'hindenburg-choice',
            cast: [{ id: 'stresemann', position: [-4, 0, -14], facing: 0.2, pose: 'idle' }],
            shots: [
                { path: [[20, 26, 70], [8, 16, 40]], lookPath: [[0, 20, -60], [0, 16, -56]], duration: 9, fov: 52 },
                { path: [[4, 9, 10], [2, 8, 4]], lookPath: [[-4, 6, -14]], duration: 9, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Hitler serves nine months in Landsberg fortress, where he dictates a book called Mein Kampf. Meanwhile the Republic recovers. A new currency ends the inflation, and American loans rebuild the factories.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Gustav Stresemann, the foreign minister, makes peace with France and wins the Nobel Peace Prize. In the 1928 election the Nazis get two point six per cent of the vote.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Then, in October 1929, Stresemann dies of a stroke at fifty-one. Three weeks later, Wall Street crashes. The loans stop, the factories close, and by 1932 six million Germans are out of work.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Desperate voters turn to the extremes. In July 1932, the Nazis become the largest party in the Reichstag.', hold: 3.8 },
            ],
        },

        'hindenburg-choice': {
            kind: 'choice',
            id: 'hindenburg-choice',
            environment: 'reich-office-1933',
            title: 'The President\'s decision',
            prompt: 'January 1933. No government can win a majority in the Reichstag. President Hindenburg, eighty-five years old, must choose the next chancellor.',
            cast: [{ id: 'hindenburg', position: [2, 0, -8], facing: 0.05, pose: 'think' }],
            camera: { position: [0, 10, 20], target: [1, 7, -6] },
            options: [
                {
                    id: 'appoint', historical: true,
                    label: 'Appoint Hitler, Tame Him',
                    icon: '🤝',
                    description: 'Franz von Papen\'s plan: make Hitler chancellor with only two other Nazis in the cabinet. "In two months we will have pushed him into a corner so hard he will squeak."',
                    effects: { chaos: 12, freedom: -12 },
                    flags: ['appointed'],
                    next: 'reichstag-fire',
                },
                {
                    id: 'schleicher',
                    label: 'Rule With the Army',
                    icon: '🪖',
                    description: 'Keep General Kurt von Schleicher as chancellor, suspend the Reichstag and govern by emergency decree with the army behind him.',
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
                { speaker: 'The Chronicle', text: 'Hindenburg signs the decree. Troops occupy the Reichstag and the party offices. The Nazis call for an uprising, but the army has the guns, and Hitler, who has always promised to win power legally, hesitates.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Germany is now a dictatorship of generals: harsh, unfree, but not murderous on a mass scale.', hold: 3.8 },
            ],
        },

        'quiet-years': {
            kind: 'cinematic',
            id: 'quiet-years',
            environment: 'berlin-1933',
            next: 'republic-test',
            cast: [{ id: 'stresemann', position: [-4, 0, -14], facing: 0.2, pose: 'idle' }],
            shots: [
                { path: [[20, 26, 70], [8, 16, 40]], lookPath: [[0, 20, -60], [0, 16, -56]], duration: 9, fov: 52 },
                { path: [[4, 9, 10], [2, 8, 4]], lookPath: [[-4, 6, -14]], duration: 9, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Without its leader, the Nazi party splits into quarrelling factions. A new currency ends the inflation, American loans rebuild the factories, and Gustav Stresemann makes peace with France.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'But the Great Depression comes anyway. Stresemann dies in 1929 and, by 1932, six million Germans are out of work. Communists and nationalists fight in the streets. The Republic faces its hardest test without Hitler, but not without enemies.', hold: 4.8 },
            ],
        },

        'republic-test': {
            kind: 'choice',
            id: 'republic-test',
            environment: 'reich-office-1933',
            title: 'The President\'s decision',
            prompt: '1932. Six million unemployed, and the Reichstag is deadlocked. How should President Hindenburg govern through the crisis?',
            cast: [{ id: 'hindenburg', position: [2, 0, -8], facing: 0.05, pose: 'think' }],
            camera: { position: [0, 10, 20], target: [1, 7, -6] },
            options: [
                {
                    id: 'public-works',
                    label: 'A Grand Coalition and Public Works',
                    icon: '🏗️',
                    description: 'Bring the Social Democrats and the moderate right into one government, borrow money and put the unemployed to work building roads and houses.',
                    effects: { freedom: 6, diplomacy: 5 },
                    flags: ['public-works'],
                    next: 'republic-holds',
                },
                {
                    id: 'decree-rule',
                    label: 'Govern by Decree',
                    icon: '📜',
                    description: 'Cut spending to balance the budget, and rule by emergency decree when the Reichstag refuses.',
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
                { speaker: 'The Chronicle', text: 'The coalition barely survives its first winter. But the work programmes bring wages back to millions of homes, and by 1935 the worst of the Depression is over.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The extremists lose votes in every election. The Weimar Republic, which so many had written off, lives to celebrate its twentieth birthday.', hold: 4 },
            ],
        },

        // ── ACT III: 1933 ──────────────────────────────────────────────────
        'reichstag-fire': {
            kind: 'cinematic',
            id: 'reichstag-fire',
            environment: 'berlin-fire-1933',
            next: 'decree-choice',
            cast: [{ id: 'goebbels', position: [10, 0, -6], facing: -0.5, pose: 'command' }],
            shots: [
                { path: [[30, 18, 60], [14, 12, 26]], lookPath: [[0, 26, -60], [0, 20, -58]], duration: 10, fov: 52 },
                { path: [[18, 8, 10], [16, 7, 4]], lookPath: [[10, 6, -6]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On 30 January 1933, Hindenburg appoints Hitler chancellor. Storm troopers march through Berlin with torches all night. Papen thinks he has hired Hitler. In fact Hitler has hired him.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Four weeks later, on the night of 27 February, the Reichstag is on fire. A young Dutch communist is found inside. Before the flames are out, the Nazi leaders are calling it the start of a communist revolution.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'Joseph Goebbels, the party\'s propaganda chief, will turn the fire into the excuse they have been waiting for.', hold: 3.6 },
            ],
        },

        'decree-choice': {
            kind: 'choice',
            id: 'decree-choice',
            environment: 'reich-office-1933',
            title: 'The emergency decree',
            prompt: '28 February 1933. Hitler brings Hindenburg a decree "for the protection of the people and the state". It suspends freedom of speech, the press and assembly, and allows arrest without trial.',
            cast: [{ id: 'hindenburg', position: [2, 0, -8], facing: 0.05, pose: 'think' }],
            camera: { position: [0, 10, 20], target: [1, 7, -6] },
            options: [
                {
                    id: 'sign', historical: true,
                    label: 'Sign the Decree',
                    icon: '✒️',
                    description: 'Hindenburg signs. Thousands of communists and social democrats are arrested within days. The rights it suspends will never be restored under Hitler.',
                    effects: { chaos: 10, freedom: -20, strength: 6 },
                    flags: ['decree'],
                    next: 'dictatorship',
                },
                {
                    id: 'refuse',
                    label: 'Refuse, and Disarm the SA',
                    icon: '🛑',
                    description: 'Demand a proper investigation of the fire, cancel the storm troopers\' police powers and order the army to protect the Reichstag.',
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
                { speaker: 'The Chronicle', text: 'The storm troopers break against the police lines. The army stays loyal to the President. Hitler is dismissed and the Nazi leaders are charged with insurrection.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The Republic has been wounded, and it will take years to heal. But it has shown that it can defend itself.', hold: 3.8 },
            ],
        },

        dictatorship: {
            kind: 'cinematic',
            id: 'dictatorship',
            environment: 'berlin-1933',
            next: 'explore-wolfsschanze',
            cast: [{ id: 'goebbels', position: [8, 0, -10], facing: -0.4, pose: 'command' }],
            shots: [
                { path: [[26, 20, 48], [14, 14, 20]], lookPath: [[0, 18, -58], [0, 14, -56]], duration: 10, fov: 52 },
                { path: [[14, 8, 8], [12, 7, 2]], lookPath: [[8, 6, -10]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On 23 March 1933, the Reichstag votes for the Enabling Act, which lets Hitler make laws without parliament. Only the Social Democrats vote against. Their leader, Otto Wels, tells the Nazis: "You can take our lives and our freedom, but not our honour."', hold: 5 },
                { speaker: 'The Chronicle', text: 'Within months every other party is banned, the unions are crushed and Jewish Germans are driven out of public life. When Hindenburg dies in 1934, the army swears an oath of loyalty to Hitler personally.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'In 1939, Hitler starts a world war. His regime murders six million Jews in the Holocaust, along with millions of others. By 1944 the war is lost, and a group of officers has decided to kill him.', hold: 4.6 },
            ],
        },

        // ── ACT IV: the Wolf's Lair, 20 July 1944 ──────────────────────────
        'explore-wolfsschanze': {
            kind: 'explore',
            id: 'explore-wolfsschanze',
            environment: 'wolfsschanze-1944',
            prompt: 'Look around the briefing hut at the Wolf\'s Lair, then decide what to do with the briefcase.',
            camera: { position: [2, 13, 24], target: [0, 4, -4] },
            cast: [{ id: 'stauffenberg', position: [10, 0, 6], facing: -0.7, pose: 'think' }],
            hotspots: [
                {
                    id: 'windows',
                    position: [-14, 7, -6],
                    closeUp: { path: [[-4, 9, 8]], lookPath: [[-15, 7, -8]], duration: 1 },
                    label: 'Open Windows',
                    icon: '🪟',
                    title: 'A Hot Day in East Prussia',
                    description: 'The conference has been moved from a concrete bunker to this wooden hut, and on such a hot day all the windows are open. A bomb in a sealed bunker would kill everyone. In here, much of the blast will escape.',
                },
                {
                    id: 'table',
                    position: [0, 4, -2],
                    closeUp: { path: [[6, 9, 10]], lookPath: [[0, 3, -2]], duration: 1 },
                    label: 'The Map Table',
                    icon: '🗺️',
                    title: 'Two Heavy Oak Supports',
                    description: 'The long table stands on two massive wooden blocks instead of legs. Whatever is placed on the wrong side of one will be shielded from the blast.',
                },
                {
                    id: 'telephone',
                    position: [14, 5, -10],
                    closeUp: { path: [[6, 9, 2]], lookPath: [[14, 4, -11]], duration: 1 },
                    label: 'The Signals Bunker',
                    icon: '☎️',
                    title: 'General Fellgiebel\'s Task',
                    description: 'General Erich Fellgiebel, the army\'s chief of signals, is in the plot. After the explosion he must cut the Wolf\'s Lair off from the world, so that only the plotters\' orders reach Berlin.',
                },
                {
                    id: 'briefcase',
                    position: [3, 2, 1],
                    closeUp: { path: [[8, 7, 10]], lookPath: [[3, 1.5, 0]], duration: 1 },
                    label: 'The Briefcase',
                    icon: '💼',
                    title: 'Two Packets of Explosive',
                    description: 'Colonel Claus von Stauffenberg has two one-kilogram packets of explosive in his briefcase. While he was arming them in a side room, a sergeant knocked at the door to hurry him. Only one fuse has been set.',
                    advancesTo: 'valkyrie-choice',
                },
            ],
        },

        'valkyrie-choice': {
            kind: 'choice',
            id: 'valkyrie-choice',
            environment: 'wolfsschanze-1944',
            title: 'Stauffenberg\'s choice',
            prompt: '12:37, 20 July 1944. The meeting has already started. Stauffenberg has a few seconds before he must go in.',
            cast: [{ id: 'stauffenberg', position: [4, 0, 4], facing: -0.3, pose: 'think' }],
            camera: { position: [6, 9, 22], target: [2, 6, 0] },
            options: [
                {
                    id: 'one-charge', historical: true,
                    label: 'Go In With One Charge',
                    icon: '⏱️',
                    description: 'There is no time. Take the briefcase in as it is, set it down near Hitler and leave the room on a pretext.',
                    effects: { chaos: 6 },
                    flags: ['one-charge'],
                    next: 'bomb-fails',
                },
                {
                    id: 'two-charges',
                    label: 'Arm the Second Packet',
                    icon: '💣',
                    description: 'Make the sergeant wait. Set the second fuse, and stay at the table long enough to keep the briefcase on Hitler\'s side of the support.',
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
                { speaker: 'The Chronicle', text: 'A staff officer, Colonel Heinz Brandt, finds the briefcase in his way and pushes it to the far side of the oak support. At 12:42 the bomb explodes. Four men die. Hitler stands up with burst eardrums and a torn pair of trousers.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'In Berlin, the plotters hesitate for hours. That night Stauffenberg is shot in the courtyard of the Bendlerblock. Some two hundred people connected to the plot are executed in the months that follow.', hold: 4.6 },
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
                { speaker: 'The Chronicle', text: 'At 12:42 two kilograms of explosive go off a few steps from Hitler. This time there is no shield between him and the blast. Adolf Hitler is dead.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Stauffenberg flies back to Berlin, where Operation Valkyrie has begun: the Replacement Army is ordered to take control of the capital. But the SS and the party are not finished yet.', hold: 4.4 },
            ],
        },

        'bendler-battle': { kind: 'battle', id: 'bendler-battle', environment: 'berlin-1944', battle: bendler },

        'valkyrie-wins': {
            kind: 'cinematic',
            id: 'valkyrie-wins',
            environment: 'berlin-1944',
            next: 'ending',
            shots: [
                { path: [[-16, 16, 46], [-6, 10, 20]], lookPath: [[0, 12, -40], [0, 10, -42]], duration: 12, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'By midnight the army holds the government quarter. Himmler is arrested, Goebbels is dead, and the radio announces that the new government will seek an armistice.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The western Allies insist on unconditional surrender, but the death camps are opened months earlier than in our history, and the war in Europe ends in the autumn of 1944.', hold: 4.4 },
            ],
        },

        'valkyrie-crushed': {
            kind: 'cinematic',
            id: 'valkyrie-crushed',
            environment: 'berlin-1944',
            next: 'ending',
            shots: [
                { path: [[16, 14, 40], [8, 9, 16]], lookPath: [[0, 10, -40], [0, 8, -42]], duration: 12, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The SS holds Berlin. Heinrich Himmler names himself Hitler\'s successor and blames the assassination on the army. Hundreds of officers are shot.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Hitler is dead, but his regime fights on, and now it has a martyr.', hold: 3.6 },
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
