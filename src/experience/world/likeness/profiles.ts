import type { CharacterDef } from '../../types';

export type HairForm = 'bald' | 'receding' | 'crop' | 'part' | 'wave' | 'queue' | 'wig' | 'pouf' | 'long' | 'mane' | 'center' | 'covered';
export type BeardForm = 'chinstrap' | 'box' | 'point' | 'long' | 'goatee' | 'whiskers';
export type MoustacheForm = 'pencil' | 'chevron' | 'handlebar' | 'walrus';
export type HeadwearForm = 'timurid-helm' | 'timurid-cap' | 'turban' | 'bicorne' | 'tricorne' | 'field-cap';
type GlassesForm = 'round' | 'oval' | 'square' | 'pince-nez';

/** Proportions are relative to the base sculpt. Expression controls the height of the mouth corners. */
interface Anatomy {
    width: number;
    height: number;
    jaw: number;
    chin: number;
    cheek: number;
    brow: number;
    nose: number;
    noseWidth: number;
    noseLength: number;
    eyeGap: number;
    lid: number;
    mouth: number;
    expression: number;
}

interface Study {
    tone?: string;
    face?: Partial<Anatomy>;
    hair: readonly [HairForm, string];
    eyes?: string;
    age?: number;
    beard?: readonly [BeardForm, string];
    moustache?: readonly [MoustacheForm, string];
    glasses?: GlassesForm;
    headwear?: HeadwearForm;
    headwearColor?: string;
    hat?: 'bare';
    detail?: 'birthmark' | 'pipe' | 'cigar' | 'rouge' | 'weathered' | 'scar';
}

const BASE_FACE: Anatomy = {
    width: 1, height: 1, jaw: 1, chin: 1, cheek: 1, brow: 1,
    nose: 1, noseWidth: 1, noseLength: 1, eyeGap: 1, lid: 1,
    mouth: 1, expression: 0,
};

const ASH = '#a69e90';
const POWDER = '#d2c9b8';
const BLACK = '#292320';
const DARK = '#4a3329';
const STEEL = '#819398';

const churchill: Study = {
    face: { width: 1.18, height: .95, jaw: 1.18, cheek: 1.45, brow: 1.25, nose: .84, noseWidth: 1.18, lid: .7, mouth: .86, expression: -.23 },
    hair: ['receding', '#b3a392'], eyes: '#7d9aa4', age: .85, detail: 'cigar',
};
const truman: Study = {
    face: { width: .96, height: 1.02, cheek: .82, jaw: 1.06, nose: 1.05, noseWidth: .83, lid: .8, expression: .14 },
    hair: ['part', '#a19783'], eyes: STEEL, age: .77, glasses: 'round', hat: 'bare',
};
const stalin: Study = {
    face: { width: 1.07, cheek: 1.2, jaw: 1.12, brow: 1.34, noseWidth: 1.15, lid: .82 },
    hair: ['wave', '#302b27'], age: .47, moustache: ['walrus', '#332e29'],
};
const gorbachev: Study = {
    face: { width: 1.12, height: .98, cheek: .94, noseWidth: 1.12, noseLength: 1.13, chin: .91, lid: .78, expression: -.1 },
    hair: ['bald', '#918781'], age: .71, detail: 'birthmark', hat: 'bare',
};

