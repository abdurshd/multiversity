/* Korean War interactive episode: liberation in 1945 → six realities. The
   player steers the southern side and the UN Command. */
import type { BattleConfig, ExperienceScript, WalkZone } from '../types';

const UN_1950 = { side: 'player' as const, color: '#557971', accentColor: '#8fc8c0', helmet: 'm1' as const };
const MARINES_1950 = { side: 'player' as const, color: '#426371', accentColor: '#99c9d3', helmet: 'm1' as const };
const KPA = { side: 'enemy' as const, color: '#927052', accentColor: '#ba6748', helmet: 'kepi' as const };
const PVA = { side: 'enemy' as const, color: '#8b6854', accentColor: '#c27b56', helmet: 'kepi' as const };

/** On the square before KBS: boards, trees, tables, people with signs and the television sets. */
const SQUARE: WalkZone['blocks'] = [
    [-67.5, -36, 5.4], [-51.3, -41.4, 5.4], [-74, -6.8, 5.4], [55.8, -42.3, 5.4], [73, -34.2, 5.4], [79, -4.5, 5.4],
    [-47, -14.4, 3], [-56, 24.8, 3], [50.4, -16.2, 3], [60.3, 23.4, 3], [-88, 49.5, 3], [90, 52, 3], [-92, -49, 3], [94, -54, 3],
    [-23.4, 24.3, 3.6], [78, 29, 7], [-70, 40.5, 7.6], [-94, -24, 10],
    [-19.8, -52, 1.8], [-14, -43, 1.8], [14.9, -60.3, 1.8], [21, -46.8, 1.8], [-34.6, -21.6, 1.8], [37.8, -25, 1.8], [-25, 6.8, 1.8], [30, 10.8, 1.8], [10, -24.3, 1.8], [-10.8, -19, 1.8],
    [-35.6, 33.6, 3.4], [65, 37.8, 3], [61, 43, 3], [68, 47, 3], [57, 36, 2.4],
];

/** The Pusan Perimeter, August–September 1950. */
const pusan: BattleConfig = {
    id: 'pusan',
    name: 'The Pusan Perimeter',
    era: 'ww2',
    theme: 'colonial',
    objective:
        "You command the UN and South Korean forces on the near bank. Hold the line along the Naktong and break the North Korean offensive.",
    player: { ...UN_1950, name: 'US Eighth Army and ROK Army', infantry: 120, cavalry: 8, archers: 34, attack: 1.0, defense: 1.2 },
    enemy: { ...KPA, name: 'Korean People\'s Army', infantry: 145, cavalry: 16, archers: 30, attack: 1.12, defense: 1.0 },
    onVictory: 'pusan-holds',
    onDefeat: 'pusan-falls',
    events: [
        {
            id: 'naktong',
            atTime: 9,
            title: 'Night Crossing of the Naktong',
            prompt: 'North Korean infantry waded across the river in the dark on underwater bridges of sandbags and logs. By dawn they have a foothold on your bank.',
            options: [
                {
                    id: 'stand-or-die',
                    label: '"Stand or Die"',
                    icon: '🛡',
                    description: 'General Walton Walker\'s order of 29 July: there will be no more retreating. Every unit holds where it stands.',
                    effects: { strength: 3 },
                    mod: { defenseMult: 1.25 },
                },
                {
                    id: 'carriers',
                    label: 'Call the Carriers',
                    icon: '✈️',
                    description: 'Navy and Marine fighter-bombers from the carriers offshore hit the river crossings with rockets and napalm.',
                    effects: { strength: 2 },
                    mod: { catapultBarrage: 14 },
                },
            ],
        },
        {
            id: 'reinforcements',
            atTime: 28,
            title: 'Ships in Pusan Harbour',
            prompt: 'Every day, more ships unload at Pusan: the 1st Provisional Marine Brigade, British troops from Hong Kong, and new M26 Pershing tanks that can finally fight a T-34 on equal terms.',
            options: [
                {
                    id: 'fire-brigade',
                    label: 'The Fire Brigade',
                    icon: '🚒',
                    description: 'Rush the Marine brigade from one break in the line to the next and counter-attack every crossing.',
                    effects: { strength: 4 },
                    mod: { attackMult: 1.15 },
                },
                {
                    id: 'pershings',
                    label: 'Send the Pershings',
                    icon: '🛡️',
                    description: 'Swing the new tank battalions round the flank of the North Korean bridgehead.',
                    effects: { strength: 3 },
                    mod: { flankCavalry: 6 },
                },
            ],
        },
        {
            id: 'perimeter-cracks',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'The Line Is Cracking',
            prompt: 'Taegu is under shellfire and refugees are crowding the roads to Pusan. Some officers want to plan an evacuation by sea.',
            options: [
                {
                    id: 'no-dunkirk',
                    label: '"There Will Be No Dunkirk"',
                    icon: '🎖',
                    description: 'Walker tells his commanders there will be no evacuation. The reserves go into the line.',
                    effects: { strength: 3 },
                    mod: { moraleShift: 0.3, attackMult: 1.05 },
                },
                {
                    id: 'shorten-line',
                    label: 'Shorten the Line',
                    icon: '↩️',
                    description: 'Pull back to the hills closer to Pusan, where the line is shorter and easier to hold.',
                    mod: { defenseMult: 1.25 },
                },
            ],
        },
    ],
};

/** The Chosin Reservoir, 27 November – 13 December 1950. */
const chosin: BattleConfig = {
    id: 'chosin',
    name: 'The Battle of Chosin Reservoir',
    era: 'ww2',
    theme: 'colonial',
    objective:
        "You command the Marines by the road south. Hold the Hagaru-ri perimeter and break the Chinese attack before your line collapses.",
    player: { ...MARINES_1950, name: '1st Marine Division', infantry: 120, cavalry: 6, archers: 30, attack: 1.0, defense: 1.1 },
    enemy: { ...PVA, name: 'Chinese Ninth Army Group', infantry: 200, cavalry: 0, archers: 26, attack: 1.05, defense: 0.95 },
    onVictory: 'christmas',
    onDefeat: 'retreat',
    events: [
        {
            id: 'night-attack',
            atTime: 8,
            title: 'Bugles in the Dark',
            prompt: 'The Chinese attack at night, to the sound of bugles, whistles and gongs. They wear quilted cotton and canvas shoes, and many carry only a few grenades.',
            options: [
                {
                    id: 'perimeter',
                    label: 'Close the Perimeter',
                    icon: '🛡',
                    description: 'Cooks, clerks and drivers take rifles and fill the holes in the line. Nobody sleeps.',
                    effects: { strength: 3 },
                    mod: { defenseMult: 1.25 },
                },
                {
                    id: 'corsairs',
                    label: 'Corsairs at Dawn',
                    icon: '✈️',
                    description: 'Hold until first light, then call in the Marine Corsair fighter-bombers on the ridges.',
                    effects: { strength: 2 },
                    mod: { catapultBarrage: 16 },
                },
            ],
        },
        {
            id: 'funchilin',
            atTime: 27,
            title: 'The Bridge at Funchilin Pass',
            prompt: 'The Chinese have blown the only bridge on the road south. Air Force cargo planes can drop new bridge sections by parachute, but no one has ever tried it.',
            options: [
                {
                    id: 'airdrop',
                    label: 'Drop the Bridge',
                    icon: '🪂',
                    description: 'Eight steel sections come down on parachutes. The engineers build the bridge under fire and the column rolls on.',
                    effects: { strength: 4 },
                    mod: { attackMult: 1.15 },
                },
                {
                    id: 'airstrip',
                    label: 'Hold the Airstrip',
                    icon: '🛬',
                    description: 'Keep the half-built airstrip at Hagaru-ri open. Planes fly out four thousand wounded men and bring in fresh troops.',
                    effects: { diplomacy: 2 },
                    mod: { defenseMult: 1.2 },
                },
            ],
        },
        {
            id: 'frozen',
            whenMoraleBelow: { side: 'player', value: 0.5 },
            title: 'Frozen Rifles',
            prompt: 'Weapons are jamming in the cold and morphine is freezing in the syrettes. A reporter asks General Oliver Smith if this is a retreat.',
            options: [
                {
                    id: 'another-direction',
                    label: '"Retreat, Hell!"',
                    icon: '🎖',
                    description: '"We\'re not retreating. We\'re just attacking in another direction." The Marines go forward again.',
                    effects: { strength: 3 },
                    mod: { moraleShift: 0.3, attackMult: 1.05 },
                },
                {
                    id: 'warming-tents',
                    label: 'Warming Tents',
                    icon: '⛺',
                    description: 'Rotate the men through the heated tents in shifts so they can thaw out their hands and their weapons.',
                    mod: { defenseMult: 1.25 },
                },
            ],
        },
    ],
};


