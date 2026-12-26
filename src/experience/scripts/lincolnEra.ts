/* Lincoln and the Civil War interactive episode: Springfield 1860 → eight realities. */
import type { BattleConfig, ExperienceScript, ExploreBeat, ChoiceBeat } from '../types';

const UNION = { side: 'player' as const, color: '#2b4a9a', accentColor: '#d9dde6' };
const CONFEDERATE = { side: 'enemy' as const, color: '#8f9296', accentColor: '#b8202c' };

/**
 * Antietam, 17 September 1862. McClellan has Lee's lost battle plan and twice his
 * numbers, and attacks one corps at a time. Lincoln needs a victory before he can
 * announce emancipation without it sounding like a cry of despair.
 */
const antietam: BattleConfig = {
    id: 'antietam',
    name: 'The Battle of Antietam',
    era: 'musket',
    theme: 'colonial',
    objective:
        '17 September 1862. Drive Lee out of Maryland before reinforcements arrive. Use your three field orders as the fighting shifts from the cornfield to the bridge.',
    player: { ...UNION, name: 'Army of the Potomac', infantry: 135, cavalry: 20, archers: 30, attack: 0.95, defense: 0.95 },
    enemy: { ...CONFEDERATE, name: 'Army of Northern Virginia', infantry: 95, cavalry: 25, archers: 25, attack: 1.15, defense: 1.3 },
    onVictory: 'emancipation-choice',
    onDefeat: 'antietam-lost',
    events: [
        {
            id: 'cornfield',
            atTime: 10,
            title: 'The Cornfield',
            prompt: 'Dawn. Hooker\'s corps sees bayonets glinting above the corn: Confederates are waiting in Miller\'s field.',
            options: [
                {
                    id: 'artillery-corn',
                    label: 'Rake the Corn with Artillery',
                    icon: '💥',
                    description: 'Every gun on the ridge fires canister into the field. Hooker later wrote that the stalks were cut as closely as a knife could have done it.',
                    effects: { strength: 4 },
                    mod: { catapultBarrage: 14 },
                },
                {
                    id: 'charge-corn',
                    label: 'Charge Through the Corn',
                    icon: '🗡️',
                    description: 'Go in with the bayonet before the defenders can reload. The field will change hands fifteen times today.',
                    effects: { chaos: 4 },
                    mod: { attackMult: 1.2, moraleShift: -0.06 },
                },
            ],
        },
        {
            id: 'reserve',
            atTime: 32,
            title: 'The Sunken Road Breaks',
            prompt: 'Lee\'s centre is shattered. Bodies fill the Sunken Road, and Fitz John Porter\'s 12,000 men stand fresh in reserve.',
            options: [
                {
                    id: 'commit-reserve',
                    label: 'Send In the Reserve',
                    icon: '🚩',
                    description: 'McClellan in our history refused. One push now could destroy Lee\'s army and end the war years early.',
                    effects: { strength: 5, chaos: 2 },
                    mod: { attackMult: 1.15, flankCavalry: 14 },
                },
                {
                    id: 'hold-reserve',
                    label: 'Keep the Reserve Back',
                    icon: '🛡',
                    description: '"Remember, General, I command the last reserve of the last army of the Republic." Play it safe.',
                    mod: { defenseMult: 1.25 },
                },
            ],
        },
        {
            id: 'ap-hill',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'A. P. Hill Arrives',
            prompt: 'Dust on the Harpers Ferry road. Seventeen miles at the double, Confederate reinforcements crash into your left flank.',
            options: [
                {
                    id: 'burnside-bridge',
                    label: 'Hold Burnside\'s Bridge',
                    icon: '🌉',
                    description: 'Pull the left back across the stone bridge and make them come to you.',
                    mod: { defenseMult: 1.35 },
                },
                {
                    id: 'rally-colours',
                    label: 'Rally on the Colours',
                    icon: '🇺🇸',
                    description: 'The colour sergeants stand up under fire, and the regiments re-form around them.',
                    effects: { strength: 3 },
                    mod: { moraleShift: 0.3, attackMult: 1.08 },
                },
            ],
        },
    ],
};

/**
 * Gettysburg, 3 July 1863. Pickett's Charge. Whether you hold the ridge or attack
 * first, and whether 180,000 freedmen are on their way to your army, change the odds.
 */
function gettysburg(stance: 'hold' | 'attack', freed: boolean): BattleConfig {
    const hold = stance === 'hold';
    // the Proclamation opened the army to Black regiments and kept Europe out
    const extra = freed ? 15 : 0;
    return {
        id: 'gettysburg',
        name: hold ? 'Pickett\'s Charge' : 'The Attack on Seminary Ridge',
        era: 'musket',
        theme: 'colonial',
        objective: hold
            ? freed ? 'Hold the stone wall on Cemetery Ridge as Lee’s troops cross the open field.'
                : 'Hold Cemetery Ridge with fewer troops. Delaying emancipation has cost the Union recruits.'
            : freed ? 'Cross the Emmitsburg Road and break Lee’s line on Seminary Ridge.'
                : 'Cross the Emmitsburg Road with fewer troops. Delaying emancipation has cost the Union recruits.',
        player: hold
            ? { ...UNION, name: 'Army of the Potomac', infantry: 105 + extra, cavalry: 15, archers: 35, attack: 1.0, defense: 1.25 }
            : { ...UNION, name: 'Army of the Potomac', infantry: 125 + extra, cavalry: 25, archers: 25, attack: 1.0, defense: 1.0 },
        enemy: hold
            ? { ...CONFEDERATE, name: 'Pickett, Pettigrew and Trimble', infantry: 135, cavalry: 15, archers: 30, attack: 1.24, defense: 1.0 }
            : { ...CONFEDERATE, name: 'Army of Northern Virginia', infantry: 115, cavalry: 20, archers: 35, attack: 1.05, defense: 1.45 },
        onVictory: 'fords-intro',
        onDefeat: 'gettysburg-lost',
        events: [
            {
                id: 'cannonade',
                atTime: 8,
                title: hold ? 'The Great Cannonade' : 'Lee\'s Guns Open Fire',
                prompt: hold
                    ? 'Shells are bursting all along the ridge. Your gunners are almost out of long-range ammunition.'
                    : 'Confederate batteries on Seminary Ridge open on your columns as they cross the Emmitsburg Road.',
                options: hold
                    ? [
                          {
                              id: 'cease-fire',
                              label: 'Cease Fire and Save Canister',
                              icon: '🤫',
                              description: 'Make Lee think your guns are destroyed. When his infantry is close, open with everything you saved.',
                              effects: { strength: 4 },
                              mod: { catapultBarrage: 16, defenseMult: 1.05 },
                          },
                          {
                              id: 'duel',
                              label: 'Duel Their Batteries',
                              icon: '💥',
                              description: 'Answer gun for gun and keep the men\'s spirits up, even if it empties the caissons.',
                              mod: { attackMult: 1.08, moraleShift: 0.08 },
                          },
                      ]
                    : [
                          {
                              id: 'double-quick',
                              label: 'Double-Quick Across the Field',
                              icon: '🏃',
                              description: 'Less time under the guns, more men out of breath when they reach the ridge.',
                              effects: { chaos: 3 },
                              mod: { attackMult: 1.15, moraleShift: -0.05 },
                          },
                          {
                              id: 'counter-battery',
                              label: 'Bring Up the Guns First',
                              icon: '💥',
                              description: 'Silence the Confederate artillery before the infantry goes in.',
                              effects: { strength: 3 },
                              mod: { catapultBarrage: 14 },
                          },
                      ],
            },
            {
                id: 'the-angle',
                atTime: 30,
                title: hold ? 'The Angle' : 'Into the Trees',
                prompt: hold
                    ? 'General Armistead, his hat on the point of his sword, leads a few hundred Virginians over the wall at the Angle.'
                    : 'Your first lines reach the treeline on Seminary Ridge. Longstreet\'s veterans are waiting behind breastworks.',
                options: [
                    {
                        id: 'plug-gap',
                        label: hold ? 'Plug the Gap' : 'Push Through',
                        icon: '🗡️',
                        description: hold
                            ? 'Webb\'s Philadelphians and every regiment within reach rush to the copse of trees.'
                            : 'Keep going and give them no time to re-form.',
                        effects: { strength: 3 },
                        mod: { attackMult: 1.15 },
                    },
                    {
                        id: 'flank-fire',
                        label: 'Hit Them in the Flank',
                        icon: '🐎',
                        description: hold
                            ? 'The Vermont brigade swings out from the line and fires into the side of the charge.'
                            : 'Send cavalry around the end of their line, the way Custer tried on the East Cavalry Field.',
                        mod: { flankCavalry: 20 },
                    },
                ],
            },
            {
                id: 'line-wavers',
                whenMoraleBelow: { side: 'player', value: 0.5 },
                title: 'The Line Wavers',
                prompt: 'Men are falling back from the front. If this part of the line breaks, the whole army is cut in two.',
                options: [
                    {
                        id: 'hancock',
                        label: 'Hancock Rides the Line',
                        icon: '🎖',
                        description: '"There are times when a corps commander\'s life does not count." He stays in the saddle with a bullet in his thigh.',
                        effects: { strength: 3 },
                        mod: { moraleShift: 0.32, attackMult: 1.08 },
                    },
                    {
                        id: 'reserves-up',
                        label: 'Call Up the Reserves',
                        icon: '🛡',
                        description: 'Meade\'s interior lines are short. Move fresh brigades to the threatened point.',
                        mod: { defenseMult: 1.3 },
                    },
                ],
            },
        ],
    };
}

