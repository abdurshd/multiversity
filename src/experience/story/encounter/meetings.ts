import type { ClipName } from '../../people/clips';
import type { Mood } from '../../people/face';
import type { EnvironmentId } from '../../types';
import { metreOf, streets } from '../../walk/streets';
import type { streetState } from '../sites';
import type { BenchId } from './benches';
import type { Hold, MoveId } from './moves';
import type { ItemId, LoadId } from './things';

/* What each witness is doing when the player finds them, how they are seen, and who is with them. */

export type ShotId = 'waist' | 'close' | 'low' | 'over' | 'wide';

/** Somebody beside the witness: a figure of the crowd, or a named one by `model`. Metres from the witness; +x is the right of the picture, +z comes nearer. */
export interface Friend { kind?: string; model?: string; at: [number, number, number]; facing: number; clip: ClipName; tint?: string; size?: number }

export interface Meeting {
    bench: BenchId;
    move: MoveId;
    /** In both hands or the left one, and in the right one. */
    load?: LoadId;
    tool?: LoadId;
    /** What the hands do while they talk. */
    hold?: Hold;
    clip?: ClipName;
    mood?: Mood;
    /** Which side of the picture the work is on. */
    side?: 1 | -1;
    shot?: ShotId;
    /** Turns the whole meeting on its spot, so that something else stands behind them. */
    swing?: number;
    /** How well stocked the place is, when the story does not say. */
    stock?: 0 | 1 | 2;
    friends?: Friend[];
    /** Holds a picture or a letter so that the player sees it. */
    show?: boolean;
    weather?: 'rain' | 'snow';
    band?: string;
    scarf?: string;
    /** A voice and a picture out of the archive, not the person. */
    copy?: boolean;
}

/** Scene units in a metre where the street table does not say. */
const METRES: Partial<Record<EnvironmentId, number>> = {
    'munich-1923': 2.9, 'berlin-1962': 2.5, 'covid-hospital': 3.72, 'covid-ward': 3.72, 'ai-campus': 2.84, 'ai-control': 4.4, 'council-3000': 2.9,
    'assembly-1825': 3, 'smolny-1917': 1.75, 'winter-march': 1.354, 'samarkand-day': 1.354, 'samarkand-dusk': 1.354,
};
/** The two rooms of the State House stand on Philadelphia's ground. */
const STATE_ROOM = 2.4;
export const metreAt = (place: EnvironmentId, room: boolean) => room && place === 'philadelphia' ? STATE_ROOM : METRES[place] ?? metreOf('witness', streets[place] ? place : 'philadelphia');

