/* The French Revolution interactive episode: Paris 1789 → eight realities. */
import type { BattleConfig, ExperienceScript } from '../types';

const FRENCH = { side: 'player' as const, color: '#2a4fa8', accentColor: '#f2efe6' };
const PRUSSIAN = { side: 'enemy' as const, color: '#252a3c', accentColor: '#d6b893' };

/** Valmy, September 1792. What happened to the King at Varennes decides who France is fighting for, and how hard. */
function valmy(variant: 'republic' | 'monarchy' | 'abroad'): BattleConfig {
    const abroad = variant === 'abroad';
    return {
        id: 'valmy',
        name: 'The Cannonade of Valmy',
        era: 'musket',
        theme: 'colonial',
        objective:
            variant === 'monarchy'
                ? 'September 1792. Prussia and Austria have invaded to "rescue" a King who has sworn to the Constitution and is fighting against them. Hold the windmill ridge and the constitutional monarchy survives.'
                : abroad
                  ? 'September 1792. Louis XVI marches with the invaders, and thousands of émigré nobles ride beside the Prussians. If the ridge at Valmy falls, the road to Paris is open and the King comes home as a conqueror.'
                  : 'September 1792. The Duke of Brunswick has promised to raze Paris if the royal family is harmed. Between his Prussians and the capital stands a ridge, a windmill, and an army of volunteers who have never seen a battle.',
        player: abroad
            ? { ...FRENCH, name: 'Armies of the North and Centre', infantry: 110, cavalry: 20, archers: 30, attack: 1.0, defense: 1.0 }
            : { ...FRENCH, name: 'Armies of the North and Centre', color: variant === 'monarchy' ? '#466b94' : '#31569f', infantry: 125, cavalry: 20, archers: 30, attack: 1.0, defense: 1.05 },
        enemy: abroad
            ? { ...PRUSSIAN, name: 'Prussians and Émigrés', accentColor: '#ece2c5', infantry: 130, cavalry: 35, archers: 20, attack: 1.11, defense: 1.1 }
            : { ...PRUSSIAN, name: 'Brunswick\'s Prussians', infantry: 120, cavalry: 30, archers: 20, attack: 1.17, defense: 1.05 },
        onVictory: variant === 'monarchy' ? 'constitution-cinematic' : abroad ? 'terror-intro' : 'trial-morning',
        onDefeat: 'brunswick-paris',
        events: [
            {
                id: 'cannonade',
                atTime: 10,
                title: 'The Cannonade',
                prompt: 'Fog lifts from the ridge. Fifty-four Prussian guns open fire on your lines.',
                options: [
                    {
                        id: 'answer-guns',
                        label: 'Answer Gun for Gun',
                        icon: '💥',
                        description: 'The old royal artillery corps stayed with the Revolution. It is the best in Europe, and it is yours.',
                        effects: { strength: 4 },
                        mod: { catapultBarrage: 14, attackMult: 1.05 },
                    },
                    {
                        id: 'reverse-slope',
                        label: 'Pull Back Behind the Crest',
                        icon: '⛰',
                        description: 'Let the round shot fly over the ridge and keep the volunteers out of sight.',
                        mod: { defenseMult: 1.2 },
                    },
                ],
            },
            {
                id: 'brunswick-attack',
                atTime: 21,
                title: 'The Prussians Advance',
                prompt: 'Brunswick sends his infantry up the slope in perfect lines, as if on parade.',
                options: [
                    {
                        id: 'bayonets',
                        label: 'Meet Them with Bayonets',
                        icon: '🗡️',
                        description: 'Volunteers against veterans, downhill, with the "Ça ira" on their lips.',
                        effects: { chaos: 3, strength: 2 },
                        mod: { attackMult: 1.2, moraleShift: -0.06 },
                    },
                    {
                        id: 'dragoons',
                        label: 'Send the Dragoons Around',
                        icon: '🐎',
                        description: 'Hit the Prussian flank while their eyes are on the ridge.',
                        effects: { strength: 2 },
                        mod: { flankCavalry: 22 },
                    },
                ],
            },
            {
                id: 'vive-la-nation',
                whenMoraleBelow: { side: 'player', value: 0.55 },
                title: 'An Ammunition Wagon Explodes',
                prompt: 'A shell hits the powder carts behind the windmill. Panic runs down the line.',
                options: [
                    {
                        id: 'hat-on-sword',
                        label: '"Vive la Nation!"',
                        icon: '🎩',
                        description: 'General Kellermann raises his hat on the point of his sword, and thirty-six thousand men take up the shout.',
                        effects: { freedom: 4, strength: 3 },
                        mod: { moraleShift: 0.35, attackMult: 1.1 },
                    },
                    {
                        id: 'close-ranks',
                        label: 'Close Ranks and Hold',
                        icon: '🛡',
                        description: 'No speeches. Fill the gaps and stand.',
                        mod: { defenseMult: 1.3 },
                    },
                ],
            },
        ],
    };
}