function gettysburgExplore(freed: boolean): ExploreBeat {
    const id = freed ? 'explore-gettysburg' : 'explore-gettysburg-delayed';
    return {
        kind: 'explore',
        id,
        environment: 'gettysburg',
        prompt: freed
            ? 'Read the ground. The stone wall anchors the Union line, and the road crosses open fields toward Lee’s ridge.'
            : 'Emancipation is still on hold. The Union has fewer troops, and London is considering intervening.',
        camera: { position: [61, 63, 115], target: [8, 3, 11] },
        deeds: [
            {
                id: 'stretcher', at: [14.4, 0.05, 73], verb: 'Lift the stretcher',
                carry: { thing: 'stretcher', to: [38.8, 0.05, 68.4], verb: 'Set him down' },
                flag: 'carried-the-wounded', name: 'Regimental surgeon',
                reply: 'Set him down here, gently. He has been lying out there since yesterday evening. One more hour in this sun and you would have carried him for nothing.',
            },
        ],
        murmurs: [
            { id: 'water', kind: 'civilwar', at: [19.4, 0.05, 67.4], facing: 0.8, clip: 'sit', tint: '#3f4f74', line: 'Save your water. Yesterday we had none left by noon.' },
            { id: 'quiet', kind: 'civilwar-b', at: [45.6, 0.05, 60.4], facing: 2.8, clip: 'look', tint: '#46557a', line: 'Hear that? Nothing. I do not like it when they are quiet.' },
        ],
        hotspots: [
            {
                id: 'round-top',
                position: [119, 24.7, 50],
                closeUp: { path: [[94, 35, 84]], lookPath: [[121, 19, 51]], duration: 2 },
                label: 'Little Round Top',
                icon: '⛰',
                title: 'The Hill That Saved the Army',
                description:
                    'Yesterday, Colonel Joshua Chamberlain\'s 20th Maine held the far left of the line here until its ammunition ran out, then charged downhill with bayonets. If this hill had fallen, Confederate guns could have fired down the whole length of your army.',
                effects: { strength: 3 },
            },
            {
                id: 'copse',
                position: [17, 8, 66],
                closeUp: { path: [[29, 11, 83]], lookPath: [[11, 3.5, 58]], duration: 2 },
                label: 'The Copse of Trees',
                icon: '🌳',
                title: 'Lee\'s Aiming Point',
                description:
                    'A small clump of trees in the middle of your line, easy to see from a mile away. Lee has chosen it as the target for his attack. Behind the low stone wall in front of it wait about 5,000 men of Hancock\'s Second Corps.',
            },
            {
                id: 'seminary',
                position: [-46, 20, -121],
                closeUp: { path: [[-16, 24, -89]], lookPath: [[-45, 10, -121]], duration: 2 },
                label: 'Seminary Ridge',
                icon: '🎯',
                title: 'Across the Valley',
                description:
                    'Lee\'s army waits in the trees a mile away. It has beaten every Union general sent against it in Virginia. Longstreet has begged him not to attack across this open ground. Lee has said: "The enemy is there, and I am going to strike him."',
                effects: { chaos: 2 },
            },
            freed
                ? {
                      id: 'usct', person: 'civilwar-freed',
                      position: [-60, 6, 70],
                      closeUp: { path: [[-41, 11, 82]], lookPath: [[-53, 2.5, 70]], duration: 2 },
                      label: 'New Regiments',
                      icon: '📜',
                      title: 'The United States Colored Troops',
                      description:
                          'Since the Proclamation, Black men can serve in the Union army, and recruiting offices are opening across the North and in the occupied South. By 1865, about 180,000 will enlist. Frederick Douglass\'s own sons, Charles and Lewis, are among the first.',
                      effects: { freedom: 4 },
                  }
                : {
                      id: 'london',
                      position: [-60, 6, 70],
                      closeUp: { path: [[-41, 11, 82]], lookPath: [[-53, 2.5, 70]], duration: 2 },
                      label: 'News from London',
                      icon: '📰',
                      title: 'Europe Is Watching',
                      description:
                          'Without the Proclamation, British newspapers call this a war about tariffs and union, not slavery. The cabinet in London is discussing whether to offer mediation, which would mean recognising the Confederacy.',
                      effects: { diplomacy: -3 },
                  },
            {
                id: 'ridge',
                position: [-14, 3.1, 48],
                closeUp: { path: [[-32, 9, 74]], lookPath: [[-7, 2.2, 48]], duration: 2 },
                label: 'Choose How to Fight',
                icon: '🧱',
                title: 'Meade\'s Decision',
                description:
                    'General Meade has had the command for six days. His generals voted last night to stay and fight. Now he has to decide how.',
                advancesTo: freed ? 'gettysburg-choice' : 'gettysburg-choice-delayed',
            },
        ],
    };
}

function gettysburgChoice(freed: boolean): ChoiceBeat {
    const sfx = freed ? '' : '-delayed';
    return {
        kind: 'choice',
        id: `gettysburg-choice${sfx}`,
        environment: 'gettysburg',
        title: 'Cemetery Ridge · 3 July 1863',
        prompt: freed
            ? 'Lee is gathering for another attack. The Proclamation has opened Union enlistment to Black men.'
            : 'Lee is gathering for another attack. With emancipation delayed, you have fewer recruits.',
        camera: { position: [-36, 60, 110], target: [-12, 1.8, 28] },
        options: [
            {
                id: 'hold-ridge', historical: true,
                label: 'Hold the High Ground',
                icon: '🛡',
                description: 'Stay behind the wall and let Lee come across a mile of open fields under your guns.',
                effects: { strength: 6 },
                flags: ['held-ridge'],
                next: `gettysburg-hold${sfx}`,
            },
            {
                id: 'attack-first',
                label: 'Strike Before He Does',
                icon: '⚔️',
                description: 'Lee\'s army is tired and far from home. Attack it in its own positions and end this today.',
                effects: { strength: 4, chaos: 5 },
                flags: ['attacked-first'],
                next: `gettysburg-attack${sfx}`,
            },
        ],
    };
}

