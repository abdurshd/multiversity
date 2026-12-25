/* Every kind of vehicle: what it looks like, who pulls and who drives it, how long, how wide and how fast it is. In metres. */
import type { BufferGeometry } from 'three';
import type { Triple } from '../../battle/machines';
import type { sound } from '../../audio/sound';
import type { ClipName } from '../../people/clips';
import { AXLES, TREAD, buildCab, buildCart, buildCarWheel, buildLandau, buildPhaeton, buildTram } from '../greatwar/motors';
import { buildArmyTruck, buildSaloon } from '../coldwar/machines';
import { buildAmbulance, buildDeliveryVan, buildJeep, buildTrolleybus } from '../vehicles';
import {
    buildArba, buildBicycle, buildBlackTaxi, buildBus, buildCar, buildCoach, buildCourier, buildDrone, buildGlider, buildHandcart, buildKick, buildMoped, buildPack, buildRotor, buildSledge, buildTug, ROTORS, spoked, tyred, wired,
} from './carts';

export interface Craft {
    /** Nothing for a rider or a walker: then only the crew is drawn. */
    body?: () => BufferGeometry;
    wheels?: { build: () => BufferGeometry; radius: number; at: Triple[]; /** Turns about the upright, for rotors. */ flat?: boolean }[];
    /** Animals in front, or the one that is ridden or loaded: across, ahead. */
    team?: { kind: string; at: [number, number]; size?: number }[];
    /** Who sits or walks with it. `kinds` take turns from one vehicle to the next. */
    crew?: { kinds: readonly string[]; at: Triple; clip: ClipName; tint?: readonly string[]; /** Walks beside it and stops when it stops. */ foot?: boolean; /** Leans forward. */ pitch?: number }[];
    front: number; back: number; half: number;
    /** Metres a second. */
    pace: number;
    call: Parameters<typeof sound.makeWay>[0];
    noise?: Parameters<typeof sound.passing>[0];
    /** Runs on rails and cannot go round anybody. */
    rails?: boolean;
    /** Flies at this height and is in nobody's way. */
    high?: number;
    /** How much dust or spray it throws up. */
    stir?: number;
}

const four = (x: number, y: number, front: number, back: number): Triple[] => [[-x, y, front], [x, y, front], [-x, y, back], [x, y, back]];
const pair = (x: number, y: number, z: number): Triple[] => [[-x, y, z], [x, y, z]];
const MEN = { timur: ['timurid-man', 'timurid-elder'], colony: ['colonial-worker', 'colonial-man-2'], paris: ['sansculotte-2', 'colonial-worker'], victorian: ['worker', 'victorian-man-2'], cap: ['cap-worker', 'cap-man'], wool: ['#4b4238', '#3c4654', '#5d4a3a'] } as const;