// The portrait sampler in public/images/chapters/face-skin-tones.json supplies
// the base palette. A few crops (sepia, grayscale or hard shadow) need a
// warmer or lighter albedo to match skin under neutral light.
const portraits: Record<string, Study & { tone: string }> = {
    'timur-legacy/emir-timur': {
        tone: '#956044',
        face: { width: 1.09, height: 1.06, jaw: 1.12, cheek: 1.45, brow: 1.55, nose: 1.3, noseWidth: 1.11, eyeGap: 1.06, lid: .69, expression: -.19 },
        hair: ['covered', '#514436'], eyes: '#493426', age: 1, beard: ['long', '#8a7b66'],
        moustache: ['chevron', '#86765f'], headwear: 'timurid-helm', detail: 'weathered',
    },
    'timur-legacy/shahrukh': {
        tone: '#bc8351',
        face: { width: .95, height: 1.1, cheek: .91, jaw: .88, brow: 1.12, nose: 1.12, noseLength: 1.19, lid: .88 },
        hair: ['covered', '#555049'], age: .73, beard: ['point', '#948977'],
        moustache: ['chevron', '#756a5a'], headwear: 'timurid-cap', headwearColor: '#454c4e',
    },
    'timur-legacy/ulugh-beg': {
        tone: '#a96a44',
        face: { width: .94, height: 1.06, jaw: .92, cheek: 1.18, brow: 1.22, nose: 1.2, noseWidth: .91, noseLength: 1.12, lid: .79 },
        hair: ['covered', '#342720'], age: .22, beard: ['point', '#3f3028'],
        moustache: ['chevron', '#392920'], headwear: 'turban', headwearColor: '#62574a',
    },
    'us-independence/george-washington': {
        tone: '#d28f6b',
        face: { width: .98, height: 1.1, jaw: 1.17, chin: 1.29, cheek: .95, nose: 1.23, noseLength: 1.14, lid: .78, mouth: .99, expression: -.08 },
        hair: ['wig', POWDER], eyes: '#729196', age: .63, headwear: 'tricorne',
    },
    'us-independence/benjamin-franklin': {
        tone: '#ca906e',
        face: { width: 1.08, height: 1.04, jaw: 1.09, chin: 1.14, cheek: 1.19, brow: 1.08, nose: 1.12, noseWidth: .92, lid: .83, expression: .13 },
        hair: ['long', '#8d8275'], eyes: '#787a67', age: .86, glasses: 'round',
    },
    'us-independence/thomas-jefferson': {
        tone: '#c67d60',
        face: { width: .93, height: 1.09, jaw: .9, chin: 1.19, cheek: 1.18, nose: 1.17, noseWidth: .89, lid: .8, mouth: 1.17 },
        hair: ['queue', '#945845'], eyes: '#8b8066', age: .54,
    },
    'us-independence/king-george-iii': {
        tone: '#ab6f4f',
        face: { width: 1.06, height: 1.03, jaw: 1.04, cheek: 1.26, brow: 1.17, nose: 1.1, noseWidth: 1.23, lid: .85, expression: -.15 },
        hair: ['wig', '#ada39a'], eyes: '#7a7261', age: .74, detail: 'rouge',
    },
    'french-revolution/louis-xvi': {
        tone: '#cb9776',
        face: { width: 1.06, height: 1.04, cheek: 1.25, jaw: 1.17, chin: 1.03, nose: 1.26, noseWidth: 1.16, noseLength: 1.18, expression: -.17 },
        hair: ['wig', '#c8bead'], eyes: '#677e79', age: .52,
    },
    'french-revolution/marie-antoinette': {
        tone: '#f1c1b0',
        face: { width: 1.02, height: 1.02, jaw: .91, chin: .94, cheek: 1.32, brow: .53, nose: .86, noseWidth: .82, mouth: .91, expression: .08 },
        hair: ['pouf', '#d9d5cc'], eyes: '#748b94', age: .11, detail: 'rouge',
    },
    'french-revolution/robespierre': {
        face: { width: .91, height: 1.09, jaw: .76, chin: .98, cheek: 1.24, brow: 1.33, nose: 1.14, noseWidth: .81, lid: .79, mouth: 1.02, expression: .12 },
        hair: ['wig', '#9a8c78'], eyes: '#545040', age: .56, tone: '#ae835f',
    },
    'french-revolution/jacques-danton': {
        tone: '#c6865d',
        face: { width: 1.13, height: 1.03, jaw: 1.16, cheek: 1.42, brow: 1.46, nose: .8, noseWidth: 1.28, lid: .82, mouth: 1.15, expression: -.14 },
        hair: ['wave', '#68513b'], eyes: '#675147', age: .53, detail: 'scar',
    },
    'french-revolution/napoleon-bonaparte': {
        tone: '#d29c74',
        face: { width: .98, height: 1.09, jaw: 1.02, chin: 1.16, cheek: 1.17, brow: 1.29, nose: 1.35, noseWidth: .82, lid: .8, mouth: .92, expression: -.16 },
        hair: ['part', '#34271f'], eyes: STEEL, age: .37, headwear: 'bicorne',
    },
    'lincoln-era/abraham-lincoln': {
        tone: '#cf9162',
        face: { width: .88, height: 1.18, jaw: .98, chin: 1.24, cheek: 1.45, brow: 1.52, nose: 1.27, noseLength: 1.14, lid: .77, mouth: 1.09, expression: -.12 },
        hair: ['part', '#3c3028'], eyes: '#6e7876', age: .87, beard: ['chinstrap', '#40362e'],
    },
    'lincoln-era/frederick-douglass': {
        tone: '#7b4b33',
        face: { width: 1.05, height: 1.05, jaw: 1.17, cheek: 1.22, brow: 1.34, noseWidth: 1.31, noseLength: .94, mouth: 1.08, expression: -.12 },
        hair: ['mane', '#b3a89a'], eyes: '#4c3628', age: .69, beard: ['box', '#aca297'], moustache: ['chevron', '#b6aca0'],
    },
    'lincoln-era/ulysses-s-grant': {
        tone: '#d9a27f',
        face: { width: .99, height: 1.04, jaw: 1.04, noseLength: 1.13, brow: 1.19, lid: .83, expression: -.11 },
        hair: ['part', '#76533c'], eyes: '#6a8c8c', age: .55, beard: ['box', '#76503a'], moustache: ['chevron', '#76503a'],
    },
    'lincoln-era/robert-e-lee': {
        tone: '#e2b596',
        face: { width: 1.01, height: 1.07, cheek: 1.14, chin: 1.13, nose: 1.19, noseWidth: .91, lid: .76, expression: -.05 },
        hair: ['wave', '#bcb6a9'], eyes: '#687e8c', age: .78, beard: ['box', '#c6bdad'], moustache: ['chevron', '#c6bdad'],
    },
    'world-war-1/archduke-franz-ferdinand': {
        tone: '#e2b08e',
        face: { width: 1.05, height: .99, cheek: 1.23, nose: 1.1, noseWidth: 1.13, brow: 1.21, lid: .81 },
        hair: ['crop', '#483329'], eyes: '#778994', age: .49, moustache: ['walrus', '#49342a'],
    },
    'world-war-1/kaiser-wilhelm-ii': {
        tone: '#e6b99a',
        face: { width: .94, height: 1.11, jaw: 1.06, cheek: 1.21, nose: 1.16, brow: 1.2, lid: .84, expression: .08 },
        hair: ['crop', '#6e5b47'], eyes: '#799197', age: .65, moustache: ['handlebar', '#6b5744'],
    },
    'world-war-1/woodrow-wilson': {
        tone: '#e8bfa2',
        face: { width: .9, height: 1.13, jaw: .99, chin: 1.31, nose: 1.09, noseWidth: .85, lid: .87, mouth: .91 },
        hair: ['part', '#a69c91'], eyes: '#758b91', age: .73, glasses: 'pince-nez',
    },
    'world-war-2/winston-churchill': { ...churchill, tone: '#efc3a6' },
    'world-war-2/franklin-d-roosevelt': {
        tone: '#e9c0a2',
        face: { width: .99, height: 1.06, cheek: 1.16, jaw: .96, chin: 1.1, nose: 1.19, noseWidth: .96, mouth: 1.23, expression: .32 },
        hair: ['part', '#817b72'], eyes: '#77929b', age: .67, glasses: 'pince-nez',
    },
    'world-war-2/dwight-d-eisenhower': {
        tone: '#ecbf9e',
        face: { width: 1.04, height: .99, jaw: 1.04, cheek: 1.24, brow: .9, nose: 1.01, mouth: 1.25, expression: .31 },
        hair: ['bald', '#a49b8e'], eyes: '#7a929d', age: .68,
    },
    'world-war-2/bernard-montgomery': {
        tone: '#e6b898',
        face: { width: .93, height: 1.1, jaw: .82, cheek: 1.15, brow: 1.04, nose: 1.3, noseWidth: .88, lid: .82, mouth: .88 },
        hair: ['crop', '#8a7c6b'], eyes: '#70878f', age: .68, moustache: ['pencil', '#8a7d70'],
    },
    'world-war-2/erwin-rommel': {
        tone: '#e4b494',
        face: { width: .98, height: 1.05, jaw: 1.1, cheek: 1.22, brow: 1.21, nose: 1.2, noseWidth: .9, lid: .79, expression: -.16 },
        hair: ['crop', '#77614e'], eyes: '#7a9299', age: .59,
    },
    'korea-destiny/syngman-rhee': {
        tone: '#b5804c',
        face: { width: 1.03, height: 1.05, jaw: .93, cheek: 1.28, brow: 1.08, nose: 1.13, noseWidth: 1.17, eyeGap: 1.08, lid: .6, expression: -.19 },
        hair: ['receding', '#aa9b88'], eyes: '#4b3827', age: .96, hat: 'bare', detail: 'weathered',
    },
    'korea-destiny/kim-il-sung': {
        tone: '#be8b51',
        face: { width: 1.15, height: 1.01, jaw: 1.14, cheek: 1.35, chin: 1.05, brow: 1.17, noseWidth: 1.21, eyeGap: 1.09, lid: .72, expression: -.08 },
        hair: ['part', '#302521'], eyes: '#483525', age: .31, hat: 'bare',
    },
    'korea-destiny/harry-s-truman': { ...truman, tone: '#ebbf9e' },
    'korea-destiny/douglas-macarthur': {
        tone: '#caa67c',
        face: { width: .97, height: 1.11, jaw: 1.09, chin: 1.18, cheek: 1.22, brow: 1.18, nose: 1.3, lid: .71, expression: -.16 },
        hair: ['crop', '#716354'], eyes: '#716c58', age: .85, headwear: 'field-cap', detail: 'pipe',
    },
    'korea-destiny/peng-dehuai': {
        tone: '#d8a882',
        face: { width: 1.08, height: .99, jaw: 1.13, cheek: 1.24, brow: 1.35, noseWidth: 1.25, lid: .69, mouth: 1.1, expression: -.12 },
        hair: ['crop', '#3c2c23'], eyes: '#4c3629', age: .65,
    },
    'lenin-revolution/vladimir-lenin': {
        tone: '#c69e83',
        face: { width: 1.03, height: 1.12, jaw: .89, cheek: 1.27, brow: 1.48, nose: 1.14, lid: .73, expression: -.04 },
        hair: ['bald', '#594b42'], eyes: '#77766a', age: .63, moustache: ['chevron', '#564237'],
        beard: ['goatee', '#5b4638'], hat: 'bare',
    },
    'lenin-revolution/joseph-stalin': { ...stalin, tone: '#a8947a' },
    'lenin-revolution/leon-trotsky': {
        tone: '#b6623c',
        face: { width: .92, height: 1.12, jaw: .82, cheek: 1.23, brow: 1.44, nose: 1.22, noseWidth: 1.09, lid: .85 },
        hair: ['wave', '#3f312b'], age: .59, glasses: 'round', beard: ['goatee', '#403029'], moustache: ['chevron', '#403029'],
    },
    'lenin-revolution/alexandra-kollontai': {
        tone: '#c2b29e',
        face: { width: 1.05, height: 1.03, jaw: .98, chin: 1.11, cheek: 1.27, brow: 1.06, nose: 1.12, lid: .82, expression: -.12 },
        hair: ['center', '#443831'], eyes: '#74766e', age: .49,
    },
    'russian-empire/alexander-ii': {
        tone: '#e7a16d',
        face: { width: .98, height: 1.07, jaw: 1.08, cheek: 1.22, nose: 1.24, lid: .87 },
        hair: ['receding', '#654f3e'], eyes: '#7293a0', age: .69, beard: ['whiskers', '#725342'], moustache: ['handlebar', '#725342'],
    },
    'russian-empire/catherine-the-great': {
        tone: '#eec5ac',
        face: { width: 1.13, height: .98, jaw: .96, cheek: 1.23, brow: .64, nose: .93, lid: .9, expression: .07 },
        hair: ['pouf', '#c6bbaa'], eyes: '#778b81', age: .38, detail: 'rouge',
    },
    'russian-empire/grigori-rasputin': {
        tone: '#c8b8a2',
        face: { width: .92, height: 1.15, jaw: .89, cheek: 1.35, brow: 1.47, nose: 1.21, noseWidth: 1.14, lid: .86 },
        hair: ['center', '#3d302a'], eyes: '#819197', age: .72, beard: ['long', '#524135'], moustache: ['walrus', '#4d3d32'],
    },
    'russian-empire/ivan-the-terrible': {
        tone: '#a96939',
        face: { width: .95, height: 1.1, jaw: .9, cheek: 1.25, brow: 1.53, nose: 1.33, noseWidth: .94, eyeGap: 1.08 },
        hair: ['covered', DARK], age: .81, beard: ['long', '#755e47'], moustache: ['chevron', '#674933'], headwear: 'timurid-cap',
    },
    'russian-empire/nicholas-ii': {
        tone: '#8d7a5f',
        face: { width: .98, height: 1.05, jaw: 1.06, cheek: 1.11, nose: 1.1, lid: .82 },
        hair: ['part', '#5b4836'], eyes: '#82979a', age: .52, beard: ['point', '#725840'], moustache: ['handlebar', '#725840'],
    },
    'russian-empire/peter-the-great': {
        tone: '#dd986c',
        face: { width: 1.02, height: 1.14, cheek: 1.29, brow: 1.23, nose: 1.28, noseWidth: 1.14, lid: 1.07, mouth: 1.08 },
        hair: ['long', '#403028'], age: .43, moustache: ['handlebar', '#402e27'],
    },
    'ussr-collapse/boris-yeltsin': {
        tone: '#bb6b60',
        face: { width: 1.15, height: 1.01, jaw: 1.08, cheek: 1.35, brow: 1.17, noseWidth: 1.25, lid: .65, expression: -.19 },
        hair: ['wave', '#ded5c4'], eyes: '#779398', age: .88, detail: 'weathered',
    },
    'ussr-collapse/erich-honecker': {
        tone: '#b68e7a',
        face: { width: 1.08, jaw: 1.25, chin: 1.15, brow: .82, noseWidth: .94, lid: .73, expression: -.08 },
        hair: ['receding', ASH], eyes: STEEL, age: .8, glasses: 'square',
    },
    'ussr-collapse/helmut-kohl': {
        tone: '#c68b65',
        face: { width: 1.19, height: .99, jaw: 1.17, cheek: 1.37, noseWidth: 1.12, lid: .76, expression: .07 },
        hair: ['receding', '#696253'], eyes: '#786e55', age: .75, glasses: 'square',
    },
    'ussr-collapse/lech-walesa': {
        tone: '#cf9073',
        face: { width: 1.12, height: .99, jaw: 1.1, cheek: 1.27, brow: 1.24, noseWidth: 1.18, lid: .82 },
        hair: ['part', '#45372d'], eyes: STEEL, age: .58, moustache: ['walrus', '#4f4035'],
    },
    'ussr-collapse/nicolae-ceausescu': {
        tone: '#dda684',
        face: { width: 1.04, height: 1.06, cheek: 1.25, brow: 1.13, nose: 1.24, noseWidth: 1.1, lid: .74, expression: .12 },
        hair: ['wave', '#65594c'], eyes: '#544536', age: .81,
    },
    'ussr-collapse/vaclav-havel': {
        tone: '#b07454',
        face: { width: .99, height: 1.05, jaw: .87, chin: .95, cheek: .85, brow: 1.39, nose: 1.11, lid: .72, expression: -.19 },
        hair: ['receding', '#76624f'], eyes: '#75888a', age: .75, moustache: ['pencil', '#826850'],
    },
    'cold-war/mikhail-gorbachev': { ...gorbachev, tone: '#d7a38e' },
    'cold-war/joseph-stalin': { tone: '#b98a62', ...stalin, age: .87, hair: ['wave', '#6b6455'], moustache: ['walrus', '#625847'] },
    'cold-war/harry-s-truman': { ...truman, tone: '#dcad8f' },
    'cold-war/winston-churchill': { tone: '#d4a287', ...churchill, age: .95, hat: 'bare' },
    'cold-war/fidel-castro': {
        tone: '#cda27d',
        face: { width: 1.04, height: 1.08, jaw: 1.04, cheek: 1.27, brow: 1.35, nose: 1.16, lid: .76 },
        hair: ['crop', BLACK], age: .49, beard: ['long', BLACK], moustache: ['chevron', BLACK], headwear: 'field-cap',
    },
    'cold-war/john-f-kennedy': {
        tone: '#b98269',
        face: { width: 1.07, height: 1.01, jaw: 1.15, cheek: 1.26, chin: 1.13, brow: .88, noseWidth: .88, lid: .91, mouth: 1.19, expression: .34 },
        hair: ['wave', '#6c4b36'], eyes: '#7598a1', age: .45,
    },
    'cold-war/nikita-khrushchev': {
        tone: '#cb8255',
        face: { width: 1.17, height: .96, jaw: 1.13, cheek: 1.41, nose: 1.22, noseWidth: 1.32, lid: .76, mouth: 1.22, expression: .34 },
        hair: ['bald', ASH], eyes: '#89999e', age: .89,
    },
    'cold-war/ronald-reagan': {
        tone: '#cc8268',
        face: { width: 1.07, height: 1.04, jaw: 1.19, cheek: 1.2, brow: 1.08, nose: 1.14, noseWidth: 1.15, lid: .78, mouth: 1.22, expression: .24 },
        hair: ['wave', '#3f302a'], eyes: '#6d8793', age: .75,
    },
    'hitler-rise/gustav-stresemann': {
        tone: '#b6a68e',
        face: { width: 1.15, height: .97, jaw: 1.07, cheek: 1.31, noseWidth: 1.12, lid: .82, expression: .08 },
        hair: ['bald', '#675952'], age: .67, moustache: ['pencil', '#726358'],
    },
    'hitler-rise/joseph-goebbels': {
        tone: '#afa08c',
        face: { width: .93, height: 1.14, jaw: .8, cheek: 1.38, brow: 1.49, nose: 1.21, noseWidth: .86, lid: .79, expression: .14 },
        hair: ['receding', BLACK], age: .6,
    },
    'hitler-rise/paul-von-hindenburg': {
        tone: '#a59683',
        face: { width: 1.17, height: 1.06, jaw: 1.07, cheek: 1.37, brow: 1.3, noseWidth: 1.27, lid: .68, expression: -.22 },
        hair: ['receding', ASH], age: .97, moustache: ['walrus', '#a09581'],
    },
    'ai-revolution/ada-lovelace': {
        tone: '#edbfa6',
        face: { width: .98, height: 1.09, jaw: .91, cheek: 1.18, brow: .71, nose: 1.13, noseWidth: .89, expression: .01 },
        hair: ['center', '#382a25'], eyes: '#758992', age: .15, detail: 'rouge',
    },
    'ai-revolution/alan-turing': {
        tone: '#c68765',
        face: { width: 1.03, height: 1.04, jaw: 1.02, cheek: 1.26, brow: 1.39, nose: 1.16, noseWidth: 1.14, lid: .88 },
        hair: ['part', '#403029'], eyes: STEEL, age: .35,
    },
    'ai-revolution/demis-hassabis': {
        tone: '#c28d71',
        face: { width: 1.06, height: 1.03, jaw: .95, cheek: 1.16, brow: 1.23, noseWidth: 1.06, lid: .87, expression: .11 },
        hair: ['part', BLACK], eyes: '#4f3c2d', age: .44, glasses: 'square',
    },
    'ai-revolution/elon-musk': {
        tone: '#a36e62',
        face: { width: 1.07, height: 1.04, jaw: 1.06, cheek: 1.27, brow: 1.03, nose: 1.1, lid: .79, expression: -.1 },
        hair: ['part', '#5d493b'], eyes: '#718b85', age: .57,
    },
    'ai-revolution/geoffrey-hinton': {
        tone: '#c98e71',
        face: { width: .93, height: 1.12, jaw: .95, cheek: .93, brow: 1.06, nose: 1.24, noseWidth: .91, lid: .74, expression: .04 },
        hair: ['receding', ASH], eyes: STEEL, age: .95, glasses: 'round',
    },
    'ai-revolution/sam-altman': {
        tone: '#dfa57f',
        face: { width: .93, height: 1.1, jaw: .87, cheek: 1.17, brow: 1.17, nose: 1.12, noseWidth: .92, mouth: 1.11, expression: -.07 },
        hair: ['wave', '#5d4231'], eyes: '#7a9695', age: .4,
    },
};

