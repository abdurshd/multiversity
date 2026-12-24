import type { CharacterDef } from '../../types';

export type HairForm = 'bald' | 'receding' | 'receding-curls' | 'crop' | 'part' | 'wave' | 'queue' | 'wig' | 'pouf' | 'long' | 'mane' | 'center' | 'covered';
export type BeardForm = 'chinstrap' | 'box' | 'point' | 'long' | 'goatee' | 'whiskers';
export type MoustacheForm = 'pencil' | 'chevron' | 'handlebar' | 'walrus' | 'toothbrush';
export type HeadwearForm = 'timurid-helm' | 'timurid-cap' | 'turban' | 'bicorne' | 'tricorne' | 'field-cap' | 'service-cap' | 'flat-cap';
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
    asymmetry: number;
    hollow: number;
    eyelidTilt: number;
    bridge: number;
    browAngle: number;
    lipGap: number;
    hairline: number;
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
    mouth: 1, expression: 0, asymmetry: 0, hollow: 1, eyelidTilt: .04, bridge: 1, browAngle: 1, lipGap: 0, hairline: 0,
};

const ASH = '#a69e90';
const POWDER = '#d2c9b8';
const BLACK = '#292320';
const DARK = '#4a3329';
const STEEL = '#819398';

const churchill: Study = {
    face: { width: 1.19, height: .99, jaw: 1.26, cheek: 1.38, hollow: .23, brow: 1.41, nose: .89, noseWidth: 1.13,
        eyeGap: 1.04, lid: 1.05, mouth: .79, expression: -.3, asymmetry: .26 },
    hair: ['receding', '#b3a392'], eyes: '#7d9aa4', age: .85, detail: 'cigar',
};
const truman: Study = {
    face: { width: .96, height: 1.02, cheek: .82, jaw: 1.06, nose: 1.05, noseWidth: .83, lid: .8, expression: .14 },
    hair: ['part', '#a19783'], eyes: STEEL, age: .77, glasses: 'round', hat: 'bare',
};
const stalin: Study = {
    face: { width: 1.09, height: 1.08, cheek: 1.39, jaw: 1.04, hollow: 1.51, brow: 1.52, nose: 1.24,
        noseWidth: 1.17, lid: .78, browAngle: 1.31, asymmetry: .38 },
    hair: ['wave', '#292624'], age: .54, moustache: ['walrus', '#282322'],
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
        face: { width: 1.035, height: 1.13, jaw: 1.13, cheek: 1.54, hollow: 2.05, brow: 1.62, nose: 1.29, bridge: 1.24, noseWidth: 1.07, lid: .69, expression: -.33, asymmetry: .86, browAngle: 1.44 },
        hair: ['covered', '#514436'], eyes: '#493426', age: 1, beard: ['long', '#776b5d'],
        moustache: ['chevron', '#86765f'], headwear: 'timurid-helm', detail: 'scar',
    },
    'timur-legacy/shahrukh': {
        tone: '#bc8351',
        face: { width: 1.01, height: 1.13, cheek: 1.16, hollow: 1.14, jaw: .89, brow: 1.19, nose: 1.12, bridge: 1.34, noseLength: 1.19, noseWidth: .91, lid: .91, expression: -.24, asymmetry: -.4, browAngle: -.16 },
        hair: ['covered', '#555049'], age: .73, beard: ['long', '#8b8070'],
        moustache: ['chevron', '#756a5a'], headwear: 'timurid-cap', headwearColor: '#454c4e',
    },
    'timur-legacy/ulugh-beg': {
        tone: '#a96a44',
        face: { width: .95, height: 1.13, jaw: .89, cheek: 1.23, hollow: 1.7, brow: 1.63, nose: 1.22, bridge: 1.47, noseWidth: .91, noseLength: 1.19, lid: .71, eyeGap: .98, expression: -.2, asymmetry: .28 },
        hair: ['covered', '#342720'], age: .22, beard: ['long', '#48352b'],
        moustache: ['chevron', '#392920'], headwear: 'turban', headwearColor: '#62574a',
    },
    'us-independence/george-washington': {
        tone: '#d28f6b',
        face: { width: .99, height: 1.07, jaw: 1.24, chin: 1.32, cheek: .98, hollow: .65, brow: 1.15, nose: 1.29, bridge: 1.28, noseLength: 1.17, lid: .81, mouth: .91, expression: -.34 },
        hair: ['wig', POWDER], eyes: '#729196', age: .63, headwear: 'tricorne',
    },
    'us-independence/benjamin-franklin': {
        tone: '#ca906e',
        face: { width: 1.07, height: 1.09, jaw: 1.19, chin: 1.23, cheek: 1.29, hollow: .5, brow: 1.16, nose: 1.16, bridge: 1.08, noseWidth: .93, lid: .83, expression: .28, asymmetry: .34, browAngle: .62 },
        hair: ['long', '#8d8275'], eyes: '#787a67', age: .86, glasses: 'round',
    },
    'us-independence/thomas-jefferson': {
        tone: '#c67d60',
        face: { hairline: .053, width: .94, height: 1.13, jaw: .92, chin: 1.25, cheek: 1.37, hollow: 1.88, brow: 1.26, nose: 1.2, bridge: 1.23, noseWidth: .91, lid: .79, mouth: 1.04, asymmetry: -.42, expression: -.2 },
        hair: ['queue', '#945845'], eyes: '#8b8066', age: .54,
    },
    'us-independence/king-george-iii': {
        tone: '#be8d71',
        face: { hairline: .092, width: 1.05, height: 1.16, jaw: 1.16, chin: .91, cheek: 1.35, hollow: .64, brow: 1.44, nose: 1.21, noseLength: 1.24, bridge: 1.19, noseWidth: 1.23, lid: .82, expression: -.38, asymmetry: -.38 },
        hair: ['wig', '#ada39a'], eyes: '#7a7261', age: .74, detail: 'rouge',
    },
    'french-revolution/louis-xvi': {
        tone: '#cb9776',
        face: { hairline: .068, width: 1.045, height: 1.1, cheek: 1.37, hollow: .49, jaw: 1.22, chin: 1.14, brow: 1.14, nose: 1.31, bridge: 1.2, noseWidth: 1.09, noseLength: 1.25, lid: .8, expression: -.44, asymmetry: -.34 },
        hair: ['wig', '#c8bead'], eyes: '#677e79', age: .52,
    },
    'french-revolution/marie-antoinette': {
        tone: '#f1c1b0',
        face: { width: .99, height: 1.09, jaw: .87, chin: 1.19, cheek: 1.47, hollow: .59, brow: .54, nose: .94, noseWidth: .82, lid: .87, mouth: 1.05, expression: .19, browAngle: -.37 },
        hair: ['pouf', '#d9d5cc'], eyes: '#748b94', age: .11, detail: 'rouge',
    },
    'french-revolution/robespierre': {
        face: { width: .88, height: 1.18, jaw: .71, chin: 1.32, cheek: 1.48, hollow: 2.7, brow: 1.24, nose: 1.19, bridge: 1.13, noseWidth: .82, lid: .78, mouth: .86, asymmetry: -.28, expression: .12 },
        hair: ['receding', '#4b4336'], eyes: '#545040', age: .56, tone: '#b99479',
    },
    'french-revolution/jacques-danton': {
        tone: '#c6865d',
        face: { hairline: .028, width: 1.13, height: 1.09, jaw: 1.2, cheek: 1.63, hollow: 1.35, brow: 1.72, nose: .91, bridge: .81, noseWidth: 1.44, lid: 1.02, mouth: 1.21, expression: -.32, asymmetry: .9, browAngle: 1.27, lipGap: .71 },
        hair: ['receding-curls', '#7b6956'], eyes: '#675147', age: .53, detail: 'scar',
    },
    'french-revolution/napoleon-bonaparte': {
        tone: '#d29c74',
        face: { width: .97, height: 1.1, jaw: 1.07, chin: 1.34, cheek: 1.09, hollow: 1.62, brow: 1.45, nose: 1.31, bridge: 1.19, noseWidth: .86, lid: .81, mouth: .94, expression: -.34, asymmetry: .42 },
        hair: ['part', '#34271f'], eyes: STEEL, age: .37, headwear: 'bicorne',
    },
    'lincoln-era/abraham-lincoln': {
        tone: '#cf9162',
        face: { hairline: .036, width: .88, height: 1.18, jaw: .98, chin: 1.24, cheek: 1.45, brow: 1.52, nose: 1.27, noseLength: 1.14, lid: .77, mouth: 1.09, expression: -.12 },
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
        face: { width: 1.1, height: 1.03, jaw: 1.05, cheek: 1.31, brow: 1.5, nose: 1.08, noseWidth: 1.14, eyeGap: 1.06, lid: .98 },
        hair: ['crop', '#483329'], eyes: '#778994', age: .49, moustache: ['walrus', '#49342a'],
    },
    'world-war-1/kaiser-wilhelm-ii': {
        tone: '#e6b99a',
        face: { width: .99, height: 1.1, jaw: 1.11, cheek: 1.22, hollow: 1.18, nose: 1.16, bridge: 1.12, brow: 1.44, lid: .95, expression: .12, eyeGap: 1.04 },
        hair: ['crop', '#6e5b47'], eyes: '#799197', age: .65, moustache: ['handlebar', '#594533'],
    },
    'world-war-1/woodrow-wilson': {
        tone: '#e8bfa2',
        face: { width: .97, height: 1.1, jaw: 1.12, chin: 1.39, nose: 1.05, noseWidth: .87, lid: .98, mouth: 1.04, expression: .25, asymmetry: -.2 },
        hair: ['crop', '#a69c91'], eyes: '#758b91', age: .73, glasses: 'pince-nez',
    },
    'world-war-2/winston-churchill': { ...churchill, tone: '#efc3a6' },
    'world-war-2/franklin-d-roosevelt': {
        tone: '#e9c0a2',
        face: { width: 1.01, height: 1.03, cheek: 1.23, jaw: 1.00, chin: 1.15, nose: 1.08, noseWidth: .96, mouth: 1.27, expression: .48, lid: 1.05, lipGap: .12 },
        hair: ['part', '#817b72'], eyes: '#77929b', age: .67, glasses: 'pince-nez',
    },
    'world-war-2/dwight-d-eisenhower': {
        tone: '#ecbf9e',
        face: { width: 1.09, height: .99, jaw: 1.08, cheek: 1.32, brow: 1.03, nose: .96, mouth: 1.28, expression: .51, lid: 1.10, lipGap: .12 },
        hair: ['bald', '#a49b8e'], eyes: '#7a929d', age: .68,
    },
    'world-war-2/bernard-montgomery': {
        tone: '#e6b898',
        face: { width: .97, height: 1.14, jaw: .85, chin: 1.17, cheek: 1.31, hollow: 1.53, brow: 1.2, nose: 1.12, noseWidth: .91, lid: 1.01, mouth: .91 },
        hair: ['crop', '#8a7c6b'], eyes: '#70878f', age: .68, moustache: ['pencil', '#706253'],
    },
    'world-war-2/erwin-rommel': {
        tone: '#e4b494',
        face: { width: .99, height: 1.08, jaw: 1.09, cheek: 1.3, brow: 1.32, nose: 1.13, noseWidth: .88, lid: 1.03, mouth: .89, expression: -.08, browAngle: .22 },
        hair: ['crop', '#77614e'], eyes: '#7a9299', age: .59,
    },
    'korea-destiny/syngman-rhee': {
        tone: '#b5804c',
        face: { width: 1.05, height: 1.08, jaw: .97, cheek: 1.3, hollow: .79, brow: 1.12, nose: 1.14, noseWidth: 1.18, eyeGap: 1.05, lid: .53, expression: -.48, asymmetry: .64, browAngle: .37 },
        hair: ['receding', '#aa9b88'], eyes: '#4b3827', age: .96, hat: 'bare', detail: 'weathered',
    },
    'korea-destiny/kim-il-sung': {
        tone: '#bb8b59',
        face: { hairline: -.022, width: 1.12, height: 1.067, jaw: 1.21, cheek: 1.24, hollow: .44, chin: 1.02, brow: 1.34, nose: .97, noseWidth: 1.13, eyeGap: 1.08, lid: .69, eyelidTilt: .14, expression: -.21 },
        hair: ['part', '#302521'], eyes: '#483525', age: .31, hat: 'bare',
    },
    'korea-destiny/harry-s-truman': { ...truman, tone: '#ebbf9e' },
    'korea-destiny/douglas-macarthur': {
        tone: '#caa67c',
        face: { width: 1.01, height: 1.13, jaw: 1.28, chin: 1.35, cheek: 1.39, brow: 1.49, nose: 1.38, noseLength: 1.22, noseWidth: .93, bridge: 1.17, lid: .86, expression: -.35, asymmetry: .44 },
        hair: ['crop', '#716354'], eyes: '#716c58', age: .85, headwear: 'field-cap', detail: 'pipe',
    },
    'korea-destiny/peng-dehuai': {
        tone: '#d8a882',
        face: { width: 1.08, height: 1.026, jaw: 1.17, cheek: 1.19, brow: 1.52, noseWidth: 1.13, lid: .86, mouth: .99, expression: -.08, browAngle: 1.24 },
        hair: ['crop', '#3c2c23'], eyes: '#4c3629', age: .65, headwear: 'field-cap',
    },
    'lenin-revolution/vladimir-lenin': {
        tone: '#c69e83',
        face: { hairline: .016, width: 1.04, height: 1.16, jaw: .92, cheek: 1.31, hollow: 1.64, brow: 1.61, nose: 1.27, bridge: 1.13, noseWidth: 1.11, lid: .69, mouth: 1.01, asymmetry: -.58, expression: -.21 },
        hair: ['bald', '#594b42'], eyes: '#77766a', age: .63, moustache: ['chevron', '#564237'],
        beard: ['goatee', '#5b4638'], headwear: 'flat-cap', headwearColor: '#514940',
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
        face: { hairline: -.02, width: .98, height: 1.14, jaw: .97, cheek: 1.37, brow: 1.36, nose: 1.28, bridge: 1.2, noseWidth: 1.05, eyeGap: 1.04, lid: 1.18, mouth: 1.04, asymmetry: .39, browAngle: .34 },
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
    cornwallis: {
        tone: '#c99c80', hair: ['wig', '#c6bca8'], eyes: '#74888d', age: .61, headwear: 'tricorne',
        face: { width: 1.11, jaw: 1.22, cheek: 1.39, hollow: .55, lid: .84,
            chin: 1.1, nose: 1.14, noseWidth: 1.23, expression: -.23, hairline: .052 },
    },
    booth: {
        tone: '#c3967c', hair: ['wave', '#292222'], eyes: '#5a4539', age: .26,
        face: { height: 1.09, jaw: .92, brow: 1.27, nose: 1.13, noseWidth: .86, expression: -.11 },
        moustache: ['chevron', '#332721'],
    },
    'shah-malik': {
        tone: '#a87551', hair: ['covered', '#3c3028'], eyes: '#453227', age: .52,
        face: { width: 1.08, jaw: 1.12, cheek: 1.24, noseLength: 1.14, lid: .7 },
        beard: ['box', '#584537'], moustache: ['chevron', '#514035'],
        headwear: 'timurid-cap', headwearColor: '#62534a',
    },
    hitler: {
        tone: '#c39779', hair: ['part', '#292021'], eyes: '#73818a', age: .55,
        face: { hairline: .014, width: .94, height: 1.1, jaw: .91, chin: 1.13, hollow: 1.8, brow: 1.43, lid: .76, noseWidth: .91, expression: -.16 },
        moustache: ['toothbrush', '#302521'],
    },
    'sophie-hohenberg': {
        tone: '#d8ab93', hair: ['pouf', '#47362d'], eyes: '#645447', age: .45,
        face: { width: 1.02, height: 1.02, jaw: .88, cheek: 1.29, brow: .83, noseWidth: .87, mouth: 1.08, expression: .19 },
    },
    'leopold-lojka': {
        tone: '#c48d6c', hair: ['crop', '#54392a'], age: .34,
        face: { width: 1.06, brow: 1.25, chin: .92, noseWidth: 1.14, lid: .87 },
        moustache: ['chevron', '#4f3629'],
    },
    'gavrilo-princip': {
        tone: '#c49577', hair: ['part', '#372a24'], age: .19,
        face: { width: .85, height: 1.15, jaw: .81, chin: 1.16, hollow: 1.7, nose: 1.13, noseWidth: .84, lid: .78 },
        moustache: ['pencil', '#4b3930'],
    },
    'alexander-hoyos': {
        tone: '#d4a385', hair: ['receding', '#5d4434'], age: .51,
        face: { width: .96, height: 1.14, cheek: 1.13, noseLength: 1.14, brow: 1.23, lid: .76 },
        moustache: ['handlebar', '#604738'],
    },
    'ferdinand-foch': {
        tone: '#d5a688', hair: ['crop', '#aaa093'], age: .89,
        face: { width: .93, height: 1.09, jaw: .93, hollow: 1.85, brow: 1.25, nose: 1.24, lid: .7 },
        moustache: ['walrus', '#a59d8e'],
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
    id: string;
    face: Anatomy;
    skin: string;
}

type LikenessInput = Pick<CharacterDef, 'id'> & Partial<Pick<CharacterDef, 'skin' | 'hair' | 'balding' | 'face' | 'name'>>;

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
        id: def.id,
        face: { ...BASE_FACE, ...study?.face },
        skin: study?.tone ?? def.skin ?? '#d9a77c',
        hair: study?.hair ?? [def.balding ? 'receding' : 'part', def.hair ?? DARK],
    };
}