type State = ReturnType<typeof streetState>;
/** The witness's own work when things go well, on an ordinary day, and when it has stopped. */
const trades: Record<string, { open: Meeting; usual: Meeting; closed: Meeting }> = {
    'us-independence': {
        open: { bench: 'lines', move: 'hang', load: 'wet', hold: 'free', side: 1, shot: 'wide' }, usual: { bench: 'typecase', move: 'compose', load: 'stick', hold: 'left', side: -1, shot: 'waist' },
        closed: { bench: 'typecase', move: 'wipe', tool: 'cloth', hold: 'folded', side: 1, shot: 'close' },
    },
    'lincoln-era': {
        open: { bench: 'telegraph', move: 'key', hold: 'free', side: 1, shot: 'waist' }, usual: { bench: 'telegraph', move: 'write', tool: 'pen', hold: 'free', side: -1, shot: 'over' },
        closed: { bench: 'telegraph', move: 'wipe', tool: 'cloth', hold: 'folded', side: 1, shot: 'close' },
    },
    'korea-destiny': {
        open: { bench: 'bicycle', move: 'tie', hold: 'free', side: 1, shot: 'wide' }, usual: { bench: 'pigeonholes', move: 'sort', load: 'mail', hold: 'left', side: -1, shot: 'waist' },
        closed: { bench: 'pigeonholes', move: 'read', load: 'envelope', hold: 'both', side: 1, shot: 'close' },
    },
    'cold-war': {
        open: { bench: 'breadrack', move: 'carry', load: 'tray', hold: 'both', side: -1, shot: 'waist' }, usual: { bench: 'dough', move: 'knead', hold: 'free', side: 1, shot: 'over' },
        closed: { bench: 'breadrack', move: 'wipe', tool: 'cloth', hold: 'folded', side: 1, shot: 'close' },
    },
    'timur-legacy': {
        open: { bench: 'divan', move: 'stamp', tool: 'seal', hold: 'free', side: 1, shot: 'waist' }, usual: { bench: 'divan', move: 'write', tool: 'reed', hold: 'free', side: -1, shot: 'over' },
        closed: { bench: 'divan', move: 'read', load: 'scroll', hold: 'both', side: 1, shot: 'close' },
    },
    'world-war-1': {
        open: { bench: 'platform', move: 'polish', tool: 'cloth', hold: 'free', side: 1, shot: 'waist' }, usual: { bench: 'platform', move: 'punch', load: 'tickets', tool: 'punch', hold: 'left', side: -1, shot: 'close' },
        closed: { bench: 'platform', move: 'read', load: 'tickets', hold: 'folded', side: 1, shot: 'close' },
    },
    'french-revolution': {
        open: { bench: 'breadrack', move: 'cut', load: 'loaf', tool: 'knife', hold: 'free', side: 1, shot: 'waist' }, usual: { bench: 'dough', move: 'knead', hold: 'free', side: -1, shot: 'over' },
        closed: { bench: 'breadrack', move: 'carry', load: 'apron', hold: 'both', side: 1, shot: 'close' },
    },
    'future-earth': {
        open: { bench: 'archive', move: 'read', load: 'chart', hold: 'both', side: -1, shot: 'waist' }, usual: { bench: 'archive', move: 'record', tool: 'recorder', hold: 'free', side: 1, shot: 'close' },
        closed: { bench: 'archive', move: 'record', tool: 'recorder', hold: 'folded', side: -1, shot: 'close' },
    },
    'ai-revolution': {
        open: { bench: 'rack', move: 'slot', load: 'module', hold: 'free', side: 1, shot: 'waist' }, usual: { bench: 'rack', move: 'type', hold: 'free', side: -1, shot: 'over' },
        closed: { bench: 'slim', move: 'carry', load: 'carton', hold: 'both', side: 1, shot: 'close' },
    },
    'covid-pandemic': {
        open: { bench: 'trolley', move: 'sort', hold: 'free', side: 1, shot: 'waist' }, usual: { bench: 'basin', move: 'wash', hold: 'free', side: -1, shot: 'waist' },
        closed: { bench: 'trolley', move: 'read', load: 'clipboard', hold: 'folded', side: 1, shot: 'close' },
    },
    'world-war-2': {
        open: { bench: 'wireless', move: 'read', load: 'paper', hold: 'left', side: 1, shot: 'waist' }, usual: { bench: 'wireless', move: 'dial', hold: 'free', side: -1, shot: 'close' },
        closed: { bench: 'wireless', move: 'read', load: 'tome', hold: 'both', side: 1, shot: 'close' },
    },
    'hitler-rise': {
        open: { bench: 'books', move: 'wipe', tool: 'cloth', hold: 'free', side: -1, shot: 'waist' }, usual: { bench: 'books', move: 'tie', load: 'parcel', hold: 'both', side: 1, shot: 'waist' },
        closed: { bench: 'books', move: 'read', load: 'book', hold: 'folded', side: 1, shot: 'close' },
    },
    'ussr-collapse': {
        open: { bench: 'waybills', move: 'stamp', tool: 'stamp', hold: 'free', side: 1, shot: 'waist' }, usual: { bench: 'waybills', move: 'count', load: 'paper', hold: 'left', side: -1, shot: 'over' },
        closed: { bench: 'waybills', move: 'read', load: 'paper', hold: 'folded', side: 1, shot: 'close' },
    },
    'lenin-revolution': {
        open: { bench: 'barrow', move: 'lift', load: 'sack', hold: 'both', side: 1, shot: 'waist' }, usual: { bench: 'barrow', move: 'tie', hold: 'free', side: -1, shot: 'over' },
        closed: { bench: 'barrow', move: 'wipe', hold: 'folded', side: 1, shot: 'close' },
    },
    'russian-empire': {
        open: { bench: 'lectern', move: 'write', tool: 'quill', hold: 'free', side: -1, shot: 'waist' }, usual: { bench: 'lectern', move: 'read', load: 'paper', hold: 'left', side: 1, shot: 'waist' },
        closed: { bench: 'brazier', move: 'warm', hold: 'folded', side: 1, shot: 'close' },
    },
};