const unpictured: Record<string, Study> = {
    // Future Earth: invented characters
    okafor: {
        tone: '#7a4a32',
        face: { width: 1.02, height: 1.04, jaw: .92, chin: .96, cheek: 1.1, nose: 1.06, noseWidth: 1.16, mouth: 1.08, expression: .12 },
        hair: ['crop', '#1d1714'], eyes: '#3a2a1e', age: .5,
    },
    raskin: {
        tone: '#e2b49a',
        face: { width: 1.08, height: 1.02, jaw: 1.16, chin: 1.08, brow: 1.2, nose: 1.1, lid: .86, expression: -.16 },
        hair: ['crop', '#8a8580'], eyes: '#5a6a74', age: .62, moustache: ['chevron', '#8a8580'], detail: 'scar',
    },
    lin: {
        tone: '#e6c09e',
        face: { width: .96, height: 1.03, jaw: .9, chin: .94, cheek: 1.04, nose: .92, eyeGap: 1.04, lid: .9, expression: .06 },
        hair: ['center', '#1c1814'], eyes: '#2e2420', age: .38,
    },
    aura: {
        tone: '#cfe4f2',
        face: { width: .94, height: 1.06, jaw: .9, chin: .96, cheek: .96, nose: .9, lid: .92, expression: .1 },
        hair: ['bald', '#e8f4ff'], eyes: '#64c8ff', age: .1,
    },
    envoy: {
        tone: '#7f9fd0',
        face: { width: 1.12, height: 1.16, jaw: .82, chin: .88, cheek: .9, brow: 1.28, nose: .8, eyeGap: 1.18, lid: .78, mouth: .82 },
        hair: ['bald', '#5a6aa0'], eyes: '#e8d8ff', age: .2,
    },
    stauffenberg: {
        tone: '#d9a98a',
        face: { width: .96, height: 1.08, jaw: 1.02, chin: 1.05, cheek: .92, brow: 1.18, nose: 1.12, noseLength: 1.08, lid: .82, expression: -.08 },
        hair: ['part', '#3b2d22'], eyes: '#4a5a66', age: .32, detail: 'scar',
    },
    'pir-muhammad': {
        face: { width: 1.01, height: 1.05, jaw: 1.08, cheek: 1.07, brow: 1.23, noseWidth: 1.05 },
        hair: ['covered', DARK], age: .28, beard: ['box', '#483226'], moustache: ['pencil', '#483226'], headwear: 'turban',
    },
};