/** A man who pushes a barrow ahead of him. */
const barrow = (goods: Parameters<typeof buildHandcart>[0], kinds: readonly string[], tint?: readonly string[], paint?: string): Craft => ({
    body: buildHandcart(goods, paint), wheels: [{ build: spoked(.46, 10), radius: .46, at: pair(.55, .46, .1) }],
    crew: [{ kinds, at: [0, 0, -1.78], clip: 'walk', foot: true, tint }], front: .95, back: 2.1, half: .55, pace: 1, call: 'shout', noise: 'cart', stir: .3,
});
const wagon = (load: 0 | 1 | 2, kinds: readonly string[], horses: 1 | 2 = 2): Craft => ({
    body: () => buildCart(load, true), wheels: [{ build: spoked(.6, 12), radius: .6, at: pair(.82, .6, -1) }, { build: spoked(.46, 10), radius: .46, at: pair(.74, .46, 1.15) }],
    team: horses === 2 ? [{ kind: 'draught', at: [-.52, 3.4] }, { kind: 'draught', at: [.52, 3.4] }] : [{ kind: 'draught', at: [0, 3.4] }],
    crew: [{ kinds, at: [0, .92, 1.32], clip: 'sit', tint: MEN.wool }], front: 4.8, back: 1.95, half: .95, pace: 1.15, call: 'shout', noise: 'cart', stir: 1,
});
const landau = (kinds: readonly string[], guests: readonly string[]): Craft => ({
    body: () => buildLandau(true), wheels: [{ build: spoked(.62, 14, '#a8432f'), radius: .62, at: pair(.78, .62, -1.05) }, { build: spoked(.46, 12, '#a8432f'), radius: .46, at: pair(.7, .46, 1.2) }],
    team: [{ kind: 'horse-dark', at: [-.5, 3.4] }, { kind: 'horse-dark', at: [.5, 3.4] }],
    crew: [{ kinds, at: [0, 1.08, 1.3], clip: 'sit', tint: ['#23262a'] }, { kinds: guests, at: [.28, .62, -.66], clip: 'sit' }, { kinds: guests.slice(1), at: [-.28, .62, -.66], clip: 'sit' }],
    front: 4.8, back: 1.9, half: .95, pace: 1.7, call: 'shout', noise: 'cart', stir: .7,
});
const motor = (body: () => BufferGeometry, kinds: readonly string[], seat: Triple): Craft => ({
    body, wheels: [{ build: buildCarWheel, radius: .52, at: four(TREAD, .52, AXLES[1], AXLES[0]) }], crew: [{ kinds, at: seat, clip: 'sit', tint: ['#4b4238', '#2f3438'] }],
    front: 2.8, back: 2.7, half: 1, pace: 3.4, call: 'bulb', noise: 'motor', stir: 1.2,
});
const car = (paint: string, square: boolean): Craft => ({
    body: buildCar(paint, square), wheels: [{ build: tyred(.33, .2, square ? '#c4c8c8' : '#aeb6ba', square ? 4 : 5), radius: .33, at: four(square ? .76 : .84, .33, 1.32, -1.3) }],
    front: 2.35, back: 2.3, half: .95, pace: 5, call: square ? 'horn' : 'chirp', noise: square ? 'motor' : 'hum', stir: .7,
});
const pedal = (paint: string, kinds: readonly string[], hot?: string): Craft => ({
    body: buildBicycle(paint, hot), wheels: [{ build: wired(.34), radius: .34, at: [[0, .34, .56], [0, .34, -.5]] }], crew: [{ kinds, at: [0, .42, -.16], clip: 'ride', pitch: .16 }],
    front: 1, back: 1, half: .35, pace: 3.4, call: 'bell', stir: .1,
});
const led = (beast: string, tall: number, bale: string, wide: number, kinds: readonly string[], tint?: readonly string[]): Craft => ({
    body: buildPack(tall, bale, wide), team: [{ kind: beast, at: [0, 0] }], crew: [{ kinds, at: [-.5, 0, beast === 'camel' ? 2.1 : 1.45], clip: 'walk', foot: true, tint }],
    front: beast === 'camel' ? 2.4 : 1.8, back: 1.4, half: .7, pace: .95, call: 'shout', noise: 'cart', stir: .5,
});
const rider = (horse: string, kinds: readonly string[], tint?: readonly string[]): Craft => ({
    team: [{ kind: horse, at: [0, 0] }], crew: [{ kinds, at: [0, .64, -.02], clip: 'ride', tint }], front: 1.5, back: 1.3, half: .5, pace: 1.35, call: 'shout', stir: .6,
});