const GIRL: Friend = { kind: 'girl', at: [-.75, 0, .1], facing: .2, clip: 'look', tint: '#8c4a3c' };
const war = (kind: string, tint: string): Friend[] => [{ kind, at: [-1.5, 0, -1.7], facing: .7, clip: 'wait', tint }, { kind, at: [-2.1, 0, -2.2], facing: 1, clip: 'talk', tint }, { kind, at: [1.9, 0, -2.6], facing: -.8, clip: 'listen', tint }];

/** The hours of the decisions themselves. */
const hours: Record<string, Meeting> = {
    // Elias: his son wants one front page, his father another
    'declaration-choice': { bench: 'hall', move: 'read', load: 'proof', hold: 'left', side: 1, shot: 'wide', mood: 'worried', stock: 1, friends: [{ kind: 'colonial-man-2', at: [-1.05, 0, -.5], facing: .75, clip: 'urge', tint: '#4f6272' }, { kind: 'colonial-gent', at: [1.55, 0, -.75], facing: -.9, clip: 'listen', tint: '#5c4a3c' }] },
    'valley-forge-choice': { bench: 'lines', move: 'hang', load: 'wet', hold: 'free', side: -1, shot: 'waist', mood: 'worried', scarf: '#6a3b33' },
    'convention-choice': { bench: 'hall', move: 'count', load: 'paper', hold: 'left', side: -1, shot: 'close', stock: 2 },
    // Isaac at the key, with the old ledger, over the map
    'election-choice': { bench: 'telegraph', move: 'key', hold: 'free', side: 1, shot: 'waist', mood: 'worried' },
    'buyout-choice': { bench: 'hall', move: 'read', load: 'tome', hold: 'both', side: -1, shot: 'close', mood: 'grieving' },
    'sumter-choice': { bench: 'telegraph', move: 'write', tool: 'pencil', hold: 'left', load: 'form', side: -1, shot: 'over', mood: 'worried' },
    'emancipation-choice': { bench: 'mapdesk', move: 'trace', hold: 'free', side: 1, shot: 'over' },
    'gettysburg-choice': { bench: 'fieldkey', move: 'key', hold: 'free', side: 1, shot: 'waist', mood: 'worried', swing: .25 },
    'gettysburg-choice-delayed': { bench: 'fieldkey', move: 'read', load: 'form', hold: 'left', side: -1, shot: 'close', mood: 'worried', swing: -.2 },
    'fords-choice': { bench: 'telegraph', move: 'wipe', tool: 'cloth', hold: 'folded', side: 1, shot: 'low', mood: 'calm' },
    // Karl: flour for one more morning, a daughter who counts, a daughter with a suitcase, a granddaughter who paints
    'berlin-choice': { bench: 'dough', move: 'knead', hold: 'free', side: 1, shot: 'waist', mood: 'worried', stock: 1, friends: [GIRL] },
    'cuba-choice': { bench: 'breadrack', move: 'carry', load: 'tray', hold: 'both', side: -1, shot: 'waist', mood: 'worried' },
    'black-saturday': { bench: 'breadrack', move: 'wipe', tool: 'cloth', hold: 'folded', side: 1, shot: 'close', mood: 'worried', stock: 0 },
    'luna-choice': { bench: 'dough', move: 'knead', hold: 'free', side: -1, shot: 'wide', mood: 'worried', stock: 0, friends: [{ kind: 'utility-woman', at: [1.0, 0, -.35], facing: -.35, clip: 'wait', tint: '#5d6f86' }] },
    'reykjavik-choice': { bench: 'breadrack', move: 'cut', load: 'loaf', tool: 'knife', hold: 'free', side: 1, shot: 'waist', mood: 'glad', stock: 2, friends: [{ kind: 'modern-girl', at: [-1.7, 0, -1.9], facing: 2.9, clip: 'present' }] },
    // Yusuf: the list, the tally in the snow, three seals, two copies of a treaty
    'council-choice': { bench: 'divan', move: 'write', tool: 'reed', hold: 'free', side: 1, shot: 'waist', mood: 'worried' },
    'otrar-choice': { bench: 'camp', move: 'read', load: 'scroll', hold: 'both', side: -1, shot: 'close', mood: 'worried', weather: 'snow', stock: 0 },
    'heir-choice': { bench: 'divan', move: 'stamp', tool: 'seal', hold: 'free', side: -1, shot: 'over', mood: 'stern', stock: 2 },
    'khan-crisis': { bench: 'divan', move: 'read', load: 'scroll', hold: 'left', side: 1, shot: 'waist', mood: 'stern' },
    'khan-crisis-pir': { bench: 'divan', move: 'tie', load: 'envelope', hold: 'both', side: -1, shot: 'close', mood: 'worried', stock: 0 },
    'khan-crisis-council': { bench: 'divan', move: 'write', tool: 'reed', hold: 'free', side: -1, shot: 'waist', mood: 'stern', stock: 2 },
    // Emir: his son on the bridge, then the boys in uniform with their single tickets
    'sarajevo-choice': { bench: 'platform', move: 'polish', tool: 'cloth', hold: 'free', side: 1, shot: 'waist', mood: 'worried' },
    'schlieffen-choice': { bench: 'platform', move: 'punch', load: 'tickets', tool: 'punch', hold: 'left', side: -1, shot: 'waist', mood: 'grieving', friends: war('soldier-1914', '#5b6a80') },
    // Luc: the first loaf, the last sack, the apprentice, the paid bread
    'bastille-choice': { bench: 'breadrack', move: 'cut', load: 'loaf', tool: 'knife', hold: 'free', side: 1, shot: 'waist', mood: 'worried', stock: 0 },
    'varennes-choice': { bench: 'sacks', move: 'tie', hold: 'free', side: -1, shot: 'over', mood: 'worried', stock: 0 },
    'kings-trial': { bench: 'dough', move: 'knead', hold: 'free', side: 1, shot: 'waist', friends: [{ kind: 'sansculotte-2', at: [-1.15, 0, -.45], facing: .7, clip: 'talk', tint: '#8a7550' }] },
    'terror-choice': { bench: 'hall', move: 'write', tool: 'quill', hold: 'folded', side: -1, shot: 'close', mood: 'worried' },
    'brumaire-choice': { bench: 'breadrack', move: 'count', hold: 'free', side: -1, shot: 'waist', mood: 'stern', stock: 1, friends: [{ kind: 'grenadier', at: [1.15, 0, -.75], facing: -.6, clip: 'wait', tint: '#39466b' }] },
    // Ayo speaks into the recorder; later only his copy is there
    'filter-choice': { bench: 'archive', move: 'record', tool: 'recorder', hold: 'free', side: 1, shot: 'waist' },
    'mars-choice': { bench: 'archive', move: 'read', load: 'chart', hold: 'both', side: -1, shot: 'waist', mood: 'worried', copy: true, stock: 1 },
    'council-choice-3000': { bench: 'archive', move: 'record', hold: 'folded', side: 1, shot: 'close', mood: 'worried', copy: true, stock: 2 },
    // Noah
    'awakening-choice': { bench: 'slim', move: 'type', hold: 'free', side: 1, shot: 'waist', mood: 'worried', stock: 1 },
    'jobs-choice': { bench: 'slim', move: 'carry', load: 'carton', hold: 'both', side: -1, shot: 'waist', mood: 'worried', stock: 0 },
    'copy-choice': { bench: 'rack', move: 'slot', load: 'module', hold: 'free', side: -1, shot: 'close', mood: 'worried', stock: 1 },
    // Mei
    'warning-choice': { bench: 'trolley', move: 'read', load: 'clipboard', tool: 'pen', hold: 'left', side: 1, shot: 'waist', mood: 'worried' },
    'lockdown-choice': { bench: 'slim', move: 'write', tool: 'pen', hold: 'folded', side: -1, shot: 'over', mood: 'worried', stock: 1 },
    'door-choice': { bench: 'basin', move: 'wash', hold: 'free', side: 1, shot: 'close', mood: 'grieving' },
    'wave-choice': { bench: 'trolley', move: 'sort', hold: 'folded', side: -1, shot: 'low', mood: 'grieving', stock: 0 },
    // Arthur
    'munich-choice': { bench: 'wireless', move: 'dial', hold: 'free', side: 1, shot: 'waist', mood: 'worried' },
    'cabinet-1940': { bench: 'wireless', move: 'read', load: 'paper', hold: 'left', side: -1, shot: 'waist' },
    'battle-of-britain': { bench: 'wireless', move: 'read', load: 'postcard', hold: 'both', side: 1, shot: 'close', mood: 'grieving', show: true },
    'midway-choice': { bench: 'wireless', move: 'write', tool: 'pencil', load: 'snapshot', hold: 'left', side: -1, shot: 'wide', mood: 'worried', show: true, friends: [{ kind: 'tailored-woman', at: [-1.05, 0, -.35], facing: .45, clip: 'listen', tint: '#5a5f55' }] },
    'dday-choice': { bench: 'wireless', move: 'dial', hold: 'folded', side: -1, shot: 'low', mood: 'worried', weather: 'rain' },
    'dday-choice-b': { bench: 'wireless', move: 'dial', hold: 'folded', side: 1, shot: 'low', mood: 'worried', weather: 'rain' },
    // Otto
    'putsch-choice': { bench: 'books', move: 'tie', load: 'bundle', hold: 'both', side: 1, shot: 'waist', mood: 'worried' },
    'hindenburg-choice': { bench: 'books', move: 'wipe', load: 'book', hold: 'left', side: -1, shot: 'waist', mood: 'stern', friends: [{ kind: 'suit-hat', at: [-1.35, 0, -1.05], facing: .8, clip: 'wait', tint: '#4d4a48' }] },
    // Min-su
    'trusteeship-choice': { bench: 'pigeonholes', move: 'sort', load: 'mail', hold: 'left', side: 1, shot: 'waist', mood: 'worried' },
    'yalu-choice': { bench: 'bicycle', move: 'tie', load: 'mail', hold: 'left', side: -1, shot: 'wide', mood: 'worried' },
    // Misha: sacks at the station, then stove, papers and tea in the halls of Smolny
    supply: { bench: 'barrow', move: 'lift', load: 'sack', hold: 'both', side: 1, shot: 'waist', mood: 'stern' },
    'lenin-revolution/mandate': { bench: 'stove', move: 'carry', load: 'logs', hold: 'both', side: 1, shot: 'waist' },
    'plural-rights': { bench: 'hall', move: 'carry', load: 'bundle', hold: 'both', side: -1, shot: 'waist', mood: 'worried' },
    'party-rights': { bench: 'samovar', move: 'pour', load: 'glass', tool: 'pot', hold: 'left', side: 1, shot: 'close', mood: 'worried' },
    'election-rights': { bench: 'stove', move: 'warm', hold: 'free', side: -1, shot: 'low' },
    // Anton
    'night-choice': { bench: 'barrel', move: 'carry', load: 'brick', hold: 'left', side: 1, shot: 'waist', mood: 'stern', scarf: '#5a3f38' },
    'morning-choice': { bench: 'barrel', move: 'warm', hold: 'free', side: -1, shot: 'close', mood: 'worried', scarf: '#5a3f38' },
    'ussr-collapse/mandate': { bench: 'waybills', move: 'stamp', tool: 'stamp', hold: 'free', side: 1, shot: 'waist', mood: 'worried' },
    logistics: { bench: 'waybills', move: 'read', load: 'paper', hold: 'left', side: -1, shot: 'waist' },
    distribution: { bench: 'waybills', move: 'write', tool: 'pen', hold: 'free', side: 1, shot: 'over' },
    settlement: { bench: 'waybills', move: 'stamp', tool: 'stamp', hold: 'free', side: -1, shot: 'close', stock: 2 },
    safety: { bench: 'waybills', move: 'carry', load: 'bundle', hold: 'both', side: 1, shot: 'low', mood: 'worried', stock: 0, scarf: '#4b545c' },
    // Pavel
    'note-choice': { bench: 'lectern', move: 'write', tool: 'quill', hold: 'free', side: 1, shot: 'waist', mood: 'worried' },
    negotiation: { bench: 'lectern', move: 'read', load: 'paper', hold: 'left', side: -1, shot: 'close' },
    'pistol-choice': { bench: 'brazier', move: 'warm', hold: 'free', side: 1, shot: 'waist', mood: 'worried', weather: 'snow' },
    'dusk-choice': { bench: 'brazier', move: 'warm', hold: 'folded', side: -1, shot: 'waist', mood: 'worried', weather: 'snow' },
};

