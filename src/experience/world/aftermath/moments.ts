/* Who is on the field when the guns have stopped, one place for each line of the story. In metres around `at`: the
   picture is taken from +z. */
import type { ClipName } from '../../people/clips';
import type { Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import type { FlagKind } from '../civilwar';
import type { PropName } from './props';

/** Scene units in a metre. */
export const SCALE = 2.4;
type Spot = [x: number, z: number];
export interface Walk { kinds: string[]; from: Spot; to: Spot; count: number; files?: number; gap?: number; clip?: ClipName; tints?: string[]; mount?: boolean }
export interface Litter { kinds: [bearer: string, wounded: string]; from: Spot; to: Spot; tint?: string; phase?: number }
export interface Moment {
    at: Vec3; people: Member[];
    /** Turns the whole place, for a picture taken from another side. */
    turn?: number; walks?: Walk[]; litters?: Litter[];
    props?: [name: PropName, x: number, z: number, turn?: number][];
    heroes?: { model: string; x: number; z: number; y?: number; facing: number; clip: ClipName; talking?: boolean }[];
    fires?: Spot[]; flags?: [kind: FlagKind, x: number, z: number, high?: number][]; smoke?: [x: number, z: number, high: number, color?: string][];
}

type Pose = [x: number, z: number, facing: number, clip: ClipName, y?: number];
/** The same kind of people in several attitudes. */
const all = (kind: string, tint: string | undefined, poses: Pose[]): Member[] =>
    poses.map(([x, z, facing, clip, y = 0], i) => ({ kind, position: [x, y, z], facing, clip, tint, phase: Math.abs(x * 2.3 + z * 1.7) % 7, size: .97 + i % 4 * .018 }));
/** Someone in the saddle, with the horse. */
const rider = (kind: string, x: number, z: number, facing: number, tint?: string, horse = 'horse'): Member[] => [
    { kind: horse, position: [x, 0, z], facing, clip: 'idle', phase: Math.abs(x + z) % 5 }, { kind, position: [x, .64, z], facing, clip: 'ride', tint, phase: Math.abs(x) % 3 },
];

const UNION = '#3f5679', UNION_TINTS = [UNION, '#4a6184', '#394d6b'], GREY = '#928b7a', GREY_TINTS = [GREY, '#a08c6c', '#837d6f'];
const RED = '#a83a3c', BUFF = '#46628a', RAGS = ['#6b5a48', '#46628a', '#7a6a55', '#59606a'], WHITE = '#dfe0dc';
const GI = '#767352', GI_TINTS = [GI, '#6b6a4c', '#807a58'], KPA = '#a08d5c', FAMILY = ['hanbok-woman', 'hanbok-man', 'hanbok-woman-b', 'hanbok-man-b'];
const STEPPE = ['#7c5a48', '#6d6250', '#84604a'];

/** An army that goes home along a road: the file, the wounded beside it, the guns that stay behind. */
const retreat = (kind: string, tints: string[], bearer: string): Pick<Moment, 'walks' | 'litters'> => ({
    walks: [{ kinds: [kind], from: [-9, -26], to: [2.6, 9], count: 34, files: 2, gap: 2, tints }],
    litters: [{ kinds: [bearer, kind], from: [-4.5, -20], to: [5.4, 7], tint: tints[0], phase: .12 }],
});
const RESTING: Pose[] = [[4.4, 1.4, -.9, 'rest'], [5.6, .3, -1.2, 'rest'], [3.6, -1.2, -.5, 'lie'], [6.4, -2.2, -1, 'rest']];

export const MOMENTS: Record<string, Moment[] | undefined> = {
    'antietam-lost': [{
        at: [-20, 0, 0], ...retreat('civilwar', UNION_TINTS, 'general'),
        people: [...all('civilwar', UNION, RESTING), ...all('general', UNION, [[4.4, -1.6, -1.9, 'crouch'], [-6.4, 2, .9, 'look']]), ...rider('civilwar-rider', -6.6, -4.6, .5, UNION, 'horse-dark'), ...rider('civilwar-rider', -8.4, -6, .7, UNION)],
        props: [['brokenGun', 6.8, 2.4, -2.2], ['forage', 7.6, -5.4, -.5], ['covered', -5.6, 4, .3], ['crate', 3.2, 3, .4]], flags: [['us', -4.4, -7.6]],
        smoke: [[-20, -46, 13], [8, -58, 17], [26, -50, 11]],
    }, {
        // the envoys' carriage has stopped at Lee's headquarters
        at: [-24, 0, 50], heroes: [{ model: 'lee', x: -.7, z: 0, facing: .75, clip: 'think' }],
        people: [...all('victorian-gent', '#33333c', [[1, .3, -1.25, 'talk']]), ...all('victorian-elder', '#46382f', [[1.9, -.6, -1.2, 'listen']]), ...all('civilwar', GREY, [[-2.2, -1, .9, 'listen'], [-3.2, .5, 1.3, 'talk'], [4.6, -2.4, -.7, 'breathe'], [-5.2, -3, .4, 'breathe'], [-6.6, 1.6, 1.4, 'rest'], [-7.4, .5, 1.1, 'rest']]),
            ...rider('civilwar-rider', 5.8, -4.2, -.7, GREY, 'horse-dark')],
        props: [['sibley', -3.6, -5], ['wedge', 1.8, -7.5, .1], ['wedge', 5, -8.6, -.1], ['wedge', -8, -8.4, .3], ['map', -2.4, .9, .5], ['stack', 3.8, 1.8], ['stack', -5, 2.8], ['crate', -5.6, .4, .8]], fires: [[-6.4, .2]], flags: [['csa-battle', 3, -4.2, 4.6]],
    }],
    'gettysburg-lost': [{
        // prisoners go west past the guns they could not save, and Lee's men go east
        at: [-20, 0, 36],
        walks: [{ kinds: ['general'], from: [7, -14], to: [-4.6, 8], count: 22, files: 2, gap: 1.7, clip: 'captive', tints: UNION_TINTS }, { kinds: ['civilwar'], from: [-26, -10], to: [24, -13], count: 60, files: 4, gap: 1.5, clip: 'march', tints: GREY_TINTS }],
        people: [...all('civilwar', GREY, [[3.6, -1.8, -1.9, 'aim'], [-3.6, 3.4, .9, 'present'], [-.6, -5.6, .7, 'cheer']]), ...all('civilwar', UNION, [[5, 1.2, -.9, 'rest'], [6.1, .2, -1.1, 'lie'], [4.4, 2.6, -1.4, 'rest']]), ...rider('civilwar-rider', -5.8, -2.8, 1, GREY, 'horse-dark')],
        props: [['brokenGun', 6.2, -3, -1.1], ['brokenGun', -8.4, 0, .9], ['covered', 7.6, 3.4, -.4], ['stack', -4.2, .6]], flags: [['csa-battle', -7.4, -4.6, 4.8]], smoke: [[-16, -40, 12], [14, -46, 16]],
    }, {
        // the vote comes to the regiments: a clerk, a box, and a long line of men who want to go home
        at: [-36, 0, 86],
        people: [...all('victorian-clerk', '#3b3a42', [[-.1, -.9, .1, 'present']]), ...all('victorian-gent', '#4a3a30', [[-1.5, -1, .5, 'nod']]), ...all('civilwar', UNION, [[.3, .9, 3, 'present'], [1.6, 1.3, -2.3, 'wait'], [2.7, 1.5, -2, 'talk'], [3.8, 1.4, -1.9, 'listen'], [4.9, 1.8, -1.8, 'wait'], [6, 1.7, -1.8, 'look'], [7.1, 2.1, -1.8, 'wait'],
            [-4.4, 1.6, 1, 'rest'], [-5.6, .6, 1.2, 'rest'], [-5.2, 2.9, 1.6, 'rest'], [-3.2, -3.4, .4, 'think']])],
        props: [['payTable', 0, -.1], ['wedge', -5.4, -5.4, .2], ['wedge', -1.8, -6.4], ['wedge', 1.9, -6.4], ['wedge', 5.6, -5.6, -.2], ['stack', 3.4, -1.6], ['stack', -3, 3.2], ['crate', -6.6, 2, .5]], fires: [[-4.3, 0]], flags: [['us', 2.2, -3.4, 4.8]],
    }],
    'pusan-holds': [{
        at: [-2, 0, 60],
        walks: [{ kinds: ['seoul-man', 'seoul-man-2'], from: [-5, -20], to: [1.2, 9], count: 16, files: 2, gap: 1.9, clip: 'captive', tints: [KPA, '#8f8054', '#a8986a'] }, { kinds: FAMILY, from: [8, 9], to: [2.4, -22], count: 12, files: 2, gap: 2.2, clip: 'walk' }],
        litters: [{ kinds: ['general', 'm1'], from: [-8, -14], to: [-4.4, 7], phase: .1 }],
        people: [...all('m1', GI, [[-2.6, 1.8, .9, 'aim'], [-4.8, 1.6, .9, 'rest'], [-5.8, .4, 1.1, 'rest'], [-6.2, 2.6, 1.4, 'rest'], [2.9, -2.6, -1.2, 'breathe'], [6.4, 1.2, -1, 'rest']]), ...all('general', GI, [[5.4, 2, -2.4, 'crouch']]), ...all('m1', GI, [[4.9, .9, .7, 'lie']])],
        props: [['burntRed', -8, -6, .7], ['lorry', 10.4, -7.4, -.6], ['stores', 7.4, 2.8, .4], ['bags', -7.2, 4.4, .2]], smoke: [[-9, -7, 9, '#2f2c2a'], [-34, -52, 15], [28, -58, 18]],
    }, {
        at: [30, 0, 92], heroes: [{ model: 'macarthur', x: -.35, z: -1.15, facing: .1, clip: 'present', talking: true }],
        people: [...all('officer', '#8b8058', [[1.5, -.9, -.6, 'think'], [-1.9, -.7, .9, 'listen']]), ...all('sailor', undefined, [[2.4, .3, -1.5, 'listen']]), ...all('general', '#8b8058', [[-2.5, .6, 1.6, 'nod']]), ...all('m1', GI, [[4.4, 1.2, .1, 'breathe'], [-4.4, 1.2, 0, 'breathe']])],
        props: [['map', 0, 0], ['marquee', 0, -5.6], ['jeep', 6.2, .4, -.7], ['stores', -5.8, -.8, .7]], flags: [['un', -5.4, 1.2, 5], ['us-1960', 5.6, -2.4, 5]],
    }],
    'slow-march': [{
        at: [-5, 0, -48], walks: [{ kinds: ['m1'], from: [3, 10], to: [-6, -26], count: 30, files: 2, gap: 2.3, tints: GI_TINTS }, { kinds: FAMILY, from: [-9, -22], to: [-4.4, 8], count: 10, files: 1, gap: 2.4, clip: 'walk' }],
        litters: [{ kinds: ['general', 'm1'], from: [-1, -20], to: [6, 6], phase: .2 }],
        people: [...all('m1', GI, [[5.4, .4, -1, 'rest'], [6.6, -.8, -1, 'rest'], [5.9, 1.9, -1.7, 'rest']]), ...all('general', GI, [[4.2, -1.6, 1.4, 'crouch']]), ...all('m1', GI, [[5.2, -1.8, 1.2, 'lie']])],
        props: [['burnt', 7.6, -7, -.8], ['covered', -7.4, 1.6, .7], ['brokenHowitzer', -7.8, -4.6, 1], ['goods', -6.8, -9, .3]], smoke: [[7.6, -7, 9, '#2f2c2a'], [-30, -44, 16], [30, -54, 19]],
    }, {
        at: [26, 0, 40],
        people: [...all('m1', GI, [[-4.6, -.2, 3.1, 'aim'], [-3.4, .1, 3, 'prone'], [-1.9, .2, 3.2, 'prone-fire'], [2, .1, 3.1, 'aim'], [3.4, .3, 3, 'crouch'], [.6, 2.6, .3, 'rest'], [-1, 3.2, .9, 'rest'], [1.9, 3.3, -.8, 'rest'], [-5.2, 2.6, 1, 'think'], [5.6, 1.4, 2.8, 'look']])],
        props: [['bags', -4, -1.6, Math.PI], ['bags', 1.2, -1.8, Math.PI], ['bags', 6, -1.4, Math.PI + .2], ['stores', 3.6, 3, .3], ['stores', -3.4, 3.6, 1.4], ['marquee', -8, 3.4, .6]], fires: [[.4, 3.8]], smoke: [[-14, -40, 12], [12, -46, 17]],
    }],
    'pusan-falls': [{
        at: [0, 1.29, -12], heroes: [{ model: 'rhee', x: -.9, z: 1.2, facing: 2.7, clip: 'look' }],
        walks: [{ kinds: ['m1', ...FAMILY, 'm1'], from: [.9, 7], to: [.6, -13], count: 20, files: 2, gap: 1.5, tints: ['#8a8668', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#7b7858'] }],
        people: [...all('m1', GI, [[-1.7, -.6, 1.2, 'rest'], [-1.8, -2, 1.5, 'lie'], [1.9, 2.4, -1.3, 'present']]), ...all('hanbok-woman', undefined, [[-1.7, 2.6, 2.3, 'wait']]), ...all('coat-man', '#4b4640', [[-1.7, .3, 2.2, 'talk']])],
        props: [['bundles', -1.5, 1.9, .3], ['bundles', 1.9, -1.4, 1.2]],
    }, {
        // the quay the next morning
        at: [-34, 0, 58], heroes: [{ model: 'kim', x: 1.2, z: -.4, facing: -.2, clip: 'present', talking: true }],
        walks: [{ kinds: ['general'], from: [-12, -7], to: [14, -5.4], count: 16, files: 2, gap: 1.8, clip: 'captive', tints: GI_TINTS }],
        people: [...all('pva', KPA, [[-.4, -1.2, .3, 'cheer'], [2.8, -1.4, -.3, 'cheer'], [-1.9, .4, .9, 'listen'], [4, .2, -1, 'listen'], [-4.6, -2.8, .4, 'breathe'], [6, -2.8, -.4, 'aim']]), ...all('officer', KPA, [[2.5, -.4, -.8, 'clap']])],
        props: [['brokenHowitzer', -6, 1.2, .7], ['bundles', 5.4, 2, .4], ['bundles', -3.2, 3, 1.1], ['stores', 7, .4, .8]], smoke: [[-14, -26, 13, '#35312f'], [16, -30, 16]],
    }],
    'west-defeat': [{
        at: [24, 0, 30], heroes: [{ model: 'timur', x: 0, z: 0, facing: 2.5, clip: 'look' }],
        walks: [{ kinds: ['timurid-spear', 'timurid-man', 'timurid-spear-b'], from: [-4, -34], to: [-9, 9], count: 30, files: 3, gap: 1.9, clip: 'run', tints: STEPPE }, { kinds: ['timurid-rider'], from: [8, -36], to: [13, 9], count: 9, files: 2, gap: 4, clip: 'run', mount: true, tints: STEPPE }],
        people: [...all('timurid-man', STEPPE[0], [[-1.5, -1.1, .9, 'crouch']]), ...all('timurid-elder', undefined, [[1.6, .7, 2.6, 'think']]), ...all('timurid-spear', STEPPE[1], [[2.8, -.4, 2.8, 'breathe'], [-2.8, .7, 2.6, 'breathe']]), { kind: 'horse-grey', position: [3.8, 0, 1.6], facing: 2.1, clip: 'idle' }],
        props: [['sacks', -5.8, 3, .5]], smoke: [[-14, -42, 13], [2, -50, 17], [18, -46, 12]],
    }, {
        at: [-20, 0, 36], walks: [{ kinds: ['timurid-spear', 'timurid-man', 'timurid-archer', 'timurid-man-b'], from: [-13, -24], to: [4, 9], count: 28, files: 2, gap: 2.1, tints: STEPPE }],
        litters: [{ kinds: ['timurid-man', 'timurid-man-b'], from: [-8, -20], to: [6.4, 7], tint: STEPPE[1], phase: .3 }],
        people: [...all('timurid-man', STEPPE[2], [[5.2, .6, -1, 'rest'], [6.2, -.6, -1.1, 'rest'], [4.4, -1.6, -.7, 'lie']]), ...all('timurid-woman', undefined, [[5, -2.2, -2, 'crouch']]), { kind: 'camel', position: [7.4, 0, -4], facing: .6, clip: 'idle' }, ...rider('timurid-rider', -5.8, -1.8, .6, STEPPE[0], 'horse-dark')],
        props: [['goods', -7.4, 2.4, 1], ['sacks', 8.4, 1.4, -.9]], smoke: [[-16, -44, 14], [8, -52, 18]],
    }],
    'french-victory': [{
        at: [0, 0, -14], heroes: [{ model: 'cornwallis', x: 1, z: 0, facing: -1.45, clip: 'present' }],
        people: [...all('officer-1825', '#cfd4e2', [[-.9, .1, 1.5, 'present'], [-2.3, -.8, 1.1, 'listen']]), ...all('musketeer', WHITE, Array.from({ length: 14 }, (_, i): Pose => [-4 - (i % 2) * 1.2, 3 - (i / 2 | 0) * 1.3, 1.45, 'breathe'])),
            ...all('musketeer', RED, Array.from({ length: 12 }, (_, i): Pose => [4.4 + (i % 2) * 1.2, 1.8 - (i / 2 | 0) * 1.3, -1.45, i % 5 === 2 ? 'think' : 'breathe'])), ...all('musketeer', BUFF, [[-1.4, -6.4, .2, 'look'], [0, -6.8, 0, 'wait'], [1.4, -6.5, -.1, 'look']]), ...rider('officer-1825', -2.6, -3.6, .7, '#cfd4e2', 'horse-grey')],
        props: [['stack', 2.6, 3], ['stack', 3.4, -2.4], ['stack', 2.7, -4]], smoke: [[-20, -40, 12], [22, -44, 15]],
    }, {
        // the allies march past, the Americans sit by the road
        at: [2, 0, 27], walks: [{ kinds: ['musketeer'], from: [-18, -5.6], to: [18, -3.8], count: 48, files: 4, gap: 1.4, clip: 'march', tints: [WHITE] }],
        people: [...all('colonial-man', undefined, [[-3, 1.4, 2.6, 'rest'], [1.6, 2, -2.7, 'rest']]), ...all('musketeer', BUFF, [[-1.6, .9, 2.9, 'rest'], [-.2, 1.6, 3.1, 'wait'], [3, .8, -2.8, 'rest'], [4.4, 1.7, -2.5, 'think'], [-4.6, .8, 2.4, 'look']]), ...all('colonial-gent', '#5c4a3a', [[.9, .4, 3, 'look']])],
        props: [['stack', -5.8, 2], ['crate', 5.6, 1, .4], ['sacks', -8, 1.6, .9]], fires: [[1, 3.2]],
    }],
    'yorktown-defeat': [{
        at: [0, 0, -14], heroes: [{ model: 'washington', x: -3.6, z: 1, facing: 2.2, clip: 'look' }],
        walks: [{ kinds: ['musketeer', 'colonial-man', 'musketeer-b'], from: [3, -20], to: [1.6, 10], count: 26, files: 3, gap: 2.1, tints: RAGS }, { kinds: ['musketeer'], from: [-22, -15], to: [22, -17], count: 40, files: 2, gap: 1.6, clip: 'march', tints: [RED] }],
        litters: [{ kinds: ['colonial-worker', 'colonial-man-2'], from: [6, -16], to: [5, 7], phase: .1 }],
        people: [...all('officer-1825', BUFF, [[-4.9, .2, 2, 'present']]), ...all('musketeer', BUFF, [[-5.4, 3, 1.4, 'rest'], [-6.6, 2.2, 1.2, 'lie'], [6.6, .8, -1.2, 'rest']]), { kind: 'horse-grey', position: [-6.2, 0, -1.4], facing: 1, clip: 'idle' }],
        props: [['brokenGun', 7.6, -2.8, -.9], ['brokenGun', -7.2, -4.4, .6], ['covered', -8.4, 4.8, .4], ['crate', 6.2, 3, .3]], smoke: [[-7, -9, 7], [12, -30, 14], [-22, -36, 12]],
    }, {
        // an empty pay chest, and a gentleman who has come to talk with the Crown
        at: [2, 0, 36],
        people: [...all('colonial-gent', '#3f4a5c', [[-.1, -.9, .1, 'present']]), ...all('musketeer', BUFF, [[-1.4, .9, 2.5, 'argue'], [-2.6, 1.6, 2.4, 'argue'], [.9, 1.2, -2.7, 'listen']]), ...all('colonial-man', undefined, [[-3.6, .8, 2, 'listen'], [2, 1.9, -2.4, 'talk']]), ...all('colonial-worker', undefined, [[-5.4, 2, 1.8, 'rest'], [3.4, 3, -2, 'rest']]),
            ...all('colonial-gent', '#5c3a34', [[5.2, -2.4, 1.2, 'talk']]), ...all('officer-1825', RED, [[6.6, -2.2, -1.3, 'listen']]), ...rider('hussar', 8.2, -3.8, -.9, RED, 'horse-dark')],
        walks: [{ kinds: ['colonial-man', 'colonial-worker', 'colonial-man-2'], from: [-4, 0], to: [-15, -26], count: 7, files: 1, gap: 3.4 }],
        props: [['payTable', 0, -.1], ['wedge', -5, -5, .2], ['wedge', -1.6, -6], ['stack', -4, -1.6], ['crate', 2.6, -1.4, .4], ['sacks', -8, .4, .9]], fires: [[3.2, 1.6]],
    }],
    captured: [{
        at: [0, 0, -42], heroes: [{ model: 'washington', x: 0, z: 1, facing: -.1, clip: 'wait' }],
        walks: [{ kinds: ['hussar'], from: [-11, -17], to: [12, -6.4], count: 8, files: 2, gap: 4.6, clip: 'run', mount: true, tints: [RED] }, { kinds: ['colonial-man', 'musketeer', 'colonial-worker'], from: [-10, -15], to: [14, -4.4], count: 9, files: 2, gap: 4, clip: 'run', tints: RAGS }],
        people: [...all('musketeer', RED, [[-1.7, .5, .9, 'aim'], [1.7, .4, -.9, 'aim'], [-2.8, 2, 1.3, 'breathe']]), ...all('officer-1825', RED, [[1.3, 2.2, -2.5, 'present']]), ...all('colonial-man', undefined, [[-4.4, -.8, .4, 'captive'], [4.5, -1.2, -.5, 'captive']]), ...all('colonial-worker', undefined, [[-3.7, -1.9, .3, 'captive']]), ...all('colonial-man', undefined, [[3.8, .6, .8, 'lie'], [-5, 2.4, 2, 'lie']])],
        props: [['brokenGun', 5.2, 2.4, -1]], smoke: [[-14, -24, 11], [14, -26, 9]],
    }, {
        at: [0, 0, -2], walks: [{ kinds: ['colonial-man', 'colonial-worker', 'colonial-man-2'], from: [.6, 4], to: [-1.4, -24], count: 9, files: 1, gap: 2.8 }],
        people: [...all('musketeer', BUFF, [[-1.7, 1.2, 1.3, 'rest']]), ...all('colonial-man', undefined, [[-2.2, -.2, .9, 'rest'], [1.9, .2, -1.2, 'think']]), ...all('colonial-woman', undefined, [[2.4, -1.2, -2.4, 'cheer']]), ...all('colonial-free', undefined, [[-1.4, -1.8, .4, 'wait']])],
        props: [['goods', 2.6, -4.4, .2], ['stack', -2.4, 2.6], ['crate', 2.3, 2, .5]], fires: [[-1, .4]],
    }],
    'berlin-lost': [{
        at: [6, 0, 20], walks: [{ kinds: ['m1'], from: [-12, 2.6], to: [5.4, -2.6], count: 18, files: 2, gap: 1.7, tints: GI_TINTS }],
        people: [...all('utility-woman', undefined, [[-3.6, 3.4, 2.9, 'wait'], [2.4, 3, -2.8, 'look']]), ...all('coat-man', '#5d5248', [[-2.4, 3.7, 3, 'look'], [1.2, 3.6, -3, 'think'], [3.7, 3.7, -2.7, 'wait']]), ...all('headscarf-woman', undefined, [[-5, 3.7, 2.7, 'wait']]), ...all('boy', undefined, [[-1.5, 3, 3, 'cheer']]),
            ...all('officer', '#9b916a', [[6.6, .4, -1.2, 'look']]), ...all('soviet-officer', undefined, [[-1.4, -5.6, .1, 'breathe'], [.4, -5.8, 0, 'talk']])],
        props: [['lorry', 7.4, -3.4, 1.9], ['lorry', 4.6, -9, 2.2], ['jeep', -7, -3.6, 1.1], ['stores', 3.6, .6, .5]],
    }, {
        // a meeting of strikers round a man on a crate
        at: [62, 0, 22], people: [...all('worker', undefined, [[0, -.6, .1, 'argue', .94]]), ...all('coat-man', '#5b5148', [[-1.6, 1.2, 2.6, 'listen'], [.3, 1.6, 3.1, 'clap'], [2, 1.1, -2.6, 'cheer'], [-3.1, 1.9, 2.4, 'cheer'], [3.5, 2, -2.4, 'listen'], [-4.4, .4, 1.8, 'clap'], [-2.6, 3.1, 2.7, 'listen'], [1.2, 3, -2.9, 'cheer']]),
            ...all('cap-worker', undefined, [[-.8, 2.5, 2.9, 'cheer'], [2.9, .2, -2.1, 'clap'], [4.6, .8, -2, 'cheer'], [-2.6, .3, 2, 'listen'], [-3.8, 3.4, 2.6, 'clap'], [2.8, 3.4, -2.7, 'listen']]), ...all('utility-woman', undefined, [[-1.9, 2.2, 2.8, 'clap'], [4, 3.2, -2.5, 'listen']]), ...all('cap-man', undefined, [[-5.2, 1.8, 2.1, 'listen'], [5.6, 2.2, -2.1, 'clap'], [-1.8, -1.6, .4, 'breathe'], [1.8, -1.7, -.4, 'breathe']])],
        props: [['crate', 0, -.6, 0]],
    }],
    'invasion-fails': [{
        // seen from the land: the prisoners pass along the beach, the wrecks burn at the water
        at: [14, 0, 30], turn: Math.PI, walks: [{ kinds: ['general'], from: [-14, -2.4], to: [14, -4.4], count: 20, files: 2, gap: 1.8, clip: 'captive', tints: GI_TINTS }],
        people: [...all('m1', GI, [[-4.4, .8, .7, 'rest'], [-5.4, 0, .9, 'rest'], [-3.8, -.4, .5, 'lie']]), ...all('police-armed', '#7a7c55', [[-2.4, .4, 2.9, 'aim'], [2.8, .2, 3.1, 'aim'], [5.4, -.6, 2.8, 'breathe'], [4, 1.6, -.6, 'cheer']]), ...all('worker', '#7a7c55', [[.4, 1.2, -.3, 'cheer'], [1.4, .8, -.6, 'cheer']]), ...all('general', GI, [[-3, -.8, -1.4, 'crouch']])],
        props: [['burnt', 6.8, -6.6, .8], ['covered', -7.6, 1.4, .5], ['stores', 7, 1, .5], ['brokenHowitzer', -8, -5, .9]], smoke: [[6.8, -6.6, 10, '#2c2a29']],
    }, {
        at: [-15, 0, -34], heroes: [{ model: 'castro', x: .1, z: -.2, facing: .7, clip: 'talk', talking: true }],
        people: [...all('soviet-officer', undefined, [[1.4, -.2, -1.1, 'talk']]), ...all('soviet-officer-2', undefined, [[2.4, .6, -1.5, 'listen']]), ...all('cap-worker', undefined, [[-3.2, -2.4, .8, 'listen'], [4.4, -3, -.6, 'breathe'], [5.4, -2.2, -.8, 'talk']]), ...all('police-armed', '#7a7c55', [[-2.6, .6, 1.2, 'breathe'], [-4.4, 1.2, 1.2, 'listen']])],
        props: [['map', .1, -1.5], ['jeep', -6.2, -1.8, .7], ['stores', 4.6, .6, .3]],
    }],
    'convoy-through': [{
        at: [28, 0, -18],
        people: [...all('utility-woman', undefined, [[-1.8, .4, -1.9, 'cheer'], [1.4, 1.2, -2, 'cheer'], [3.6, -.4, -1.7, 'clap']]), ...all('coat-man', '#5d5248', [[-.6, -.6, -1.7, 'cheer'], [2.4, .2, -1.8, 'cheer'], [5, .8, -1.8, 'cheer'], [-3.4, 1.4, -2.1, 'cheer']]), ...all('headscarf-woman', undefined, [[.4, .8, -1.9, 'cheer'], [4.4, 2, -2, 'cheer']]), ...all('boy', undefined, [[-1.1, 1.3, -1.9, 'cheer'], [2.9, 1.4, -1.9, 'cheer']]), ...all('girl', undefined, [[-2.5, -.6, -1.7, 'cheer']])],
    }, {
        at: [-31, 0, 6], litters: [{ kinds: ['general', 'm1'], from: [-4, -8], to: [5.4, 3.4], phase: .1 }],
        people: [...all('m1', GI, [[-2.2, .8, 2.7, 'think'], [.4, 1.4, 3, 'look'], [4.6, -.6, -1, 'rest'], [5.4, .6, -1.3, 'rest']]), ...all('police-armed', '#7d7850', [[-1.8, -6.6, .1, 'breathe'], [.4, -7, 0, 'look'], [2.6, -6.6, -.2, 'breathe']]), ...all('soviet-officer', undefined, [[-.6, -5.8, .1, 'look']])],
        props: [['burnt', -5.2, -2.8, .7], ['burntRed', 5, -5.4, -.9], ['covered', -1, -.6, .1], ['lorry', 8.6, -2.4, -.5]], smoke: [[-5.2, -2.8, 9, '#2c2a29'], [5, -5.4, 11, '#2c2a29']],
    }],
};