export const frenchRevolutionScript: ExperienceScript = {
    chapterId: 'french-revolution',
    title: 'Liberty, Equality, or Death',
    era: 'Paris · 1789',
    startBeat: 'intro',
    initialStats: { chaos: 35, freedom: 30, diplomacy: 35, strength: 40 },
    defaultEnding: 'napoleonic-empire',

    characters: {
        louis: {
            id: 'louis', name: 'Louis XVI', role: 'King of France',
            face: '/images/chapters/french-revolution/faces/louis-xvi.webp',
            outfit: 'king', skin: '#cb9776', hair: '#ece7dc', robe: '#24408f', accent: '#1b2f6e',
        },
        'marie-antoinette': {
            id: 'marie-antoinette', name: 'Marie Antoinette', role: 'Queen of France',
            face: '/images/chapters/french-revolution/faces/marie-antoinette.webp',
            outfit: 'queen', skin: '#f1c1b0', hair: '#ece6da', robe: '#9fb8d8', accent: '#e8a0b4',
        },
        robespierre: {
            id: 'robespierre', name: 'Maximilien Robespierre', role: 'Jacobin leader, "the Incorruptible"',
            face: '/images/chapters/french-revolution/faces/robespierre.webp',
            outfit: 'statesman', skin: '#c99a7a', hair: '#e8e4dc', robe: '#5e7a4a', accent: '#8aa36e', breeches: '#efe6d2',
        },
        danton: {
            id: 'danton', name: 'Georges Danton', role: 'Orator of the Revolution',
            face: '/images/chapters/french-revolution/faces/jacques-danton.webp',
            outfit: 'statesman', skin: '#c6865d', hair: '#3b2a1e', balding: true, robe: '#7a2f24', accent: '#a5523e', breeches: '#3a3a3a',
        },
        napoleon: {
            id: 'napoleon', name: 'Napoleon Bonaparte', role: 'General of the Republic',
            face: '/images/chapters/french-revolution/faces/napoleon-bonaparte.webp',
            outfit: 'napoleonic', skin: '#d29c74', hair: '#3a2a1e', robe: '#1f2f5a', accent: '#c4232f', breeches: '#efe9dc',
        },
    },

    memories: [
        { when: 'brought-powder', text: 'Among the men and women honoured for the fourteenth of July, one place was left empty: whoever had carried the powder never came to be counted.' },
        { when: 'flight-on-time', text: 'The postilion who brought the coach to Sainte-Menehould before dark was never asked for his name. He told it himself, in every inn between Châlons and Verdun.' },
        { when: 'flight-late', text: 'Historians still count the hours that were lost on the white road through Champagne: a broken trace, a flock of sheep, a ford taken too slowly.' },
        { when: 'varennes-early', text: 'Eight men held the arch at Varennes until the bells had filled the street. The town still knows all eight names.' },
        { when: 'varennes-late', text: 'When the coach came down to the arch at Varennes, the whole town was already standing behind a cart. The cart was given back to its owner the next morning. He sold it to a collector.' },
        { when: 'great-berline', text: 'The green berline is said to have ended as a public coach. Few who rode in it knew who had once slept on its cushions.' },
        { when: 'light-carriages', text: 'The second light carriage came through by the northern road. The King’s daughter kept the small whip of its driver all her life.' },
        { when: 'held-drouet', text: 'The bolt of the stable at Sainte-Menehould hung over Drouet’s desk in Paris. Visitors were allowed to touch it.' },
        { when: 'fugitives-early', text: 'The orders from Paris reached Sainte-Menehould one hour after the coach had left. The courier was given soup.' },
        { when: 'fugitives-late', text: 'A postmaster in Champagne kept a wanted notice folded in his hymn book. He had read it aloud to nobody.' },
    ],
    beats: {
        // ── ACT I: Paris, July 1789 ───────────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'paris-1789',
            next: 'explore-paris',
            shots: [
                { path: [[-5.7, 3.95, 17], [-6, 3.43, 15]], lookPath: [[-12, 2.19, 6.7]], duration: 6, fov: 53 },
                { path: [[-6, 3.43, 15], [-1, 7, 17], [5, 8, 17]], lookPath: [[-12, 2.19, 6.7], [8, 2.6, -5]], duration: 7, fov: 52 },
                { path: [[5, 8, 17], [3, 9.2, 1]], lookPath: [[8, 2.6, -5], [0, 3.2, -16]], duration: 6, fov: 48 },
                { path: [[3, 9.2, 1], [0, 15, -2], [2, 19, -9]], lookPath: [[0, 3.2, -16], [0, 13, -49]], duration: 7, fov: 55 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Paris, 14 July 1789. A four-pound loaf of bread costs more than half a labourer\'s daily wage. The harvest failed, the treasury is bankrupt, and the King has just dismissed the one minister the people trusted.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Twenty thousand royal troops are camped around the city. Two days ago, in the gardens of the Palais-Royal, a young lawyer named Camille Desmoulins jumped on a table and shouted: "To arms!"', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'This morning the crowd broke into the Invalides and took thirty thousand muskets. But muskets need powder, and the powder is inside the Bastille.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'In our history, this day began a revolution that killed a king, terrified Europe and ended with an emperor. In this one, you decide what happens next.', hold: 3.5 },
            ],
        },

        'explore-paris': {
            kind: 'explore',
            id: 'explore-paris',
            environment: 'paris-1789',
            prompt: 'Walk through the hungry streets of Paris. The crowd is gathering at the Bastille.',
            camera: { position: [0, 28, 63], target: [0, 6, -11] },
            deeds: [
                {
                    id: 'keg', at: [6.4, 1.04, -3], verb: 'Take the powder',
                    carry: { thing: 'keg', to: [2, 0.16, -12.7], verb: 'Give it to the gunner' },
                    flag: 'brought-powder', name: 'Gunner of the French Guards',
                    reply: 'Powder, at last! The Invalides gave us thirty thousand muskets and hardly a charge to put in them. The rest is behind those walls. Cover your ears!',
                },
            ],
            murmurs: [
                { id: 'roof', kind: 'sansculotte', at: [-3.4, 0.16, 12.4], facing: 0.4, clip: 'look', tint: '#6b5540', line: 'My brother is up there on the roof with an axe. Do not tell our mother.' },
                { id: 'loaf', kind: 'colonial-woman-3', at: [5.4, 0.16, 8.6], facing: -1.9, clip: 'wait', tint: '#8a6f6a', line: 'Fourteen and a half sous for a loaf! My husband earns twenty in a whole day.' },
            ],
            hotspots: [
                {
                    id: 'bakery', person: true,
                    position: [-12, 4.1, 6],
                    closeUp: { path: [[-5, 5.2, 17]], lookPath: [[-11, 2.05, 7]], duration: 1 },
                    label: 'A Bread Queue',
                    icon: '🥖',
                    title: 'The Price of Bread',
                    description:
                        'Women have queued here since before dawn. Bread is most of what a Paris family eats, and its price has nearly doubled in a year. Rumours say the nobles are hoarding grain to starve the city into obedience. It is not true, but everyone believes it.',
                    effects: { chaos: 3 },
                },
                {
                    id: 'cockade', person: true,
                    position: [12.4, 4.3, 5],
                    closeUp: { path: [[5.2, 5.1, 19]], lookPath: [[12.5, 2.2, 5]], duration: 1 },
                    label: 'The New Colours',
                    icon: '🎗',
                    title: 'Red, White and Blue',
                    description:
                        'Parisians are pinning ribbons to their hats: blue and red, the colours of the city of Paris. Within days, General Lafayette will add the white of the King, and the tricolour will be born.',
                    effects: { freedom: 3 },
                },
                {
                    id: 'barricade',
                    position: [0, 3.05, -15.2],
                    closeUp: { path: [[1.9, 6.2, -4.6]], lookPath: [[0, 1.85, -16]], duration: 1 },
                    label: 'The Barricade',
                    icon: '🛢',
                    title: 'Cannon from the Invalides',
                    description:
                        'Deserters from the French Guards, the King\'s own regiment, have brought cannon and taken command of the crowd. They know how to aim them. The fortress has towers twenty-four metres high, eighty-two old soldiers, thirty-two Swiss, and only seven prisoners.',
                    effects: { strength: 3 },
                },
                {
                    id: 'bastille',
                    position: [0, 9.5, -45],
                    closeUp: { path: [[3, 12.5, -12]], lookPath: [[0, 9, -43]], duration: 1 },
                    label: 'Approach the Bastille',
                    icon: '🏰',
                    title: 'The Fortress of the King',
                    description:
                        'The governor, the Marquis de Launay, has raised the drawbridges and loaded his guns. Delegations from the city have gone in to talk and come out with nothing. The crowd is pressing forward, and someone is climbing to the drawbridge chains with an axe.',
                    advancesTo: 'bastille-choice',
                },
            ],
        },

        'bastille-choice': {
            kind: 'choice',
            id: 'bastille-choice',
            environment: 'paris-1789',
            title: 'Before the Bastille · 14 July 1789',
            prompt: 'The crowd turns to you. What now?',
            camera: { position: [1.5, 4.4, -9.4], target: [-0.7, 4.3, -24] },
            options: [
                {
                    id: 'storm', historical: true,
                    label: 'Storm the Fortress',
                    icon: '⚔️',
                    description: 'Cut the chains, bring up the cannon, and take the powder by force. The whole of France will hear about it by morning.',
                    effects: { chaos: 10, freedom: 10 },
                    flags: ['stormed'],
                    next: 'bastille-battle',
                },
                {
                    id: 'parley',
                    label: 'One More Parley',
                    icon: '🏳️',
                    description: 'Send a delegation under a white flag. Ask the garrison to surrender its powder in exchange for safe passage. The crowd may lose patience.',
                    effects: { diplomacy: 10, chaos: -5 },
                    flags: ['parley'],
                    next: 'flight-intro',
                },
            ],
        },

        'bastille-battle': {
            kind: 'battle',
            id: 'bastille-battle',
            environment: 'paris-1789',
            battle: {
                id: 'bastille',
                name: 'The Storming of the Bastille',
                era: 'musket',
                theme: 'colonial',
                objective:
                    'Afternoon, 14 July 1789. Insurgents and mutinous French Guards against a garrison behind twenty-four-metre walls. Break the defenders before the King\'s regiments march in from the Champ de Mars.',
                player: { ...FRENCH, name: 'Parisians and French Guards', color: '#3e4f86', infantry: 95, cavalry: 0, archers: 30, attack: 0.95, defense: 0.85 },
                enemy: { side: 'enemy', name: 'The Bastille Garrison', color: '#e6e2d6', accentColor: '#c4232f', infantry: 55, cavalry: 0, archers: 30, attack: 1.05, defense: 1.6 },
                onVictory: 'bastille-falls',
                onDefeat: 'bastille-massacre',
                events: [
                    {
                        id: 'drawbridge',
                        atTime: 10,
                        title: 'The Outer Drawbridge',
                        prompt: 'Two men have reached the chains of the outer drawbridge. The garrison is firing from the towers.',
                        options: [
                            {
                                id: 'cut-chains',
                                label: 'Cut the Chains',
                                icon: '🪓',
                                description: 'The bridge crashes down, and the crowd floods into the outer courtyard.',
                                effects: { chaos: 4 },
                                flags: ['bastille-chains-cut'],
                                mod: { attackMult: 1.2, moraleShift: -0.05 },
                            },
                            {
                                id: 'cannon',
                                label: 'Bring Up the Cannon',
                                icon: '💥',
                                description: 'The French Guards drag the Invalides guns into the courtyard and aim at the main gate.',
                                effects: { strength: 4 },
                                mod: { catapultBarrage: 12 },
                            },
                        ],
                    },
                    {
                        id: 'white-flag',
                        atTime: 30,
                        title: 'A Note Through the Gate',
                        prompt: 'De Launay threatens to blow up the powder store, and the fortress with it, unless the garrison is allowed to surrender with honour.',
                        options: [
                            {
                                id: 'accept-terms',
                                label: 'Promise Them Their Lives',
                                icon: '🤝',
                                description: 'Take the fortress without a massacre, if the crowd will keep your word.',
                                effects: { diplomacy: 5 },
                                mod: { enemyAttackMult: 0.6, moraleShift: 0.1 },
                            },
                            {
                                id: 'no-quarter',
                                label: 'No Terms',
                                icon: '🔥',
                                description: 'They fired on the people. Let them face the people.',
                                effects: { chaos: 8 },
                                mod: { attackMult: 1.15 },
                            },
                        ],
                    },
                    {
                        id: 'volley',
                        whenMoraleBelow: { side: 'player', value: 0.5 },
                        title: 'Fire from the Towers',
                        prompt: 'The Swiss pour volleys into the courtyard. Dozens are down and the crowd is wavering.',
                        options: [
                            {
                                id: 'hulin',
                                label: 'Hulin Leads the Guards',
                                icon: '🎖',
                                description: 'Pierre-Augustin Hulin, a laundry manager and ex-soldier, steps out in front with his sword drawn.',
                                effects: { strength: 3 },
                                mod: { moraleShift: 0.32, attackMult: 1.1 },
                            },
                            {
                                id: 'take-cover',
                                label: 'Take Cover and Keep Firing',
                                icon: '🛡',
                                description: 'Burn carts of straw for a smoke screen and fight from behind it.',
                                mod: { defenseMult: 1.35 },
                            },
                        ],
                    },
                ],
            },
        },

        'bastille-falls': {
            kind: 'cinematic',
            id: 'bastille-falls',
            environment: 'paris-1789',
            next: 'flight-intro',
            shots: [
                { path: [[7, 7, -8], [3.4, 4.2, -17]], lookPath: [[0, 9, -46], [0, 6.4, -46]], duration: 7, fov: 60 },
                { path: [[-7, 15, -4], [-1, 12, -13], [5, 8.4, -19]], lookPath: [[0, 14.5, -48], [2, 11, -46], [6, 6.4, -42]], duration: 8, fov: 58 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At half past five the garrison surrenders. The crowd carries the governor\'s head through the streets on a pike. The King writes in his diary for the day: "Nothing."', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Within weeks, workers begin pulling the Bastille down stone by stone. A builder carves the stones into little Bastilles and sells them as souvenirs all over France.', hold: 3.5 },
            ],
        },

        'bastille-massacre': {
            kind: 'cinematic',
            id: 'bastille-massacre',
            environment: 'paris-1789',
            next: 'fugitives-choice',
            shots: [
                { path: [[8, 7, 22], [6, 5, 13]], lookPath: [[0, 3.2, 2], [0, 3, -8]], duration: 6, fov: 51 },
                { path: [[6, 5, 13], [3, 7, 7]], lookPath: [[0, 3, -8], [0, 8, -36]], duration: 6, fov: 51 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The assault breaks under the guns of the towers. By evening the Swiss regiments march in from the Champ de Mars and the crowd scatters.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'The King, emboldened, dissolves the National Assembly. Its leaders flee to London or to prison.', hold: 3.2 },
            ],
        },

        'fugitives-choice': {
            kind: 'choice',
            id: 'fugitives-choice',
            environment: 'coach-house-1791',
            title: 'A Coach House in Paris · July 1789',
            prompt: 'The gates are being closed and the lists are written. You have a coach, six horses, a borrowed passport and one free seat. Whom do you take out of Paris?',
            camera: { position: [.6, 4.1, 9.6], target: [-.7, 2.1, -1.6] },
            options: [
                {
                    id: 'take-danton',
                    label: 'Danton, Who Can Fill a Street',
                    icon: '🗣',
                    description: 'A lawyer with a voice like a cannon. The police know his face, and he has never been quiet for an hour in his life.',
                    effects: { chaos: 4, freedom: 4 },
                    flags: ['took-danton'],
                    next: 'ride-fugitives',
                },
                {
                    id: 'take-robespierre',
                    label: 'Robespierre, Who Keeps the Minutes',
                    icon: '📜',
                    description: 'Hardly anybody knows the small deputy from Arras yet. But he has every word that was said in the Assembly, written out in a neat hand.',
                    effects: { strength: 2, freedom: 3 },
                    flags: ['took-robespierre'],
                    next: 'ride-fugitives',
                },
            ],
        },

        'ride-fugitives': {
            kind: 'ride',
            id: 'ride-fugitives',
            place: { title: 'The road to the east', subtitle: 'Two days later' },
            environment: 'sainte-menehould',
            course: 'champagne',
            prompt: 'You ride the leading horse of a coach with a wanted man inside. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.1, speaker: 'Postilion', text: 'Our passenger pays double at every post. Whoever pays like that is in a hurry, or in trouble.' },
                { at: 0.25, text: 'Hay carts are coming the other way. Keep to the right.' },
                { at: 0.36, speaker: 'Bodyguard', text: 'Hussars, to the right! No, they are riding away from the road. Do not look at them.' },
                { at: 0.54, text: 'A ford. The water is low, but the stones are loose.' },
                { at: 0.88, text: 'Roofs behind the trees: Sainte-Menehould. There are fresh horses at the post-house.' },
            ],
            arrivals: {
                early: {
                    flag: 'fugitives-early',
                    narration: [
                        { speaker: 'Groom', text: 'You have the road to yourselves. The orders from Paris have not come yet.', hold: 3.2 },
                        { speaker: 'The Chronicle', text: 'No courier has overtaken the coach. For one more hour, the man inside is only a traveller.', hold: 3.6 },
                    ],
                },
                late: {
                    flag: 'fugitives-late',
                    narration: [
                        { speaker: 'Groom', text: 'A courier changed horses here an hour ago. He nailed a paper to our door.', hold: 3.2 },
                        { speaker: 'The Chronicle', text: 'The description on the paper is good. The postmaster reads it slowly, looks into the coach, and folds it up.', hold: 3.6 },
                    ],
                },
            },
            next: 'post-friend-choice',
        },

        'post-friend-choice': {
            kind: 'choice',
            id: 'post-friend-choice',
            environment: 'sainte-menehould',
            title: 'The Post-House at Sainte-Menehould',
            prompt: 'The postmaster, Drouet, was once a dragoon of the Queen. "I know who sits in there," he says, "and I have changed horses for worse men." He offers two ways on. Which do you take?',
            camera: { position: [-3.4, 3.1, 11.4], target: [-.2, 2, .6] },
            options: [
                {
                    id: 'over-border',
                    label: 'Over the Border Tonight',
                    icon: '🖨',
                    description: 'Fresh horses to the frontier, then Brussels and Amsterdam, where a printer asks no questions. The words will have to come home by themselves.',
                    effects: { diplomacy: 4, freedom: 4 },
                    flags: ['press-abroad'],
                    next: 'ending',
                },
                {
                    id: 'post-riders',
                    label: 'Hide with the Men of the Post',
                    icon: '✉',
                    description: 'Every postmaster from here to Paris has a hayloft and a grudge. Letters will travel under the saddles, and the King will pay the postage.',
                    effects: { chaos: 5, strength: 4 },
                    flags: ['post-network'],
                    next: 'ending',
                },
            ],
        },

        // ── ACT II: The King's flight ──────────────────────────────────────
        'flight-intro': {
            kind: 'cinematic',
            id: 'flight-intro',
            place: { title: 'A coach house in Paris', subtitle: 'June 1791' },
            environment: 'coach-house-1791',
            next: 'flight-choice',
            shots: [
                { path: [[7.4, 4.6, 8.4], [4.6, 4, 9]], lookPath: [[-3, 2.2, -4], [-1, 2, -2]], duration: 7, fov: 50 },
                { path: [[-5.8, 3, 5.2], [-4.6, 2.8, 6.4]], lookPath: [[-.6, 2, -2.4], [.4, 2, -1.6]], duration: 7, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Two years pass. The Assembly abolishes feudal privilege and proclaims the Rights of Man. Seven thousand women march on Versailles and bring the royal family back to Paris, where they live as prisoners in all but name.', hold: 4 },
                { speaker: 'Coachmaker', text: 'A larder, a cooker, two bottles in every wall, and cushions of white velvet. The lady who ordered it wants to feel at home on the road. But she weighs as much as a cottage, and six horses will not make her fly.', hold: 4 },
            ],
        },

        'flight-choice': {
            kind: 'choice',
            id: 'flight-choice',
            environment: 'coach-house-1791',
            title: 'The Way Out of Paris · June 1791',
            prompt: 'The King means to escape to the army at the border. You are to arrange it. The general there begs for two light carriages. The Queen will not be parted from her children. Which coach leaves Paris?',
            camera: { position: [.6, 4.1, 9.6], target: [-.7, 2.1, -1.6] },
            options: [
                {
                    id: 'berline', historical: true,
                    label: 'One Great Coach for All',
                    icon: '🚪',
                    description: 'Father, mother, aunt, governess and two children together, as a Russian baroness and her household. Slow, green and shining, and nobody is left behind.',
                    effects: { strength: 2, chaos: 3 },
                    flags: ['great-berline'],
                    next: 'flight-berline',
                },
                {
                    id: 'two-chaises',
                    label: 'Two Light Carriages',
                    icon: '🏇',
                    description: 'Four horses each, no luggage, and different roads. They will be fast and look like nothing at all. But the Queen must kiss her daughter goodbye in this shed.',
                    effects: { diplomacy: 3, strength: 3 },
                    flags: ['light-carriages'],
                    next: 'flight-chaises',
                },
            ],
        },

        'flight-berline': {
            kind: 'cinematic',
            id: 'flight-berline',
            environment: 'coach-house-1791',
            next: 'ride-champagne',
            shots: [
                { path: [[-5.4, 3.4, 7.2], [-3.4, 3, 8]], lookPath: [[-.4, 2.2, -2.4], [.3, 2.1, -1.2]], duration: 7, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On the night of 20 June 1791, the King, the Queen and their children slip out of the Tuileries in disguise, in a huge green carriage, heading for the army at the border.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'A trace breaks at Chaintrix. The King gets out at a post-house to stretch his legs. By late afternoon the great coach is hours behind its plan.', hold: 3.4 },
            ],
        },

        'flight-chaises': {
            kind: 'cinematic',
            id: 'flight-chaises',
            environment: 'coach-house-1791',
            next: 'ride-champagne',
            shots: [
                { path: [[1.4, 3, 7.6], [3, 2.9, 6.2]], lookPath: [[7.4, 2, -3.4], [8, 2, -3]], duration: 7, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On the night of 20 June 1791 the royal family leaves the Tuileries in two light carriages. The King’s sister takes the elder child by the northern road. The King and the Queen, with their son asleep on the floor, drive east.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Nobody turns to look at a small dusty chaise. But at the first posts nobody was expecting it either, and there were no horses ready. The hours it won are gone again by the afternoon.', hold: 3.4 },
            ],
        },

        'ride-champagne': {
            kind: 'ride',
            id: 'ride-champagne',
            place: { title: 'The road to Sainte-Menehould', subtitle: 'Evening of 21 June 1791' },
            environment: 'sainte-menehould',
            course: 'champagne',
            prompt: 'You are the postilion, on the leading horse of the King’s coach. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.1, speaker: 'Postilion', text: 'The stout gentleman pays double at every post. Whoever pays like that is in a hurry, or in trouble.' },
                { at: 0.25, text: 'Hay carts are coming the other way. Keep to the right.' },
                { at: 0.35, speaker: 'Bodyguard', text: 'Those are our hussars, there on the right! They were to meet us an hour back. They are riding home.' },
                { at: 0.46, text: 'On the ridge to the left stands the mill of a village called Valmy.' },
                { at: 0.55, text: 'A ford. The water is low, but the stones are loose.' },
                { at: 0.88, text: 'Roofs behind the trees: Sainte-Menehould. There are fresh horses at the post-house.' },
            ],
            arrivals: {
                early: {
                    flag: 'flight-on-time',
                    narration: [
                        { speaker: 'Groom', text: 'Already? The horses are still at their oats. A few minutes, sir, and stay inside, please.', hold: 3 },
                        { speaker: 'The Chronicle', text: 'The coach has won back part of the lost time. Most of the town is at supper, and only a few faces turn towards the lamps.', hold: 3.6 },
                    ],
                },
                late: {
                    flag: 'flight-late',
                    narration: [
                        { speaker: 'Groom', text: 'We have been told about a treasure all day. Now it comes, and it has a face.', hold: 3 },
                        { speaker: 'The Chronicle', text: 'The coach is hours late. The dragoons who were to escort it have been drinking with the townspeople since noon, and the whole street stands at its doors.', hold: 3.6 },
                    ],
                },
            },
            next: 'post-choice',
        },

        'post-choice': {
            kind: 'choice',
            id: 'post-choice',
            environment: 'sainte-menehould',
            title: 'Sainte-Menehould · Eight in the Evening',
            prompt: 'Drouet, the postmaster, looks from the banknote in his hand to the face at the coach. They are the same face. The fresh horses are nearly harnessed. What do you do?',
            camera: { position: [-3.4, 3.1, 11.4], target: [-.2, 2, .6] },
            options: [
                {
                    id: 'drive-on', historical: true,
                    label: 'Drive On without a Word',
                    icon: '🐎',
                    description: 'No quarrel, no explanation. A baroness’s steward does not discuss his nose with a postmaster. Perhaps the man is not sure.',
                    effects: { chaos: 3 },
                    flags: ['drove-on'],
                    next: 'ride-argonne',
                },
                {
                    id: 'hold-drouet',
                    label: 'Have the Dragoons Hold Him',
                    icon: '🔒',
                    description: 'Their captain is waiting for a sign. He could bar the stable door with the postmaster behind it. But the townspeople are watching, and they have muskets at home.',
                    effects: { chaos: 7, strength: 3 },
                    flags: ['held-drouet'],
                    next: 'drouet-held',
                },
            ],
        },

        'drouet-held': {
            kind: 'cinematic',
            id: 'drouet-held',
            environment: 'sainte-menehould',
            next: 'ride-argonne',
            shots: [
                { path: [[-12, 4.4, 9.6], [-9, 3.8, 8.6]], lookPath: [[-5, 2, -4], [-1, 2.2, -6]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The captain gives the order and the bar falls. Then the tocsin begins to ring. The town takes the sabres from the dragoons one by one, politely, as one takes a toy from a child.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'It costs Drouet half an hour. Then he is in the saddle, by the short way through the woods.', hold: 3.2 },
            ],
        },

        'ride-argonne': {
            kind: 'ride',
            id: 'ride-argonne',
            place: { title: 'Through the Argonne', subtitle: 'Night of 21 June 1791' },
            environment: 'varennes',
            course: 'argonne',
            prompt: 'It is dark now, and somebody may be riding after you. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.09, speaker: 'Postilion', text: 'The woodcutters leave their trunks beside the road here. Watch the place where the lamplight ends.' },
                { at: 0.28, text: 'Hooves on the left, among the trees. Two riders, and they know a shorter way.' },
                { at: 0.4, speaker: 'Night watchman', text: 'Slowly there! One pole on the right, the next on the left!' },
                { at: 0.55, text: 'A bell. Then another, from the next village. Lights are coming down from the hills.' },
                { at: 0.74, speaker: 'Guard', text: 'To arms! Stop every coach!' },
                { at: 0.9, text: 'The street of Varennes. It goes down to an arch, and behind the arch lies the bridge.' },
            ],
            arrivals: {
                early: {
                    flag: 'varennes-early',
                    narration: [
                        { speaker: 'Drouet', text: 'Quick, the cart! Push it across before they are through!', hold: 3 },
                        { speaker: 'The Chronicle', text: 'The leaders shy at the torches, and it takes four breaths to calm them. The cart needs three. Eight men hold the arch, and two of their muskets are loaded. It is enough.', hold: 3.8 },
                    ],
                },
                late: {
                    flag: 'varennes-late',
                    narration: [
                        { speaker: 'Drouet', text: 'Halt! One step further and we fire into the coach!', hold: 3 },
                        { speaker: 'The Chronicle', text: 'A cart lies across the arch. Behind it stands half the town, with torches, hunting guns and scythes. Beyond the bridge the King’s hussars are asleep.', hold: 3.8 },
                    ],
                },
            },
            next: 'varennes-intro',
        },

        'varennes-intro': {
            kind: 'cinematic',
            id: 'varennes-intro',
            environment: 'varennes',
            next: 'varennes-choice',
            shots: [
                { path: [[0, 6.2, 14], [1, 5.2, 12]], lookPath: [[0.5, 3.3, -3]], duration: 6, fov: 49 },
                { path: [[1, 5.2, 12], [2.2, 3.4, 9.6]], lookPath: [[0.8, 2.4, 1.6], [0, 2.55, 3.9]], duration: 7, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At Sainte-Menehould, a postmaster recognises the King\'s face from the money in his pocket and gallops ahead. At Varennes, the town bells ring. Farmers with pitchforks surround the carriage.', hold: 3.4 },
                { speaker: 'The Chronicle', text: 'A grocer, who is also the magistrate, holds a lantern to the passports. They are in order. He says that it is late, that the road is bad, and that the travellers had better come in.', hold: 3.4 },
            ],
        },

        'varennes-choice': {
            kind: 'choice',
            id: 'varennes-choice',
            environment: 'varennes',
            title: 'Varennes · Night of 21 June 1791',
            prompt: 'The carriage is blocked at Varennes. The townspeople have recognised the King. What do you do with him?',
            camera: { position: [0.4, 3.7, 12.8], target: [0.1, 2.5, 1.5] },
            options: [
                {
                    id: 'arrest',
                    label: 'Arrest Him as a Traitor',
                    icon: '⛓',
                    description: 'March him back to Paris under guard, past silent crowds who keep their hats on. Nobody will trust a king again.',
                    effects: { freedom: 10, chaos: 8 },
                    flags: ['arrested'],
                    next: 'valmy-republic',
                },
                {
                    id: 'restore', historical: true,
                    label: 'Bring Him Back with Honour',
                    icon: '📜',
                    description: 'Pretend he was kidnapped, as the Assembly actually did, and hold him to an oath on the new Constitution. A king who reigns but does not rule.',
                    effects: { diplomacy: 10, freedom: 4 },
                    flags: ['restored'],
                    next: 'valmy-monarchy',
                },
                {
                    id: 'let-pass',
                    label: 'Let the Carriage Go',
                    icon: '🐎',
                    description: 'Open the barricade. Let him run to the Austrians, and see who follows him.',
                    effects: { chaos: 12, strength: -5 },
                    flags: ['escaped'],
                    next: 'valmy-abroad',
                },
            ],
        },

        'valmy-republic': { kind: 'battle', id: 'valmy-republic', environment: 'valmy', battle: valmy('republic') },
        'valmy-monarchy': { kind: 'battle', id: 'valmy-monarchy', environment: 'valmy', battle: valmy('monarchy') },
        'valmy-abroad': { kind: 'battle', id: 'valmy-abroad', environment: 'valmy', battle: valmy('abroad') },

        'brunswick-paris': {
            kind: 'cinematic',
            id: 'brunswick-paris',
            environment: 'valmy',
            next: 'ending',
            shots: [
                { path: [[9, 8, 17], [4, 7.5, 15]], lookPath: [[-5, 3, -10], [-6, 5, -18]], duration: 6, fov: 52 },
                { path: [[4, 7.5, 15], [2, 6.2, 12]], lookPath: [[-6, 5, -18], [0, 3.7, -3.4]], duration: 6, fov: 53 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The volunteers break on the ridge. Ten days later Prussian cavalry water their horses in the Seine.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'Brunswick keeps his promise to punish Paris. The Revolution ends in courts-martial, and its leaders hang from the lamp posts they once used for aristocrats.', hold: 3.5 },
            ],
        },

        'constitution-cinematic': {
            kind: 'cinematic',
            id: 'constitution-cinematic',
            environment: 'valmy',
            next: 'ending',
            shots: [
                { path: [[7, 7, 17], [4.2, 4.4, 8]], lookPath: [[0, 3.4, -4], [0, 2.8, -1.4]], duration: 7, fov: 51 },
                { path: [[4.2, 4.4, 8], [1.6, 3.4, 5]], lookPath: [[0, 2.8, -1.4], [0, 2.6, -1.4]], duration: 7, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Prussians fall back. In Paris the crowds cheer "Vive le Roi!" for the first time in years, because this King stood with the Constitution against the foreign kings.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'There will be no Republic in 1792, no trial, no Terror. France keeps its King, and its King keeps his head.', hold: 3.5 },
            ],
        },

        'trial-morning': {
            kind: 'cinematic',
            id: 'trial-morning',
            environment: 'paris-terror',
            next: 'kings-trial',
            shots: [
                { path: [[-6.4, 4.4, 9.4], [-4, 4, 8.6]], lookPath: [[1, 3, -6], [.4, 3, -7]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Drouet, the postmaster of Sainte-Menehould, has been elected to the Convention. He sits among the judges of the man whose face he knew from a banknote.', hold: 3.8 },
                { speaker: 'The Chronicle', text: '"He told us that he was going for a drive," says a voice from the gallery. The former King has answered every question so far with the same three words: "I do not recall."', hold: 3.4 },
            ],
        },

        'kings-trial': {
            kind: 'choice',
            id: 'kings-trial',
            environment: 'paris-terror',
            title: 'The Trial of Citizen Capet · January 1793',
            prompt: 'The Republic has put its former king on trial for treason. The deputies give their verdicts aloud. What will you vote for?',
            camera: { position: [0.7, 3.9, 8.2], target: [0.1, 3.1, -7] },
            options: [
                {
                    id: 'execute', historical: true,
                    label: 'Death',
                    icon: '⚖️',
                    description: '"Louis must die so that the nation may live," says Robespierre. The vote passes by a narrow margin.',
                    effects: { chaos: 12, strength: 6, freedom: 4 },
                    flags: ['regicide'],
                    next: 'terror-intro',
                },
                {
                    id: 'exile',
                    label: 'Exile, not Execution',
                    icon: '🕊',
                    description: 'The moderate Girondins argue that a dead king is a martyr and a living exile is an embarrassment. Send him to America.',
                    effects: { diplomacy: 10, chaos: -6 },
                    flags: ['exiled'],
                    next: 'girondin-cinematic',
                },
            ],
        },

        'girondin-cinematic': {
            kind: 'cinematic',
            id: 'girondin-cinematic',
            environment: 'paris-terror',
            next: 'ending',
            shots: [
                { path: [[7, 6.2, 14.5], [3.6, 3.9, 9]], lookPath: [[0, 4.6, -6], [-0.6, 3.6, -3]], duration: 7, fov: 56 },
                { path: [[3.5, 5.2, 12], [2, 6.2, 12.7]], lookPath: [[0, 3.65, -3], [0, 2.8, -8.2]], duration: 6, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'In the spring of 1793, Louis Capet boards a ship for Philadelphia. He leaves France as a private citizen with a pension.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Back in Paris, workers take down the unused guillotine. The Girondins draft a federal constitution, and the Jacobins lose the argument in the Assembly.', hold: 3.8 },
            ],
        },

        // ── ACT III: The Terror ────────────────────────────────────────────
        'terror-intro': {
            kind: 'cinematic',
            id: 'terror-intro',
            environment: 'paris-terror',
            next: 'terror-choice',
            shots: [
                { path: [[-4.4, 3.9, 6.4], [-3.7, 3.4, 3.6]], lookPath: [[-0.9, 3.3, -5], [-1.2, 3, -4]], duration: 7, fov: 52 },
                { path: [[-3.7, 3.4, 3.6], [1.6, 6.6, 12.4]], lookPath: [[-1.2, 3, -4], [0, 3.8, -8]], duration: 7, fov: 54 },
                { path: [[0.4, 4.4, 6.4], [-2.7, 3.1, 2.7]], lookPath: [[-1.2, 3.2, -5], [-1.8, 2.8, -2.4]], duration: 6, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'France is at war with Austria, Prussia, Britain, Spain and the Netherlands, and with rebels in its own west. The Committee of Public Safety rules by emergency decree.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'The Law of Suspects lets anyone be arrested for "lack of civic virtue". In nine months, about seventeen thousand people are officially executed, and many more die in prison.', hold: 3.8 },
                { speaker: 'Maximilien Robespierre', text: 'Terror is nothing but justice: prompt, severe, inflexible. It is an emanation of virtue.', hold: 3.2 },
            ],
        },

        'terror-choice': {
            kind: 'choice',
            id: 'terror-choice',
            environment: 'paris-terror',
            title: 'Place de la Révolution · Spring 1794',
            prompt: 'Danton wants the executions to end. Robespierre calls that betrayal. Whose side do you take?',
            camera: { position: [0.4, 3.9, 7.4], target: [0, 3.4, -5.5] },
            options: [
                {
                    id: 'purge',
                    label: 'Stand with Robespierre',
                    icon: '🗡',
                    description: 'Virtue needs no mercy. Danton and his friends go to the guillotine, and the Committee keeps its grip on France.',
                    effects: { chaos: 12, strength: 8, freedom: -10 },
                    flags: ['purge'],
                    next: 'eternal-terror',
                },
                {
                    id: 'danton',
                    label: 'Stand with Danton',
                    icon: '🕊',
                    description: '"Let us be terrible so the people need not be," he once said. Now he and his friend Desmoulins want a Committee of Clemency. Back him before the Committee strikes.',
                    effects: { diplomacy: 8, freedom: 8, chaos: -4 },
                    flags: ['danton-path'],
                    next: 'clemency-cinematic',
                },
                {
                    id: 'thermidor', historical: true,
                    label: 'Wait, Then Strike at Both',
                    icon: '🎭',
                    description: 'Let the factions destroy each other, then bring Robespierre down in the Convention, as happened on 9 Thermidor. Order first; principles later.',
                    effects: { chaos: -6, diplomacy: 4 },
                    flags: ['thermidor'],
                    next: 'thermidor-cinematic',
                },
            ],
        },

        'eternal-terror': {
            kind: 'cinematic',
            id: 'eternal-terror',
            environment: 'paris-terror',
            next: 'ending',
            shots: [
                { path: [[3, 4.6, 6.2], [2.2, 4.3, 1.9]], lookPath: [[0, 4.2, -7.4], [0, 4, -7]], duration: 7, fov: 52 },
                { path: [[2.6, 5.6, 8.6], [0.9, 3.3, 2.4]], lookPath: [[0, 4, -6.8], [-0.7, 2.8, -3.6]], duration: 7, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Danton goes to the scaffold on 5 April 1794. "Show my head to the people," he tells the executioner. "It is worth seeing."', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'In this reality, the plot of Thermidor is discovered in time. Robespierre survives, and the Republic of Virtue becomes permanent.', hold: 3.5 },
            ],
        },

        'clemency-cinematic': {
            kind: 'cinematic',
            id: 'clemency-cinematic',
            environment: 'paris-terror',
            next: 'ending',
            shots: [
                { path: [[2, 4.4, 7.4], [0.6, 3.4, 3.2]], lookPath: [[0, 3.1, -4.55], [0, 2.8, -4]], duration: 7, fov: 53 },
                { path: [[0.6, 3.4, 3.2], [4.4, 6.4, 11.4]], lookPath: [[0, 2.8, -4], [0, 2.9, -7.4]], duration: 7, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Convention, terrified of the Committee, finally finds its courage in Danton\'s booming voice. The Law of Suspects is repealed. The prisons empty.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Robespierre retires to Arras to write. The surviving Girondins come out of hiding and help write a looser, federal constitution.', hold: 3.5 },
            ],
        },

        'thermidor-cinematic': {
            kind: 'cinematic',
            id: 'thermidor-cinematic',
            environment: 'paris-terror',
            next: 'brumaire-choice',
            shots: [
                { path: [[3.4, 5.6, 7.6], [1.9, 3.4, 1.9]], lookPath: [[0, 3.6, -7.4], [0, 2.9, -5.8]], duration: 7, fov: 56 },
                { path: [[-3.4, 6.4, 10.5], [-1.2, 5.6, 8.4]], lookPath: [[1.2, 4.2, -5.4], [2, 4.3, -5]], duration: 7, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Danton dies in April. In July, the deputies who fear they are next shout Robespierre down in the Convention. He is guillotined the following evening, on the same square.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Four years of weak government by a five-man Directory follow, full of corruption, bankruptcy and coups. France starts looking for a strong man. One is already famous.', hold: 3.8 },
            ],
        },

        // ── ACT IV: The general ────────────────────────────────────────────
        'brumaire-choice': {
            kind: 'choice',
            id: 'brumaire-choice',
            environment: 'paris-terror',
            title: 'Château de Saint-Cloud · 18 Brumaire, November 1799',
            prompt: 'Bonaparte wants to replace the Directory and make himself First Consul. The deputies resist. His grenadiers are at the doors. Do you back him?',
            camera: { position: [1.7, 3.5, 7.4], target: [-0.6, 3, -7] },
            options: [
                {
                    id: 'coup', historical: true,
                    label: 'Back Bonaparte',
                    icon: '🦅',
                    description: 'He promises order, victory and the Revolution\'s gains made permanent. First he has to beat the Austrians in Italy, again.',
                    effects: { strength: 12, freedom: -8, chaos: -6 },
                    flags: ['coup'],
                    next: 'marengo-battle',
                },
                {
                    id: 'refuse',
                    label: 'Defend the Republic',
                    icon: '🏛',
                    description: 'The deputies shout "Outlaw the dictator!" Stand with them and arrest the general before his soldiers clear the hall.',
                    effects: { freedom: 10, chaos: 6 },
                    flags: ['refused-coup'],
                    next: 'directory-cinematic',
                },
            ],
        },

        'marengo-battle': {
            kind: 'battle',
            id: 'marengo-battle',
            environment: 'marengo',
            battle: {
                id: 'marengo',
                name: 'The Battle of Marengo',
                era: 'musket',
                theme: 'colonial',
                objective:
                    'June 1800. The First Consul has crossed the Alps with his army, but the Austrians strike first, and they outnumber him. Lose here and his regime falls within weeks. Win, and France is his.',
                player: { ...FRENCH, name: 'Army of the Reserve', infantry: 105, cavalry: 30, archers: 25, attack: 1.05, defense: 1.0 },
                enemy: { side: 'enemy', name: 'Austrian Army', color: '#e9e6dc', accentColor: '#c4232f', infantry: 135, cavalry: 30, archers: 25, attack: 1.2, defense: 1.25 },
                onVictory: 'empire-cinematic',
                onDefeat: 'marengo-defeat',
                events: [
                    {
                        id: 'surprise',
                        atTime: 8,
                        title: 'The Austrians Cross the Bormida',
                        prompt: 'You expected the enemy to retreat. Instead thirty thousand Austrians are pouring over the river bridges.',
                        options: [
                            {
                                id: 'consular-guard',
                                label: 'Form Squares with the Guard',
                                icon: '🛡',
                                description: 'The Consular Guard stands like a granite wall in the open plain.',
                                mod: { defenseMult: 1.25 },
                            },
                            {
                                id: 'counterattack',
                                label: 'Counterattack at Once',
                                icon: '⚔️',
                                description: 'Hit them while they are still crossing.',
                                effects: { chaos: 3 },
                                mod: { attackMult: 1.12, moraleShift: -0.08 },
                            },
                        ],
                    },
                    {
                        id: 'desaix',
                        atTime: 16,
                        title: 'Desaix Arrives',
                        prompt: 'General Desaix rides in with a fresh division. "This battle is lost," he says, "but there is time to win another."',
                        options: [
                            {
                                id: 'desaix-attack',
                                label: 'Desaix Attacks',
                                icon: '🥁',
                                description: 'Fresh infantry straight into the Austrian column. Desaix himself will not survive the charge.',
                                effects: { strength: 4 },
                                mod: { attackMult: 1.15, enemyAttackMult: 0.88 },
                            },
                            {
                                id: 'marmont-guns',
                                label: 'Marmont\'s Eighteen Guns',
                                icon: '💥',
                                description: 'Mass every remaining cannon and fire canister into the column at point-blank range.',
                                effects: { strength: 3 },
                                mod: { catapultBarrage: 16 },
                            },
                        ],
                    },
                    {
                        id: 'kellermann',
                        atTime: 24,
                        title: 'The Column Wavers',
                        prompt: 'The Austrian column is shaken. Young Kellermann, son of the hero of Valmy, has four hundred heavy cavalry behind a vineyard.',
                        options: [
                            {
                                id: 'charge',
                                label: 'Kellermann Charges',
                                icon: '🐎',
                                description: 'Into the column\'s flank. In our history, two thousand Austrians surrendered in minutes.',
                                effects: { strength: 4 },
                                mod: { flankCavalry: 30 },
                            },
                            {
                                id: 'pursue',
                                label: 'General Advance',
                                icon: '🚩',
                                description: 'The whole line moves forward together, drums beating.',
                                mod: { attackMult: 1.1, moraleShift: 0.1 },
                            },
                        ],
                    },
                    {
                        id: 'retreat',
                        whenMoraleBelow: { side: 'player', value: 0.5 },
                        title: 'The Line Is Breaking',
                        prompt: 'By mid-afternoon your army is retreating across the plain. Messengers are already riding to tell Paris the battle is lost.',
                        options: [
                            {
                                id: 'bonaparte-rides',
                                label: 'Bonaparte Rides Among Them',
                                icon: '🎖',
                                description: '"Soldiers, we have gone back far enough. You know I always sleep on the battlefield."',
                                effects: { strength: 4 },
                                mod: { moraleShift: 0.35, attackMult: 1.08 },
                            },
                            {
                                id: 'rally-village',
                                label: 'Rally at San Giuliano',
                                icon: '🏚',
                                description: 'Fall back to the village and fight from its walls until help arrives.',
                                mod: { defenseMult: 1.3 },
                            },
                        ],
                    },
                ],
            },
        },

        'empire-cinematic': {
            kind: 'cinematic',
            id: 'empire-cinematic',
            environment: 'marengo',
            next: 'ending',
            shots: [
                { path: [[4.6, 6.4, 13], [2, 3.7, 7.2]], lookPath: [[0, 3, 0.25], [0, 2.7, 0.8]], duration: 7, fov: 51 },
                { path: [[-1.6, 3.6, 8], [0.2, 4.7, -4], [0.5, 4.9, -11.6]], lookPath: [[0, 14, -32], [0, 5.4, -27], [0.2, 3, -21]], duration: 9, fov: 54 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Marengo is won at dusk. The bulletin sent to Paris never mentions that the battle was lost at three o\'clock.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Four years later, in Notre-Dame, Napoleon takes the crown from the Pope\'s hands and places it on his own head. The Revolution has made an emperor.', hold: 3.8 },
            ],
        },

        'marengo-defeat': {
            kind: 'cinematic',
            id: 'marengo-defeat',
            environment: 'marengo',
            next: 'ending',
            shots: [
                { path: [[8, 6.5, 26], [5.2, 5.6, 18]], lookPath: [[0, 2.2, -6], [0, 3, -10]], duration: 6, fov: 50 },
                { path: [[5.2, 5.6, 18], [2.6, 5.6, 12]], lookPath: [[0, 3, -10], [0, 3.6, -1]], duration: 6, fov: 53 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Desaix arrives an hour too late. The Army of the Reserve dissolves on the road back to the Alps.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'In Paris, royalists and generals who hated the First Consul seize their chance. Within a year, the Bourbon heir is invited home.', hold: 3.5 },
            ],
        },

        'directory-cinematic': {
            kind: 'cinematic',
            id: 'directory-cinematic',
            environment: 'paris-terror',
            next: 'ending',
            shots: [
                { path: [[3, 4.2, 8], [1.7, 3, 5.4]], lookPath: [[0, 2.8, -2.4], [0, 2.2, -0.4]], duration: 6, fov: 54 },
                { path: [[-1.3, 3.7, 7], [-0.3, 6, 11]], lookPath: [[0, 2.6, -5], [-0.8, 3.2, -13]], duration: 7, fov: 56 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The coup collapses in the orangery of Saint-Cloud. Bonaparte faints when the deputies jostle him, and his brother cannot persuade the grenadiers to march.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'The general is sent back to command an army far away. The Republic stumbles on, poor and quarrelsome, but still a republic.', hold: 3.5 },
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'constitutional-monarchy',
            title: 'The King Who Learned to Share',
            subtitle: 'A constitutional monarchy, a century early',
            icon: '👑',
            color: '#2563EB',
            linkedTimelineId: 'constitutional-monarchy',
            priority: 10,
            requiresFlags: ['restored', 'valmy:won'],
            epilogue: [
                { text: 'Louis XVI dies in his bed in 1815, the first King of the French. His ministers answer to an elected Assembly, the way Britain\'s answer to Parliament.', hold: 3.8 },
                { text: 'With no Terror and no Napoleon, Europe fights no twenty-year war. France industrialises early and peacefully, and votes for women decades before our France did.', hold: 3.8 },
                { text: 'Marie Antoinette never says "let them eat cake." In fact, she never did in our history either.', hold: 3.2 },
            ],
        },
        {
            id: 'girondist-victory',
            title: 'The Girondin Republic',
            subtitle: 'A federal France, without the Terror',
            icon: '🕊',
            color: '#059669',
            linkedTimelineId: 'girondist-victory',
            priority: 10,
            requiresFlags: ['exiled'],
            epilogue: [
                { text: 'France becomes a federation of self-governing departments, more like Switzerland or the United States than the centralised state we know.', hold: 3.5 },
                { text: 'Louis Capet runs a farm in Pennsylvania and corresponds politely with Thomas Jefferson.', hold: 3.2 },
                { text: 'The federal idea spreads with French ideas across Europe, and becomes the model for the European Union two centuries early.', hold: 3.5 },
            ],
        },
        {
            // Same reality as girondist-victory, reached by ending the Terror with Danton.
            id: 'girondist-victory-danton',
            title: 'The Girondin Republic',
            subtitle: 'Danton ends the Terror · a moderate, federal France',
            icon: '🕊',
            color: '#059669',
            linkedTimelineId: 'girondist-victory',
            priority: 10,
            requiresFlags: ['danton-path'],
            epilogue: [
                { text: 'The Terror ends in the spring of 1794 instead of the summer, and thousands who died in our history live. Danton dies in 1799, rich and a little disgraced, in bed.', hold: 3.8 },
                { text: 'France settles into a moderate, federal republic. With no strong man needed, no Napoleon rises.', hold: 3.2 },
                { text: 'The federal idea spreads with French ideas across Europe, and becomes the model for the European Union two centuries early.', hold: 3.5 },
            ],
        },
        {
            id: 'robespierre-eternal',
            title: 'The Republic of Virtue',
            subtitle: 'Robespierre survives · the Terror becomes the state',
            icon: '🗡',
            color: '#991B1B',
            linkedTimelineId: 'robespierre-eternal',
            priority: 10,
            requiresFlags: ['purge'],
            epilogue: [
                { text: 'Robespierre rules until his death in 1820. The Cult of the Supreme Being becomes the state religion and the Committee of Public Safety never dissolves.', hold: 3.8 },
                { text: 'France becomes the first modern one-party state, with secret police, show trials and a cult of the leader, a century before such things had names.', hold: 3.8 },
                { text: 'It is a warning the rest of the world learns from early, or fails to.', hold: 3 },
            ],
        },
        {
            id: 'napoleonic-empire', historical: true,
            title: 'The Eagle and the Crown',
            subtitle: 'The history you know: from revolution to empire',
            icon: '🦅',
            color: '#7C3AED',
            priority: 8,
            requiresFlags: ['marengo:won'],
            epilogue: [
                { text: 'Napoleon crowns himself Emperor in 1804, conquers most of Europe, and loses it all in Russia\'s snow and at Waterloo. The Bourbons come back in 1814.', hold: 3.8 },
                { text: 'But the Napoleonic Code, equality before the law, the metric system and the idea of the nation all survive him, and spread across the world.', hold: 3.8 },
                { text: 'This is the reality you are reading this in. The Revolution failed in almost everything it tried, and changed almost everything anyway.', hold: 3.5 },
            ],
        },
        {
            id: 'directory-republic',
            title: 'The Stubborn Republic',
            subtitle: 'No emperor · a weak republic that refuses to die',
            icon: '🏛',
            color: '#0F766E',
            priority: 8,
            requiresFlags: ['refused-coup'],
            epilogue: [
                { text: 'Without Napoleon, France fights a long, indecisive war and makes peace in 1802, keeping Belgium and the Rhine border.', hold: 3.5 },
                { text: 'The Republic is corrupt and unloved, but every few years it holds an election, and slowly the elections start to matter.', hold: 3.5 },
                { text: 'Bonaparte dies a forgotten general in 1821, writing bitter memoirs about the empire he was never allowed to build.', hold: 3.5 },
            ],
        },
        {
            id: 'old-regime',
            title: 'The Old Regime Returns',
            subtitle: 'The Bastille holds · the Revolution strangled at birth',
            icon: '🏰',
            color: '#64748B',
            priority: 10,
            requiresFlags: ['bastille:defeat'],
            epilogue: [
                { text: 'The King\'s troops restore order, and the National Assembly is never allowed to meet again. Louis XVI reigns, bankrupt and anxious, until a later and bloodier explosion in the 1820s.', hold: 3.8 },
                { text: 'The Declaration of the Rights of Man is never written. The ideas in it survive in books printed in Amsterdam and smuggled across the border.', hold: 3.5 },
                { when: 'press-abroad', text: 'One of those books is by the man who left Paris in a coach that summer. The police buy up every copy they can find, and so it is printed again.', hold: 3.4 },
                { when: 'post-network', text: 'The King’s own post carries them. When the storm comes at last, it travels from town to town at the speed of a fresh horse.', hold: 3.4 },
            ],
        },
        {
            // Same reality as old-regime, reached by losing at Valmy.
            id: 'old-regime-valmy',
            title: 'The Old Regime Returns',
            subtitle: 'Valmy is lost · foreign kings restore the throne',
            icon: '🏰',
            color: '#64748B',
            priority: 10,
            requiresFlags: ['valmy:defeat'],
            epilogue: [
                { text: 'Louis XVI is restored by Prussian bayonets, and the people never forgive him for it. He reigns as a foreign power\'s puppet.', hold: 3.5 },
                { text: 'The Revolution becomes a legend of the volunteers who almost held the ridge, and the next one, when it comes, is far more radical.', hold: 3.5 },
            ],
        },
        {
            // Same reality as old-regime, reached by losing at Marengo.
            id: 'old-regime-marengo',
            title: 'The Old Regime Returns',
            subtitle: 'Marengo is lost · the Bourbons come home',
            icon: '🏰',
            color: '#64748B',
            priority: 10,
            requiresFlags: ['marengo:defeat'],
            epilogue: [
                { text: 'Louis XVIII, the dead King\'s brother, returns in 1801, thirteen years before he did in our history, and keeps most of the Revolution\'s laws because he cannot undo them.', hold: 3.8 },
                { text: 'Without Napoleon\'s wars, Europe\'s kings sleep easier, and Europe\'s nations wake up more slowly.', hold: 3.2 },
            ],
        },
    ],
};