export const FLEET = {
    arba: { ...wagon(1, MEN.timur, 1), body: buildArba('sacks'), wheels: [{ build: spoked(.98, 14, '#6b4e31'), radius: .98, at: pair(.86, 1.02, 0) }], team: [{ kind: 'horse-light', at: [0, 2.35] }], crew: [{ kinds: ['timurid-man', 'timurid-elder'], at: [0, .84, .86], clip: 'sit' as const, tint: ['#8a5a3c', '#2f5d6b'] }], front: 3.8, back: 1.5, half: 1.05 },
    'arba-melons': { ...wagon(1, MEN.timur, 1), body: buildArba('melons'), wheels: [{ build: spoked(.98, 14, '#6b4e31'), radius: .98, at: pair(.86, 1.02, 0) }], team: [{ kind: 'horse', at: [0, 2.35] }], crew: [{ kinds: ['timurid-elder', 'timurid-man'], at: [0, .84, .86], clip: 'sit' as const }], front: 3.8, back: 1.5, half: 1.05 },
    camel: led('camel', 1.92, '#7d3b34', .52, MEN.timur, ['#6b5846', '#8a5a3c', '#3c5a58']),
    donkey: led('donkey', 1.06, '#a8946c', .4, ['timurid-man', 'timurid-elder'], ['#5d6b48', '#7a4a34']),
    'rider-timur': rider('horse', ['timurid-man'], ['#2f5d6b', '#7d3b34']),
    'barrow-timur': barrow('melons', MEN.timur),
    coach: { ...landau(['colonial-worker', 'colonial-man-2'], ['colonial-man', 'colonial-woman']), body: () => buildCoach('#3c4a58'), wheels: [{ build: spoked(.7, 14, '#a8842f'), radius: .7, at: pair(.76, .7, -1.1) }, { build: spoked(.5, 12, '#a8842f'), radius: .5, at: pair(.7, .5, 1.35) }], crew: [{ kinds: ['colonial-worker', 'colonial-man-2'], at: [0, 1.2, 1.46], clip: 'sit' as const }] },
    'coach-paris': { ...landau(['sansculotte-2'], []), body: () => buildCoach('#5a2a26'), wheels: [{ build: spoked(.7, 14, '#a8842f'), radius: .7, at: pair(.76, .7, -1.1) }, { build: spoked(.5, 12, '#a8842f'), radius: .5, at: pair(.7, .5, 1.35) }], crew: [{ kinds: ['sansculotte-2', 'colonial-worker'], at: [0, 1.2, 1.46], clip: 'sit' as const }] },
    'wagon-colony': wagon(1, MEN.colony),
    'wagon-paris': wagon(1, MEN.paris, 1),
    'wagon-west': wagon(1, MEN.victorian),
    'wagon-moving': wagon(0, MEN.victorian),
    'wagon-hay': wagon(2, MEN.cap),
    'wagon-cap': wagon(1, MEN.cap, 1),
    'barrow-colony': barrow('casks', MEN.colony),
    'barrow-paris': barrow('greens', MEN.paris),
    'barrow-cap': barrow('crates', MEN.cap, ['#4b4238', '#5d4a3a']),
    'barrow-korea': barrow('sacks', ['korea-man', 'hanbok-man']),
    'barrow-rubble': barrow('furniture', ['coat-man', 'cap-worker'], ['#4b4238', '#5d5648']),
    'rider-west': rider('horse', ['victorian-man-2', 'worker'], ['#4b4238', '#5a4030']),
    'rider-union': rider('horse-dark', ['civilwar'], ['#46597a']),
    landau: landau(['coat-man', 'elder-coat'], ['victorian-man-2', 'victorian-woman-3']),
    'landau-gray': landau(['victorian-man', 'coat-man'], ['victorian-man-2', 'victorian-woman-2']),
    phaeton: motor(buildPhaeton, ['coat-man', 'cap-man'], [.36, .92, .02]),
    cab: motor(buildCab, ['cap-man', 'cap-worker'], [.3, .72, .12]),
    tram: { body: buildTram, crew: [{ kinds: ['cap-man'], at: [0, .87, 3.5], clip: 'idle' as const, tint: ['#2f3a4a'] }, { kinds: ['victorian-woman-3', 'cloche-woman'], at: [.55, .88, .7], clip: 'sit' as const }, { kinds: ['cap-worker', 'coat-man'], at: [-.55, .88, -.4], clip: 'sit' as const }], front: 4.4, back: 4.4, half: 1.15, pace: 3, call: 'gong' as const, noise: 'tram' as const, rails: true },
    sledge: { body: buildSledge, team: [{ kind: 'horse-dark', at: [0, 2.6] }], crew: [{ kinds: ['coat-man', 'elder-coat'], at: [0, .34, .66], clip: 'sit' as const, tint: ['#3c4654', '#5d3a34'] }, { kinds: ['victorian-man'], at: [0, .32, -.4], clip: 'sit' as const }], front: 3.9, back: 1.3, half: .7, pace: 2, call: 'bell' as const, noise: 'cart' as const, stir: .8 },
    taxi: { body: buildBlackTaxi, wheels: [{ build: tyred(.38, .17, '#c3c5bf', 6), radius: .38, at: four(.72, .38, 1.4, -1.35) }], front: 2.2, back: 2.3, half: .95, pace: 4.2, call: 'horn' as const, noise: 'motor' as const, stir: .5 },
    bus: { body: buildBus, wheels: [{ build: tyred(.5, .24, '#a92820', 6), radius: .5, at: four(1.02, .5, 3.05, -2.2) }], crew: [{ kinds: ['cap-man'], at: [.4, .5, -3.7], clip: 'idle' as const, tint: ['#2b3442'] }], front: 4.1, back: 4.2, half: 1.2, pace: 3.6, call: 'horn' as const, noise: 'motor' as const, stir: .8 },
    bicycle: pedal('#1f2a24', ['cap-man', 'cap-worker']),
    'bicycle-post': pedal('#7d2a22', ['korea-man']),
    truck: { body: () => buildArmyTruck(), wheels: [{ build: tyred(.47, .24, '#5d6845', 6), radius: .47, at: [...four(.87, .46, 2.05, -.95), ...pair(.92, .46, -2.1)] }], front: 3.1, back: 3.8, half: 1.2, pace: 3.4, call: 'horn' as const, noise: 'motor' as const, stir: 1.4 },
    jeep: { body: () => buildJeep(), wheels: [{ build: tyred(.39, .2, '#5b6340', 5), radius: .39, at: four(.67, .38, 1.02, -1.02) }], crew: [{ kinds: ['m1'], at: [-.33, .44, -.2], clip: 'sit' as const, tint: ['#7a7a5a'] }], front: 1.7, back: 1.9, half: .9, pace: 4, call: 'horn' as const, noise: 'motor' as const, stir: 1.2 },
    saloon: { body: () => buildSaloon('#2c2f33'), wheels: [{ build: tyred(.375, .18, '#8d9496', 6), radius: .375, at: four(.7, .37, 1.45, -1.35) }], front: 2.4, back: 2.4, half: .92, pace: 4, call: 'horn' as const, noise: 'motor' as const, stir: .7 },
    trolleybus: { body: () => buildTrolleybus(), front: 6.2, back: 6.7, half: 1.35, pace: 3.4, call: 'horn' as const, noise: 'hum' as const, stir: .7 },
    van: { body: () => buildDeliveryVan(), front: 2.7, back: 2.5, half: 1, pace: 4, call: 'horn' as const, noise: 'motor' as const, stir: .6 },
    volga: car('#23272b', true), lada: car('#c9bfa4', true), 'lada-red': car('#8c2f26', true), 'lada-blue': car('#5f7f94', true), pony: car('#d9d3c0', true), 'pony-green': car('#3f8f5f', true),
    electric: car('#e9edee', false), 'electric-blue': car('#2f5f8f', false), 'electric-red': car('#a8342c', false),
    ambulance: { body: () => buildAmbulance(), front: 3.1, back: 3, half: 1.15, pace: 4, call: 'chime' as const, noise: 'motor' as const, stir: .6 },
    kick: { body: buildKick('#2fae8f'), wheels: [{ build: tyred(.11, .05, '#aeb6ba', 3), radius: .11, at: [[0, .11, .36], [0, .11, -.46]] }], crew: [{ kinds: ['modern-man-3', 'modern-woman-4', 'modern-man-6', 'modern-woman-2'], at: [0, .19, -.12], clip: 'breathe' as const, pitch: .05 }], front: .7, back: .7, half: .35, pace: 3, call: 'bell' as const, noise: 'hum' as const },
    meals: { body: buildMoped('#e3b01f', '#e3b01f'), wheels: [{ build: tyred(.25, .1, '#b9bdbd', 5), radius: .25, at: [[0, .25, .68], [0, .25, -.62]] }], crew: [{ kinds: ['modern-man-2', 'modern-man-4'], at: [0, .28, -.32], clip: 'sit' as const, tint: ['#e3b01f'] }], front: 1.1, back: 1.3, half: .42, pace: 4, call: 'chirp' as const, noise: 'hum' as const, stir: .3 },
    'meals-bike': pedal('#30363a', ['modern-man-2', 'modern-woman-1'], '#2f9fbf'),
    courier: { body: buildCourier('#f0f2f0'), wheels: [{ build: tyred(.11, .07, '#8d9698', 4), radius: .11, at: [...four(.27, .11, .24, -.24), ...pair(.27, .11, 0)] }], front: .45, back: .45, half: .32, pace: 1.1, call: 'chirp' as const, noise: 'hum' as const },
    drone: { body: buildDrone('#eef0ee'), wheels: [{ build: buildRotor, radius: .02, at: ROTORS, flat: true }], front: .6, back: .6, half: .6, pace: 3.2, call: 'chirp' as const, noise: 'hum' as const, high: 6.4 },
    glider: { body: buildGlider('#e8ece6'), front: 2.3, back: 2.3, half: 1, pace: 4.4, call: 'chime' as const, noise: 'hum' as const, stir: .4 },
    'glider-teal': { body: buildGlider('#2f8f8a'), front: 2.3, back: 2.3, half: 1, pace: 4.4, call: 'chime' as const, noise: 'hum' as const, stir: .4 },
    tug: { body: buildTug, wheels: [{ build: tyred(.26, .16, '#8d9698', 5), radius: .26, at: four(.5, .26, .78, -.78) }], crew: [{ kinds: ['sailor'], at: [0, .3, -.52], clip: 'sit' as const, tint: ['#d8cf9a'] }], front: 1.5, back: 1.4, half: .72, pace: 2, call: 'horn' as const, noise: 'motor' as const },
} satisfies Record<string, Craft>;
export type CraftId = keyof typeof FLEET;