export const lincolnEraScript: ExperienceScript = {
    chapterId: 'lincoln-era',
    title: 'A House Divided',
    era: 'Springfield · 1860',
    startBeat: 'intro',
    initialStats: { chaos: 40, freedom: 25, diplomacy: 35, strength: 35 },
    defaultEnding: 'union-restored',

    characters: {
        lincoln: {
            id: 'lincoln', name: 'Abraham Lincoln', role: '16th President of the United States',
            face: '/images/chapters/lincoln-era/faces/abraham-lincoln.webp',
            outfit: 'stovepipe', skin: '#cf9162', hair: '#1e1814', robe: '#18181b', accent: '#3a3a40', breeches: '#1c1c20',
        },
        douglass: {
            id: 'douglass', name: 'Frederick Douglass', role: 'Abolitionist, writer and orator',
            face: '/images/chapters/lincoln-era/faces/frederick-douglass.webp',
            outfit: 'frock-coat', skin: '#7b4b33', hair: '#d8d4cc', robe: '#22252c', accent: '#4a4f5a', breeches: '#2a2a2e',
        },
        grant: {
            id: 'grant', name: 'Ulysses S. Grant', role: 'General-in-Chief of the Union Army',
            face: '/images/chapters/lincoln-era/faces/ulysses-s-grant.webp',
            outfit: 'civil-war-general', skin: '#d9a27f', hair: '#5a3a22', hat: '#18181a', robe: '#1f2e5a', accent: '#c8a24a', breeches: '#3a4a6e',
        },
        lee: {
            id: 'lee', name: 'Robert E. Lee', role: 'General, Army of Northern Virginia',
            face: '/images/chapters/lincoln-era/faces/robert-e-lee.webp',
            outfit: 'civil-war-general', skin: '#e2b596', hair: '#e9e6df', hat: '#9a9688', robe: '#7d8186', accent: '#c8a24a', breeches: '#5f6266',
        },
    },

    memories: [
        { when: 'told-mary', text: 'Mary Lincoln kept the telegram from Pennsylvania in a drawer for the rest of her life. The lamp stayed behind in Springfield.' },
        { when: 'carried-the-wounded', text: 'A farmer in Maine named his second son after a stranger. All he knew of the man was that he had held one end of a stretcher at Gettysburg.' },
        { when: 'drew-the-curtain', text: 'Kate Warne never told anyone who had been in berth number three. In her notes there is only one line about that night: "Somebody kind drew the curtain."' },
        { when: 'seated-the-boy', text: 'The boy from the noon train was ninety-one when a reporter found him. He could still show how the President had winked.' },
        { when: 'told-the-plot', text: 'The barber of Baltimore was never put on trial. He wrote an angry letter to the newspapers every February until he died.' },
        { when: 'let-them-laugh', text: 'The Scottish cap that Lincoln never wore is still in every book of cartoons. The felt hat was lost.' },
        { when: 'spoke-in-baltimore', text: 'Nobody in Baltimore could agree afterwards on what he had said from the train. Everybody remembered that he had taken off his hat.' },
        { when: 'drove-through-baltimore', text: 'Mary Lincoln mended the torn sleeve herself. The coat is in a museum, and the thread does not match.' },
    ],
    beats: {
        // ── ACT I: Springfield, election night 1860 ───────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'springfield',
            next: 'explore-springfield',
            shots: [
                { path: [[21.6, 6.05, 12.5], [23, 6.6, 6]], lookPath: [[15, 4.35, -11]], duration: 5, fov: 49 },
                { path: [[23, 6.6, 6], [19, 5.5, -0.5]], lookPath: [[15, 3.9, -11]], duration: 5, fov: 49 },
                { path: [[19, 5.5, -0.5], [16, 4.9, -1]], lookPath: [[14, 4.7, -11]], duration: 5, fov: 49 },
                { path: [[23, 6.2, 4], [20, 5.8, 2]], lookPath: [[14.6, 4.4, -11]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Springfield, Illinois · 6 November 1860. Abraham Lincoln waits by the telegraph for the election returns.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Slavery holds four million people in bondage. Lincoln’s party has pledged to stop it spreading west.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Southern leaders threaten to leave the Union if Lincoln wins. In ten states, his name is missing from the ballot.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'Lincoln wins. The first question of his presidency is how to answer secession.', hold: 3.5 },
            ],
        },

        'explore-springfield': {
            kind: 'explore',
            id: 'explore-springfield',
            environment: 'springfield',
            prompt: 'Lincoln has won the election. Look around Springfield, then decide how to answer secession.',
            camera: { position: [75, 44, 93], target: [2, 4, 13] },
            deeds: [
                {
                    id: 'telegram', at: [8.2, 2.46, -11], verb: 'Take the telegram',
                    carry: { thing: 'telegram', to: [-14.9, 0.16, -3.2], verb: 'Give it to Mary' },
                    flag: 'told-mary', name: 'Mary Lincoln',
                    reply: 'Pennsylvania is ours! Then it only needs New York. Tell Mr. Lincoln I will keep a lamp burning, however late it gets.',
                },
            ],
            murmurs: [
                { id: 'ballots', kind: 'victorian-gent', at: [5.6, 0.05, -19], facing: 0.3, clip: 'look', tint: '#3f4350', line: 'In ten Southern states they did not even print a ballot with his name on it.' },
                { id: 'cousins', kind: 'victorian-free', at: [-7.4, 0.05, 10.6], facing: 0.9, clip: 'wait', tint: '#5b4d3c', line: 'I have a sister in Kentucky. She is not free to hear this news. I will tell her one day.' },
            ],
            hotspots: [
                {
                    id: 'home',
                    position: [-26, 12, -8],
                    label: 'The Lincoln Home',
                    icon: '🏠',
                    title: 'Eighth and Jackson',
                    description:
                        'The only house Lincoln ever owned. He bought it in 1844 for $1,200 and a small lot. Mary Lincoln had a second storey added. Their son Eddie died here at the age of three.',
                    effects: { diplomacy: 2 },
                },
                {
                    id: 'telegraph',
                    position: [15, 8.3, -12],
                    look: [15.4, 3.6, -13.4],
                    closeUp: { path: [[24, 8, 10]], lookPath: [[15, 4.35, -11]], duration: 2 },
                    label: 'Telegraph Office',
                    icon: '⚡',
                    title: 'Wires from New York',
                    description:
                        'Results arrive by telegraph, state by state. Late tonight, the news from New York will decide it: Lincoln will win the Electoral College with less than 40 percent of the popular vote.',
                    effects: { strength: 2 },
                },
                {
                    id: 'capitol',
                    position: [0, 22, -78],
                    label: 'The State House',
                    icon: '🏛',
                    title: '"A House Divided"',
                    description:
                        'In this building in 1858, Lincoln told the Republican convention: "A house divided against itself cannot stand. I believe this government cannot endure, permanently half slave and half free." Southern newspapers have quoted it ever since as proof that he means to abolish slavery everywhere.',
                    effects: { freedom: 3 },
                },
                {
                    id: 'train',
                    position: [32, 6.5, 63],
                    closeUp: { path: [[43, 8.3, 43]], lookPath: [[30, 3.2, 66]], duration: 2 },
                    label: 'Great Western Depot',
                    icon: '🚂',
                    title: 'The North\'s Advantage',
                    description:
                        'The free states have more than twice the South\'s railway mileage, and nine-tenths of the factories. The South has cotton, which Britain and France need for their mills. Each side thinks that is enough.',
                },
                {
                    id: 'decide',
                    position: [8.2, 2.1, 2.1],
                    label: 'Respond to Secession',
                    icon: '🎩',
                    title: 'After Midnight',
                    description:
                        'The crowd outside is singing. Lincoln walks home to tell Mary, "We are elected." Within seven weeks, South Carolina will vote to leave the Union.',
                    advancesTo: 'election-choice',
                },
            ],
        },

        'election-choice': {
            kind: 'choice',
            id: 'election-choice',
            environment: 'springfield',
            title: 'The Secession Winter · 1860–61',
            prompt: 'Seven states are leaving. Will you hold to your election pledge or offer compensated emancipation?',
            camera: { position: [21, 5.7, 8.4], target: [14, 4.35, -5.4] },
            options: [
                {
                    id: 'hold-firm', historical: true,
                    label: 'Block Slavery’s Expansion',
                    icon: '🛡',
                    description: '"Hold firm, as with a chain of steel." You will not break the promise you were elected on, whatever the South does.',
                    effects: { strength: 10, freedom: 6 },
                    flags: ['hold-firm'],
                    next: 'baltimore-intro',
                },
                {
                    id: 'buyout-plan',
                    label: 'Offer to Buy Freedom',
                    icon: '💰',
                    description: 'Propose that the federal government pay owners to free the enslaved, as Britain did in 1833. Expensive, but cheaper than a war.',
                    effects: { diplomacy: 12, chaos: -6 },
                    flags: ['buyout'],
                    next: 'baltimore-intro',
                },
            ],
        },

        // ── ACT I½: by night through Baltimore, February 1861 ───────────────
        'baltimore-intro': {
            kind: 'cinematic',
            id: 'baltimore-intro',
            place: { title: 'The Night Train', subtitle: 'Philadelphia · 22 February 1861' },
            environment: 'night-train-1861',
            next: 'baltimore-choice',
            shots: [
                { path: [[-7.4, 7.6, 15], [-3.4, 4.6, 11.4]], lookPath: [[3, 3, -14], [1, 2.6, -8]], duration: 8, fov: 52 },
                { path: [[3.2, 2.9, 6.6], [2.5, 2.8, 5.6]], lookPath: [[-.4, 2.5, .6]], duration: 7, fov: 40 },
                { path: [[-3.9, 2.8, 4.6], [-3.3, 2.8, 4]], lookPath: [[1.2, 2.5, .2]], duration: 6, fov: 38 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'For eleven days Lincoln travels to Washington by train, and a crowd waits in every town. One city on the way has not sent a greeting: Baltimore.', hold: 4 },
                { speaker: 'Allan Pinkerton', text: 'You must change stations there, sir, a mile through the streets. My people have sat in the barbers’ shops and heard it planned: a fight to draw off the police, and then the knives.', hold: 4 },
                { speaker: 'Kate Warne', text: 'I have taken the last berths in tonight’s sleeping car, for my brother, who is ill. You would have to be the brother.', hold: 3.4 },
            ],
        },

        'baltimore-choice': {
            kind: 'choice',
            id: 'baltimore-choice',
            environment: 'night-train-1861',
            title: 'Philadelphia · Eleven at Night',
            prompt: 'The night train leaves in a few minutes. Your family and the newspapers expect to pass through Baltimore with you tomorrow at noon. How will you travel?',
            camera: { position: [2.9, 3.1, 7], target: [-.7, 2.5, .4] },
            options: [
                {
                    id: 'night-train', historical: true,
                    label: 'Take the Night Train in Secret',
                    icon: '🌙',
                    description: 'A soft felt hat, a shawl over the shoulders and another man’s ticket. Only five people know.',
                    effects: { diplomacy: 4, chaos: -4 },
                    flags: ['baltimore-secret'],
                    next: 'night-car',
                },
                {
                    id: 'noon-train',
                    label: 'Go at Noon, as Announced',
                    icon: '☀️',
                    description: '"What would the nation think of its President stealing into the capital like a thief in the night?"',
                    effects: { strength: 6, chaos: 6 },
                    flags: ['baltimore-open'],
                    next: 'day-car',
                },
            ],
        },

        'night-car': {
            kind: 'explore',
            id: 'night-car',
            place: { title: 'The Sleeping Car', subtitle: 'Night of 22 February 1861' },
            environment: 'sleeping-car-1861',
            prompt: 'The car is full of sleepers, and none of them may learn who is on board. Walk quietly to the front.',
            camera: { position: [0, 3.3, 5.4], target: [0, 1.9, -6] },
            deeds: [
                {
                    id: 'curtain', at: [-.55, 0, -5], verb: 'Draw the curtain',
                    flag: 'drew-the-curtain', name: 'Kate Warne',
                    reply: 'Thank you. Somebody two berths down has stopped snoring, and I should like to know why.',
                },
            ],
            murmurs: [
                { id: 'porter', kind: 'victorian-free', at: [-1.62, 0, -1.9], facing: 1.4, clip: 'sit', tint: '#3a4152', line: 'That lady’s brother is mighty tall for a sick man. I did not see him, and I will go on not seeing him.' },
            ],
            hotspots: [
                {
                    id: 'berth', person: 'lincoln',
                    position: [1.5, 2.8, 1.3],
                    closeUp: { path: [[-.7, 2.5, -.7]], lookPath: [[1.45, 1.9, 1.3]], duration: 2 },
                    label: 'The Sick Brother',
                    icon: '🎩',
                    title: 'Too Long for the Bed',
                    description: 'The berth is made for a man of ordinary size, and Lincoln has to fold his legs. He tells a joke in a low voice through the curtain. Tomorrow the newspapers will invent a Scottish cap and a long cloak for him. He is wearing a felt hat a friend gave him in New York.',
                },
                {
                    id: 'widow', person: 'victorian-woman',
                    position: [-1.4, 2.8, -5.1],
                    closeUp: { path: [[.7, 2.5, -6.6]], lookPath: [[-1.5, 1.9, -5]], duration: 2 },
                    label: 'Kate Warne',
                    icon: '🕯',
                    title: 'The First Woman Detective',
                    description: 'In 1856 she answered Pinkerton’s advertisement for detectives. He thought she wanted to be a secretary. In Baltimore she wore a black and white cockade, called herself a Southern lady and listened to the wives. She does not sleep tonight.',
                },
                {
                    id: 'lamon', person: 'victorian-man-2',
                    position: [0, 3.1, -11.2],
                    closeUp: { path: [[.1, 2.8, -8.7]], lookPath: [[0, 2, -11.6]], duration: 2 },
                    label: 'Ward Hill Lamon',
                    icon: '🔫',
                    title: 'A Friend with Everything in His Pockets',
                    description: 'Lincoln’s old law partner is the only guard he would accept. Under the coat are two pistols, two smaller pistols and two large knives. He offered Lincoln a set as well. Lincoln refused. He did not want to arrive in Washington armed.',
                },
                {
                    id: 'ahead', person: 'victorian-gent',
                    position: [.2, 3.6, -7.3],
                    closeUp: { path: [[.2, 2.8, -4.9]], lookPath: [[.1, 2.3, -7.6]], duration: 2 },
                    label: 'Allan Pinkerton',
                    icon: '🚪',
                    title: '"All’s Well"',
                    description: 'Pinkerton has stood on the rear platform all night. At every bridge a man with a lantern signalled that the track was clear. Now the train slows down. It is half past three in the morning, and this is Baltimore.',
                    advancesTo: 'night-choice',
                },
            ],
        },

        'day-car': {
            kind: 'explore',
            id: 'day-car',
            place: { title: 'The Noon Train', subtitle: 'Baltimore · 23 February 1861' },
            environment: 'sleeping-car-1861',
            prompt: 'Calvert Street Station. The car has stopped, and thousands of people are pressing against it. Walk to the front, to Mr Lincoln.',
            camera: { position: [0, 3.3, 5.4], target: [0, 2.1, -6] },
            deeds: [
                {
                    id: 'curtain', at: [-.5, 0, -2.6], verb: 'Give the boy your place',
                    flag: 'seated-the-boy', name: 'The Boy',
                    reply: 'He winked at me! Mama, the man winked at me!',
                },
            ],
            murmurs: [
                { id: 'porter', kind: 'victorian-free', at: [-1.68, 0, -6.1], facing: 0, clip: 'sit', tint: '#3a4152', line: 'I have worked this line nine years, and I never saw them come to a train without baggage before.' },
            ],
            hotspots: [
                {
                    id: 'berth',
                    position: [1.6, 3, 1.3],
                    closeUp: { path: [[-.5, 2.8, 3]], lookPath: [[2.8, 2.3, .6]], duration: 2 },
                    label: 'Faces at the Window',
                    icon: '🪟',
                    title: 'No Police on the Platform',
                    description: 'Some cheer for the Union, some for Jefferson Davis, and many have only come to see how tall he is. The chief of police promised to keep the way clear. There is not one policeman to be seen.',
                },
                {
                    id: 'widow', person: 'boy',
                    position: [-1.4, 3, -3.4],
                    closeUp: { path: [[.4, 2.8, -1.4]], lookPath: [[-1.6, 2, -3.8]], duration: 2 },
                    label: 'The Passengers',
                    icon: '👦',
                    title: 'Bought in Baltimore',
                    description: 'Nobody here is reading his newspaper, though everybody holds one. A boy asks his mother if that is the man. She puts her hand over his mouth.',
                },
                {
                    id: 'ahead', person: 'lincoln',
                    position: [0, 3.9, -6.9],
                    closeUp: { path: [[.25, 2.9, -4]], lookPath: [[-.2, 2.6, -7]], duration: 2 },
                    label: 'Mr Lincoln',
                    icon: '🎩',
                    title: 'Ten Blocks to the Other Station',
                    description: 'Lamon has unbuttoned his coat. Pinkerton counts hats and gives up. The carriages wait behind the crowd, and there is only one way to them.',
                    advancesTo: 'day-choice',
                },
            ],
        },

        'night-choice': {
            kind: 'choice',
            id: 'night-choice',
            place: { title: 'The Sleeping Car', subtitle: 'Night of 22 February 1861' },
            environment: 'sleeping-car-1861',
            title: 'Baltimore · Half Past Three in the Morning',
            prompt: 'Horses pull the sleeping car through the empty streets to the other station. Outside a drunk man sings "Dixie". By noon everybody will know how you came. What will you say about this night?',
            camera: { position: [-.7, 2.6, -.9], target: [1.4, 1.9, 1.3] },
            options: [
                {
                    id: 'tell-why',
                    label: 'Tell the Country about the Plot',
                    icon: '📰',
                    description: 'Name the barber and his friends. It will not be believed in Maryland, but it will be read.',
                    effects: { chaos: 8, strength: 4 },
                    flags: ['told-the-plot'],
                    next: 'washington-arrival',
                },
                {
                    id: 'let-them-laugh', historical: true,
                    label: 'Say Nothing and Let Them Laugh',
                    icon: '🤫',
                    description: 'Maryland has not left the Union. An insult might be enough to push it out, and Washington lies behind it.',
                    effects: { diplomacy: 8, strength: -4 },
                    flags: ['let-them-laugh'],
                    next: 'washington-arrival',
                },
            ],
        },

        'day-choice': {
            kind: 'choice',
            id: 'day-choice',
            place: { title: 'The Noon Train', subtitle: 'Baltimore · 23 February 1861' },
            environment: 'sleeping-car-1861',
            title: 'Baltimore · Half Past Twelve',
            prompt: 'A pane breaks at the back of the car. Pinkerton wants to run for the carriages. The noise outside is a word now, and the word is your name.',
            camera: { position: [.62, 2.9, -3.1], target: [-.3, 2.5, -7] },
            options: [
                {
                    id: 'speak-out',
                    label: 'Step Out and Speak to Them',
                    icon: '🗣',
                    description: 'Stand on the platform of the car, a head taller than anybody else, and ask them to let a neighbour through.',
                    effects: { diplomacy: 8, chaos: 4 },
                    flags: ['spoke-in-baltimore'],
                    next: 'washington-noon',
                },
                {
                    id: 'drive-through',
                    label: 'Straight to the Carriages',
                    icon: '🐎',
                    description: 'Lamon in front, Pinkerton behind, heads down and not a word until the other station.',
                    effects: { strength: 6, chaos: 6 },
                    flags: ['drove-through-baltimore'],
                    next: 'washington-noon',
                },
            ],
        },

        'washington-arrival': {
            kind: 'cinematic',
            id: 'washington-arrival',
            environment: 'washington-1861',
            next: 'inauguration',
            byFlag: [['buyout', 'buyout-choice']],
            shots: [
                { path: [[14, 7.4, -22], [8, 7, -31]], lookPath: [[0, 12, -70], [0, 8, -60]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Washington · six in the morning, 23 February 1861. A tall man in a shawl steps off the train, and nobody turns round. In Baltimore the crowd is already gathering for the noon train.', hold: 4 },
            ],
        },

        'washington-noon': {
            kind: 'cinematic',
            id: 'washington-noon',
            environment: 'washington-1861',
            next: 'inauguration',
            byFlag: [['buyout', 'buyout-choice']],
            shots: [
                { path: [[14, 7.4, -22], [8, 7, -31]], lookPath: [[0, 12, -70], [0, 8, -60]], duration: 8, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Washington · the afternoon of 23 February 1861. The President-elect arrives four hours late, with a torn sleeve. Whether there was ever a plot in Baltimore, historians still cannot say.', hold: 4 },
            ],
        },

        // ── The compensated emancipation branch ───────────────────────────
        'buyout-choice': {
            kind: 'choice',
            id: 'buyout-choice',
            environment: 'washington-1861',
            title: 'Washington · Spring 1861',
            prompt: 'The offer costs about $1.6 billion. Who would gain freedom first?',
            camera: { position: [4.8, 6.8, -32.3], target: [0, 4.18, -51] },
            options: [
                {
                    id: 'gradual',
                    label: 'Start with the Border States',
                    icon: '🕰',
                    description: 'Start with Delaware, Maryland, Kentucky and Missouri. Pay in thirty-year bonds and free everyone by 1890. Douglass calls it far too slow.',
                    effects: { diplomacy: 10, freedom: -4 },
                    flags: ['gradual-buyout'],
                    next: 'buyout-success',
                },
                {
                    id: 'immediate',
                    label: 'Free Everyone at Once',
                    icon: '⚡',
                    description: 'Freedom now, paid in bonds. Douglass agrees: "No man can be half free." Southern leaders may see it as abolition by another name.',
                    effects: { freedom: 10, chaos: 8 },
                    flags: ['immediate-buyout'],
                    next: 'buyout-refused',
                },
            ],
        },

        'buyout-success': {
            kind: 'cinematic',
            id: 'buyout-success',
            environment: 'washington-1861',
            next: 'ending',
            shots: [
                { path: [[8.6, 6.8, -37.6], [7, 6.1, -39.6]], lookPath: [[.6, 3.3, -51.6]], duration: 5, fov: 49 },
                { path: [[7.5, 6.9, -36.5], [4.4, 6, -37.8]], lookPath: [[-7.6, 3.3, -45.6]], duration: 5, fov: 49 },
                { path: [[3.4, 6, -35], [0.9, 5.15, -40.6]], lookPath: [[2.38, 4.6, -50.6]], duration: 5, fov: 43 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Delaware and Maryland accept. Kentucky negotiates for a year. As cotton prices fall, more Southern states take up the offer.', hold: 4 },
                { speaker: 'The Chronicle', text: 'The seceded states return one by one, each with its own deal. No shots are fired at Fort Sumter.', hold: 3.5 },
                { speaker: 'Frederick Douglass', text: 'I will not pretend I am grateful that my people were bought like cattle a second time. But they are free, and they are alive.', hold: 3.8 },
            ],
        },

        'buyout-refused': {
            kind: 'cinematic',
            id: 'buyout-refused',
            environment: 'washington-1861',
            next: 'sumter-intro',
            shots: [
                { path: [[7.4, 6.6, -38.6], [5.8, 5.9, -40.6]], lookPath: [[-.6, 3.2, -51.2]], duration: 5, fov: 49 },
                { path: [[3.2, 6.15, -42], [1.6, 5.5, -40]], lookPath: [[-2.8, 4.43, -50.55]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'A dispatch arrives from Montgomery. The Confederate Congress has unanimously rejected the offer.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Attention now turns to Fort Sumter, where the Union garrison is running out of food.', hold: 4 },
            ],
        },

        // ── ACT II: Washington and Charleston, 1861 ───────────────────────
        inauguration: {
            kind: 'cinematic',
            id: 'inauguration',
            environment: 'washington-1861',
            next: 'sumter-intro',
            shots: [
                { path: [[5.2, 7, -37], [1.6, 6.7, -42]], lookPath: [[0, 5.4, -56.6]], duration: 5, fov: 49 },
                { path: [[1.6, 6.7, -42], [-3, 7.2, -45]], lookPath: [[0, 6.1, -57.3]], duration: 5, fov: 49 },
                { path: [[-3, 7.2, -45], [2.6, 8.2, -45]], lookPath: [[0, 6.4, -57.3]], duration: 5, fov: 49 },
                { path: [[12, 10, -26], [24, 30, -18]], lookPath: [[0, 25, -93]], duration: 6, fov: 51 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Washington · 4 March 1861. Lincoln takes the oath on the Capitol steps. The dome above him is still under construction.', hold: 4 },
                { speaker: 'Abraham Lincoln', text: 'We are not enemies, but friends. Though passion may have strained, it must not break our bonds of affection.', hold: 3.6 },
                { speaker: 'Abraham Lincoln', text: 'The mystic chords of memory will yet swell the chorus of the Union, when again touched, as surely they will be, by the better angels of our nature.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Construction on the dome continues through the whole war. "If people see the Capitol going on," Lincoln will say, "it is a sign we intend the Union shall go on."', hold: 3.6 },
            ],
        },

        'sumter-intro': {
            kind: 'cinematic',
            id: 'sumter-intro',
            environment: 'charleston-harbor',
            next: 'sumter-choice',
            shots: [
                { path: [[-35, 18, 68], [-29, 16, 61]], lookPath: [[2, 8, 8]], duration: 6, fov: 52 },
                { path: [[-29, 19, 67], [-40, 23, 35]], lookPath: [[-29, 8.5, -9]], duration: 5, fov: 55 },
                { path: [[-20, 22, 102], [-15, 18.7, 96]], lookPath: [[10, 9, 24]], duration: 5, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Charleston · April 1861. The U.S. flag still flies over Fort Sumter. Major Anderson has only a few days of food left.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Confederate guns surround the harbor. Their commander, General Beauregard, learned artillery from Anderson at West Point.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Lincoln tells South Carolina’s governor that the relief ship carries food. He’ll send troops and guns if the fort is attacked.', hold: 4 },
            ],
        },

        'sumter-choice': {
            kind: 'choice',
            id: 'sumter-choice',
            environment: 'charleston-harbor',
            title: 'Fort Sumter · 12 April 1861, 4:30 a.m.',
            prompt: 'The fort is under fire. A relief ship is waiting in the harbor. What are your orders?',
            camera: { position: [-21, 21, 113], target: [8, 11, 25] },
            options: [
                {
                    id: 'resupply', historical: true,
                    label: 'Resupply Fort Sumter',
                    icon: '🇺🇸',
                    description: 'Send in the relief ship. Call for volunteers to defend the Union after the Confederate attack.',
                    effects: { strength: 10, chaos: 8 },
                    flags: ['war'],
                    next: 'war-begins',
                },
                {
                    id: 'let-go',
                    label: 'Evacuate Fort Sumter',
                    icon: '🏳️',
                    description: 'Bring the garrison home and let the seceded states go.',
                    effects: { diplomacy: 8, strength: -12 },
                    flags: ['let-sumter-go'],
                    next: 'sumter-abandoned',
                },
            ],
        },

        'sumter-abandoned': {
            kind: 'cinematic',
            id: 'sumter-abandoned',
            environment: 'charleston-harbor',
            next: 'ending',
            shots: [
                { path: [[41, 27, 47], [36, 22, 53]], lookPath: [[7, 10, 13]], duration: 6, fov: 50 },
                { path: [[36, 22, 53], [38, 25, 94]], lookPath: [[12, 7, 39]], duration: 6, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'April 1861. Anderson lowers the flag and takes his garrison north by ship. Four wavering slave states stay in the Union.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'A year later, Britain and France recognize the Confederacy. The Ohio River becomes a border between two nations.', hold: 3.6 },
            ],
        },

        'war-begins': {
            kind: 'cinematic',
            id: 'war-begins',
            environment: 'washington-1861',
            next: 'antietam-battle',
            shots: [
                { path: [[50, 5.7, 4], [44, 6, -0.5]], lookPath: [[31, 3.5, -23]], duration: 5, fov: 49 },
                { path: [[44, 6, -0.5], [40, 5.5, -6]], lookPath: [[23, 3.7, -22]], duration: 5, fov: 49 },
                { path: [[25, 7.3, 7], [11, 9.7, 8]], lookPath: [[4, 4.4, -29]], duration: 5, fov: 49 },
                { path: [[11, 9.7, 8], [6, 15, 9]], lookPath: [[0, 11, -72]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'April 1861. Sumter surrenders after thirty-four hours of bombardment. Lincoln calls for volunteers.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'Four more states join the Confederacy. Robert E. Lee resigns his Union commission to fight for Virginia.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'July 1861. The Union loses at Bull Run. General McClellan rebuilds the battered army outside Washington.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'September 1862. Lee invades Maryland. A Union soldier finds his battle orders wrapped around three cigars.', hold: 3.8 },
            ],
        },

        'antietam-battle': {
            kind: 'battle',
            id: 'antietam-battle',
            environment: 'antietam',
            battle: antietam,
        },

        'antietam-lost': {
            kind: 'cinematic',
            id: 'antietam-lost',
            environment: 'antietam',
            next: 'ending',
            shots: [
                { path: [[-22.88, 5.52, 22.56], [-20.48, 4.32, 18.24]], lookPath: [[-20.48, 2.64, -3.84]], duration: 8, fov: 46 },
                { path: [[-15.84, 4.56, 68.24], [-20.64, 4.08, 62.96]], lookPath: [[-24.48, 2.88, 48.56]], duration: 8, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Army of the Potomac falls back toward Washington. Lee winters in Maryland, and Baltimore cheers his soldiers in the streets.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'In London, the cabinet votes to offer mediation, and France follows. With European recognition and European loans, the Confederacy cannot be starved out.', hold: 3.8 },
            ],
        },

        // ── ACT III: The Proclamation ─────────────────────────────────────
        'emancipation-choice': {
            kind: 'choice',
            id: 'emancipation-choice',
            environment: 'washington-1861',
            title: 'The White House · 22 September 1862',
            prompt: 'Lee has retreated. A proclamation to free enslaved people in the rebel states lies on your desk.',
            camera: { position: [-51.3, 7, 106.8], target: [-55.2, 4.15, 91.7] },
            options: [
                {
                    id: 'sign', historical: true,
                    label: 'Proclaim Emancipation',
                    icon: '📜',
                    description: '"If my name ever goes into history it will be for this act." On 1 January 1863, three and a half million people will be declared forever free.',
                    effects: { freedom: 18, chaos: 6, diplomacy: 6 },
                    flags: ['emancipation'],
                    next: 'proclamation',
                },
                {
                    id: 'delay',
                    label: 'Put Emancipation on Hold',
                    icon: '⏳',
                    description: 'The Border States might leave, and the army might mutiny. Fight for the Union first and deal with slavery afterwards.',
                    effects: { diplomacy: -6, freedom: -10 },
                    flags: ['delayed'],
                    next: 'delay-cinematic',
                },
            ],
        },

        proclamation: {
            kind: 'cinematic',
            id: 'proclamation',
            environment: 'washington-1861',
            next: 'explore-gettysburg',
            shots: [
                { path: [[-63.4, 6.1, 101.4], [-61.6, 5.4, 99]], lookPath: [[-56.6, 3.5, 90.2]], duration: 5, fov: 49 },
                { path: [[-54.6, 5.8, 101.6], [-53.8, 5.3, 99.6]], lookPath: [[-52.9, 3.7, 90.6]], duration: 5, fov: 49 },
                { path: [[-47.5, 6.9, 105.5], [-50.6, 6, 104.2]], lookPath: [[-62.6, 3.3, 96.4]], duration: 5, fov: 49 },
                { path: [[-57.4, 6.6, 102.6], [-55.2, 6, 100.4]], lookPath: [[-43.9, 4.1, 90.2]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: '1 January 1863. After hours of shaking hands, Lincoln steadies his wrist and signs the Emancipation Proclamation.', hold: 4 },
                { speaker: 'Frederick Douglass', text: 'We were waiting and listening as for a bolt from the sky. When the word came over the wire, the joy and gladness exhausted all forms of expression.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'The war is now a war against slavery. No British government can recognise the Confederacy after this, and Black men can now enlist in the Union army.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'Six months later, Lee invades the North again. The armies collide by accident at a crossroads town in Pennsylvania called Gettysburg.', hold: 3.6 },
            ],
        },

        'delay-cinematic': {
            kind: 'cinematic',
            id: 'delay-cinematic',
            environment: 'washington-1861',
            next: 'explore-gettysburg-delayed',
            shots: [
                { path: [[-60, 6, 102], [-58.6, 5.4, 100]], lookPath: [[-53.6, 3.5, 90.6]], duration: 5, fov: 49 },
                { path: [[-46.4, 7, 105.4], [-47.6, 6.4, 103.6]], lookPath: [[-54.6, 3.2, 90.6]], duration: 5, fov: 49 },
                { path: [[-57.4, 6.6, 102.6], [-55.2, 6, 100.4]], lookPath: [[-43.9, 4.1, 90.2]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'Frederick Douglass', text: 'You are fighting the rebellion with only one hand, Mr. President, when you might strike with two: a white hand and a black one.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'The draft stays closed. The Union misses out on new Black recruits, and London considers intervening.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'July 1863. Lee invades Pennsylvania. The armies collide at a crossroads town called Gettysburg.', hold: 3.2 },
            ],
        },

        // ── ACT IV: Gettysburg ────────────────────────────────────────────
        'explore-gettysburg': gettysburgExplore(true),
        'explore-gettysburg-delayed': gettysburgExplore(false),
        'gettysburg-choice': gettysburgChoice(true),
        'gettysburg-choice-delayed': gettysburgChoice(false),
        'gettysburg-hold': { kind: 'battle', id: 'gettysburg-hold', environment: 'gettysburg', battle: gettysburg('hold', true) },
        'gettysburg-attack': { kind: 'battle', id: 'gettysburg-attack', environment: 'gettysburg', battle: gettysburg('attack', true) },
        'gettysburg-hold-delayed': { kind: 'battle', id: 'gettysburg-hold-delayed', environment: 'gettysburg', battle: gettysburg('hold', false) },
        'gettysburg-attack-delayed': { kind: 'battle', id: 'gettysburg-attack-delayed', environment: 'gettysburg', battle: gettysburg('attack', false) },

        'gettysburg-lost': {
            kind: 'cinematic',
            id: 'gettysburg-lost',
            environment: 'gettysburg',
            next: 'ending',
            shots: [
                { path: [[-14.72, 5.76, 58.08], [-19.04, 4.32, 53.76]], lookPath: [[-20.96, 2.64, 32.16]], duration: 7, fov: 47 },
                { path: [[-44.16, 5.04, 104.72], [-37.92, 4.08, 100.88]], lookPath: [[-34.32, 2.4, 84.08]], duration: 8, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Union line breaks at the copse of trees. Lee\'s army marches east, toward Baltimore and Washington.', hold: 3.4 },
                { speaker: 'The Chronicle', text: 'In November, Northern voters elect a Congress that wants peace at any price. Lincoln loses re-election in 1864 to George McClellan, who signs an armistice.', hold: 3.8 },
            ],
        },

        // ── ACT V: Ford's Theatre, 1865 ───────────────────────────────────
        'fords-intro': {
            kind: 'cinematic',
            id: 'fords-intro',
            environment: 'fords-theatre',
            next: 'lamon-warning',
            shots: [
                { path: [[-2.4, 9.4, 14.6], [-0.6, 8.2, 8.6]], lookPath: [[2.4, 6.6, -14]], duration: 7, fov: 60 },
                { path: [[0, 7.9, 7], [2, 6.4, 6]], lookPath: [[11.5, 7.4, -8]], duration: 5, fov: 52 },
                { path: [[2, 6.4, 6], [3.2, 4.6, 3.4]], lookPath: [[7, 5, -7.4], [5.6, 3.2, -4.4]], duration: 6, fov: 49 },
                { path: [[3.2, 4.6, 3.4], [4.6, 3.9, 2.6]], lookPath: [[5.6, 3.2, -4.4]], duration: 6, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Union wins at Gettysburg. Vicksburg falls to Ulysses S. Grant the next day, and Lincoln puts Grant in charge of all Union armies.', hold: 4 },
                { speaker: 'The Chronicle', text: 'When Lee finally surrenders, Grant tells his men to keep quiet. “The rebels are our countrymen again.”', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'With the fighting over, Washington papers announce that Lincoln and Grant are expected at Ford’s Theatre tonight.', hold: 3.6 },
                { speaker: 'The Chronicle', text: 'John Wilkes Booth reads the announcement. He knows the theatre and every line of the play.', hold: 3.4 },
            ],
        },

        'lamon-warning': {
            kind: 'cinematic',
            id: 'lamon-warning',
            environment: 'fords-theatre',
            next: 'fords-choice',
            byFlag: [['baltimore-open', 'lamon-warning-noon']],
            shots: [
                { path: [[4.4, 4.2, 4], [4, 4, 3.2]], lookPath: [[5.8, 3.3, -4.4]], duration: 8, fov: 44 },
            ],
            narration: [
                { speaker: 'Ward Hill Lamon', text: 'Promise me you will not go out at night while I am away, and least of all to the theatre. You let me hide you once, in Baltimore.', hold: 4 },
                { speaker: 'Abraham Lincoln', text: 'And they laughed at me for four years. Go to Richmond, Hill. I will be here when you come back.', hold: 3.4 },
            ],
        },

        'lamon-warning-noon': {
            kind: 'cinematic',
            id: 'lamon-warning-noon',
            environment: 'fords-theatre',
            next: 'fords-choice',
            shots: [
                { path: [[4.4, 4.2, 4], [4, 4, 3.2]], lookPath: [[5.8, 3.3, -4.4]], duration: 8, fov: 44 },
            ],
            narration: [
                { speaker: 'Ward Hill Lamon', text: 'Promise me you will not go out at night while I am away, and least of all to the theatre. In Baltimore I could at least see them coming.', hold: 4 },
                { speaker: 'Abraham Lincoln', text: 'I walked through that crowd at noon, Hill, and all I lost was a sleeve. Go to Richmond. I will be here when you come back.', hold: 3.4 },
            ],
        },

        'fords-choice': {
            kind: 'choice',
            id: 'fords-choice',
            environment: 'fords-theatre',
            title: 'Ford’s Theatre · Washington',
            prompt: 'Mary wants to see the play. Grant may leave town, and your guard often leaves his post.',
            camera: { position: [3.4, 4.3, 3.8], target: [6.2, 3.6, -6.8] },
            options: [
                {
                    id: 'go', historical: true,
                    label: 'Go to the Play',
                    icon: '🎭',
                    description: 'The people expect it, and after four years of war you could use a laugh.',
                    effects: { chaos: 6 },
                    flags: ['went-to-play'],
                    next: 'booth',
                },
                {
                    id: 'grant-escort',
                    label: 'Ask Grant to Come After All',
                    icon: '🎖',
                    description: 'Where the General goes, his military escort goes too: armed soldiers outside the presidential box.',
                    effects: { strength: 6, diplomacy: 4 },
                    flags: ['grant-escort'],
                    next: 'grant-comes',
                },
                {
                    id: 'stay',
                    label: 'Stay at the White House',
                    icon: '🏠',
                    description: 'You are very tired. Mary can see the play another night.',
                    effects: { diplomacy: 4 },
                    flags: ['stayed-home'],
                    next: 'stayed-home',
                },
            ],
        },

        booth: {
            kind: 'cinematic',
            id: 'booth',
            environment: 'fords-theatre',
            next: 'ending',
            shots: [
                { path: [[0.8, 7.4, 5.8], [2.4, 7, 3.7]], lookPath: [[11.5, 7.4, -8]], duration: 5, fov: 49 },
                { path: [[2.4, 7, 3.7], [4.1, 7.2, 1.6]], lookPath: [[12.2, 7.45, -8.25]], duration: 5, fov: 49 },
                { path: [[4.1, 7.2, 1.6], [2.4, 7.11, 3.4]], lookPath: [[11.5, 7.1, -8]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: '10:15 p.m. Lincoln’s guard has left his post. On stage, an actor delivers the biggest laugh of the night.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'As the audience laughs, Booth steps into the presidential box. A shot cuts through the theatre.', hold: 4 },
                { speaker: 'The Chronicle', text: 'Abraham Lincoln dies at 7:22 the next morning, in a boarding house across the street. "Now he belongs to the ages," says the Secretary of War.', hold: 3.8 },
            ],
        },

        'grant-comes': {
            kind: 'cinematic',
            id: 'grant-comes',
            environment: 'fords-theatre',
            next: 'ending',
            shots: [
                { path: [[1.7, 7.3, 5.6], [3.5, 7.1, 2.8]], lookPath: [[12.5, 7.4, -5.7]], duration: 5, fov: 49 },
                { path: [[3.5, 7.1, 2.8], [4.2, 7.1, 0.7]], lookPath: [[12.3, 7.45, -8.2]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Four cavalry troopers stand in the corridor outside the box all evening. Booth arrives at ten, sees them, and walks back out into Tenth Street.', hold: 3.8 },
                { speaker: 'Ulysses S. Grant', text: 'I would rather have faced Lee again than Julia tomorrow morning, Mr. President. But I am glad I came.', hold: 3.4 },
            ],
        },

        'stayed-home': {
            kind: 'cinematic',
            id: 'stayed-home',
            environment: 'washington-1861',
            next: 'ending',
            shots: [
                { path: [[-47.2, 6.6, 103.4], [-49, 5.9, 101.6]], lookPath: [[-55.8, 3.4, 90.2]], duration: 5, fov: 49 },
                { path: [[-59.8, 6.6, 101.2], [-58.8, 5.6, 98.8]], lookPath: [[-57, 3.4, 90.4]], duration: 5, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Washington · That evening. The presidential carriage never comes to Ford’s Theatre. Booth is arrested two days later.', hold: 3.8 },
                { speaker: 'The Chronicle', text: 'Abraham Lincoln wakes up the next morning, eats his usual breakfast of one egg and a cup of coffee, and goes back to work on the peace.', hold: 3.6 },
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'lincoln-survives',
            title: 'Lincoln Lives',
            subtitle: 'With malice toward none: Lincoln leads Reconstruction',
            icon: '🎩',
            color: '#10B981',
            linkedTimelineId: 'lincoln-survives',
            priority: 10,
            requiresFlags: ['stayed-home'],
            epilogue: [
                { text: 'Lincoln serves out his second term. Instead of Andrew Johnson, the most skilful politician of his age manages the peace, and the South is brought back without the bitterness of our history.', hold: 4 },
                { text: 'He insists on the vote for Black veterans, then for all freedmen. Jim Crow laws are blocked before they take root, and the civil rights struggle starts generations ahead.', hold: 3.8 },
                { text: 'He retires to Springfield in 1869 and writes a memoir that is still the best-selling book by any American president.', hold: 3.4 },
            ],
        },
        {
            // Same reality as lincoln-survives, reached by bringing Grant and his escort.
            id: 'lincoln-survives-grant',
            title: 'Lincoln Lives',
            subtitle: 'Grant\'s escort turns Booth away · Lincoln leads Reconstruction',
            icon: '🎩',
            color: '#10B981',
            linkedTimelineId: 'lincoln-survives',
            priority: 10,
            requiresFlags: ['grant-escort'],
            epilogue: [
                { text: 'Lincoln and Grant, the two men who won the war, together manage the peace. Grant\'s army protects the new state governments in the South while Lincoln persuades Congress.', hold: 3.8 },
                { text: 'Black Americans vote, hold office and buy land in large numbers. Jim Crow is avoided, and the country grows into an industrial superpower by 1890, united and far more equal.', hold: 3.8 },
            ],
        },
        {
            id: 'peaceful-abolition',
            title: 'The Great Compromise',
            subtitle: 'Slavery bought out · no Civil War',
            icon: '🕊',
            color: '#3B82F6',
            linkedTimelineId: 'peaceful-abolition',
            priority: 10,
            requiresFlags: ['gradual-buyout'],
            epilogue: [
                { text: 'The last enslaved Americans are freed in 1890, decades too late for millions who die in bondage while the bonds are paid off. But 750,000 soldiers live, and the South is not burned.', hold: 4 },
                { text: 'Without the war, the planters keep their wealth and their power, and segregation lasts a long time. But it is never sealed in blood, and it fades more quietly.', hold: 3.8 },
                { text: 'The Civil War is a "what if" in history books. America is a less militarised country, and it argues about whether the price of peace was too high.', hold: 3.6 },
            ],
        },
        {
            id: 'confederacy-wins',
            title: 'Southern Victory',
            subtitle: 'Gettysburg is lost · two American nations',
            icon: '🏴',
            color: '#6B7280',
            linkedTimelineId: 'confederacy-wins',
            priority: 10,
            requiresFlags: ['gettysburg:defeat'],
            epilogue: [
                { text: 'The Confederate States of America win their independence in 1864. North America is divided, and the border is the most heavily fortified in the world.', hold: 3.6 },
                { text: 'Slavery survives into the 1890s, ended by machines and boycotts rather than armies. Legal segregation in the South lasts until 1990.', hold: 3.6 },
                { text: 'In the Great War, the United States backs Germany and the Confederacy backs Britain. You need a passport to visit Atlanta.', hold: 3.4 },
            ],
        },
        {
            // Same reality as confederacy-wins, reached by losing at Antietam.
            id: 'confederacy-antietam',
            title: 'Southern Victory',
            subtitle: 'Antietam is lost · Europe recognises the Confederacy',
            icon: '🏴',
            color: '#6B7280',
            linkedTimelineId: 'confederacy-wins',
            priority: 10,
            requiresFlags: ['antietam:defeat'],
            epilogue: [
                { text: 'British mediation becomes a British-brokered peace. The Union accepts the loss of eleven states in 1863, and Lincoln is remembered as the president who lost half the country.', hold: 3.8 },
                { text: 'Slavery survives into the 1890s. Legal segregation in the South lasts until 1990, and the two Americas glare at each other across the Potomac.', hold: 3.6 },
            ],
        },
        {
            // Same reality as confederacy-wins, reached without a war.
            id: 'confederacy-peaceful',
            title: 'Southern Victory',
            subtitle: 'Sumter given up · the South leaves without a war',
            icon: '🏴',
            color: '#6B7280',
            linkedTimelineId: 'confederacy-wins',
            priority: 10,
            requiresFlags: ['let-sumter-go'],
            epilogue: [
                { text: 'Seven states form the Confederacy without a shot. Without a war to unite the North, Lincoln is a one-term president, and the remaining Union quarrels over what it should have done.', hold: 3.8 },
                { text: 'Enslaved people escape north in tens of thousands, and the new border becomes the front line of a cold war that lasts thirty years.', hold: 3.6 },
            ],
        },
        {
            id: 'union-delayed',
            title: 'Union Without Freedom',
            subtitle: 'The war is won, but emancipation came late',
            icon: '⛓',
            color: '#B45309',
            priority: 9,
            requiresFlags: ['delayed', 'gettysburg:won'],
            epilogue: [
                { text: 'The Union wins in 1866, a year later than in our history and with tens of thousands more dead. Slavery is only abolished by the Thirteenth Amendment after the guns fall silent.', hold: 3.8 },
                { text: 'With no Black regiments to point to, the freedmen have fewer allies in Washington. Their rights are traded away even faster than in our history.', hold: 3.6 },
            ],
        },
        {
            id: 'union-restored', historical: true,
            title: 'A New Birth of Freedom',
            subtitle: 'The history you know: Union restored, a President lost',
            icon: '🇺🇸',
            color: '#7C3AED',
            priority: 8,
            requiresFlags: ['gettysburg:won'],
            epilogue: [
                { text: 'The Union is saved and slavery is abolished by the Thirteenth Amendment in December 1865. Lincoln does not live to see it.', hold: 3.6 },
                { text: 'Andrew Johnson lets the old Southern leaders back into power, and the promise of Reconstruction collapses into a century of Jim Crow.', hold: 3.6 },
                { text: 'A century later, the civil rights movement wins federal laws that put the promise of equal citizenship back into practice.', hold: 3.6 },
            ],
        },
    ],
};
