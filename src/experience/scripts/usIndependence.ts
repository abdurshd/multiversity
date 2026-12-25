/* The US Independence interactive episode: Philadelphia 1776 → six realities. */
import type { BattleConfig, ExperienceScript } from '../types';

const BRITISH = { side: 'enemy' as const, color: '#b3262b', accentColor: '#f2efe6' };
const CONTINENTAL = { side: 'player' as const, color: '#3a5bb5', accentColor: '#efe0b4' };

/** Yorktown, October 1781. Three variants share the siege; the alliance you made in Paris decides the odds. */
function yorktown(variant: 'allied' | 'protectorate' | 'alone'): BattleConfig {
    const alone = variant === 'alone';
    return {
        id: 'yorktown',
        name: {
            allied: 'Yorktown · The Allied Siege',
            protectorate: 'Yorktown · Under French Command',
            alone: 'Yorktown · The Siege Without Allies',
        }[variant],
        era: 'musket',
        theme: 'colonial',
        objective: {
            allied: 'Break Cornwallis’s line at the two earthworks. The French fleet blocks the river and can cut off a British escape.',
            protectorate: 'France commands the siege and blocks the river. Break Cornwallis’s line so he must surrender to the French commander.',
            alone: 'Break Cornwallis’s line before British relief sails upriver. Watch the horizon for the Royal Navy.',
        }[variant],
        player:
            variant === 'protectorate'
                ? { ...CONTINENTAL, name: 'Army of the King of France', color: '#e7e3d6', accentColor: '#24408f', infantry: 140, cavalry: 30, archers: 40, attack: 1.05, defense: 1.0 }
                : alone
                  ? { ...CONTINENTAL, name: 'Continental Army', infantry: 110, cavalry: 15, archers: 40, attack: 1.0, defense: 1.0 }
                  : { ...CONTINENTAL, name: 'Continental & French Army', infantry: 130, cavalry: 25, archers: 40, attack: 1.05, defense: 1.05 },
        enemy: alone
            ? { ...BRITISH, name: 'Cornwallis\'s Army', infantry: 125, cavalry: 25, archers: 30, attack: 1.05, defense: 1.15 }
            : { ...BRITISH, name: 'Cornwallis\'s Army', infantry: 140, cavalry: 20, archers: 30, attack: 1.05, defense: 1.2 },
        onVictory: variant === 'protectorate' ? 'french-victory' : alone ? 'surrender-alone' : 'surrender',
        onDefeat: 'yorktown-defeat',
        events: [
            {
                id: 'siege-guns',
                atTime: 10,
                title: 'The Siege Lines',
                prompt: 'Your engineers have dug the first parallel six hundred yards from the British works. The guns are in place.',
                options: [
                    {
                        id: 'grand-battery',
                        label: 'Open the Grand Battery',
                        icon: '💥',
                        description: 'Every gun fires at once. Washington is said to have touched off the first shot himself.',
                        effects: { strength: 4 },
                        mod: { catapultBarrage: 14, attackMult: 1.08 },
                    },
                    {
                        id: 'dig-closer',
                        label: 'Dig a Second Parallel',
                        icon: '⛏',
                        description: 'Patience: trench closer under cover before you show your hand.',
                        effects: { diplomacy: 2 },
                        mod: { defenseMult: 1.2, attackMult: 1.04 },
                    },
                ],
            },
            {
                id: 'redoubts',
                atTime: 28,
                title: 'Redoubts 9 and 10',
                prompt: 'Two earth forts guard the end of the British line. They must fall tonight.',
                options: [
                    {
                        id: 'bayonets',
                        label: 'Bayonets Only, in the Dark',
                        icon: '🗡️',
                        description: 'Unloaded muskets so no shot gives you away. Alexander Hamilton asks to lead the column.',
                        effects: { strength: 3, chaos: 2 },
                        mod: { attackMult: 1.25, moraleShift: -0.05 },
                    },
                    {
                        id: 'bombard',
                        label: 'Pound Them First',
                        icon: '🎯',
                        description: 'Safer for your men, slower, and the British get time to reinforce.',
                        mod: { catapultBarrage: 10, enemyReinforcements: 10 },
                    },
                ],
            },
            alone
                ? {
                      id: 'relief-fleet',
                      atTime: 46,
                      title: 'Sails on the Horizon',
                      prompt: 'Without a French fleet to stop it, a Royal Navy squadron is coming up the bay with fresh regiments.',
                      options: [
                          {
                              id: 'storm-now',
                              label: 'Storm the Lines Now',
                              icon: '⚔️',
                              description: 'Everything at once, before the ships can land a single man.',
                              effects: { chaos: 4, strength: 2 },
                              mod: { attackMult: 1.2, moraleShift: -0.12 },
                          },
                          {
                              id: 'fire-ships',
                              label: 'Send Fire Ships Downriver',
                              icon: '🔥',
                              description: 'Burning hulks drift at the anchored squadron. If they catch, the relief never lands.',
                              effects: { chaos: 3 },
                              mod: { enemyAttackMult: 0.85, enemyReinforcements: 12 },
                          },
                      ],
                  }
                : {
                      id: 'escape',
                      atTime: 46,
                      title: 'Cornwallis Tries the River',
                      prompt: 'At night the British load boats to slip across the York River to Gloucester Point. A storm is rising.',
                      options: [
                          {
                              id: 'fleet',
                              label: 'Signal the French Fleet',
                              icon: '⚓',
                              description: 'De Grasse\'s ships close the river mouth. There is nowhere left to run.',
                              effects: { diplomacy: 4 },
                              mod: { enemyAttackMult: 0.75, moraleShift: 0.2 },
                          },
                          {
                              id: 'press',
                              label: 'Hit Them While They Embark',
                              icon: '🐎',
                              description: 'Half their army is in the boats. Send the dragoons in.',
                              effects: { strength: 3 },
                              mod: { flankCavalry: 25 },
                          },
                      ],
                  },
            {
                id: 'sortie',
                whenMoraleBelow: { side: 'player', value: 0.55 },
                title: 'The British Sortie',
                prompt: 'Redcoats burst out of their works and spike your guns. Your line is giving ground.',
                options: [
                    {
                        id: 'washington-rides',
                        label: 'Washington Rides the Line',
                        icon: '🎖',
                        description: 'The commander in chief under fire, in plain view of every man.',
                        effects: { strength: 4 },
                        mod: { moraleShift: 0.35, attackMult: 1.1 },
                    },
                    {
                        id: 'hold',
                        label: 'Hold the Trenches',
                        icon: '🛡',
                        description: 'Let them come to you and break on the earthworks.',
                        mod: { defenseMult: 1.25 },
                    },
                ],
            },
        ],
    };
}