const portraitById: Record<string, string> = {
    timur: 'timur-legacy/emir-timur',
    shahrukh: 'timur-legacy/shahrukh',
    'ulugh-beg': 'timur-legacy/ulugh-beg',
    washington: 'us-independence/george-washington',
    franklin: 'us-independence/benjamin-franklin',
    jefferson: 'us-independence/thomas-jefferson',
    'king-george': 'us-independence/king-george-iii',
    louis: 'french-revolution/louis-xvi',
    'marie-antoinette': 'french-revolution/marie-antoinette',
    robespierre: 'french-revolution/robespierre',
    danton: 'french-revolution/jacques-danton',
    napoleon: 'french-revolution/napoleon-bonaparte',
    lincoln: 'lincoln-era/abraham-lincoln',
    douglass: 'lincoln-era/frederick-douglass',
    grant: 'lincoln-era/ulysses-s-grant',
    lee: 'lincoln-era/robert-e-lee',
    'franz-ferdinand': 'world-war-1/archduke-franz-ferdinand',
    kaiser: 'world-war-1/kaiser-wilhelm-ii',
    wilson: 'world-war-1/woodrow-wilson',
    churchill: 'world-war-2/winston-churchill',
    roosevelt: 'world-war-2/franklin-d-roosevelt',
    eisenhower: 'world-war-2/dwight-d-eisenhower',
    montgomery: 'world-war-2/bernard-montgomery',
    rommel: 'world-war-2/erwin-rommel',
    rhee: 'korea-destiny/syngman-rhee',
    kim: 'korea-destiny/kim-il-sung',
    truman: 'korea-destiny/harry-s-truman',
    macarthur: 'korea-destiny/douglas-macarthur',
    peng: 'korea-destiny/peng-dehuai',
    lenin: 'lenin-revolution/vladimir-lenin',
    stalin: 'lenin-revolution/joseph-stalin',
    trotsky: 'lenin-revolution/leon-trotsky',
    kollontai: 'lenin-revolution/alexandra-kollontai',
    gorbachev: 'cold-war/mikhail-gorbachev',
    'ussr-collapse/mikhail-gorbachev': 'cold-war/mikhail-gorbachev',
    yeltsin: 'ussr-collapse/boris-yeltsin',
    honecker: 'ussr-collapse/erich-honecker',
    kohl: 'ussr-collapse/helmut-kohl',
    walesa: 'ussr-collapse/lech-walesa',
    ceausescu: 'ussr-collapse/nicolae-ceausescu',
    havel: 'ussr-collapse/vaclav-havel',
    rasputin: 'russian-empire/grigori-rasputin',
    catherine: 'russian-empire/catherine-the-great',
    nicholas: 'russian-empire/nicholas-ii',

};