/** Who comes home when the story ends well. */
const reunions: Record<string, Friend[]> = {
    'lincoln-era': [{ model: 'isaac-family', at: [-.62, 0, .08], facing: .55, clip: 'listen' }],
    'cold-war': [{ kind: 'utility-woman', at: [-.8, 0, -.1], facing: .5, clip: 'talk', tint: '#6b7f96' }],
    'timur-legacy': [{ kind: 'timurid-man', at: [-.85, 0, -.3], facing: .7, clip: 'talk', tint: '#8a5a3a' }],
    'french-revolution': [{ kind: 'sansculotte-2', at: [-.85, 0, -.3], facing: .7, clip: 'talk', tint: '#8a7550' }],
    'us-independence': [{ kind: 'colonial-man-2', at: [-.85, 0, -.3], facing: .7, clip: 'talk', tint: '#4f6272' }, { kind: 'colonial-gent', at: [-1.8, 0, -.9], facing: .9, clip: 'argue', tint: '#5c4a3c' }],
    'world-war-1': [{ kind: 'cap-man', at: [-.85, 0, -.3], facing: .7, clip: 'talk', tint: '#6a5a48' }],
    'lenin-revolution': [{ kind: 'headscarf-woman', at: [-.8, 0, -.2], facing: .6, clip: 'listen', tint: '#7d5b4a', size: .9 }],
    'covid-pandemic': [{ kind: 'wuhan-nurse', at: [-.85, 0, -.3], facing: .7, clip: 'talk' }],
    'korea-destiny': [{ kind: 'seoul-elder', at: [-.85, 0, -.2], facing: .7, clip: 'nod' }],
    'russian-empire': [{ kind: 'victorian-elder', at: [-.85, 0, -.2], facing: .7, clip: 'listen', tint: '#5f5242' }],
    'ussr-collapse': [{ kind: 'headscarf-woman', at: [-.85, 0, -.2], facing: .7, clip: 'listen', tint: '#7a6a72' }],
};
const OUTDOORS = new Set(['philadelphia', 'springfield', 'berlin-1948', 'berlin-1962', 'paris-1789', 'london-1940', 'munich-1923', 'sarajevo-1914', 'petrograd-1917', 'ai-campus', 'seoul-1945']);
const COLD = new Set(['union-square-1991', 'senate-1825']);