export const usIndependenceScript: ExperienceScript = {
    chapterId: 'us-independence',
    title: 'The World Turned Upside Down',
    era: 'Philadelphia · 1776',
    startBeat: 'intro',
    initialStats: { chaos: 30, freedom: 55, diplomacy: 40, strength: 35 },
    defaultEnding: 'united-states',
    memories: [
        { when: 'served-the-table', text: 'The officers who drank at that table in Yorktown remembered the wine for years. None of them could say who had poured it.' },
        { when: 'counted-guns', text: 'Among the siege papers lay a small list of the guns on the York River. It did not say who had counted them.' },
        { when: 'rang-the-bell', text: 'The doorkeeper of the State House swore to the end of his days that he alone had touched the rope that week.' },
        { when: 'letter-copied', text: 'Among the Marquis’s papers there is a sheet written in pencil, with grass stains on the fold. Nobody ever found out how it left the tent.' },
        { when: 'letter-lost', text: 'A laundress at Yorktown once tried to read a washing list. There was not one shirt on it, and she burned it before anybody could ask.' },
        { when: 'warmed-the-boatman', text: 'A flask with a dent in it hangs in the fishermen’s hall in Marblehead. The label says only: "Christmas 1776, from somebody."' },
        { when: 'crossed-early', text: 'Knox remembered the quickest boat of that night in a letter to his wife. He did not mention who had steered it, only that he had shouted himself hoarse.' },
        { when: 'crossed-late', text: 'The river is quiet at Christmas now, and people cross it for pleasure in borrowed uniforms. In some years the ice still turns the boats back.' },
        { when: 'treaty-early', text: 'The treaty in the archive has a brown edge, as if somebody had held it very near a fire.' },
        { when: 'treaty-late', text: 'Of all the men who were halted on the Trenton road that night, not one ever complained about the wait.' },
        { when: 'took-trenton', text: 'Every winter men in old coats still row over the Delaware. Schoolchildren on the bank count the boats aloud.' },
        { when: 'turned-back', text: 'No painter ever chose the night on which the army went to the river and came back. The boats were sold for firewood in the spring.' },
        { when: 'burned-treaty', text: 'In London they waited two years for an answer to the treaty. The lost courier kept an inn in New Jersey and was known as a good swimmer.' },
    ],

    characters: {
        washington: {
            id: 'washington', name: 'George Washington', role: 'Commander in Chief, Continental Army',
            face: '/images/chapters/us-independence/faces/george-washington.webp',
            outfit: 'colonial-general', skin: '#d28f6b', hair: '#e6e1d6', robe: '#26386f', accent: '#e2cc95', breeches: '#e2cc95',
        },
        franklin: {
            id: 'franklin', name: 'Benjamin Franklin', role: 'Printer, scientist, diplomat',
            face: '/images/chapters/us-independence/faces/benjamin-franklin.webp',
            outfit: 'statesman', skin: '#ca906e', hair: '#d9d4cb', balding: true, robe: '#5b4330', accent: '#7a5c42', breeches: '#5b4330',
        },
        jefferson: {
            id: 'jefferson', name: 'Thomas Jefferson', role: 'Author of the Declaration',
            face: '/images/chapters/us-independence/faces/thomas-jefferson.webp',
            outfit: 'statesman', skin: '#c67d60', hair: '#b4624a', robe: '#6d2f2a', accent: '#c9a96a', breeches: '#efe6d2',
        },
        'king-george': {
            id: 'king-george', name: 'King George III', role: 'King of Great Britain',
            face: '/images/chapters/us-independence/faces/king-george-iii.webp',
            outfit: 'king', skin: '#ab6f4f', hair: '#ece7dc', robe: '#8c1023', accent: '#5a1d6e',
        },
        james: {
            id: 'james', name: 'James', role: 'Servant and spy',
            face: '', outfit: 'statesman', skin: '#6b4a37', hair: '#241d1a', robe: '#6b5a43', accent: '#d8ccb0', breeches: '#8a7a5c',
        },
        lafayette: {
            id: 'lafayette', name: 'Marquis de Lafayette', role: 'General at twenty-three',
            face: '', outfit: 'colonial-general', skin: '#d49a7c', hair: '#a8623d', robe: '#26386f', accent: '#e2cc95', breeches: '#efe6d2',
        },
        cornwallis: {
            id: 'cornwallis', name: 'Lord Cornwallis', role: 'Commander of the British army in Virginia',
            face: '', outfit: 'colonial-general', skin: '#cf8f74', hair: '#e6e1d6', robe: '#a3262e', accent: '#e2cc95', breeches: '#efe6d2',
        },
    },

    beats: {
        // ── ACT I: Philadelphia ───────────────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'philadelphia',
            next: 'explore-philadelphia',
            shots: [
                { path: [[17, 4.3, 51], [9, 5, 45]], lookPath: [[3, 9.5, -20], [1, 12, -26]], duration: 8, fov: 52 },
                { path: [[-19, 5.2, 8.2], [-17.6, 4.8, 8.8]], lookPath: [[-8, 3.4, 11.4]], duration: 8, fov: 46 },
                { path: [[-5.4, 6.9, 7], [-4.6, 6.5, -3]], lookPath: [[0, 8.5, -30], [0, 12.5, -36]], duration: 7, fov: 56 },
                { path: [[-7, 17, 60], [1, 10, 49]], lookPath: [[0, 14, -20]], duration: 8, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Philadelphia, the summer of 1776. Thirteen British colonies have been at war with their own king for more than a year.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'The Continental Army has been beaten out of Canada. A British fleet of four hundred ships is sailing for New York. Most colonists still call themselves Englishmen.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Inside the Pennsylvania State House, the Second Continental Congress is about to vote on a resolution that would make every man in the room a traitor.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'In our history they signed it, survived eight years of war, and built a republic. In this one, nothing is decided yet. Walk the city. Then cast the vote.', hold: 3.5 },
            ],
        },

        'explore-philadelphia': {
            kind: 'explore',
            id: 'explore-philadelphia',
            environment: 'philadelphia',
            prompt: 'Hear what the town is saying, then enter the State House and join Congress.',
            camera: { position: [14, 24, 67], target: [0, 10, -15] },
            deeds: [
                {
                    id: 'ring', at: [7.8, 2.2, -9.8], verb: 'Ring the bell', hold: 2,
                    flag: 'rang-the-bell', name: 'Andrew McNair, doorkeeper',
                    reply: 'You pull like a sailor! That calls the delegates back to their seats, and half of Philadelphia with them. If anyone asks, it was me.',
                },
            ],
            murmurs: [
                { id: 'windows', kind: 'colonial-woman', at: [-7.4, 0.05, 12], facing: 1.2, clip: 'look', tint: '#7a5a52', line: 'They have kept every window shut since morning. In this heat!' },
                { id: 'aloud', kind: 'colonial-worker', at: [8.6, 0.05, 21], facing: -2.4, clip: 'wait', tint: '#5f6a52', line: 'They say one of them has written it all down. I want to hear it read out loud.' },
            ],
            hotspots: [
                {
                    id: 'bell',
                    position: [0, 28, -20],
                    label: 'The State House Bell',
                    icon: '🔔',
                    title: 'The Bell in the Steeple',
                    description:
                        'Cast in 1752 and cracked on its very first ring, it bears a line from Leviticus: "Proclaim LIBERTY throughout all the Land unto all the Inhabitants thereof." Nobody calls it the Liberty Bell yet. Abolitionists will give it that name sixty years from now, because the promise on it does not yet include everyone.',
                    effects: { freedom: 2 },
                },
                {
                    id: 'print-shop',
                    closeUp: { path: [[-27, 9, 53]], lookPath: [[-37, 6.7, 36]], duration: 1 },
                    position: [-37, 6, 37],
                    label: "Franklin's Print Shop",
                    icon: '📰',
                    title: 'The Most Famous Man in America',
                    description:
                        'Benjamin Franklin started here as a runaway printer\'s apprentice. His newspaper and Poor Richard\'s Almanack made him rich; his lightning experiments made him famous in every court in Europe. He is seventy years old, and Congress knows that if anyone can talk a European king into a war, it is him.',
                    effects: { diplomacy: 3 },
                },
                {
                    id: 'steeple',
                    closeUp: { path: [[74, 24, 120]], lookPath: [[55.5, 18.5, 54]], duration: 1 },
                    position: [52, 15, 49],
                    look: [88, 34, -28],
                    label: 'Christ Church',
                    icon: '⛪',
                    title: 'The Tallest Building in America',
                    description:
                        'Christ Church steeple rises nearly two hundred feet, the highest point in the colonies. Washington, Franklin and a dozen delegates rent pews here. Its rector still prays for King George every Sunday. Within a month he will have to choose which prayer to say.',
                    effects: { chaos: 2 },
                },
                {
                    id: 'hall',
                    closeUp: { path: [[3, 18, 53]], lookPath: [[0, 18, -24]], duration: 1 },
                    position: [0, 9, -13],
                    label: 'Enter the State House',
                    icon: '🏛',
                    title: 'The Assembly Room',
                    description:
                        'The windows are shut against spies and the room is stifling. Thomas Jefferson, thirty-three years old, has spent seventeen days drafting a declaration; Congress has spent two more cutting a quarter of it, including his passage condemning the slave trade. Now the delegates from twelve colonies must decide whether to adopt it. New York abstains.',
                    advancesTo: 'declaration-choice',
                },
            ],
        },

        'declaration-choice': {
            kind: 'choice',
            id: 'declaration-choice',
            environment: 'philadelphia',
            title: 'The Pennsylvania State House · July 1776',
            prompt: 'Jefferson has read the draft. How will Congress vote?',
            camera: { position: [0.85, 5.8, 13.9], target: [0, 1.1, -3.4] },
            options: [
                {
                    id: 'declare', historical: true,
                    label: 'Declare Independence',
                    icon: '📜',
                    description:
                        'Proclaim independence today. If Britain prevails, everyone who signs risks the gallows.',
                    effects: { freedom: 12, chaos: 8 },
                    flags: ['declared'],
                    next: 'london-reaction',
                },
                {
                    id: 'olive-branch',
                    label: 'Send Franklin to Negotiate',
                    icon: '🕊',
                    description:
                        'Ask Britain to let the colonies govern themselves within the empire. Franklin will take the offer to London.',
                    effects: { diplomacy: 12, freedom: -5 },
                    flags: ['olive-branch'],
                    next: 'london-talks',
                },
            ],
        },

        // ── The King's answer ──────────────────────────────────────────────
        'london-reaction': {
            kind: 'cinematic',
            id: 'london-reaction',
            environment: 'london',
            next: 'delaware-intro',
            shots: [
                { path: [[2.6, 3.4, 37], [-1.6, 4.4, 20]], lookPath: [[0, 7.4, -34], [0, 8.6, -34]], duration: 7, fov: 48 },
                { path: [[2.6, 5.3, 14.5], [0.5, 4.7, 11.6]], lookPath: [[-0.7, 3.5, -1.2]], duration: 7, fov: 45 },
                { path: [[-0.7, 4.7, 11.9], [-2.8, 5.2, 15.3]], lookPath: [[-0.42, 3.7, -1.2]], duration: 8, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'London, August 1776. The Declaration reaches King George III. He is determined to keep the colonies: letting one go could cost him the rest.', hold: 3.8 },
                { speaker: 'King George III', text: 'The die is now cast. The colonies must either submit or triumph.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'Britain sends the largest expeditionary force it has ever put to sea. By winter the Americans have lost New York, and in 1777 the British take Philadelphia itself.', hold: 3.8 },
            ],
        },

        'london-talks': {
            kind: 'choice',
            id: 'london-talks',
            environment: 'london',
            title: 'Buckingham House · Autumn 1776',
            prompt: 'The colonies would get their own parliament. The Crown would keep control of taxes and the army.',
            camera: { position: [0.5, 5.2, 14.2], target: [0, 1.5, -1.7] },
            options: [
                {
                    id: 'dominion',
                    label: 'Accept a Dominion',
                    icon: '👑',
                    description:
                        'Secure a colonial parliament now. Americans remain British subjects and must negotiate any further powers.',
                    effects: { diplomacy: 10, freedom: -10, chaos: -10 },
                    flags: ['dominion'],
                    next: 'treaty-intro',
                },
                {
                    id: 'walk-out',
                    label: 'Walk Out and Declare',
                    icon: '🚪',
                    description:
                        'Reject the terms. Franklin returns home and Congress declares independence months later, giving Britain a head start.',
                    effects: { freedom: 8, chaos: 10, strength: -5 },
                    flags: ['declared', 'late-declaration'],
                    next: 'delaware-intro',
                },
            ],
        },

        'dominion-cinematic': {
            kind: 'cinematic',
            id: 'dominion-cinematic',
            environment: 'london',
            next: 'ending',
            shots: [
                { path: [[1, 5.5, 13.4], [1.8, 5, 10.6]], lookPath: [[0.4, 3.2, -0.65]], duration: 7.5, fov: 43 },
                { path: [[1.8, 5, 10.6], [-3.6, 6.4, 15.1]], lookPath: [[0, 3.65, -2.0]], duration: 8, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The treaty is signed in the King\'s own drawing room. Franklin calls it "the best bad bargain an honest man ever made."', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'There is no Declaration, no Valley Forge, no Yorktown. The Thirteen Colonies become the Dominion of America, loyal and restless.', hold: 3.5 },
            ],
        },

        'delaware-intro': {
            kind: 'cinematic',
            id: 'delaware-intro',
            place: { title: 'McConkey’s Ferry', subtitle: 'Christmas night 1776' },
            environment: 'delaware-1776',
            next: 'ferry',
            shots: [
                { path: [[-8.6, 6.6, 22], [-3, 4.4, 14]], lookPath: [[2, 2.4, -16], [1, 1.8, -8]], duration: 8, fov: 52 },
                { path: [[3, 2.7, 3.6], [1.9, 2.6, 2.4]], lookPath: [[-1.2, 2.5, -3.4], [-1.1, 2.5, -3]], duration: 7, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'But first comes the winter of 1776. In five months the army has lost Long Island, New York and most of its men. What is left stands on the Pennsylvania bank of the Delaware, and a third of it is sick.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'On the other side, in the small town of Trenton, lie fifteen hundred Hessians in the King’s pay. On Christmas night, in a storm of snow and hail, Washington orders the boats out.', hold: 3.6 },
            ],
        },

        'ferry': {
            kind: 'explore',
            id: 'ferry',
            environment: 'delaware-1776',
            prompt: 'The army is waiting for its boats. Look around at the landing, then cross the river with the General.',
            camera: { position: [10, 9, 27], target: [0, 2, -6] },
            deeds: [
                {
                    id: 'flask', at: [-8.4, 0.05, 10.6], verb: 'Take the flask',
                    carry: { thing: 'flask', to: [-2.4, 0.05, -5.6], verb: 'Give it to the boatman' },
                    flag: 'warmed-the-boatman', name: 'Boatman',
                    reply: 'Rum? God bless you. My hands have frozen to this pole so often tonight that it knows my name.',
                },
            ],
            murmurs: [
                { id: 'six-days', kind: 'musketeer', at: [5.6, 0.05, 9.4], facing: 0.4, clip: 'wait', tint: '#6b5842', line: 'My time is up on the thirty-first. Six days. I should like to win something before I go home.' },
                { id: 'ice', kind: 'colonial-free', at: [-4.6, 0.05, -5], facing: 0.5, clip: 'look', tint: '#35506e', line: 'On the Grand Banks we call this a quiet evening. Mind the third plank, it is loose.' },
            ],
            hotspots: [
                {
                    id: 'password', person: true,
                    position: [-1.05, 3.9, -2.8],
                    closeUp: { path: [[1.9, 3.1, 1.6]], lookPath: [[-1, 2.7, -2.8]], duration: 2 },
                    label: 'General Washington',
                    icon: '✒',
                    title: 'Victory or Death',
                    description: 'A doctor who called on him two days ago saw him writing the same few words on small scraps of paper. One fell to the floor. It was the password for tonight: "Victory or Death."',
                },
                {
                    id: 'glover', person: true,
                    position: [6.3, 3.6, -7],
                    closeUp: { path: [[2.6, 3, -1.8]], lookPath: [[6.4, 1.9, -7.4]], duration: 2 },
                    label: 'The Marblehead Men',
                    icon: '⚓',
                    title: 'Fishermen in Blue Jackets',
                    description: 'Colonel Glover’s regiment comes from the fishing town of Marblehead. Black and white sailors pull at the same oars. Tonight they are to bring 2,400 men, their horses and eighteen guns through the ice, and not one of them may drown.',
                },
                {
                    id: 'guns', person: true,
                    position: [12.1, 3, 1],
                    closeUp: { path: [[8.4, 2.6, 5.6]], lookPath: [[12.2, 1.4, 1]], duration: 2 },
                    label: 'Knox’s Guns',
                    icon: '💣',
                    title: 'Eighteen Guns in a Snowstorm',
                    description: 'Far more guns than so few men would normally take along. Henry Knox, who used to sell books in Boston, insists on them. In this weather a musket will not fire, but the touch-hole of a cannon can be kept dry.',
                    effects: { strength: 3 },
                },
                {
                    id: 'feet', person: true,
                    position: [9.5, 3, 15],
                    closeUp: { path: [[5.6, 2.8, 19.6]], lookPath: [[9.5, 1.4, 15]], duration: 2 },
                    label: 'The Fire',
                    icon: '🔥',
                    title: 'Rags for Shoes',
                    description: 'Some of the men have wrapped their feet in sacking. An officer who came after them could follow the regiment by the spots of blood in the snow. In six days most of them are free to go home.',
                },
                {
                    id: 'boat', person: true,
                    position: [2.4, 3.4, -11],
                    closeUp: { path: [[3.6, 3.6, -4]], lookPath: [[2.4, 1, -22]], duration: 2 },
                    label: 'Into the Boat',
                    icon: '🛶',
                    title: 'McConkey’s Ferry',
                    description: 'The river is about three hundred yards wide here and full of drifting ice. The boats were made to carry iron ore. Cavalrymen hold their horses by the nose and step in backwards.',
                    advancesTo: 'ride-delaware',
                },
            ],
        },

        'ride-delaware': {
            kind: 'ride',
            id: 'ride-delaware',
            place: { title: 'Across the Delaware', subtitle: 'Christmas night 1776' },
            environment: 'delaware-1776',
            course: 'delaware',
            prompt: 'You stand at the long oar of a Durham boat with the General, a gun and twenty men aboard. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.09, speaker: 'Colonel Glover', text: 'The current sets to the left, and the ice comes with it. Keep her nose to the right!' },
                { at: 0.3, speaker: 'Colonel Knox', text: 'You there, close up! Follow the lantern of the boat ahead!' },
                { at: 0.52, speaker: 'Soldier', text: 'My feet have stopped hurting. Is that good?' },
                { at: 0.72, text: 'The big floes lie deeper than they look. Go round them.' },
                { at: 0.9, text: 'Fires on the Jersey side. Somebody is swinging a lantern.' },
            ],
            arrivals: {
                early: {
                    flag: 'crossed-early',
                    narration: [
                        { speaker: 'Colonel Knox', text: 'The quickest boat tonight! Get that gun up the bank before it freezes to the floor.', hold: 3.2 },
                        { speaker: 'The Chronicle', text: 'But there are eighteen guns. It is three in the morning before the last one is over, three hours behind the plan. Nobody has been lost.', hold: 3.6 },
                    ],
                },
                late: {
                    flag: 'crossed-late',
                    narration: [
                        { speaker: 'Colonel Knox', text: 'We had given you up. The ice has turned two boats back already.', hold: 3.2 },
                        { speaker: 'The Chronicle', text: 'It is past three in the morning before the last gun is over, more than three hours behind the plan. The march cannot begin before four. Nobody has been lost.', hold: 3.6 },
                    ],
                },
            },
            next: 'jersey-choice',
        },

        'jersey-choice': {
            kind: 'choice',
            id: 'jersey-choice',
            environment: 'delaware-1776',
            title: 'The New Jersey Bank · Four in the Morning',
            prompt: 'Trenton is nine miles away, and it will be daylight before you reach it. General Sullivan sends word that the storm has soaked the muskets. What are the orders?',
            camera: { position: [5.6, 4.2, 8.4], target: [-.4, 2.4, -2.6] },
            options: [
                {
                    id: 'bayonet', historical: true,
                    label: 'Use the Bayonet and March',
                    icon: '⚔️',
                    description: '"I am resolved to take Trenton." The storm that wets your powder also blows into the faces of their sentries.',
                    effects: { strength: 8, chaos: 4 },
                    flags: ['took-trenton'],
                    next: 'trenton',
                },
                {
                    id: 'recross',
                    label: 'Go Back While It Is Dark',
                    icon: '↩️',
                    description: 'The surprise is lost. This is the only army there is, and it must not be thrown away on one wet morning.',
                    effects: { strength: -5, diplomacy: -4 },
                    flags: ['turned-back'],
                    next: 'turned-back',
                },
            ],
        },

        'trenton': {
            kind: 'cinematic',
            id: 'trenton',
            place: { title: 'Trenton', subtitle: '26 December 1776' },
            environment: 'trenton-1776',
            next: 'ferry-prisoners',
            shots: [
                { path: [[-9.4, 4.1, 12.4], [-6.4, 3.3, 7]], lookPath: [[-13, 2.4, -60], [-14, 2, -70]], duration: 9, fov: 50 },
                { path: [[-10.4, 2.9, -73], [-12.6, 3.3, -76]], lookPath: [[-16.4, 3.2, -85], [-16.6, 3.5, -85]], duration: 9, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'They come into Trenton at eight in the morning, out of the driving sleet, with Knox’s guns at the top of both streets. In less than two hours it is over.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Colonel Rall, who commands the garrison, is shot from his horse. In his waistcoat they find a note that a farmer brought him the evening before. He had put it away without reading it.', hold: 4 },
            ],
        },

        'ferry-prisoners': {
            kind: 'cinematic',
            id: 'ferry-prisoners',
            place: { title: 'McConkey’s Ferry', subtitle: 'The same evening' },
            environment: 'delaware-1776',
            next: 'valley-forge-intro',
            shots: [
                { path: [[-6, 5, 18], [-2, 6.4, 22]], lookPath: [[4, 2, -4], [3, 2, -8]], duration: 9, fov: 52 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'By night the army is back at the ferry with some nine hundred prisoners. Men whose time is up in six days begin to ask what the pay would be if they stayed.', hold: 3.8 },
            ],
        },

        'turned-back': {
            kind: 'cinematic',
            id: 'turned-back',
            environment: 'delaware-1776',
            next: 'valley-forge-intro',
            shots: [
                { path: [[-3, 4, 12], [-6, 5.4, 17]], lookPath: [[2, 1.8, -12], [2, 1.8, -12]], duration: 9, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The boats go back in the dark, and the ice is worse. At daybreak the army stands where it stood on Christmas Day, only colder.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'On the last day of December whole regiments walk home. Washington offers ten dollars to every man who will stay six weeks more. He does not have the money. A few step forward all the same.', hold: 3.8 },
            ],
        },

        'treaty-intro': {
            kind: 'cinematic',
            id: 'treaty-intro',
            place: { title: 'McConkey’s Ferry', subtitle: 'Christmas night 1776' },
            environment: 'delaware-1776',
            next: 'ferry-treaty',
            shots: [
                { path: [[-8.6, 6.6, 22], [-3, 4.4, 14]], lookPath: [[2, 2.4, -16], [1, 1.8, -8]], duration: 8, fov: 52 },
                { path: [[3, 2.7, 3.6], [1.9, 2.6, 2.4]], lookPath: [[-1.2, 2.5, -3.4], [-1.1, 2.5, -3]], duration: 7, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The treaty is on its way for ten weeks. Nobody has told the army. On Christmas night the courier finds it on the bank of the Delaware, loading its boats for an attack.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'The General’s boat has just pushed off. You have the paper with the King’s seal under your coat.', hold: 3.4 },
            ],
        },

        'ferry-treaty': {
            kind: 'explore',
            id: 'ferry-treaty',
            environment: 'delaware-1776',
            prompt: 'There is peace, and only you know it. Look around at the landing, then find a boat and follow the General.',
            camera: { position: [10, 9, 27], target: [0, 2, -6] },
            deeds: [
                {
                    id: 'flask', at: [-8.4, 0.05, 10.6], verb: 'Take the flask',
                    carry: { thing: 'flask', to: [-2.4, 0.05, -5.6], verb: 'Give it to the boatman' },
                    flag: 'warmed-the-boatman', name: 'Boatman',
                    reply: 'Rum? God bless you. My hands have frozen to this pole so often tonight that it knows my name.',
                },
            ],
            murmurs: [
                { id: 'six-days', kind: 'musketeer', at: [5.6, 0.05, 9.4], facing: 0.4, clip: 'wait', tint: '#6b5842', line: 'My time is up on the thirty-first. Six days. I should like to win something before I go home.' },
                { id: 'ice', kind: 'colonial-free', at: [-4.6, 0.05, -5], facing: 0.5, clip: 'look', tint: '#35506e', line: 'On the Grand Banks we call this a quiet evening. Mind the third plank, it is loose.' },
            ],
            hotspots: [
                {
                    id: 'password', person: true,
                    position: [-1.05, 3.9, -2.8],
                    closeUp: { path: [[1.9, 3.1, 1.6]], lookPath: [[-1, 2.7, -2.8]], duration: 2 },
                    label: 'The Officers',
                    icon: '✒',
                    title: 'Victory or Death',
                    description: 'The password for tonight is "Victory or Death." Nobody here has thought of a third possibility, and it is in your pocket.',
                },
                {
                    id: 'glover', person: true,
                    position: [6.3, 3.6, -7],
                    closeUp: { path: [[2.6, 3, -1.8]], lookPath: [[6.4, 1.9, -7.4]], duration: 2 },
                    label: 'The Marblehead Men',
                    icon: '⚓',
                    title: 'Fishermen in Blue Jackets',
                    description: 'Colonel Glover’s regiment comes from the fishing town of Marblehead. Black and white sailors pull at the same oars. Tonight they are to bring 2,400 men, their horses and eighteen guns through the ice, and not one of them may drown.',
                },
                {
                    id: 'guns', person: true,
                    position: [12.1, 3, 1],
                    closeUp: { path: [[8.4, 2.6, 5.6]], lookPath: [[12.2, 1.4, 1]], duration: 2 },
                    label: 'Knox’s Guns',
                    icon: '💣',
                    title: 'Eighteen Guns in a Snowstorm',
                    description: 'Far more guns than so few men would normally take along. Henry Knox, who used to sell books in Boston, insists on them. In this weather a musket will not fire, but the touch-hole of a cannon can be kept dry.',
                    effects: { strength: 3 },
                },
                {
                    id: 'feet', person: true,
                    position: [9.5, 3, 15],
                    closeUp: { path: [[5.6, 2.8, 19.6]], lookPath: [[9.5, 1.4, 15]], duration: 2 },
                    label: 'The Fire',
                    icon: '🔥',
                    title: 'Rags for Shoes',
                    description: 'Some of the men have wrapped their feet in sacking. An officer who came after them could follow the regiment by the spots of blood in the snow. In six days most of them are free to go home.',
                },
                {
                    id: 'boat', person: true,
                    position: [2.4, 3.4, -11],
                    closeUp: { path: [[3.6, 3.6, -4]], lookPath: [[2.4, 1, -22]], duration: 2 },
                    label: 'Into the Boat',
                    icon: '🛶',
                    title: 'McConkey’s Ferry',
                    description: 'The next boat takes powder and one gun. "Papers?" says the boatman. "Tonight we carry only what shoots." Then he sees the seal, and moves over.',
                    advancesTo: 'ride-treaty',
                },
            ],
        },

        'ride-treaty': {
            kind: 'ride',
            id: 'ride-treaty',
            place: { title: 'Across the Delaware', subtitle: 'Christmas night 1776' },
            environment: 'delaware-1776',
            course: 'delaware',
            prompt: 'Bring the treaty to the General before he marches. Steer with A and D, W faster, S slower. Or hold the mouse to the left or right.',
            calls: [
                { at: 0.09, speaker: 'Colonel Glover', text: 'The current sets to the left, and the ice comes with it. Keep her nose to the right!' },
                { at: 0.34, speaker: 'Soldier', text: 'Peace? Then why am I in this boat?' },
                { at: 0.72, text: 'The big floes lie deeper than they look. Go round them.' },
                { at: 0.9, text: 'Fires on the Jersey side. The first column is already forming.' },
            ],
            arrivals: {
                early: {
                    flag: 'treaty-early',
                    narration: [
                        { speaker: 'The Chronicle', text: 'The General is still sitting on an empty beehive, wrapped in his cloak, waiting for his guns. He holds the paper to the fire to read it, and then a little closer.', hold: 3.6 },
                    ],
                },
                late: {
                    flag: 'treaty-late',
                    narration: [
                        { speaker: 'The Chronicle', text: 'The columns are already on the road. You run past two miles of silent men before you reach a tall one on a horse, and he has to stop them all to read.', hold: 3.6 },
                    ],
                },
            },
            next: 'jersey-treaty',
        },

        'jersey-treaty': {
            kind: 'choice',
            id: 'jersey-treaty',
            environment: 'delaware-1776',
            title: 'The New Jersey Bank · Before Daylight',
            prompt: 'The army has the only advantage it will ever have, and you have brought it peace. Washington folds the treaty. "Does anybody else know that you have found me?" What do you answer?',
            camera: { position: [5.6, 4.2, 8.4], target: [-.4, 2.4, -2.6] },
            options: [
                {
                    id: 'keep-treaty',
                    label: '"Everybody, by Morning"',
                    icon: '🕊',
                    description: 'Halt the columns. Nobody will die tonight for a cause that was settled in London ten weeks ago.',
                    effects: { diplomacy: 10, chaos: -8 },
                    flags: ['treaty-kept'],
                    next: 'dominion-cinematic',
                },
                {
                    id: 'lose-treaty',
                    label: '"Nobody. The Ice Was Bad"',
                    icon: '🔥',
                    description: 'The paper goes into the fire and the army goes to Trenton. After this there can be no dominion, only a country or a gallows.',
                    effects: { freedom: 10, chaos: 10, diplomacy: -8 },
                    flags: ['declared', 'took-trenton', 'burned-treaty'],
                    next: 'trenton',
                },
            ],
        },

        // ── ACT II: Valley Forge ───────────────────────────────────────────
        'valley-forge-intro': {
            kind: 'cinematic',
            id: 'valley-forge-intro',
            environment: 'valley-forge',
            next: 'valley-forge-choice',
            shots: [
                { path: [[-7.4, 11.5, 27], [-5, 8.4, 20]], lookPath: [[4, 4, -30], [3.4, 3.2, -22]], duration: 8, fov: 50 },
                { path: [[7.6, 1.5, 13.4], [6.6, 1.7, 10.4]], lookPath: [[1.6, 1.5, -5], [1.6, 2.4, -5]], duration: 8, fov: 48 },
                { path: [[5.4, 5.2, 21.5], [3, 4.6, 18.4]], lookPath: [[-0.6, 3, 10]], duration: 7.5, fov: 45 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Valley Forge, Pennsylvania. December 1777. Twelve thousand men march into winter camp eighteen miles from British-held Philadelphia.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Many have no shoes; you can follow the army by the blood in the snow. They build log huts with their own hands. Typhus and smallpox move faster than any redcoat.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Before spring, nearly two thousand of them will die here without ever seeing a battle. George Washington has to decide what to do with the men who are left.', hold: 3.5 },
            ],
        },

        'valley-forge-choice': {
            kind: 'choice',
            id: 'valley-forge-choice',
            environment: 'valley-forge',
            title: 'Valley Forge · February 1778',
            prompt: 'The army is starving and sick. What are the orders?',
            camera: { position: [0.8, 5.6, 26.5], target: [0, 3.2, 11] },
            options: [
                {
                    id: 'steuben', historical: true,
                    label: 'Drill, Inoculate, Endure',
                    icon: '🥁',
                    description:
                        'Train with Baron von Steuben and inoculate the troops against smallpox. Spend the winter rebuilding the army.',
                    effects: { strength: 12, chaos: -4 },
                    flags: ['drilled'],
                    next: 'versailles-map',
                },
                {
                    id: 'raid',
                    label: 'Launch the Philadelphia Raid',
                    icon: '❄️',
                    description:
                        'Lead the hungry army into battle now. Taking Philadelphia could provide food and shelter.',
                    effects: { strength: 4, chaos: 8 },
                    flags: ['raided'],
                    next: 'philadelphia-raid',
                },
            ],
        },

        'philadelphia-raid': {
            kind: 'battle',
            id: 'philadelphia-raid',
            environment: 'philadelphia-winter',
            battle: {
                id: 'philadelphia-raid',
                name: 'The Winter Assault on Philadelphia',
                era: 'musket',
                theme: 'colonial',
                objective:
                    'Break Howe’s line before the cold wears your troops down. The stone house behind the redcoats shelters British light infantry.',
                player: { ...CONTINENTAL, name: 'Continental Army', infantry: 100, cavalry: 15, archers: 35, attack: 1.0, defense: 0.92 },
                enemy: { ...BRITISH, name: 'Howe\'s Garrison', infantry: 105, cavalry: 25, archers: 20, attack: 1.05, defense: 1.05 },
                onVictory: 'versailles-map',
                onDefeat: 'captured',
                events: [
                    {
                        id: 'snowstorm',
                        atTime: 12,
                        title: 'A Snowstorm Rolls In',
                        prompt: 'Visibility drops to fifty yards. The British pickets can barely see their own campfires.',
                        options: [
                            {
                                id: 'attack-storm',
                                label: 'Attack Under the Storm',
                                icon: '🌨',
                                description: 'Surprise is the only advantage a hungry army has.',
                                effects: { chaos: 3 },
                                mod: { attackMult: 1.2, moraleShift: -0.08 },
                            },
                            {
                                id: 'guns-first',
                                label: 'Bring Up Knox\'s Guns',
                                icon: '💥',
                                description: 'Henry Knox, a former bookseller, has made himself the army\'s artillery chief.',
                                effects: { strength: 2 },
                                mod: { catapultBarrage: 10 },
                            },
                        ],
                    },
                    {
                        id: 'stone-house',
                        atTime: 30,
                        title: 'The Stone House',
                        prompt: 'British light infantry have barricaded themselves in a stone mansion behind their line. At Germantown, a house exactly like this one cost Washington the battle.',
                        options: [
                            {
                                id: 'bypass',
                                label: 'Bypass It, Hit the Flank',
                                icon: '🐎',
                                description: 'Leave a guard and send the dragoons around. Learn from Germantown.',
                                effects: { strength: 3 },
                                mod: { flankCavalry: 20 },
                            },
                            {
                                id: 'besiege',
                                label: 'Reduce the House',
                                icon: '🏚',
                                description: 'Never leave a fortress in your rear, the textbooks say. It costs time, and the British use it.',
                                effects: { chaos: 4 },
                                mod: { catapultBarrage: 6, enemyReinforcements: 25 },
                            },
                        ],
                    },
                    {
                        id: 'frostbite',
                        whenMoraleBelow: { side: 'player', value: 0.5 },
                        title: 'The Line Is Freezing',
                        prompt: 'Men are dropping from cold as much as from musket balls.',
                        options: [
                            {
                                id: 'washington-forward',
                                label: 'Washington Rides Forward',
                                icon: '🎖',
                                description: 'He did it at Princeton: rode between the lines, and the army followed him.',
                                effects: { strength: 4 },
                                mod: { moraleShift: 0.35, attackMult: 1.1 },
                            },
                            {
                                id: 'form-square',
                                label: 'Close Ranks and Hold',
                                icon: '🛡',
                                description: 'Survive the next hour and let the British wear themselves out.',
                                mod: { defenseMult: 1.4 },
                            },
                        ],
                    },
                ],
            },
        },

        captured: {
            kind: 'cinematic',
            id: 'captured',
            environment: 'philadelphia-winter',
            next: 'ending',
            shots: [
                { path: [[3.84, 4.8, -24.24], [0.96, 3.96, -29.52]], lookPath: [[0, 2.76, -44.88]], duration: 7.5, fov: 48 },
                { path: [[3.36, 5.04, 16.24], [0.48, 4.2, 12.88]], lookPath: [[-0.24, 2.28, -6.8]], duration: 7.7, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The assault breaks in the snow. British dragoons ride down the retreat, and by nightfall George Washington is a prisoner of the Crown.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Without him the army dissolves within weeks. In Paris, the French ministers quietly put away the treaty they had been drafting.', hold: 3.5 },
            ],
        },

        // ── Versailles: the alliance ───────────────────────────────────────
        'versailles-map': {
            kind: 'cinematic',
            id: 'versailles-map',
            environment: 'versailles',
            next: 'versailles-trust',
            byFlag: [['turned-back', 'versailles-doubt']],
            shots: [
                { path: [[3.4, 5, 13.6], [2, 4.4, 11.4]], lookPath: [[0, 2.8, -2]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At Versailles the foreign minister, Vergennes, has a map of America on his table and one question: can these people last?', hold: 3.6 },
            ],
        },

        'versailles-trust': {
            kind: 'cinematic',
            id: 'versailles-trust',
            environment: 'versailles',
            next: 'paris-choice',
            shots: [
                { path: [[-3.6, 4.6, 12], [-2, 4.2, 10.6]], lookPath: [[0, 2.8, -2]], duration: 8, fov: 44 },
            ],
            narration: [
                { speaker: 'Vergennes', text: 'An army that crosses such a river on such a night, and then goes back for its prisoners’ boots. I would not like to have it against me.', hold: 3.8 },
            ],
        },

        'versailles-doubt': {
            kind: 'cinematic',
            id: 'versailles-doubt',
            environment: 'versailles',
            next: 'paris-choice',
            shots: [
                { path: [[4.4, 4.8, 12], [3, 4.4, 11]], lookPath: [[0, 2.8, -2]], duration: 8, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'He asks about Christmas night, when the army went to the river and came home again. Franklin talks for a long time about Saratoga. Vergennes writes a higher price in the margin.', hold: 3.8 },
            ],
        },

        'paris-choice': {
            kind: 'choice',
            id: 'paris-choice',
            environment: 'versailles',
            title: 'Versailles · February 1778',
            prompt: 'Louis XVI is ready to help after Saratoga. What terms will Franklin accept?',
            camera: { position: [-0.6, 5.35, 14.65], target: [0, 1.5, -1.6] },
            options: [
                {
                    id: 'equal-alliance', historical: true,
                    label: 'An Alliance of Equals',
                    icon: '🤝',
                    description:
                        'Gain French recognition, troops and ships. Neither country can make a separate peace.',
                    effects: { diplomacy: 10, strength: 6 },
                    flags: ['alliance'],
                    next: 'james-lafayette',
                },
                {
                    id: 'protectorate',
                    label: 'Accept French Protection',
                    icon: '⚜️',
                    description:
                        'Gain more troops and the Atlantic fleet. Versailles controls American diplomacy and the western territories.',
                    effects: { strength: 14, freedom: -12 },
                    flags: ['protectorate'],
                    next: 'james-lafayette',
                },
                {
                    id: 'go-alone',
                    label: 'Fight Alone',
                    icon: '🦅',
                    description:
                        'Keep control of American policy. Fight with your own army and without a fleet to stop British relief.',
                    effects: { freedom: 10, strength: -6, chaos: 6 },
                    flags: ['alone'],
                    next: 'james-lafayette',
                },
            ],
        },

        // ── James, 1781: the man in both camps ─────────────────────────────
        'james-lafayette': {
            kind: 'cinematic',
            id: 'james-lafayette',
            environment: 'yorktown',
            place: { title: 'Lafayette’s camp', subtitle: 'Virginia · August 1781' },
            next: 'james-camp',
            shots: [
                { path: [[19, 8.6, 13], [10.5, 5.6, 4]], lookPath: [[-1, 3, -13]], duration: 8.5, fov: 50 },
                { path: [[3.6, 4.7, -3.2], [2.2, 4.5, -4.8]], lookPath: [[-1.2, 3.4, -12]], duration: 8, fov: 42 },
                { path: [[-4.8, 4.5, -4.2], [-3.4, 4.3, -5]], lookPath: [[1.5, 3.5, -12.4]], duration: 8, fov: 40 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Virginia, the summer of 1781. A British army under Lord Cornwallis is burning its way across the state. The Marquis de Lafayette is twenty-three years old and has too few men to stop it.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'James is enslaved on the farm of William Armistead. With his owner’s leave he has come here as a volunteer. Nobody has promised him his freedom.', hold: 3.6 },
                { speaker: 'Marquis de Lafayette', text: 'Their officers talk in front of a servant as if he were a chair. Go in with a basket on your arm, James, and tell me what the chair hears.', hold: 3.4 },
            ],
        },

        'james-camp': {
            kind: 'explore',
            id: 'james-camp',
            environment: 'yorktown',
            place: { title: 'Cornwallis’s camp', subtitle: 'Yorktown · September 1781' },
            prompt: 'You are James. Carry the basket to the officers’ tent, and keep your eyes open. Then answer Lord Cornwallis.',
            camera: { position: [6, 16, 38], target: [0, 4, -14] },
            walk: {
                player: 'james', start: [-1, 0, 17], facing: Math.PI,
                bounds: [-30, 29, -33, 24],
                blocks: [[-5.6, -15.6, 3.6], [0, -15.8, 3.8], [5.6, -15.6, 3.6], [-5, -21.5, 4], [0, -22, 4], [5, -21.5, 4], [1.9, -12.6, 1.1], [-3.4, -11.6, 1.1], [-12.8, 7.8, 3.3], [-22, 12.4, 4.2], [-22.8, 3.2, 3], [29, -12, 3.4], [16, -34, 2.4], [24.2, -34, 2.4], [32.4, -34, 2.4], [-10, -10.7, .9], [10.3, -10.7, .9]],
            },
            deeds: [
                {
                    id: 'basket', at: [-11.4, 2.2, 7.1], verb: 'Pick up',
                    carry: { thing: 'basket', to: [-3.1, 0, -9.2], verb: 'Hand over' },
                    flag: 'served-the-table', name: 'Officers’ steward',
                    reply: 'Good corn. Stay by the table, James, and keep the glasses full. They will be over that map until midnight.',
                },
                {
                    id: 'count', at: [19.4, 1.2, -30.4], verb: 'Count the guns', hold: 1.8,
                    flag: 'counted-guns', name: 'Gunner',
                    reply: 'Never seen a cannon before? Look all you like. Ten along this bank, and powder for half of them.',
                },
            ],
            hotspots: [
                {
                    id: 'works', position: [27, 5.5, -12], label: 'The Earthworks', icon: '⛏️',
                    title: 'A Promise of Freedom',
                    description: 'Most of the people digging here ran away from farms like yours. The British promise freedom to anyone who leaves a rebel master. Smallpox is killing them in the woods behind the camp, and when the food runs short, Cornwallis will drive the sick ones out.',
                },
                {
                    id: 'kettles', person: true, position: [-22.8, 4.6, 3.2], label: 'The Kettles', icon: '🍲',
                    title: 'What Soldiers Say',
                    description: 'Half of this company has the fever, and the rest have eaten salt pork and old biscuit for a week. They say all this in front of you. It never crosses their minds that a servant can remember.',
                },
                {
                    id: 'river', position: [4, 7, -34], look: [4, 5, -150], label: 'The York River', icon: '⛵',
                    title: 'Deep Water',
                    description: 'Warships can sail right up to the town, so Cornwallis has put his back to the river and waits for the Royal Navy. But whoever holds the bay behind him also holds his army.',
                },
                {
                    id: 'cornwallis', position: [1.9, 6, -12.6], label: 'Lord Cornwallis', icon: '🎩', speaker: 'cornwallis', advancesTo: 'james-choice',
                    title: 'Lord Cornwallis',
                    description: 'There you are, James. You walk in and out of every camp, and nobody stops you. I dare say Lafayette’s officers talk in front of you as freely as mine do. I could use such a man, and I pay in gold.',
                },
            ],
        },

        'james-choice': {
            kind: 'choice',
            id: 'james-choice',
            environment: 'yorktown',
            title: 'Cornwallis’s Tent · September 1781',
            prompt: 'Cornwallis offers you gold to spy on Lafayette. What do you answer?',
            camera: { position: [-.6, 4.7, -2.6], target: [0, 1.7, -13] },
            options: [
                {
                    id: 'play-both', historical: true,
                    label: 'Say Yes, and Serve Lafayette',
                    icon: '🎭',
                    description:
                        'Bring Cornwallis false news and take the true news back. If he finds out, you hang.',
                    effects: { strength: 4, chaos: 2 },
                    flags: ['james-double'],
                    next: 'james-letter',
                },
                {
                    id: 'slip-away',
                    label: 'Slip Away Tonight',
                    icon: '🌘',
                    description:
                        'Take what you have seen to Lafayette now. You will be safe, but nobody will be left inside to listen.',
                    effects: { freedom: 3 },
                    flags: ['james-slipped'],
                    next: 'james-letter',
                },
            ],
        },

        // The letter in the marquee
        'james-letter': {
            kind: 'sneak',
            id: 'james-letter',
            environment: 'yorktown',
            course: 'marquee',
            place: { title: 'Cornwallis’s camp', subtitle: 'Yorktown · After midnight' },
            prompt: 'In the marquee lies the letter Cornwallis wrote tonight. Copy it, James, and get down to the creek. No servant has any business here after midnight.',
            goals: [
                { id: 'paper', label: 'The waggon', verb: 'Take paper and a pencil', done: { speaker: 'James', text: 'Nobody ever counts the paper.' } },
                { id: 'canvas', label: 'The back of the marquee', verb: 'Lift the canvas', done: { speaker: 'James', text: 'They left the candle burning.' } },
                { id: 'letter', label: 'The letter', verb: 'Copy the letter', done: { speaker: 'James', text: '“If you cannot relieve me very soon, you must be prepared to hear the worst.” So that is how it stands with him.' } },
                { id: 'creek', label: 'The creek', done: { speaker: 'The Chronicle', text: 'The water is cold and makes no sound. Behind you the candle is still burning.' } },
            ],
            stir: { speaker: 'Sentry', text: 'Who goes there?' },
            lost: { speaker: 'Sentry', text: 'A fox, I suppose. They smell the beef.' },
            halt: { speaker: 'Sentry', text: '“Stand! You are the General’s servant.” The lantern comes up to your face. What are you doing out here at this hour?' },
            answers: [
                {
                    id: 'wine', to: 'on', flags: ['letter-wine'], label: 'Ask for the General’s wine',
                    description: 'His Lordship cannot sleep and wants the Madeira. You keep your head low and your voice bored.',
                    reply: { speaker: 'Sentry', text: 'Third waggon on the left. And bring a cup for me.' },
                },
                {
                    id: 'sheet', to: 'on', flags: ['letter-lost'], label: 'Give up your paper',
                    description: 'You hold out your own sheet and call it the washing list. He cannot read. He may know somebody who can.',
                    reply: { speaker: 'Sentry', text: 'Shirts, is it? I will give it to the laundress. Off with you.' },
                },
                {
                    id: 'run', to: 'back', flags: ['letter-ran'], label: 'Run between the tents',
                    description: 'One shout will wake the whole guard. But in the dark every man looks like the next.',
                    reply: { speaker: 'The Chronicle', text: 'They beat the bushes for a quarter of an hour. You lie under a waggon and count their boots.' },
                },
            ],
            unseen: 'letter-copied',
            around: 'letter-late',
            next: 'james-double',
            byFlag: [['james-slipped', 'james-slip']],
        },

        'james-double': {
            kind: 'cinematic',
            id: 'james-double',
            environment: 'yorktown',
            place: { title: 'Lafayette’s camp', subtitle: 'Outside Yorktown · September 1781' },
            next: 'yorktown-allied',
            byFlag: [['alone', 'yorktown-alone'], ['protectorate', 'yorktown-protectorate']],
            shots: [
                { path: [[-13, 6.4, 6], [-7, 5, -1.5]], lookPath: [[0, 3.2, -13]], duration: 8, fov: 47 },
                { path: [[4, 4.6, -4.4], [2.8, 4.4, -5.4]], lookPath: [[-1.6, 3.5, -12]], duration: 7, fov: 38 },
                { path: [[7, 5.2, -2], [15, 8.4, 9]], lookPath: [[0, 3.2, -13], [0, 4.4, -16]], duration: 8, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'James takes the gold and serves one side only. Cornwallis gets a crumpled order about regiments that do not exist. Lafayette gets the truth.', hold: 3.6 },
                { speaker: 'James', text: 'Two small forts stand alone at the end of their line, sir, close to the river. The men in them are sick and tired.', hold: 3.2 },
                { speaker: 'The Chronicle', text: 'He goes back in with his basket, again and again. When the siege begins, the gunners already know where to aim.', hold: 3.4 },
            ],
        },

        'james-slip': {
            kind: 'cinematic',
            id: 'james-slip',
            environment: 'yorktown',
            place: { title: 'Lafayette’s camp', subtitle: 'Outside Yorktown · September 1781' },
            next: 'yorktown-allied',
            byFlag: [['alone', 'yorktown-alone'], ['protectorate', 'yorktown-protectorate']],
            shots: [
                { path: [[-13, 6.4, 6], [-7, 5, -1.5]], lookPath: [[0, 3.2, -13]], duration: 8, fov: 47 },
                { path: [[4, 4.6, -4.4], [2.8, 4.4, -5.4]], lookPath: [[-1.6, 3.5, -12]], duration: 7, fov: 38 },
                { path: [[7, 5.2, -2], [15, 8.4, 9]], lookPath: [[0, 3.2, -13], [0, 4.4, -16]], duration: 8, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'James leaves before the moon is up. By morning Lafayette’s officers have drawn the works of Yorktown from his memory.', hold: 3.6 },
                { speaker: 'James', text: 'They will miss me at breakfast, sir. I cannot go back in.', hold: 3 },
                { speaker: 'The Chronicle', text: 'It is a good report, and the last one. From tonight Cornwallis can change his plans, and nobody in his tent will tell.', hold: 3.4 },
            ],
        },

        // ── ACT III: Yorktown ──────────────────────────────────────────────
        'yorktown-allied': { kind: 'battle', id: 'yorktown-allied', environment: 'yorktown', battle: yorktown('allied') },
        'yorktown-protectorate': { kind: 'battle', id: 'yorktown-protectorate', environment: 'yorktown', battle: yorktown('protectorate') },
        'yorktown-alone': { kind: 'battle', id: 'yorktown-alone', environment: 'yorktown', battle: yorktown('alone') },

        surrender: {
            kind: 'cinematic',
            id: 'surrender',
            environment: 'yorktown',
            next: 'convention-choice',
            shots: [
                { path: [[7.6, 7.8, 7], [3, 5.8, 1]], lookPath: [[0, 3.2, -15]], duration: 7.9, fov: 49 },
                { path: [[2.7, 5.8, 1], [-2.2, 5.3, -1.5]], lookPath: [[0, 3.45, -14]], duration: 7.7, fov: 46 },
                { path: [[4.4, 4.9, 3.4], [2.9, 4.6, 1.8]], lookPath: [[-.4, 3.1, -5.4]], duration: 8, fov: 41 },
                { path: [[-2.2, 5.3, -1.5], [-7, 7.8, 5]], lookPath: [[0, 3.3, -17]], duration: 7.3, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'October 19, 1781. Eight thousand British soldiers march out between a line of Americans and a line of Frenchmen and lay down their muskets.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Legend says their band played "The World Turned Upside Down." In London, the Prime Minister hears the news and cries out: "Oh God, it is all over."', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Cornwallis calls on Lafayette after the surrender, and finds James beside him. Cornwallis goes home on parole. James goes back to the farm, still another man’s property.', hold: 4 },
                { speaker: 'The Chronicle', text: 'The war is won. Six years later the peace is falling apart, and the delegates come back to the same room in Philadelphia.', hold: 3.5 },
            ],
        },

        'surrender-alone': {
            kind: 'cinematic',
            id: 'surrender-alone',
            environment: 'yorktown',
            next: 'convention-choice',
            shots: [
                { path: [[5.1, 6.8, 4], [2.1, 5.4, -0.5]], lookPath: [[0, 3.3, -14]], duration: 8, fov: 48 },
                { path: [[4.4, 4.9, 3.4], [2.9, 4.6, 1.8]], lookPath: [[-.4, 3.1, -5.4]], duration: 8, fov: 41 },
                { path: [[2.1, 5.4, -0.5], [-3, 5.8, 0.5]], lookPath: [[0, 3.6, -15.5]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Against every expectation, an American army with no foreign help forces a British army to surrender. Europe is stunned.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Cornwallis calls on Lafayette after the surrender, and finds James beside him. Cornwallis goes home on parole. James goes back to the farm, still another man’s property.', hold: 4 },
                { speaker: 'The Chronicle', text: 'The new nation owes nothing to anyone, and it is broke, exhausted and proud. In 1787 its leaders meet again in Philadelphia to decide what it will become.', hold: 3.8 },
            ],
        },

        'french-victory': {
            kind: 'cinematic',
            id: 'french-victory',
            environment: 'yorktown',
            next: 'ending',
            shots: [
                { path: [[3.36, 5.04, 3.28], [0.72, 3.96, -2.96]], lookPath: [[0, 2.76, -16.4]], duration: 8, fov: 46 },
                { path: [[-3.76, 4.56, 44.76], [1.04, 3.84, 50.4]], lookPath: [[1.04, 2.4, 32.64]], duration: 8, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Cornwallis surrenders his sword to a French general. The white banners of the Bourbon kings fly over Yorktown, above the Stars and Stripes.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'America is free of Britain. Whether it is free is a question the treaty answers in Versailles, not in Philadelphia.', hold: 3.5 },
            ],
        },

        'yorktown-defeat': {
            kind: 'cinematic',
            id: 'yorktown-defeat',
            environment: 'yorktown',
            next: 'ending',
            shots: [
                { path: [[2.4, 5.76, 7.6], [-1.92, 4.32, 2.32]], lookPath: [[-2.4, 2.64, -18.8]], duration: 8, fov: 48 },
                { path: [[8.72, 4.8, 53.76], [4.16, 4.08, 49.92]], lookPath: [[3.44, 2.4, 33.12]], duration: 8, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The redoubts hold. Cornwallis breaks out, the siege collapses, and the army that was supposed to end the war is scattered across Virginia.', hold: 3.5 },
                { speaker: 'The Chronicle', text: 'Congress cannot pay its soldiers for another campaign. One by one, the states open talks with the Crown.', hold: 3.5 },
            ],
        },

        'convention-choice': {
            kind: 'choice',
            id: 'convention-choice',
            environment: 'philadelphia',
            title: 'The Constitutional Convention · 1787',
            prompt: 'Congress cannot tax or pay its debts. Who should hold the power to tax?',
            camera: { position: [-1.4, 5.8, 13.9], target: [0, 1.1, -3.4] },
            options: [
                {
                    id: 'constitution', historical: true,
                    label: 'A Strong Federal Constitution',
                    icon: '⚖️',
                    description:
                        'Let the federal government collect taxes. A president, Congress and Supreme Court share national power.',
                    effects: { strength: 10, freedom: 8, chaos: -8 },
                    flags: ['constitution'],
                    next: 'ending',
                },
                {
                    id: 'confederation',
                    label: 'Keep Power with the States',
                    icon: '🗺',
                    description:
                        'Keep tax collection in the thirteen states. Congress must still ask them for money.',
                    effects: { freedom: 6, chaos: 12, strength: -8 },
                    flags: ['confederation'],
                    next: 'ending',
                },
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'french-america',
            title: 'French America',
            subtitle: 'Free of London, bound to Versailles',
            icon: '⚜️',
            color: '#2563EB',
            linkedTimelineId: 'french-america',
            priority: 10,
            requiresFlags: ['protectorate', 'yorktown:won'],
            epilogue: [
                { text: 'The United States is born a French protectorate. French officers train its army, French bankers hold its debts, and French becomes the language of its courts and colleges.', hold: 3.8 },
                { text: 'With America\'s wealth behind it, the French monarchy pays its bills and never calls the Estates-General. There is no French Revolution in 1789.', hold: 3.8 },
                { text: 'James had to wait too. Virginia’s law of 1783 freed enslaved men who had served as soldiers, but not a spy. In 1787, with a letter from Lafayette, the assembly at last bought his freedom, and he took the name James Armistead Lafayette.', hold: 4.4 },
                { text: 'Two centuries on, a Franco-American bloc dominates the Atlantic, and Louisiana is the heart of the continent rather than its edge.', hold: 3.5 },
            ],
        },
        {
            id: 'republic-alone',
            title: 'The Republic That Stood Alone',
            subtitle: 'Independence won without a single ally',
            icon: '🦅',
            color: '#0F766E',
            priority: 9,
            requiresFlags: ['alone', 'constitution'],
            epilogue: [
                { text: 'An America that won its freedom alone trusts no one. It stays out of every European war, trades with everyone, and allies with no one for a hundred and fifty years.', hold: 3.8 },
                { text: 'France, never bankrupted by an American war, delays its own revolution by a generation.', hold: 3.2 },
                { text: 'James had to wait too. Virginia’s law of 1783 freed enslaved men who had served as soldiers, but not a spy. In 1787, with a letter from Lafayette, the assembly at last bought his freedom, and he took the name James Armistead Lafayette.', hold: 4.4 },
                { text: 'The Constitution of 1787 survives all the same: the one invention of this reality that turns out exactly as it did in ours.', hold: 3.5 },
            ],
        },
        {
            id: 'united-states', historical: true,
            title: 'A More Perfect Union',
            subtitle: 'The history you know, and what it cost',
            icon: '🇺🇸',
            color: '#1D4ED8',
            priority: 8,
            requiresFlags: ['constitution'],
            epilogue: [
                { text: 'The Constitution is ratified in 1788, and George Washington becomes the first President, then does something kings never do: after two terms he goes home.', hold: 3.8 },
                { text: 'The bill comes due elsewhere. France goes bankrupt paying for the war and has its own revolution in 1789. And the Constitution protects slavery, a compromise that leads to civil war seventy years later.', hold: 4 },
                { text: 'James had to wait too. Virginia’s law of 1783 freed enslaved men who had served as soldiers, but not a spy. In 1787, with a letter from Lafayette, the assembly at last bought his freedom, and he took the name James Armistead Lafayette.', hold: 4.4 },
                { text: 'This is the reality you are reading this in: an experiment that is still running.', hold: 3.2 },
            ],
        },
        {
            id: 'confederated-states',
            title: 'The Confederated States',
            subtitle: 'Thirteen countries, one weak treaty',
            icon: '🗺',
            color: '#7C3AED',
            linkedTimelineId: 'confederated-states',
            priority: 8,
            requiresFlags: ['confederation'],
            epilogue: [
                { text: 'The Articles limp on. Each state prints its own money and taxes its neighbors\' goods. Spain closes the Mississippi, and Congress can do nothing about it.', hold: 3.8 },
                { text: 'The West fills up with rival claims instead of new states. Industry comes decades late, and when the question of slavery finally splits the continent, there is no Union to fight for.', hold: 3.8 },
                { text: 'James had to wait too. Virginia’s law of 1783 freed enslaved men who had served as soldiers, but not a spy. In 1787, with a letter from Lafayette, the assembly at last bought his freedom, and he took the name James Armistead Lafayette.', hold: 4.4 },
                { text: 'North America becomes a continent of quarrelling republics, closer to Europe than to the United States you know.', hold: 3.5 },
            ],
        },
        {
            id: 'crown-dominion',
            title: 'The Dominion of America',
            subtitle: 'No revolution · freedom by negotiation, eighty years late',
            icon: '👑',
            color: '#DC2626',
            priority: 10,
            requiresFlags: ['treaty-kept'],
            epilogue: [
                { text: 'America stays British. Its assemblies grow bolder every decade, and London gives way a little at a time, as it later did with Canada.', hold: 3.5 },
                { text: 'Britain abolishes slavery across the empire in 1833, and the American South has no independent government to resist it.', hold: 3.5 },
                { text: 'Full self-government arrives in the 1850s by an Act of Parliament, not a war. America becomes a vast, slow, peaceful country, and the king\'s face is still on its money.', hold: 3.8 },
            ],
        },
        {
            id: 'british-victory',
            title: 'The Rebellion Crushed',
            subtitle: 'Washington in chains · the revolution that failed',
            icon: '🇬🇧',
            color: '#991B1B',
            linkedTimelineId: 'british-victory',
            priority: 10,
            requiresFlags: ['philadelphia-raid:defeat'],
            epilogue: [
                { text: 'Washington is tried for treason in London. The King, wiser than his ministers, commutes the sentence to exile, and the general dies a farmer in Bermuda.', hold: 3.8 },
                { text: 'The colonies are put under military governors. The idea of a republic is not killed; it is driven underground, where it spreads to Ireland, to France, and back again.', hold: 3.8 },
                { text: 'America eventually gets its independence in the 1850s, by negotiation. The world gets no example of a successful revolution for seventy years.', hold: 3.5 },
            ],
        },
        {
            // The longer rebellion ends with separate settlements.
            id: 'british-victory-yorktown',
            title: 'The Rebellion Crushed',
            subtitle: 'Yorktown holds · the revolution runs out of money',
            icon: '🇬🇧',
            color: '#991B1B',
            priority: 10,
            requiresFlags: ['yorktown:defeat'],
            epilogue: [
                { text: 'With the army scattered and Congress broke, the states make separate peaces with Britain. The revolution ends with a whimper.', hold: 3.5 },
                { text: 'Washington retires to Mount Vernon under a royal pardon he never accepts. The colonies are ruled as conquered provinces for a generation.', hold: 3.5 },
                { text: 'James goes back to the farm. No assembly is left to hear his petition, and the letter that could have freed him is never written.', hold: 4.4 },
                { text: 'America eventually gets its independence in the 1850s, by negotiation. The world gets no example of a successful revolution for seventy years.', hold: 3.5 },
            ],
        },
    ],
};
