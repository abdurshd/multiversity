/* What people wear when nobody chose a colour for them. The packed figures of a crowd are undyed, so without this they would stand about in white. */
const DYES: [kinds: string, colours: string[]][] = [
    ['m1', ['#6b6f50', '#5f6748', '#74704f']],
    ['brodie', ['#7d6f4c', '#74694a', '#86774f']],
    ['adrian', ['#8796a8', '#7c8ca0']],
    ['stahlhelm soldier-1914 pickelhaube officer-1914 staff-1914', ['#6b7265', '#626a62', '#70766c']],
    ['greatcoat-1917', ['#6f6650', '#665e4b', '#766c56']],
    ['pva', ['#8a7a54', '#7f714e']],
    ['officer general', ['#77714f', '#6c6849']],
    ['east-officer east-general', ['#7a7650', '#6d6a4a']],
    ['sailor police police-armed', ['#2f3c52', '#2b3546']],
    ['civilwar civilwar-rider civilwar-freed', ['#2f3f63', '#34456b']],
    ['guard-1825 officer-1825 officer-1825-bare', ['#2c4a3c', '#29443a']],
    ['musketeer grenadier guard-1793 hussar hessian', ['#2b3f72', '#32477a']],
    ['colonial-man colonial-man-2 colonial-gent colonial-worker colonial-free sansculotte sansculotte-2', ['#5c4a38', '#46628a', '#4e5a4a', '#7a5a44', '#54596a']],
    ['colonial-woman colonial-woman-2 colonial-woman-3 colonial-free-woman victorian-woman victorian-woman-2 victorian-woman-3', ['#6d4a48', '#4a5a72', '#5f6a4c', '#8a6a50', '#5a4a5e']],
    ['victorian-man victorian-man-2 victorian-gent victorian-elder victorian-clerk victorian-free wide-awake worker coat-man cap-man cap-worker elder-coat suit-elder suit-broad winter-man winter-man-2 fez-man fez-elder korea-man wuhan-man seoul-man-2', ['#4a4640', '#3d4450', '#5a4a3c', '#50524a', '#4a3e42']],
    ['coat-woman headscarf-woman tailored-woman skirt-woman cloche-woman blouse-woman winter-woman utility-woman scarf-woman dress-woman girl korea-woman wuhan-woman wuhan-woman-2 seoul-woman-2 seoul-mother', ['#6d4a48', '#4a5568', '#5c6248', '#7a5f66', '#6a5640']],
    ['timurid-man timurid-elder timurid-spear timurid-archer timurid-rider timurid-woman ming-spear ming-archer ming-rider horde-spear horde-rider janissary janissary-archer sipahi', ['#8a4a34', '#3f6470', '#a07a3c', '#5c6a44', '#6a4358']],
];
const WARDROBE = new Map(DYES.flatMap(([kinds, colours]) => kinds.split(' ').map(kind => [kind, colours] as const)));

/** `seed` tells neighbours apart. */
export function clothOf(kind: string, seed: number) {
    const colours = WARDROBE.get(kind) ?? WARDROBE.get(kind.replace(/(-[bc])?(-mask)?$/, ''));
    return colours ? colours[Math.floor(seed) % colours.length] : '#ffffff';
}