export const koreanWarScript: ExperienceScript = {
    chapterId: 'korea-destiny',
    title: 'The 38th Parallel',
    era: 'Seoul · 1945',
    startBeat: 'intro',
    initialStats: { chaos: 45, freedom: 40, diplomacy: 45, strength: 30 },
    defaultEnding: 'armistice',

    memories: [
        { when: 'poster-up', text: 'One of the posters on Yeouido gave no telephone number. It said at what time a postman comes down the main street of Jongno, every day except Sunday.' },
        { when: 'on-air', text: 'In 2015 UNESCO entered the recordings of that summer in its Memory of the World. On one of the tapes a postman and his sister hold two halves of a photograph together.' },
        { when: 'gave-place', text: 'In 2015 UNESCO entered the recordings of that summer in its Memory of the World. On one of the tapes a postman steps aside at a door and lets an old woman go first.' },
        { when: 'raised-the-taegukgi', text: 'The old flag from Jongno had needle holes all along its edge, one row for every winter it had been hidden.' },
        { when: 'signalled', text: 'In the signal log of that September morning one message stands in an unknown hand. Every ship had answered it.' },
        { when: 'boy-to-daegu', text: 'The register of a children’s home in Daegu has a line from the summer of 1951: "Boy, about six, burn on the left hand, came with the post." In 1983 a bus driver asked to see it.' },
        { when: 'boy-at-wall', text: 'The boy with the burnt hand waited at the bridge for three winters. Then he took the bus to Daegu, liked it, and stayed with the bus.' },
        { when: 'took-everybody', text: 'Captain LaRue went ashore in 1954 and became a monk. He said that he often thought of that voyage, and that he still did not know how so small a vessel could hold so many people.' },
        { when: 'took-some', text: 'Fourteen thousand people had fitted into a ship of that size once, an engineer worked out later. Nobody wanted to know on which page of the log it had stood.' },
        { when: 'carried-bundle', text: 'In a kitchen in Pusan there were eight rice bowls from Hamhung. Seven were used. The eighth was washed every evening with the others.' },
        { when: 'told-the-army', text: 'In the duty book for 22 June 1950 stands one line in pencil: "Postman reports trains without post." It was read in July.' },
        { when: 'wrote-to-father', text: 'In the empty house near Kaesong a slip of paper lay under a stone for years. It said: come tonight. On the back somebody had written: the persimmons are not ripe yet.' },
        { when: 'carried-mail', text: 'A mailbag from the 38th parallel hangs in the postal museum in Seoul. It is patched with cloth from both sides.' },
        { when: 'carried-last-mail', text: 'The last bag that crossed the 38th parallel was never opened. The war came before the letters were sorted.' },
        { when: 'pinned-a-note', text: 'Sun-i had passed the wall below the bridge a hundred times. She had read the low notes. Her brother’s hung at the top.' },
        { when: 'no-bases', text: 'The first train that Koreans had built without help was two hours late in Seoul. The people on the platform clapped all the same.' },
        { when: 'both-gifts', text: 'The Russian who built the dam and the American who built the railway played chess by post for thirty years, over the post office in Kaesong.' },
        { when: 'letters-saved', text: 'Four thousand Korean letters lie in a temple on Tsushima. Once a year somebody comes, reads one aloud on the beach towards Pusan, and puts it back.' },
        { when: 'girl-saved', text: 'The girl from the last boat became a teacher in Osaka. She kept a letter that was not addressed to her and looked for its owner all her life.' },
        { when: 'carried-letters', text: 'The fisherman could not read Korean. He dried the letters one by one all the same, and never told anybody how many had been wet with something else than sea water.' },
    ],

    characters: {
        'minsu-young': { id: 'minsu-young', name: 'Min-su', role: 'Postman in Jongno, Seoul', face: '', outfit: 'suit', robe: '#5f6a50', accent: '#c9a45a' },
        larue: { id: 'larue', name: 'Captain Leonard LaRue', role: 'Master of the freighter Meredith Victory', face: '', outfit: 'suit', robe: '#23262c', accent: '#b89a62' },
        suni: { id: 'suni', name: 'Sun-i', role: 'Min-su’s sister, seventeen, at school in Hamhung', face: '', outfit: 'suit', robe: '#3d4a5e', accent: '#a34a42' },
        minsu: {
            id: 'minsu', name: 'Min-su', role: 'Postman in Jongno, Seoul',
            face: '', outfit: 'suit', hair: '#8b8780', robe: '#3c6a6a', accent: '#c9a45a', breeches: '#4a4c50',
        },
        grandmother: { id: 'grandmother', name: 'The old woman', role: 'Looks for the son she lost on the road south', face: '', outfit: 'suit', robe: '#eee8dc', accent: '#8fa3b0' },
        usher: { id: 'usher', name: 'Studio usher', role: 'Calls the numbers at the doors of KBS', face: '', outfit: 'suit', robe: '#d8d2c6', accent: '#5a6472' },
        rhee: {
            id: 'rhee', name: 'Syngman Rhee', role: 'Independence leader, first President of South Korea',
            face: '/images/chapters/korea-destiny/faces/syngman-rhee.webp',
            outfit: 'homburg', skin: '#b5804c', hair: '#d8d4cc', hat: '#2a2a2e', robe: '#2a2c30', accent: '#5a3a3a', breeches: '#2a2c30',
        },
        kim: {
            id: 'kim', name: 'Kim Il-sung', role: 'Leader of North Korea',
            face: '/images/chapters/korea-destiny/faces/kim-il-sung.webp',
            outfit: 'peaked-cap', skin: '#be8b51', hair: '#1e1a16', hat: '#4a5240', robe: '#55603f', accent: '#9a2a2a', breeches: '#4a5240',
        },
        truman: {
            id: 'truman', name: 'Harry S. Truman', role: '33rd President of the United States',
            face: '/images/chapters/korea-destiny/faces/harry-s-truman.webp',
            outfit: 'homburg', skin: '#ebbf9e', hair: '#a8a49c', hat: '#5a5650', robe: '#3a3e4a', accent: '#6a2a2a', breeches: '#3a3e4a',
        },
        macarthur: {
            id: 'macarthur', name: 'Douglas MacArthur', role: 'Commander of the UN forces in Korea',
            face: '/images/chapters/korea-destiny/faces/douglas-macarthur.webp',
            outfit: 'peaked-cap', skin: '#caa67c', hair: '#5a4a3a', hat: '#7a6e52', robe: '#b8a47a', accent: '#6a5a40', breeches: '#a8946a',
        },
        peng: {
            id: 'peng', name: 'Peng Dehuai', role: "Commander of the Chinese People's Volunteers",
            face: '/images/chapters/korea-destiny/faces/peng-dehuai.webp',
            outfit: 'peaked-cap', skin: '#d8a882', hair: '#1e1a16', hat: '#6a6e46', robe: '#6f7348', accent: '#9a2a2a', breeches: '#6f7348',
        },
    },

    beats: {
        // ── ACT I: Seoul, liberation ──────────────────────────────────────
        intro: {
            kind: 'cinematic',
            id: 'intro',
            environment: 'seoul-1945',
            next: 'explore-seoul',
            shots: [
                { path: [[-7, 8.68, 34], [3, 9, 26], [2, 5.8, 12]], lookPath: [[9.6, 7.6, -27], [0, 8.8, -19], [0, 4, -6]], duration: 18, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Seoul, August 1945. Japan has surrendered, and after thirty-five years of colonial rule Koreans pour into the streets waving the flag that was banned for a generation.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'But liberation comes from outside. Soviet troops are already marching into the north. To stop them taking the whole peninsula, two American officers in Washington drew a line across a map in about half an hour: the 38th parallel.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Syngman Rhee, seventy years old, returns from more than thirty years of exile in America. In the north, the Soviets introduce a thirty-three-year-old guerrilla captain named Kim Il-sung.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'In our history, the line meant to last a few months became a border. In this one, you decide.', hold: 3.6 },
            ],
        },

        'explore-seoul': {
            kind: 'explore',
            id: 'explore-seoul',
            environment: 'seoul-1945',
            prompt: "Explore liberated Seoul, then speak with Syngman Rhee.",
            camera: { position: [6, 14.5, 58], target: [0, 8.2, -27] },
            deeds: [
                {
                    id: 'hoist', at: [11.9, 1.2, 4.4], verb: 'Raise the flag', hold: 2,
                    flag: 'raised-the-taegukgi', name: 'Old man',
                    reply: 'Thirty-five years it lay hidden in my house. Every winter my wife sewed it back into a quilt. Higher, higher! Let them see it from the palace.',
                },
            ],
            murmurs: [
                { id: 'look', kind: 'seoul-elder', at: [9, 0.12, 6.6], facing: 1.6, clip: 'look', tint: '#d8d2c2', line: 'I was a young man when that flag came down. Let me look a little longer.' },
                { id: 'name', kind: 'hanbok-woman', at: [-6.6, 0.12, 20.4], facing: 0.8, clip: 'wait', tint: '#c9d3d8', line: 'I am Kim Sun-i again. At school they made me answer to Kaneko.' },
            ],
            hotspots: [
                {
                    id: 'gov-general',
                    position: [0, 25, -66],
                    closeUp: { path: [[28, 25, -23]], lookPath: [[0, 18, -78]], duration: 1 },
                    label: 'The Government-General',
                    icon: '🏛',
                    title: 'The Surrender Ceremony',
                    description: 'The Japanese built their colonial headquarters right in front of the royal palace, to block it from view. On 9 September 1945 the Japanese governor surrendered here. The Japanese flag came down, and the American flag went up, not the Korean one.',
                },
                {
                    id: 'gate',
                    position: [30, 9, -23],
                    closeUp: { path: [[21, 14, 5]], lookPath: [[30, 10.1, -25]], duration: 1 },
                    label: 'Gwanghwamun',
                    icon: '⛩',
                    title: 'The Palace Gate',
                    description: 'The main gate of Gyeongbokgung, the palace of the Joseon kings. Korea was an independent kingdom for more than five hundred years before Japan annexed it in 1910.',
                },
                {
                    id: 'parallel',
                    position: [-12, 2.1, 14.4],
                    closeUp: { path: [[-12, 5, 25]], lookPath: [[-13.25, 2.3, 14.7]], duration: 1 },
                    label: 'The 38th Parallel',
                    icon: '🗺',
                    title: 'A Line on a National Geographic Map',
                    description: 'On the night of 10 August 1945, Colonel Charles Bonesteel and Major Dean Rusk were told to find a dividing line. They picked the 38th parallel because it left Seoul in the American zone. No Korean was asked. Stalin accepted it.',
                },
                {
                    id: 'taegukgi',
                    position: [12.5, 6, 4],
                    closeUp: { path: [[12.3, 7.5, 18]], lookPath: [[13.85, 6.6, 4]], duration: 1 },
                    label: 'The Taegukgi',
                    icon: '🇰🇷',
                    title: 'A Flag Kept Hidden',
                    description: 'Families had hidden their flags for decades. Within days of liberation, political committees spring up across the country, from conservatives to communists. Everyone wants independence now, but no one agrees on what kind of Korea it should be.',
                    effects: { freedom: 2 },
                },
                {
                    id: 'rhee', person: 'rhee',
                    position: [0, 2.2, -6],
                    closeUp: { path: [[2.1, 5.5, 11.6]], lookPath: [[0, 4.27, -6]], duration: 1 },
                    label: 'Syngman Rhee',
                    icon: '👤',
                    title: 'The Old Exile',
                    description: 'A Princeton PhD and a fierce anti-communist, Rhee lobbied for Korean independence in Washington for decades. In December 1945 the Allies meet in Moscow and decide Korea\'s future without him.',
                    advancesTo: 'trusteeship-choice',
                },
            ],
        },

        'trusteeship-choice': {
            kind: 'choice',
            id: 'trusteeship-choice',
            environment: 'seoul-1945',
            title: "Who should govern Korea?",
            prompt: "The Allies propose up to five years of foreign supervision before a nationwide election. In Seoul, crowds demand independence now.",
            camera: { position: [4.1, 6.5, 13], target: [0, 5.2, -6] },
            options: [
                {
                    id: 'trusteeship',
                    label: 'Accept the Trusteeship',
                    icon: '🤝',
                    description: "Accept temporary Allied rule and hold one election across the peninsula.",
                    effects: { diplomacy: 6, freedom: -2 },
                    flags: ['trusteeship'],
                    next: 'mail-line',
                },
                {
                    id: 'separate-gov', historical: true,
                    label: "Form a Southern Government",
                    icon: '✊',
                    description: "Reject Allied rule and form a government in the south, even if the north stays under Soviet control.",
                    effects: { freedom: 4, chaos: 6 },
                    flags: ['separate-gov'],
                    next: 'division',
                },
            ],
        },

        'mail-line': {
            kind: 'cinematic',
            id: 'mail-line',
            environment: 'kaesong-1950',
            place: { title: 'The 38th parallel, near Kaesong', subtitle: 'Spring 1947' },
            next: 'explore-mail',
            cast: [{ id: 'minsu-young', position: [4, 0, 13], facing: 2.6, pose: 'idle' }],
            shots: [
                { path: [[-30, 27, 96], [-17, 15, 58]], lookPath: [[6, 6, -12], [7, 6, -14]], duration: 11, fov: 52 },
                { path: [[27, 9.2, 17], [21, 8.6, 11.5]], lookPath: [[8, 5.4, -4], [9, 5.6, -4]], duration: 10, fov: 42 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Spring 1947. The Joint Commission in Seoul is still talking, and the 38th parallel still runs through the fields near Kaesong. A house can stand on one side of it and its well on the other.', hold: 4.6 },
                { speaker: 'The Chronicle', text: 'People may not cross it, but letters may. Once a week the postmen of the south and the north meet at a table on the line and exchange their bags. You are Min-su, twenty-two years old, and today is your first time.', hold: 4.8 },
            ],
        },

        'explore-mail': {
            kind: 'explore',
            id: 'explore-mail',
            environment: 'kaesong-1950',
            prompt: 'Carry the bag to the table on the line. Then speak to the postman from the north.',
            camera: { position: [14, 26, 78], target: [4, 6, -6] },
            walk: { player: 'minsu-young', start: [-1, 0, 66], facing: 3.1416, bounds: [-34, 34, 5.2, 88], blocks: [[-28.8, 19.8, 6], [-10.8, 43.2, 6.4], [-23, 19.4, 2.2], [-14.4, 9.9, 2.2], [-32.4, 34.2, 2], [-29.3, 35.6, 2], [30.2, 27.5, 2.2], [27.5, 33.3, 2.2], [-32, 56.3, 2.2], [20.5, 5.6, 2.4]] },
            deeds: [
                {
                    id: 'mailbag', at: [-2.6, 0, 43], verb: 'Take the bag',
                    carry: { thing: 'mailbag', to: [11.6, 0, 5.6], verb: 'Hand it over' },
                    flag: 'carried-mail', name: 'Postman from the north',
                    reply: 'Heavier than last week. That is good. As long as the bags are heavy, nobody has been forgotten.',
                },
            ],
            murmurs: [
                { id: 'boy', kind: 'korea-boy', at: [-19, 0, 56], facing: 2.4, clip: 'look', tint: '#7f8a78', line: 'My ball rolled over there last summer. The soldier threw it back.' },
            ],
            hotspots: [
                {
                    id: 'mail-sign', position: [20.5, 8, 6], label: 'The Sign', icon: '🪧',
                    title: 'A Line Drawn in Thirty Minutes',
                    description: 'Two American officers chose the 38th parallel on a wall map in August 1945. It crosses seventy-five streams, twelve rivers and more than three hundred roads and paths. This is one of the paths.',
                },
                {
                    id: 'mail-woman', position: [-32.4, 6, 34.2], label: 'A Woman with a Letter', icon: '✉️',
                    title: 'Two Sisters',
                    description: '"My sister lives behind that hill. In the evening I can see the smoke from her kitchen. I have written to her that I am well. Will it be there by Thursday?"',
                },
                {
                    id: 'mail-post', person: true, position: [11, 6, 3], label: 'The Postman from the North', icon: '📮',
                    title: 'Sign Here',
                    description: '"Sign here, comrade, and count them. They say in Pyongyang that the talks in Seoul are nearly over. The big men cannot agree who may sit at the table. We two have managed with this one."',
                    advancesTo: 'ballot-choice',
                },
            ],
        },

        'ballot-choice': {
            kind: 'choice',
            id: 'ballot-choice',
            environment: 'kaesong-1950',
            title: 'Who may sit at the table?',
            prompt: 'The Joint Commission is about to break up. One side wants to shut out every party that marched against the trusteeship. That would be half the country.',
            cast: [{ id: 'minsu-young', position: [8.5, 0, 8.6], facing: 2.9, pose: 'think' }],
            camera: { position: [24, 11.5, 20], target: [7, 6.6, -6] },
            options: [
                {
                    id: 'everyone-in',
                    label: 'Let Everybody In', icon: '🗳️',
                    description: 'Seat them all, also those who shouted loudest against you. It will take another year and there will be a fight every morning. At the end there is one ballot box for the whole country.',
                    effects: { diplomacy: 6, chaos: 2 },
                    flags: ['one-ballot'],
                    next: 'one-korea',
                },
                {
                    id: 'break-off', historical: true,
                    label: 'Break Off the Talks', icon: '🚪',
                    description: 'No table is better than one where your own people may not speak. Walk out, and hold an election in the south alone.',
                    effects: { freedom: 3, chaos: 6 },
                    flags: ['broke-off'],
                    next: 'division',
                },
            ],
        },

        'one-korea': {
            kind: 'cinematic',
            id: 'one-korea',
            environment: 'seoul-1945',
            next: 'open-line',
            shots: [
                { path: [[5, 7.3, 15.5], [0.8, 6.1, 10.3], [0, 6.3, 13.2]], lookPath: [[0, 4.3, -5], [0, 3.8, -5], [0, 4.35, -5]], duration: 12, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Korean leaders from the left and the right accept the trusteeship, and the Joint Commission of American and Soviet officers keeps meeting instead of breaking up in 1947.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'In 1948 Koreans from Busan to the Yalu vote in one election. Rhee and Kim both sit in the first coalition cabinet, and they loathe each other. But the foreign armies go home.', hold: 4.2 },
            ],
        },

        'open-line': {
            kind: 'cinematic',
            id: 'open-line',
            environment: 'kaesong-1950',
            place: { title: 'The old line, near Kaesong', subtitle: '25 June 1950' },
            next: 'explore-open-line',
            cast: [{ id: 'minsu-young', position: [2.6, 0, 24], facing: 2.9415999999999998, pose: 'idle' }],
            shots: [
                { path: [[-5, 9, 72], [-2, 8.6, 44]], lookPath: [[2, 8, -10], [2, 9, -20]], duration: 11, fov: 52 },
                { path: [[-3, 8.6, 26], [-1.5, 8, 13]], lookPath: [[15, 7, -10], [17, 7.4, -14]], duration: 10, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'It is Sunday, 25 June 1950. At four in the morning it rains a little on the hills near Kaesong. Nothing else happens.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'For two years the pole has stood upright. Somebody hung the first lantern on it as a joke. Now there is a market here every Sunday, and people come from both sides, because there are no sides.', hold: 5 },
            ],
        },

        'explore-open-line': {
            kind: 'explore',
            id: 'explore-open-line',
            environment: 'kaesong-1950',
            prompt: 'Your day off. Walk through the market, over the old line, to the woman with the newspaper.',
            camera: { position: [14, 26, 78], target: [2, 6, -20] },
            walk: { player: 'minsu-young', start: [-3, 0, 62], facing: 3.1416, bounds: [-28, 28, -62, 80], blocks: [[-22, 15.3, 7], [22.5, 6.3, 7], [-22, -11.7, 7], [22.5, -24.3, 7], [-22, -37.8, 7], [22.5, 36, 7], [-6.8, -14.4, 2.2], [-3.6, -11.7, 2.2], [10.8, -49.5, 6]] },
            murmurs: [
                { id: 'melon', kind: 'hanbok-woman', at: [-9.5, 0, 22], facing: 1.2, clip: 'talk', tint: '#dcd4c2', line: 'Melons from the south, chestnuts from the north! Together they cost less.' },
            ],
            hotspots: [
                {
                    id: 'open-pole', position: [-15, 9, 1.5], label: 'The Pole', icon: '🏮',
                    title: 'Nobody Took It Down',
                    description: 'The children climb it. The old postman from the north oils the hinge every spring, so that nobody can say it has rusted in place.',
                },
                {
                    id: 'open-stall', position: [-18, 8, -37], label: 'Father’s Friend', icon: '🌶️',
                    title: 'Sixty Kilometres',
                    description: '"You are his son! He was here an hour ago and bought far too many persimmon seedlings. He said that if you come by, you should carry them home. It is only sixty kilometres."',
                },
                {
                    id: 'open-paper', person: true, position: [4, 6.5, -58], label: 'The Woman with the Newspaper', icon: '📰',
                    title: 'Two Generous Friends',
                    description: '"Moscow offers us a dam and Washington offers us a railway. Both would also like to leave a few soldiers here to look after them. The cabinet votes tomorrow. What do they say in Seoul?"',
                    advancesTo: 'bloc-choice',
                },
            ],
        },

        'bloc-choice': {
            kind: 'choice',
            id: 'bloc-choice',
            environment: 'kaesong-1950',
            title: 'Two generous friends',
            prompt: 'Korea is one, poor, and lies between three great powers. What does the cabinet answer to Moscow and Washington?',
            cast: [{ id: 'minsu-young', position: [3, 0, -42], facing: -2.6, pose: 'think' }],
            camera: { position: [-13, 11, 2], target: [6, 7, -34] },
            options: [
                {
                    id: 'no-bases',
                    label: 'Take Nothing with a Flag on It', icon: '🚫',
                    description: 'No dam, no railway, no soldiers. You will build more slowly, and what you build will be yours.',
                    effects: { freedom: 5, strength: 2 },
                    flags: ['no-bases'],
                    next: 'ending',
                },
                {
                    id: 'both-gifts',
                    label: 'Take Both, Without Soldiers', icon: '🌉',
                    description: 'A Soviet dam in the north, an American railway in the south, and engineers who go home in the evening. If each of them has something to lose here, perhaps neither will break it.',
                    effects: { diplomacy: 5, strength: 1 },
                    flags: ['both-gifts'],
                    next: 'ending',
                },
            ],
        },

        division: {
            kind: 'cinematic',
            id: 'division',
            environment: 'moscow-1950',
            next: 'last-mail',
            shots: [
                { path: [[13, 9.6, 17], [7.6, 8.8, 11]], lookPath: [[-1.6, 6.8, -12], [-0.6, 7, -12]], duration: 10, fov: 50 },
                { path: [[-1.6, 8.4, 4.4], [-0.2, 8.2, 1]], lookPath: [[0.4, 7.2, -10], [0.9, 7.1, -10]], duration: 10, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The trusteeship collapses. In 1948 there are two Koreas: the Republic of Korea under Rhee in the south, and the Democratic People\'s Republic under Kim Il-sung in the north. Each claims the whole peninsula.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Kim asks Stalin again and again for permission to unify Korea by force. In the spring of 1950 Stalin finally agrees, and Mao Zedong promises help if it is needed.', hold: 4 },
            ],
        },

        'last-mail': {
            kind: 'cinematic',
            id: 'last-mail',
            environment: 'kaesong-1950',
            place: { title: 'The 38th parallel, near Kaesong', subtitle: '22 June 1950' },
            next: 'explore-last-mail',
            cast: [{ id: 'minsu-young', position: [5.4, 0, 8.8], facing: 3.1416, pose: 'idle' }],
            shots: [
                { path: [[30, 20, 58], [18, 12, 36]], lookPath: [[6, 5, -8], [6, 6, -14]], duration: 10, fov: 50 },
                { path: [[10, 9.4, 19], [7.4, 8.8, 11]], lookPath: [[4.6, 7, -56], [4.2, 6.8, -60]], duration: 11, fov: 34 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Thursday, 22 June 1950. Two governments, two flags and two armies stand on this road by now. There is still one table on it, and once a week it is laid.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'Min-su sees him at once: an old man in white on the other side, forty steps behind the pole. He is not allowed to come nearer. It is his father.', hold: 4.8 },
            ],
        },

        'explore-last-mail': {
            kind: 'explore',
            id: 'explore-last-mail',
            environment: 'kaesong-1950',
            prompt: 'Bring this week’s bag to the table. The postman from the north has something for you.',
            camera: { position: [14, 26, 78], target: [4, 6, -10] },
            walk: { player: 'minsu-young', start: [2, 0, 66], facing: 3.1416, bounds: [-34, 34, 5.2, 88], blocks: [[-28.8, 19.8, 6], [-10.8, 43.2, 6.4], [-23, 19.4, 2.2], [-14.4, 9.9, 2.2], [-32.4, 34.2, 2], [-29.3, 35.6, 2], [30.2, 27.5, 2.2], [27.5, 33.3, 2.2], [-32, 56.3, 2.2], [20.5, 5.6, 2.4]] },
            deeds: [
                {
                    id: 'last-bag', at: [-2.6, 0, 43], verb: 'Take the bag',
                    carry: { thing: 'mailbag', to: [11.6, 0, 5.6], verb: 'Hand it over' },
                    flag: 'carried-last-mail', name: 'Postman from the north',
                    reply: 'Next Thursday again, then. Same table.',
                },
            ],
            hotspots: [
                {
                    id: 'last-father', position: [4, 9, 4.8], look: [4, 8, -61], label: 'Your Father', icon: '👋',
                    title: 'Forty Steps',
                    description: 'He lifts one arm. You lift yours. He points to his ear and shakes his head: he cannot hear you. So you both stand there for a while and let the guards wait.',
                },
                {
                    id: 'last-guard', position: [-23, 8, 19.4], label: 'The Guard', icon: '🥾',
                    title: 'Weekend Leave',
                    description: '"Quiet, except for the dogs. Half my company goes home on leave on Saturday, for the harvest. The officers have a dance in Seoul. You should get some sleep too, postman."',
                },
                {
                    id: 'last-letter', person: true, position: [11, 6, 3], label: 'The Postman from the North', icon: '📷',
                    title: 'Half a Photograph',
                    description: 'He counts slowly and pushes an envelope under your list. In it lies your father’s letter, with half of a photograph; Sun-i has the other half. Then he says, without moving his lips: "They have laid new rails at our station. At night. The trains that come in do not bring post."',
                    advancesTo: 'warning-choice',
                },
            ],
        },

        'warning-choice': {
            kind: 'choice',
            id: 'warning-choice',
            environment: 'kaesong-1950',
            title: 'Rails in the night',
            prompt: 'It is one sentence from a man whose name you do not know. If you repeat it, they will ask who told you.',
            cast: [{ id: 'minsu-young', position: [8.5, 0, 8.6], facing: 2.9, pose: 'think' }],
            camera: { position: [25, 11, 22], target: [6, 6.8, -8] },
            options: [
                {
                    id: 'tell-the-army',
                    label: 'Report It in Seoul', icon: '📞',
                    description: 'Go straight to the officer on duty, and leave out where you heard it. It may be nothing. It may be the reason why the trains carry no post.',
                    effects: { strength: 2, chaos: 1 },
                    flags: ['told-the-army'],
                    next: 'crossing',
                },
                {
                    id: 'call-father-over',
                    label: 'Write to Your Father', icon: '🌙',
                    description: 'Scribble it on the back of the list: come tonight, both of you, through the paddies. The postman will carry it forty steps. It is the only delivery you can still be sure of.',
                    effects: { freedom: 2 },
                    flags: ['wrote-to-father'],
                    next: 'crossing',
                },
            ],
        },

        crossing: {
            kind: 'cinematic',
            id: 'crossing',
            environment: 'seoul-1945',
            next: 'truman',
            shots: [
                { path: [[2.2, 5.6, 11.7], [0.8, 5.5, 9.5]], lookPath: [[1.5, 4.75, -4.8], [-0.2, 4.04, -2.8]], duration: 10, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'At four in the morning on 25 June 1950, the North Korean army crosses the 38th parallel with more than two hundred Soviet-built tanks. Seoul falls in three days.', hold: 4.2 },
            ],
        },

        truman: {
            kind: 'cinematic',
            id: 'truman',
            environment: 'washington-1950',
            next: 'pusan-intro',
            shots: [
                { path: [[9, 9.8, 15], [5.4, 9, 8]], lookPath: [[-0.6, 6.4, -13], [0, 6.8, -15]], duration: 9, fov: 50 },
                { path: [[-8.6, 8.8, 3.4], [-6, 8.2, 0]], lookPath: [[2.4, 6.2, -11], [1.6, 6.5, -13]], duration: 9, fov: 48 },
                { path: [[1, 8.6, 7], [4.6, 7.8, 3.6]], lookPath: [[12.4, 6.7, -1.7], [12.8, 6.8, -1.7]], duration: 9, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'In Washington, President Harry Truman decides within days that the invasion must be stopped. "If we let Korea down," he says, "the Soviets will keep right on going."', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'The Soviet Union is boycotting the UN Security Council over who should hold China\'s seat, so it is not there to veto. The Council asks UN members to defend South Korea. Sixteen nations will send troops.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'But the first Americans to arrive are untrained occupation troops from Japan. By August, the UN forces have been pushed into a small corner around the port of Pusan.', hold: 4 },
            ],
        },

        'pusan-intro': {
            kind: 'cinematic',
            id: 'pusan-intro',
            environment: 'busan-1950',
            next: 'pusan-battle',
            shots: [
                { path: [[8, 12, 69], [6, 7.1, 58.8], [5.3, 5.6, 55.7]], lookPath: [[0, 5.7, 25], [2.4, 4.45, 41.3], [2.4, 4.02, 46.8]], duration: 13, fov: 49 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Pusan Perimeter, August 1950. Rhee\'s government has fled to Pusan, and hundreds of thousands of refugees fill the city. The line runs for about two hundred and thirty kilometres along the Naktong river and the mountains.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'If it breaks, the war is over, and Korea is united under Kim Il-sung.', hold: 3.2 },
            ],
        },

        'pusan-battle': { kind: 'battle', id: 'pusan-battle', environment: 'busan-1950', battle: pusan },

        'pusan-falls': {
            kind: 'cinematic',
            id: 'pusan-falls',
            environment: 'busan-1950',
            next: 'explore-last-night',
            shots: [
                { path: [[10.56, 9.21, 5.76], [6.24, 7.05, 1.44]], lookPath: [[-0.48, 3.45, -15.84]], duration: 8, fov: 50 },
                { path: [[-38.8, 4.56, 75.76], [-33.04, 4.08, 71.44]], lookPath: [[-31.84, 2.64, 54.64]], duration: 8, fov: 47 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Naktong line breaks in September. American ships evacuate the last troops from Pusan harbour, along with Rhee and as many soldiers and civilians as they can carry.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Rhee sets up a government in exile on the island of Jeju, until it too is abandoned. Kim Il-sung rules the whole peninsula from Seoul.', hold: 4 },
            ],
        },

        'explore-last-night': {
            kind: 'explore',
            id: 'explore-last-night',
            environment: 'yeongdo-1951',
            place: { title: 'Pusan, below the Yeongdo bridge', subtitle: 'The last night' },
            prompt: 'A sack of letters lies on the quay, and one fishing boat still takes people to Tsushima. Go to the boat.',
            camera: { position: [4, 34, 74], target: [-4, 10, -50] },
            walk: { player: 'minsu-young', start: [-12, 8.1, 68], facing: 3.1416, bounds: [-66, 38, -47, 78], blocks: [[-49.5, -9, 9.5], [-13.5, 54, 9.5], [-56.7, 65.7, 7], [11.7, 74.7, 7]] },
            deeds: [
                {
                    id: 'letters', at: [-18, 8.1, 30], verb: 'Lift the sack',
                    carry: { thing: 'mailbag', to: [-6.5, 8.1, -45], verb: 'Bring it to the boat' },
                    flag: 'carried-letters', name: 'Fisherman',
                    reply: 'Letters? On a night like this? All right. Put them where they stay dry.',
                },
            ],
            hotspots: [
                {
                    id: 'night-hill', position: [-50, 18, 6], look: [-110, 30, 10], label: 'The Hillside', icon: '🔥',
                    title: 'Everybody’s Last Address',
                    description: 'Half of Korea has fled to this town. Seoul lives on that slope, and Daejeon behind it. Tonight they burn what they cannot carry.',
                },
                {
                    id: 'night-bridge', position: [36, 14, -30], label: 'The Bridge', icon: '🌉',
                    title: 'If We Lose Each Other',
                    description: '"If we lose each other, we meet at the bridge in Pusan." Every family said it before they left. From tomorrow on it is not a place where one can wait.',
                },
                {
                    id: 'night-boat', person: true, position: [-6, 12, -46], label: 'The Fishing Boat', icon: '⛵',
                    title: 'One More',
                    description: '"I can take one more," says the fisherman. "One man, or the weight of one man. The strait is rough and I have children on board. Quickly."',
                    advancesTo: 'last-boat-choice',
                },
            ],
        },

        'last-boat-choice': {
            kind: 'choice',
            id: 'last-boat-choice',
            environment: 'yeongdo-1951',
            title: 'One more',
            prompt: 'There is room for one man or for the letters. Beside you stands a schoolgirl who has lost her family in the crowd.',
            cast: [{ id: 'minsu-young', position: [-4, 8.1, -38], facing: 2.7, pose: 'think' }],
            camera: { position: [10, 16.4, -17], target: [-7, 13.6, -47] },
            options: [
                {
                    id: 'send-the-letters',
                    label: 'The Letters Go', icon: '✉️',
                    description: 'Four thousand people wrote them, and nobody will ever be able to write them again. You stay on the quay with your empty bag, and the girl stays too.',
                    effects: { diplomacy: 1 },
                    flags: ['letters-saved'],
                    next: 'ending',
                },
                {
                    id: 'send-the-girl',
                    label: 'The Girl Goes', icon: '🧣',
                    description: 'Lift her over the side. Put one letter into her hand, the one from your father, so that something is delivered after all.',
                    effects: { freedom: 2 },
                    flags: ['girl-saved'],
                    next: 'ending',
                },
            ],
        },

        'pusan-holds': {
            kind: 'cinematic',
            id: 'pusan-holds',
            environment: 'busan-1950',
            next: 'explore-incheon',
            shots: [
                { path: [[2.32, 6, 83.04], [-1.52, 4.32, 78.72]], lookPath: [[-4.4, 2.4, 55.2]], duration: 8, fov: 48 },
                { path: [[34.56, 4.56, 104.96], [31.68, 3.96, 101.6]], lookPath: [[29.76, 2.88, 89.6]], duration: 7, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The perimeter holds. The North Korean army has bled itself white on the Naktong, and its supply lines now stretch back three hundred kilometres to the 38th parallel.', hold: 4 },
                { speaker: 'The Chronicle', text: 'In Tokyo, General Douglas MacArthur has a plan to cut them in half.', hold: 3.2 },
            ],
        },

        // ── ACT II: Incheon ───────────────────────────────────────────────
        'explore-incheon': {
            kind: 'explore',
            id: 'explore-incheon',
            environment: 'incheon-1950',
            prompt: "Survey Incheon from the fleet, then speak with MacArthur.",
            camera: { position: [0, 41, 262], target: [-44, 28, 204] },
            deeds: [
                {
                    id: 'lamp', at: [-46.2, 31, 246.1], verb: 'Signal the ships', hold: 1.8,
                    flag: 'signalled', name: 'Signalman',
                    reply: 'They have read it, sir. The whole line answers. Every ship knows where to be when the tide turns.',
                },
            ],
            murmurs: [
                { id: 'typhoon', kind: 'sailor', at: [-25.6, 30.08, 256.8], facing: -2.2, clip: 'look', tint: '#6f86ad', line: 'A typhoon last week, and now this. My mother thinks I am in Tokyo.' },
            ],
            hotspots: [
                {
                    id: 'tides',
                    position: [4, 1.3, -49],
                    glasses: true,
                    closeUp: { path: [[-24, 35, 238]], lookPath: [[4, 1.8, -50]], duration: 1, fov: 13 },
                    label: 'The Mudflats',
                    icon: '🌊',
                    title: 'Ten-Metre Tides',
                    description: 'The tides at Incheon rise and fall by up to ten metres. At low tide the harbour becomes kilometres of mud. The landing craft can only come in for about three hours, twice a day, and the right tides come only a few days each month.',
                },
                {
                    id: 'wolmido',
                    position: [-90, 11.5, -18],
                    glasses: true,
                    closeUp: { path: [[-46.3, 32.8, 240.4]], lookPath: [[-91, 7, -18]], duration: 1, fov: 13 },
                    label: 'Wolmido',
                    icon: '🏝',
                    title: 'Moon Tip Island',
                    description: 'A fortified island guarding the harbour. It has to be taken on the morning tide, and then the Marines on it must hold alone for twelve hours until the evening tide brings the main landing.',
                },
                {
                    id: 'sea-wall',
                    position: [34, 5.7, -70],
                    glasses: true,
                    closeUp: { path: [[-12.6, 33.4, 235.4]], lookPath: [[24, 6.4, -71]], duration: 1, fov: 10 },
                    label: 'The Sea Wall',
                    icon: '🪜',
                    title: 'Ladders, Not Beaches',
                    description: 'There is no beach, only stone sea walls. The Marines will have to climb them on wooden ladders, straight into a city.',
                },
                {
                    id: 'fleet',
                    position: [65, 10, 154],
                    glasses: true,
                    closeUp: { path: [[-19, 33.4, 256]], lookPath: [[118, 7, 256]], duration: 1, fov: 34 },
                    label: 'The Fleet',
                    icon: '🚢',
                    title: 'Operation Chromite',
                    description: 'More than two hundred ships and seventy thousand men, including Korean Marines. One navy planner said: "We drew up a list of every natural and geographic handicap, and Inchon had \'em all."',
                },
                {
                    id: 'macarthur', person: 'macarthur',
                    position: [-82.1, 6.1, 167.6],
                    closeUp: { path: [[-31, 34.6, 233]], lookPath: [[-34.5, 32.5, 240]], duration: 1 },
                    label: 'MacArthur',
                    icon: '⭐',
                    title: 'The American Caesar',
                    description: 'Seventy years old, the hero of the Pacific war and the ruler of occupied Japan. The navy and the Joint Chiefs think his plan is far too risky. MacArthur says the enemy will think so too.',
                    advancesTo: 'incheon-choice',
                },
            ],
        },

        'incheon-choice': {
            kind: 'choice',
            id: 'incheon-choice',
            environment: 'incheon-1950',
            title: "Where should the UN strike?",
            prompt: "The Navy doubts it can land at Incheon. MacArthur wants to surprise the North Korean army behind its lines.",
            camera: { position: [-29.6, 34.1, 250.2], target: [-36.2, 32.3, 238.5] },
            options: [
                {
                    id: 'inchon', historical: true,
                    label: 'Land at Incheon',
                    icon: '⚓',
                    description: 'Strike deep behind the enemy, retake Seoul and cut every North Korean supply line at once.',
                    effects: { strength: 6, chaos: 4 },
                    flags: ['inchon'],
                    next: 'landing',
                },
                {
                    id: 'breakout',
                    label: 'Break Out from Pusan',
                    icon: '🧭',
                    description: "Send reinforcements to Pusan and push north from the perimeter.",
                    effects: { diplomacy: 2, strength: 2 },
                    flags: ['breakout'],
                    next: 'slow-march',
                },
            ],
        },

        'slow-march': {
            kind: 'cinematic',
            id: 'slow-march',
            environment: 'busan-1950',
            next: 'bridge-wall',
            shots: [
                { path: [[-9.32, 5.76, -24.96], [-4.52, 4.32, -29.28]], lookPath: [[-4.04, 2.4, -53.76]], duration: 8, fov: 48 },
                { path: [[36.56, 6.48, 58.72], [31.76, 4.8, 54.4]], lookPath: [[25.04, 1.92, 35.2]], duration: 8, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The breakout from Pusan costs three months and tens of thousands of lives. The North Korean army falls back in good order, valley by valley, and reaches the 38th parallel intact.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'The line settles almost where it began. The fighting goes on for two more years, from trenches and bunkers on the hills.', hold: 3.8 },
            ],
        },

        landing: {
            kind: 'cinematic',
            id: 'landing',
            environment: 'incheon-1950',
            next: 'yalu-choice',
            shots: [
                { path: [[8, 7, -28], [9, 5.7, -45.3], [4, 5.7, -56]], lookPath: [[1.2, 3.1, -68.7], [4.1, 3.9, -68.9], [5.4, 4.5, -70.3]], duration: 13, fov: 51 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Incheon, 15 September 1950. Wolmido falls in forty-five minutes on the morning tide. In the evening the Marines climb the sea walls into the city with ladders, and the enemy is taken completely by surprise.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Seoul is retaken on 28 September. Cut off, the North Korean army collapses, and the UN forces cross the 38th parallel. Pyongyang falls on 19 October.', hold: 4.2 },
            ],
        },

        // ── ACT III: To the Yalu ──────────────────────────────────────────
        'yalu-choice': {
            kind: 'choice',
            id: 'yalu-choice',
            environment: 'chosin-1950',
            title: "How far north should the UN go?",
            prompt: "China warns it will intervene if UN troops near its border. MacArthur is convinced it will stay out.",
            camera: { position: [1.3, 7.2, 48.4], target: [0.15, 5.2, 24.5] },
            options: [
                {
                    id: 'halt',
                    label: "Halt at the Pyongyang–Wonsan Line",
                    icon: '✋',
                    description: "Dig in across the peninsula and keep a buffer between UN troops and China.",
                    effects: { diplomacy: 6, strength: -2 },
                    flags: ['halt-neck'],
                    next: 'narrow-neck',
                },
                {
                    id: 'attack', historical: true,
                    label: "Advance to the Yalu",
                    icon: '🎄',
                    description: "Push to the Chinese border and try to end the war before winter.",
                    effects: { strength: 4, chaos: 8 },
                    flags: ['to-the-yalu'],
                    next: 'china-enters',
                },
            ],
        },

        'narrow-neck': {
            kind: 'cinematic',
            id: 'narrow-neck',
            environment: 'chosin-1950',
            next: 'ending',
            shots: [
                { path: [[1.7, 6.8, 44.7], [2.7, 6.5, 39.3]], lookPath: [[0.1, 4.43, 23.7], [2, 4.26, 24.4]], duration: 10, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The UN armies dig in from Pyongyang to Wonsan. In Beijing, Mao has already ordered his troops across the Yalu, but with no Americans near the border, the Politburo argues and the attack is called off.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Kim Il-sung keeps only a mountain strip along the Chinese border. The rest of Korea, nine-tenths of its people, is governed from Seoul.', hold: 4 },
            ],
        },

        'china-enters': {
            kind: 'cinematic',
            id: 'china-enters',
            environment: 'chosin-1950',
            next: 'chosin-battle',
            shots: [
                { path: [[13, 3.6, -30], [9, 3.4, -38]], lookPath: [[-6, 3.6, -66], [-8, 3.4, -64]], duration: 12, fov: 50 },
                { path: [[4.6, 5, -33], [2.6, 4.6, -37.4]], lookPath: [[-1, 4.2, -52], [-.4, 4, -47.4]], duration: 12, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'They were already there. Since 19 October, about two hundred thousand Chinese soldiers have crossed the Yalu at night, marching without lights and hiding in the forests by day. American air reconnaissance has seen almost nothing.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Their commander is Peng Dehuai, a veteran of the Long March. Mao calls them the "People\'s Volunteers", so that China is not officially at war with America.', hold: 4 },
                { speaker: 'The Chronicle', text: 'On the night of 27 November, in the coldest winter in living memory, they fall on the Marines around the Chosin Reservoir.', hold: 3.6 },
            ],
        },

        'chosin-battle': { kind: 'battle', id: 'chosin-battle', environment: 'chosin-1950', battle: chosin },

        christmas: {
            kind: 'cinematic',
            id: 'christmas',
            environment: 'chosin-1950',
            next: 'ending',
            shots: [
                { path: [[11, 11, -46], [8.1, 8.8, -60.7]], lookPath: [[2.5, 4.6, -80.1], [0.5, 6.1, -79.4]], duration: 11, fov: 51 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Chinese Ninth Army Group is shattered in the snow, with more of its men lost to frostbite than to bullets. Peng pulls his armies back across the Yalu to save what is left.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Moscow will not risk a world war for Kim Il-sung. By the spring of 1951, the UN flag flies on the Yalu, and Korea is united under the government in Seoul.', hold: 4 },
            ],
        },

        retreat: {
            kind: 'cinematic',
            id: 'retreat',
            environment: 'chosin-1950',
            next: 'hungnam-quay',
            shots: [
                { path: [[8, 9.6, 1], [6, 7.4, -6.2], [4.1, 7, -11]], lookPath: [[0, 3.2, -29], [0.3, 3.92, -34]], duration: 12, fov: 51 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The Marines fight their way out to the port of Hungnam. Navy ships carry away a hundred thousand soldiers and nearly a hundred thousand Korean refugees, the largest sea evacuation of the war.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Seoul falls again in January 1951. MacArthur says the war cannot be won without bombing China, and asks for atomic bombs.', hold: 4 },
            ],
        },

        'hungnam-quay': {
            kind: 'cinematic',
            id: 'hungnam-quay',
            environment: 'hungnam-1950',
            place: { title: 'The port of Hungnam', subtitle: '22 December 1950' },
            next: 'explore-hungnam',
            cast: [{ id: 'suni', position: [-7, 8.1, 106], facing: -2.7, pose: 'idle' }],
            shots: [
                { path: [[-36, 34, 132], [-26, 24, 98]], lookPath: [[30, 16, -10], [34, 18, -26]], duration: 11, fov: 54 },
                { path: [[2, 18, 46], [8, 16.6, 30]], lookPath: [[44, 30, 10], [54, 42, 14]], duration: 10, fov: 48 },
                { path: [[-24, 16.6, 92], [-19, 15.8, 97]], lookPath: [[-6.5, 14.6, 106], [-6.8, 14.8, 106]], duration: 10, fov: 36 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Hungnam, 22 December 1950. The army has blown up what it cannot take along. The people from the hills and from Hamhung have been standing on the quay for days, at minus twenty degrees.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'The last big ship is the Meredith Victory, a freighter from New York. She has a crew of forty-seven, cabins for twelve passengers, and three hundred tons of jet fuel in her hold.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'Min-su’s sister Sun-i is seventeen. She was at school in Hamhung when the war came. Half of a photograph is sewn into the lining of her coat. Now you are Sun-i.', hold: 4.8 },
            ],
        },

        'explore-hungnam': {
            kind: 'explore',
            id: 'explore-hungnam',
            environment: 'hungnam-1950',
            prompt: 'Find a way onto the ship. Somebody by the fires may need two free hands.',
            camera: { position: [-10, 40, 120], target: [20, 14, -10] },
            walk: { player: 'suni', start: [-9, 8.1, 112], facing: 2.9415999999999998, bounds: [-50, 46, -38, 120], blocks: [[-29.7, 67.5, 9], [10.8, 38.7, 8.6], [-39.6, -7.2, 9], [-41, 100, 8], [36, 86, 5.5], [-43, 28, 6], [20.7, 8.5, 2.4], [42.3, 7.2, 2.4], [-43, -38.7, 2.4], [44, -22, 2.6], [33.5, 24.3, 9.6], [49, -28, 4]] },
            deeds: [
                {
                    id: 'bundle', at: [-19.8, 8.1, 55.8], verb: 'Lift the bundle',
                    carry: { thing: 'bundle', to: [25.6, 8.1, 13.6], verb: 'Set it on the pallet' },
                    flag: 'carried-bundle', name: 'Old woman from Hamhung',
                    reply: 'It is only rice bowls. Eight of them. I counted wrong when I packed, we are seven now.',
                },
            ],
            murmurs: [
                { id: 'sailor', kind: 'sailor', at: [30, 8.1, -24], facing: -0.8, clip: 'wait', tint: '#46536a', line: 'Forty-seven of us. And we have not even got enough water for ourselves.' },
            ],
            hotspots: [
                {
                    id: 'quay-fire', position: [-29.7, 15, 67.5], label: 'The Family at the Fire', icon: '🔥',
                    title: 'Eleven Days on Foot',
                    description: '"We walked here from Changjin, behind the soldiers. When we stopped, they stopped. We left the ox, then the quilts, then the big pot. Grandmother said: not the children. So here we all are."',
                },
                {
                    id: 'quay-doctor', position: [20.7, 15.5, 8.5], label: 'Doctor Hyun', icon: '🩺',
                    title: '"They Will Be Killed"',
                    description: 'Doctor Hyun Bong-hak was born in this province and interprets for the American general. He has asked him the same question every day for a week. First the answer was no. Then it was: a few thousand. Today it was: whatever fits on the ships.',
                },
                {
                    id: 'quay-hoist', position: [33, 20, 24], label: 'The Cargo Pallet', icon: '🏗️',
                    title: 'Sixteen at a Time',
                    description: 'There are no stairs for so many. So the sailors lift them like freight, sixteen at a time, over the rail and down through the hatch. Nobody screams. They hold on to one another and look up.',
                },
                {
                    id: 'quay-gangway', position: [43, 16, -20], label: 'The Man in the Dark Coat', icon: '⚓',
                    title: 'The Captain Is Counting',
                    description: 'At the foot of the gangway stands the captain. He came down with his field glasses and saw the crowd to the end of the quay. Now a colonel is asking him, in English, how many. You know the word. He does not answer yet.',
                    advancesTo: 'larue-choice',
                },
            ],
        },

        'larue-choice': {
            kind: 'choice',
            id: 'larue-choice',
            environment: 'hungnam-1950',
            title: 'How many?',
            prompt: 'You are Captain Leonard LaRue. There is no doctor on board, no heating in the holds and hardly any food. The harbour is mined, and one spark is enough for the fuel.',
            cast: [{ id: 'larue', position: [35, 8.1, -12], facing: -0.7, pose: 'think' }],
            camera: { position: [16, 16.6, 3], target: [38, 14.4, -24] },
            options: [
                {
                    id: 'take-everybody', historical: true,
                    label: 'As Many as Can Stand', icon: '🤲',
                    description: 'Open all five holds. Leave the guns and the crates on the quay. Take people until there is no floor left, and then the deck.',
                    effects: { diplomacy: 4, freedom: 4 },
                    flags: ['took-everybody'],
                    next: 'meredith',
                },
                {
                    id: 'take-some',
                    label: 'Two Hundred, on Deck', icon: '📋',
                    description: 'You answer for this ship and forty-seven men. Take the women with small children, keep the fuel away from the fires, and sail before dark.',
                    effects: { strength: 2, freedom: -3 },
                    flags: ['took-some'],
                    next: 'left-on-quay',
                },
            ],
        },

        meredith: {
            kind: 'cinematic',
            id: 'meredith',
            environment: 'hungnam-1950',
            next: 'nuke-choice',
            shots: [
                { path: [[322, 74, 64], [312, 64, 44]], lookPath: [[256, 32, -50], [256, 32, -70]], duration: 11, fov: 50 },
                { path: [[290, 46, 14], [282, 44, 2]], lookPath: [[120, 32, -50], [70, 32, -70]], duration: 11, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'It takes all night and half the morning. When the hatches close, there are fourteen thousand people on a ship built for twelve passengers. They stand shoulder to shoulder in the dark, on five decks.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'Behind them the harbour goes up. Three days later the ship reaches the island of Geoje. It is Christmas. Nobody has died on board, and five children have been born.', hold: 5 },
            ],
        },

        'left-on-quay': {
            kind: 'cinematic',
            id: 'left-on-quay',
            environment: 'hungnam-1950',
            next: 'nuke-choice',
            shots: [
                { path: [[-22, 19, 64], [-14, 17.6, 52]], lookPath: [[120, 22, -30], [190, 22, -40]], duration: 12, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The ship sails at dusk with two hundred and four people on deck. Those who stay behind do not shout. They watch her until she is a small light, and then they look at the hills.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'Sun-i gets away on the last landing craft, sitting on a heap of coal between two sailors. She never says a word about the others. In 1983 she still wakes up when a ship’s horn sounds at night.', hold: 5 },
            ],
        },

        'nuke-choice': {
            kind: 'choice',
            id: 'nuke-choice',
            environment: 'washington-1950',
            title: "Truman’s decision",
            prompt: "MacArthur wants to strike China and has publicly challenged the president’s orders.",
            camera: { position: [6.4, 9.8, 13], target: [-0.8, 7.4, -15] },
            options: [
                {
                    id: 'nukes',
                    label: "Authorize Atomic Strikes",
                    icon: '☢️',
                    description: "Authorize atomic strikes in Manchuria and risk drawing the Soviet Union into the war.",
                    effects: { strength: 6, chaos: 20, diplomacy: -12 },
                    flags: ['nukes'],
                    next: 'atomic',
                },
                {
                    id: 'fire-macarthur', historical: true,
                    label: "Relieve MacArthur",
                    icon: '📝',
                    description: "Replace the general, keep the fighting within Korea and pursue an armistice.",
                    effects: { diplomacy: 6, freedom: 3 },
                    flags: ['fire-macarthur'],
                    next: 'macarthur-fired',
                },
            ],
        },

        atomic: {
            kind: 'cinematic',
            id: 'atomic',
            environment: 'washington-1950',
            next: 'ending',
            shots: [
                { path: [[13, 13.4, 20], [8, 12, 14]], lookPath: [[-1, 5, -5], [0, 6.4, -12]], duration: 10, fov: 50 },
                { path: [[-2, 9.4, 7], [0, 9.6, 1.6]], lookPath: [[0, 10.4, -22], [0, 10.6, -22]], duration: 10, fov: 48 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The first atomic bombs since Nagasaki fall on Manchuria in the spring of 1951. Stalin has had the bomb since 1949, and he is bound by treaty to defend China.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'Soviet bombers strike back at American bases in Japan and South Korea. Britain and France warn that they will leave the war, and the alliance that won in 1945 starts to break apart.', hold: 4.2 },
            ],
        },

        'macarthur-fired': {
            kind: 'cinematic',
            id: 'macarthur-fired',
            environment: 'washington-1950',
            next: 'bridge-wall',
            shots: [
                { path: [[-7.6, 8.8, 3], [-4.4, 8.3, -2.4]], lookPath: [[-1, 6.6, -15], [-1.6, 6.9, -16]], duration: 9, fov: 44 },
                { path: [[11, 15, 28], [4.4, 12, 9]], lookPath: [[0, 9.6, -20], [0, 10, -22.6]], duration: 11, fov: 46 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: "On 11 April 1951, Truman relieves MacArthur of his command. The decision costs Truman public support, but it keeps the war within Korea.", hold: 4.4 },
                { speaker: 'The Chronicle', text: "MacArthur returns to a hero’s welcome and addresses Congress. He closes with a line from an old army song: “Old soldiers never die; they just fade away.”", hold: 3.8 },
            ],
        },

        'bridge-wall': {
            kind: 'cinematic',
            id: 'bridge-wall',
            environment: 'yeongdo-1951',
            place: { title: 'Pusan, below the Yeongdo bridge', subtitle: 'Summer 1951' },
            next: 'explore-bridge',
            cast: [{ id: 'minsu-young', position: [37, 8.1, 12], facing: 1.7, pose: 'idle' }],
            shots: [
                { path: [[-44, 32, 70], [-30, 24, 48]], lookPath: [[44, 26, -80], [60, 34, -90]], duration: 11, fov: 52 },
                { path: [[20, 17.4, 40], [24, 16.4, 20]], lookPath: [[44, 15, 6], [44, 15, -12]], duration: 10, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Pusan, summer 1951. The town has room for three hundred thousand people. A million live here now, in huts of crates and flattened tins, all the way up the hills.', hold: 4.8 },
                { speaker: 'The Chronicle', text: 'Everybody who fled had agreed on the same place: if we lose each other, we meet at the bridge. So the wall below the bridge has become the longest letter in Korea. Min-su reads it on his round, every day.', hold: 5 },
            ],
        },

        'explore-bridge': {
            kind: 'explore',
            id: 'explore-bridge',
            environment: 'yeongdo-1951',
            prompt: 'Write a note to Sun-i and pin it to the wall. There is a boy by the bridge whom nobody has fetched.',
            camera: { position: [-8, 34, 72], target: [24, 12, -30] },
            walk: { player: 'minsu-young', start: [-24, 8.1, 62], facing: 2.7416, bounds: [-64, 39.4, -45, 78], blocks: [[37.5, 41.4, 6.6], [37.5, 55.8, 6.6], [-56.7, 65.7, 7], [11.7, 74.7, 7], [15.4, 28.4, 3.6], [31, -18.5, 2.4], [39.4, -40.5, 2.2], [38.5, -34, 2.2], [39.6, -23.4, 2.2], [38, -11.7, 2.4], [39.4, -7.6, 2.2], [39, 5.4, 2.2], [39.4, 28.8, 2.2], [39, 67.5, 2.2], [37.6, 73, 2.2]] },
            deeds: [
                {
                    id: 'note', at: [15.3, 11.0, 27.9], verb: 'Write a note', hold: 1.8,
                    carry: { thing: 'telegram', to: [39.2, 8.1, 18], verb: 'Pin it up', hold: 1 },
                    flag: 'pinned-a-note', name: 'Woman beside you',
                    reply: 'Higher. The children take the low ones to draw on.',
                },
            ],
            murmurs: [
                { id: 'fish', kind: 'korea-woman', at: [-52, 8.1, -20], facing: 1.2, clip: 'talk', tint: '#8f8a7d', line: 'Mackerel! Caught this morning! Have you seen a man with a scar here?' },
            ],
            hotspots: [
                {
                    id: 'bridge-teller', position: [35, 13.5, 41], label: 'The Fortune Teller', icon: '🔮',
                    title: 'He Is Alive',
                    description: '"For your sister? Give me the year and the hour. She is alive, and near the water." He says it to everybody. In half a year nobody has asked for the money back.',
                },
                {
                    id: 'bridge-lift', position: [4, 14, -44], label: 'The Lifting Bridge', icon: '🌉',
                    title: 'Twice a Day',
                    description: 'Twice a day the bridge rises for the ships, and the trams wait. For a quarter of an hour nobody can go anywhere. It is the best time to look into faces.',
                },
                {
                    id: 'bridge-market', person: true, position: [-62, 14, 6], label: 'The Market', icon: '🥫',
                    title: 'Everything Is for Sale',
                    description: 'Army soup, army blankets, one shoe, a wedding ring, a violin without strings. "That violin came all the way from Pyongyang," says the woman. "On my back. I cannot play it."',
                },
                {
                    id: 'bridge-boy', position: [31, 13.5, -18.5], label: 'The Boy by the Post', icon: '🧒',
                    title: 'He Knows Two Things',
                    description: 'He is six or seven and has been here since January. He knows that he must not leave the bridge, because his mother told him so. And he knows that his left hand was burnt by a kettle. He does not know the name of his village.',
                    advancesTo: 'boy-choice',
                },
            ],
        },

        'boy-choice': {
            kind: 'choice',
            id: 'boy-choice',
            environment: 'yeongdo-1951',
            title: 'The boy at the bridge',
            prompt: 'In Daegu there is a children’s home with a stove and a school, and a mail truck leaves at noon. But his mother told him to wait here.',
            cast: [{ id: 'minsu-young', position: [24, 8.1, -14.4], facing: 2.1, pose: 'think' }],
            camera: { position: [22, 15, -1], target: [31.4, 12, -20] },
            options: [
                {
                    id: 'boy-to-daegu',
                    label: 'Take Him to Daegu', icon: '🚚',
                    description: 'Another winter by the water and nobody will need to look for him. Pin a second note to the wall: where he is, and what happened to his left hand.',
                    effects: { diplomacy: 2, freedom: 1 },
                    flags: ['boy-to-daegu'],
                    next: 'armistice',
                },
                {
                    id: 'boy-at-wall',
                    label: 'Let Him Wait', icon: '🪧',
                    description: 'A mother’s word is an address. Find him a bed with the woman from the fish stall, hang a sign round his neck, and look in on him every day.',
                    effects: { freedom: 2 },
                    flags: ['boy-at-wall'],
                    next: 'armistice',
                },
            ],
        },

        armistice: {
            kind: 'cinematic',
            id: 'armistice',
            environment: 'panmunjom-1953',
            next: 'reunion-intro',
            shots: [
                { path: [[6, 13, 44], [4, 8.2, 23]], lookPath: [[0, 5.9, -17], [0, 4.4, -18]], duration: 6, fov: 50 },
                { path: [[3.4, 9, 4], [1.6, 7, -4.6]], lookPath: [[0, 4.3, -17]], duration: 7, fov: 50 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Panmunjom, 27 July 1953. After two years of talks, the armistice is signed in a hall built for the occasion. Kim Il-sung and Peng Dehuai countersign it later. Syngman Rhee refuses to sign at all.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'The new line runs close to the old 38th parallel. No peace treaty is ever signed, and the two Koreas are still technically at war.', hold: 4 },
            ],
        },

        // ── ACT V: Yeouido, the summer of 1983 ────────────────────────────
        'reunion-intro': {
            kind: 'cinematic',
            id: 'reunion-intro',
            environment: 'seoul-1983',
            place: { title: 'Yeouido, Seoul', subtitle: 'Summer 1983' },
            next: 'explore-yeouido',
            cast: [{ id: 'minsu', position: [-25, 0, 32], facing: 0.55, pose: 'think' }],
            shots: [
                { path: [[56, 32, 66], [36, 22, 46]], lookPath: [[-6, 9, -56], [-4, 11, -70]], duration: 10, fov: 54 },
                { path: [[3, 9.4, -16], [0, 8.8, -46]], lookPath: [[0, 13, -84], [-1, 11, -120]], duration: 10, fov: 52 },
                { path: [[-80, 7.8, -60], [-58, 7.6, -61]], lookPath: [[-54, 6.6, -81], [-36, 6.6, -81]], duration: 10, fov: 48 },
                { path: [[-14.6, 9, 48], [-17.4, 8.4, 43.6]], lookPath: [[-24.6, 6.9, 32], [-24.8, 7.1, 32]], duration: 9, fov: 40 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Thirty years pass, and nobody crosses the line. In every town of the South there are people who do not know whether a brother, a daughter or a mother is still alive.', hold: 4.2 },
                { speaker: 'The Chronicle', text: 'On 30 June 1983 the broadcaster KBS opens its studio to them for one evening. The programme is planned to last ninety-five minutes. It will go on for 453 hours.', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'People come from all over the country with sheets of paper. The walls around the building fill up, then the trees, and then the ground.', hold: 4 },
                { speaker: 'The Chronicle', text: 'You are Min-su, the postman, and your hair is grey. Your father\'s last letter came from the north with half of a photograph. Your sister Sun-i kept the other half.', hold: 4.2 },
            ],
        },

        'explore-yeouido': {
            kind: 'explore',
            id: 'explore-yeouido',
            environment: 'seoul-1983',
            prompt: 'Write your poster and find a place for it. Then go to the studio doors, where your number will be called.',
            camera: { position: [10, 30, 62], target: [0, 8, -50] },
            walk: { player: 'minsu', start: [-14, 0, 38], facing: Math.PI, bounds: [-90, 90, -77.4, 58], blocks: SQUARE },
            deeds: [{
                id: 'poster', at: [-25.8, 3.52, 24.9], verb: 'Write', hold: 2.2,
                carry: { thing: 'poster', to: [-42.3, 0, -76.6], verb: 'Put up', hold: 1.2 },
                flag: 'poster-up', name: 'Woman at the wall',
                reply: 'I read them all, one after another, until I find mine. From today I will look for yours as well.',
            }],
            hotspots: [
                {
                    id: 'wall', position: [-60, 6, -76], label: 'The Wall of Posters', icon: '📜',
                    title: 'A Hundred Thousand Names',
                    description: 'A name, a village, a scar above the eye. The station platform where one hand slipped out of another. More than a hundred thousand people will ask for help this summer, and over ten thousand families will find each other.',
                },
                {
                    id: 'grandmother', position: [14.9, 6, -60.3], label: 'The Old Woman', icon: '🪧', speaker: 'grandmother',
                    title: 'Four Days',
                    description: 'I have been here for four days. My boy was six when I lost him in the crowd, on the road south. He had a burn on his left hand. He must be thirty-nine now. Would I know his face?',
                },
                {
                    id: 'sets', position: [62, 6, 37], label: 'The Television Sets', icon: '📺',
                    title: 'Two Halves of One Screen',
                    description: '"Was there a persimmon tree behind our house?" "There was. You fell out of it." One of them stands in Seoul, the other in Busan. All over the square people are weeping for somebody they have never met.',
                },
                {
                    id: 'desk', position: [16.2, 6, -75.2], label: 'The Woman with the List', icon: '☎️', speaker: 'usher',
                    title: 'The Telephones',
                    description: 'We thought it would be one evening. Now the telephones ring all night, and nobody wants to go home. You are the postman, sir? Do you have anything with you that your sister would know?',
                },
                {
                    id: 'studio', position: [0, 6, -77], label: 'The Studio Doors', icon: '🎙️',
                    title: 'Your Number',
                    description: 'Your number is called. A woman has rung the studio in Busan. She says that she has half of a photograph. At the door you look round, and the old woman is still standing there with her sign.',
                    advancesTo: 'reunion-choice',
                },
            ],
        },

        'reunion-choice': {
            kind: 'choice',
            id: 'reunion-choice',
            environment: 'seoul-1983',
            title: 'The last place tonight',
            prompt: 'There is one place left on the air tonight, and it is yours. The old woman behind you has waited for four days, and nobody has called her number.',
            cast: [{ id: 'minsu', position: [-2, 0, -70], facing: 2.6, pose: 'think' }],
            camera: { position: [6.6, 10.4, -45], target: [-1.6, 9.4, -92] },
            options: [
                {
                    id: 'on-air',
                    label: 'Go on the Air',
                    icon: '📷',
                    description: 'Hold up your half of the photograph in front of the camera. You have waited for thirty-three years. The line to Busan is open now, and it may not be open tomorrow.',
                    effects: { freedom: 3 },
                    flags: ['on-air'],
                    next: 'reunited',
                },
                {
                    id: 'give-place',
                    label: 'Give Her Your Place',
                    icon: '🪑',
                    description: 'She is close to eighty, and she has only the sign in her hands. You have a poster on the wall and good legs. Ask the usher to write her name over yours.',
                    effects: { diplomacy: 3 },
                    flags: ['gave-place'],
                    next: 'given',
                },
            ],
        },

        reunited: {
            kind: 'cinematic',
            id: 'reunited',
            environment: 'seoul-1983',
            next: 'letter',
            cast: [{ id: 'minsu', position: [-8.8, 2.55, -121], facing: 0.1, pose: 'idle' }],
            shots: [
                { path: [[4, 10.4, -102], [11, 11.4, -112]], lookPath: [[20.7, 12.4, -133], [20.7, 12.8, -133]], duration: 10, fov: 42 },
                { path: [[-1, 10.4, -103], [-5, 10, -108]], lookPath: [[-11, 8.8, -122], [-10.4, 9.2, -121.6]], duration: 10, fov: 42 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'On the left half of the screen stands Min-su. On the right, in Busan, a woman of fifty holds up a piece of a photograph. The two torn edges fit.', hold: 4.4 },
                { speaker: 'The Chronicle', text: '"What was the name of our dog?" she asks. That is how it goes all summer: a dog, a nickname, a well behind the house. After that nobody needs to ask any more.', hold: 4.6 },
            ],
        },

        letter: {
            kind: 'cinematic',
            id: 'letter',
            environment: 'seoul-1983',
            next: 'ending',
            cast: [{ id: 'minsu', position: [-24.7, 0, 19.1], facing: 1.55, pose: 'idle' }],
            shots: [
                { path: [[-12, 9.4, 34], [-15.4, 8.4, 29]], lookPath: [[-23, 6.4, 17.6], [-23.2, 6.8, 17.6]], duration: 12, fov: 42 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'Sun-i came south in the first winter of the war. Their father had stayed behind to look after the house. That night Min-su takes the letter out of his bag, and for the first time he does not read it alone.', hold: 5 },
            ],
        },

        given: {
            kind: 'cinematic',
            id: 'given',
            environment: 'seoul-1983',
            next: 'unclaimed',
            shots: [
                { path: [[-1, 10.4, -103], [-4.4, 9.8, -108]], lookPath: [[-11, 8.8, -122], [-10.6, 9, -121.6]], duration: 10, fov: 42 },
                { path: [[4, 10.4, -102], [10, 11.2, -110]], lookPath: [[20.7, 11.4, -128], [20.7, 12, -130]], duration: 10, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The old woman goes on the air in Min-su\'s place. She has one sentence for the whole country: "My son was six years old, and he had a burn on his left hand."', hold: 4.4 },
                { speaker: 'The Chronicle', text: 'Eleven minutes later a telephone rings. A bus driver in Daegu, thirty-nine years old, is looking at his left hand and cannot speak.', hold: 4.6 },
            ],
        },

        unclaimed: {
            kind: 'cinematic',
            id: 'unclaimed',
            environment: 'seoul-1983',
            next: 'ending',
            cast: [{ id: 'minsu', position: [-37.6, 0, -73.6], facing: -2.5, pose: 'idle' }],
            shots: [
                { path: [[-24, 9.2, -56], [-28, 8.6, -61]], lookPath: [[-41, 6.4, -80], [-41.4, 6.6, -80]], duration: 12, fov: 44 },
            ],
            narration: [
                { speaker: 'The Chronicle', text: 'The woman in Busan rang only once. When they call her back, nobody answers. Min-su\'s poster stays on the wall until the rain of November, and he goes on sorting the letters for the north.', hold: 5 },
            ],
        },

        ending: { kind: 'ending', id: 'ending' },
    },

    endings: [
        {
            id: 'neutral-korea',
            title: 'The Fortress of the East',
            subtitle: 'The trusteeship holds · one election · one Korea',
            icon: '🛡️',
            color: '#3B82F6',
            linkedTimelineId: 'neutral-korea',
            priority: 10,
            requiresFlags: ['one-ballot'],
            epilogue: [
                { text: 'A united Korea of thirty million people declares itself neutral, like Switzerland, and arms itself to the teeth so that no great power is tempted to invade.', hold: 4 },
                { text: 'There is no Korean War. Three million people who died in our history live out their lives, and ten million families are never separated by a border.', hold: 4 },
                { text: 'The politics are bitter and the coalition nearly breaks a dozen times. But Korea\'s quarrels are its own.', hold: 3.4 },
            ],
        },
        {
            id: 'red-korea',
            title: 'The Fall of Pusan',
            subtitle: 'The perimeter breaks · Korea is united under Kim Il-sung',
            icon: '⭐',
            color: '#B91C1C',
            linkedTimelineId: 'red-korea',
            priority: 10,
            requiresFlags: ['pusan:defeat'],
            epilogue: [
                { text: 'All of Korea becomes one closed state run by Kim Il-sung and, after him, his son. There is no Samsung, no K-pop and no Korean democracy.', hold: 4 },
                { text: 'Japan, with communist Korea a few hours across the strait, becomes America\'s armed fortress in Asia. The Cold War line in the Pacific runs through the Tsushima Strait.', hold: 4 },
            ],
        },
        {
            id: 'narrow-neck',
            title: "The Pyongyang–Wonsan Line",
            subtitle: "The UN holds at Pyongyang and Wonsan · a northern state survives",
            icon: '✋',
            color: '#0E7490',
            priority: 10,
            requiresFlags: ['halt-neck'],
            epilogue: [
                { text: 'The war ends in the winter of 1950 instead of 1953. Hundreds of thousands of Chinese, Korean and American soldiers who died in the battles that followed in our history go home.', hold: 4.2 },
                { text: 'A small, isolated North Korea survives in the mountains under Chinese protection. Pyongyang, Kaesong and most of the north are rebuilt as part of the Republic of Korea.', hold: 4 },
            ],
        },
        {
            id: 'blue-korea',
            title: 'Home by Christmas',
            subtitle: 'The Marines win at Chosin · Korea is united under Seoul',
            icon: '🎄',
            color: '#1E40AF',
            linkedTimelineId: 'blue-korea',
            priority: 10,
            requiresFlags: ['chosin:won'],
            epilogue: [
                { text: 'Rhee rules a united Korea with an iron hand, and Koreans will have to fight for their democracy in the streets, as they did in our history.', hold: 4 },
                { text: 'American troops stand on the Yalu, face to face with China. The Cold War in Asia has a new front line, a thousand kilometres further north.', hold: 4 },
            ],
        },
        {
            id: 'atomic-war',
            title: "War Beyond Korea",
            subtitle: "Atomic strikes in Manchuria bring the Soviet Union into the war",
            icon: '☢️',
            color: '#7F1D1D',
            priority: 10,
            requiresFlags: ['nukes'],
            epilogue: [
                { text: 'The fighting spreads from Korea to Manchuria and Japan before the great powers step back from the edge in 1952. Millions more are dead.', hold: 4 },
                { text: 'The taboo against using nuclear weapons, which in our history has held since 1945, is broken in the first decade of the atomic age.', hold: 4 },
            ],
        },
        {
            id: 'armistice', historical: true,
            title: 'The 38th Parallel',
            subtitle: "An armistice ends the fighting · the peninsula remains divided",
            icon: '🕊',
            color: '#047857',
            priority: 8,
            environment: 'seoul-1983',
            epilogue: [
                { text: 'About three million Koreans, Chinese, Americans and others have died, most of them civilians. Seoul changed hands four times.', hold: 4 },
                { text: 'The two Koreas go separate ways. The South, desperately poor in 1953, becomes one of the richest democracies in the world. The North becomes the most closed country on Earth, ruled by three generations of the Kim family.', hold: 4.4 },
                { text: 'The Demilitarized Zone, four kilometres wide, still divides the peninsula. Millions of families have never seen their relatives on the other side again.', hold: 4 },
            ],
        },
    ],
};