const uniquePortraitSlugs = new Map(
    Object.keys(portraits).map((key) => [key.split('/')[1], key] as const).reverse(),
);

export interface Likeness extends Omit<Study, 'face'> {
    face: Anatomy;
    skin: string;
}

type LikenessInput = Pick<CharacterDef, 'id' | 'skin' | 'hair' | 'balding'>
    & Partial<Pick<CharacterDef, 'face' | 'name'>>;

export function getLikeness(def: LikenessInput): Likeness {
    const asset = /^\/images\/chapters\/([^/]+)\/faces\/([^/]+)\.webp$/.exec(def.face ?? '');
    const assetKey = asset && `${asset[1]}/${asset[2]}`;
    const nameSlug = def.name?.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f.]/g, '').replace(/\s+/g, '-');
    const key = assetKey && portraits[assetKey] ? assetKey
        : portraitById[assetKey ?? ''] ?? portraitById[def.id] ?? uniquePortraitSlugs.get(def.id)
        ?? (nameSlug ? uniquePortraitSlugs.get(nameSlug) : undefined);
    const study = key ? portraits[key] : unpictured[def.id];
    return {
        ...study,
        face: { ...BASE_FACE, ...study?.face },
        skin: study?.tone ?? def.skin ?? '#d9a77c',
        hair: study?.hair ?? [def.balding ? 'receding' : 'part', def.hair ?? DARK],
    };
}