export function meetingOf(chapter: string, visit: 'search' | 'result' | 'return', beat: string, world: EnvironmentId, away: boolean, state: State): Meeting {
    const hour = visit === 'search' ? hours[`${chapter}/${beat}`] ?? (beat === 'council-choice' && chapter === 'future-earth' ? hours['council-choice-3000'] : hours[beat]) : undefined;
    if (hour) return hour;
    const now = trades[chapter][state.closed ? 'closed' : state.open ? 'open' : 'usual'];
    const weather = away ? undefined : state.closed && OUTDOORS.has(world) ? 'rain' : COLD.has(world) && (visit === 'return' || world === 'senate-1825') ? 'snow' : undefined;
    return {
        ...now, stock: state.closed ? 0 : state.open ? 2 : 1, weather, mood: state.closed ? 'grieving' : state.open ? 'glad' : 'calm',
        band: visit === 'return' && state.closed ? '#15161a' : undefined,
        friends: visit === 'return' && state.open ? reunions[chapter]?.map(f => ({ ...f, at: [f.at[0] * (now.side ?? 1), f.at[1], f.at[2]], facing: f.facing * (now.side ?? 1) })) : undefined,
    };
}

/** The papers and objects behind each option's note. */
const papers: Record<string, ItemId> = {
    declare: 'sheet', dominion: 'stamped', steuben: 'register', raid: 'folder', 'equal-alliance': 'sealed', 'go-alone': 'purse', constitution: 'ledger',
    'hold-firm': 'news', gradual: 'stamped', resupply: 'ledger', sign: 'stamped', 'hold-ridge': 'sheet', go: 'card', stay: 'bag',
    airlift: 'forms', withdraw: 'stamped', quarantine: 'cable', accept: 'sheet', 'secret-deal': 'letter', retaliate: 'folder', 'hold-sdi': 'ledger',
    east: 'ledger', west: 'chest', 'press-on': 'sheet', shahrukh: 'register', 'council-rule': 'seals', negotiate: 'sealed',
    'speed-away': 'map', 'blank-cheque': 'cable', wheel: 'card', storm: 'ledger', arrest: 'sheet', 'let-pass': 'stamped', execute: 'folder', purge: 'sheet', thermidor: 'sack', coup: 'ledger',
    unify: 'tablet', strike: 'tablet', recognize: 'tablet', consume: 'tablet', join: 'tablet', talk: 'tablet', shutdown: 'drive', ubi: 'tablet', ban: 'board', rights: 'tablet', erase: 'tablet',
    silence: 'board', lockdown: 'rota', open: 'rota', phone: 'board', brake: 'board', wait: 'ledger',
    appease: 'card', 'radar-defense': 'board', ambush: 'folder', hold: 'stamped', 'arrest-leaders': 'folder', appoint: 'sheet', 'public-works': 'ledger',
    trusteeship: 'folder', halt: 'map', ledger: 'forms', defer: 'sealed', plural: 'ledger', protect: 'folder', election: 'ballot',
    stand: 'umbrella', 'give-way': 'forms', consent: 'forms', joint: 'forms', sovereign: 'stamped', record: 'register', coordination: 'phone',
    news: 'news', charter: 'sealed', suppression: 'seals', oath: 'sheet', truth: 'letter',
};
const own: Record<string, ItemId> = {
    'cabinet-1940/negotiate': 'folder', 'pistol-choice/stay': 'bag', 'dusk-choice/wait': 'clock', 'fords-choice/stay': 'bag', 'night-choice/give-way': 'news', 'morning-choice/strike': 'sheet', 'morning-choice/silence': 'news',
    'distribution/rights': 'letter', 'sarajevo-choice/speed-away': 'sheet', 'dday-choice/go': 'sheet', 'dday-choice-b/go': 'sheet', 'otrar-choice/press-on': 'sheet', 'wave-choice/wait': 'ledger', 'copy-choice/stay': 'tablet', 'note-choice/oath': 'sheet',
};
export const itemOf = (beat: string, option: string): ItemId => own[`${beat}/${option}`] ?? papers[option] ?? 'folder';
