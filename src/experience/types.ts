// ─── Multiversity 3D Experience: core types ────────────────────────────────

import type { ClipName } from './people/clips';

export type Vec3 = [number, number, number];

export type ExperiencePhase =
    | 'loading'
    | 'cinematic'
    | 'explore'
    | 'choice'
    | 'battle'
    | 'ride'
    | 'sneak'
    | 'ending';

export type StatKey = 'chaos' | 'freedom' | 'diplomacy' | 'strength';
export type StatEffects = Partial<Record<StatKey, number>>;

// ─── Camera ────────────────────────────────────────────────────────────────

/** One cinematic shot: camera glides along `path` while aiming along `lookPath`. */
export interface CameraShot {
    /** Camera positions interpolated with a Catmull-Rom spline (>= 2 points). */
    path: Vec3[];
    /** Look-at targets, also splined (1 point = fixed target). */
    lookPath: Vec3[];
    /** Seconds the shot lasts. */
    duration: number;
    fov?: number;
}

// ─── Narration ─────────────────────────────────────────────────────────────

export interface NarrationLine {
    speaker?: string;
    text: string;
    /** An ending's line told only to players who carry this flag. */
    when?: string;
    /** Seconds before this line yields to the next (after typing finishes). */
    hold?: number;
}

// ─── Hotspots (free exploration) ───────────────────────────────────────────

export interface Hotspot {
    /** The close-up is seen through a pair of big binoculars. */
    glasses?: boolean;
    id: string;
    position: Vec3;
    label: string;
    icon?: string;
    /** Lore card shown when clicked. */
    title: string;
    description: string;
    /** Camera pushes here while the card is open. */
    closeUp?: CameraShot;
    /** Clicking this hotspot advances the story to `next` beat. */
    advancesTo?: string;
    /** Character id who says the description (talking to a person, not reading a sign). */
    speaker?: string;
    /** The stop is about somebody who stands near it: the figure of this name or kind, or the nearest one. */
    person?: boolean | string;
    /** What the eye goes to, when that lies farther off than the stop. */
    look?: Vec3;
    /** The label already says what to do ("Answer the Envoy"), so it is not put behind "Talk to". */
    deed?: boolean;
    effects?: StatEffects;
}

// ─── Deeds (things done by hand while walking) ─────────────────────────────

/** Objects that a player can carry; `walk/things.ts` models them. */
export type ThingId = 'jar' | 'soup' | 'module' | 'basket' | 'poster' | 'telegram' | 'keg' | 'route' | 'sandbag' | 'loaf' | 'flask' | 'stretcher' | 'mug' | 'case' | 'tiles' | 'stone' | 'candles' | 'mailbag' | 'bundle' | 'clay' | 'forme' | 'flour' | 'typewriter' | 'slab';

/** Something the player does by hand in a walking scene. Never needed to go on with the story. */
export interface Deed {
    id: string;
    /** Where the work is done, or where the thing waits to be picked up. */
    at: Vec3;
    /** One short verb for the key button. */
    verb: string;
    /** Seconds the key is held; absent or 0 means a tap. */
    hold?: number;
    /** What is picked up here, and where it is wanted. */
    carry?: { thing: ThingId; to: Vec3; verb: string; hold?: number };
    /** Added to the run when the deed is done. Later scenes and endings can ask for it. */
    flag: string;
    /** One line in answer, by a character of the episode or by somebody named here. */
    reply: string;
    speaker?: string;
    name?: string;
}

/** Somebody in the street with one line to say. */
export interface Murmur {
    id: string;
    /** Crowd figure who says it. */
    kind: string;
    at: Vec3;
    facing?: number;
    /** What he or she does before the player comes. */
    clip?: ClipName;
    tint?: string;
    line: string;
}

// ─── Choices ───────────────────────────────────────────────────────────────

export interface ExperienceChoice {
    id: string;
    label: string;
    description: string;
    icon?: string;
    effects?: StatEffects;
    /** Flags appended to the run state (used by ending resolver). */
    flags?: string[];
    next: string;
    /** This is the road real history took (drives the Ghost of History cues). */
    historical?: boolean;
    /** Character id who argues for this option; the camera turns to them when it is picked. */
    speaker?: string;
}

// ─── Battle ────────────────────────────────────────────────────────────────

export type UnitType = 'infantry' | 'cavalry' | 'archer';
export type BattleSide = 'player' | 'enemy';

export interface ArmyConfig {
    side: BattleSide;
    name: string;
    color: string;
    accentColor: string;
    infantry: number;
    cavalry: number;
    archers: number;
    /** Damage multiplier. */
    attack: number;
    /** Damage resistance multiplier (higher = tougher). */
    defense: number;
    /** Modern era only: helmet style. */
    helmet?: Helmet;
}

export interface TacticalOption {
    id: string;
    label: string;
    description: string;
    icon?: string;
    effects?: StatEffects;
    flags?: string[];
    /** Battle modifiers applied when chosen. */
    mod: BattleModifier;
}

export interface BattleModifier {
    /** Spawn extra player cavalry on a flank. */
    flankCavalry?: number;
    /** Multiply player archer damage; also ignites fire arrow particles. */
    archerDamageMult?: number;
    /** Trigger a catapult barrage of N stones at enemy mass. */
    catapultBarrage?: number;
    /** Multiply player attack / defense globally. */
    attackMult?: number;
    defenseMult?: number;
    /** Same for the enemy (e.g. their reinforcements arrive). */
    enemyAttackMult?: number;
    enemyReinforcements?: number;
    /** Player morale shock, positive or negative (0-1 scale of damage to morale). */
    moraleShift?: number;
}

export interface TacticalEvent {
    id: string;
    /** Fires once when battle time passes this many seconds… */
    atTime?: number;
    /** …or when the given side's morale dips below this 0-1 fraction. */
    whenMoraleBelow?: { side: BattleSide; value: number };
    title: string;
    prompt: string;
    options: TacticalOption[];
}

export type BattleTheme = 'great-wall' | 'anatolia' | 'steppe' | 'colonial';
/** Weapons era: picks soldier models, siege engines and order names. */
export type BattleEra = 'medieval' | 'musket' | 'modern' | 'ww2';
/** Modern-era soldier headgear (picks the helmet silhouette). */
export type Helmet = 'brodie' | 'adrian' | 'stahlhelm' | 'pickelhaube' | 'kepi' | 'm1';
/** Alternative labels and icons for the Rally / Strike / Charge orders. */
export type OrderSet = 'street' | 'future';
export type BattleOutcome = 'victory' | 'defeat' | 'pyrrhic';

export type FieldPoint = [x: number, z: number];
export type BattleTerrain = 'wall' | 'ridge' | 'road' | 'river' | 'beach' | 'trench' | 'minefield' | 'field';

export interface FormationAnchor {
    at: FieldPoint;
    /** A short route in world coordinates. Spread limits how far ranks fan out. */
    route?: { at: FieldPoint; spread?: number }[];
    /** Keep the formation in place while the other line closes. */
    hold?: boolean;
    /** Room behind the front, in scene units. */
    depth?: number;
    /** Damage resistance against ranged attacks while holding cover. */
    cover?: number;
    width?: number;
    /** Radians. By default the formation faces the opposing anchor. */
    facing?: number;
}

export interface BattleDeployment {
    player: FormationAnchor;
    enemy: FormationAnchor;
    objective: { at: FieldPoint; terrain: BattleTerrain };
    /** Outline of the terrain feature, displayed on the deployment map. */
    landmark?: FieldPoint[];
    /** Ground elevation for rendered models on slopes and crossings. */
    elevation?: (x: number, z: number) => number;
}

export interface BattleConfig {
    id: string;
    name: string;
    objective: string;
    theme: BattleTheme;
    era?: BattleEra;
    player: ArmyConfig;
    enemy: ArmyConfig;
    events: TacticalEvent[];
    deployment?: BattleDeployment;
    /** Beat to jump to per outcome. */
    onVictory: string;
    onDefeat: string;
    /** Character who leads the player army (stands behind the lines, name plate shown). */
    commander?: string;
    /** Names for the three orders when the era's defaults do not fit (street fighting, the future). */
    orders?: OrderSet;
    /** Flags set automatically: `<id>:victory` | `<id>:defeat` | `<id>:pyrrhic`. */
}

// ─── Characters (real historical people as stylized 3D figures) ────────────

/** Silhouette + headwear preset for a hero figure. */
export type CharacterOutfit = 'emir' | 'prince' | 'scholar' | 'general' | 'colonial-general' | 'statesman' | 'king' | 'queen' | 'napoleonic' | 'stovepipe' | 'frock-coat' | 'civil-war-general' | 'pickelhaube' | 'plumed-helmet' | 'homburg' | 'peaked-cap' | 'beret'
    | 'suit' | 'labcoat' | 'scrubs' | 'jumpsuit' | 'casual' | 'fatigues';
export type CharacterPose = 'idle' | 'command' | 'think' | 'sit';

export interface CharacterDef {
    id: string;
    name: string;
    role: string;
    /** Face texture cropped from the chapter portrait (scripts/extract-faces.py). */
    face: string;
    outfit: CharacterOutfit;
    /** Head/hand colour matched to the face crop (public/images/chapters/face-skin-tones.json). */
    skin?: string;
    /** Hair cap colour for bare-headed characters (statesman). */
    hair?: string;
    /** Hat colour for outfits with a felt hat (civil-war-general). */
    hat?: string;
    /** Receding hairline (hair only at the back and sides). */
    balding?: boolean;
    /** Breeches + waistcoat colour for coat-style outfits. */
    breeches?: string;
    robe: string;
    accent: string;
}

/** Where a character stands in a beat. */
export interface CastPlacement {
    id: string;
    position: Vec3;
    /** Rotation around Y in radians (0 = facing +Z). */
    facing?: number;
    pose?: CharacterPose;
    /** Where the character has gone to by a later line; the cut to that line hides the way there. */
    then?: { line: number; position?: Vec3; facing?: number; pose?: CharacterPose };
}

// ─── Beats (story graph nodes) ─────────────────────────────────────────────

/** Where and when a scene happens: shown as a title card when it changes. */
export interface PlaceCard {
    title: string;
    subtitle?: string;
}

/** A scene the player walks through as one of the characters. */
export interface WalkZone {
    /** Character the player steers. */
    player: string;
    start: Vec3;
    /** Rotation around Y in radians (0 = facing +Z). */
    facing?: number;
    /** Walkable rectangle: [minX, maxX, minZ, maxZ]. */
    bounds: [number, number, number, number];
    /** Solid circles to walk around: [x, z, radius]. */
    blocks?: [number, number, number][];
    /** Where the player stops short of a place, in scene units, if it is not the usual distance. */
    reach?: number;
}

export interface CinematicBeat {
    /** Historical figures standing in the scene. */
    cast?: CastPlacement[];
    kind: 'cinematic';
    id: string;
    place?: PlaceCard;
    shots: CameraShot[];
    narration: NarrationLine[];
    /** Scene environment for this beat. */
    environment: EnvironmentId;
    next: string;
    /** Roads that lead back to different scenes: the first flag that the run carries decides. */
    byFlag?: [flag: string, next: string][];
}

export interface ExploreBeat {
    /** Historical figures standing in the scene. */
    cast?: CastPlacement[];
    kind: 'explore';
    id: string;
    place?: PlaceCard;
    /** Present: the player walks the scene. Absent: fixed camera with landmark buttons. */
    walk?: WalkZone;
    environment: EnvironmentId;
    prompt: string;
    hotspots: Hotspot[];
    deeds?: Deed[];
    /** People who say one line as the player comes close. */
    murmurs?: Murmur[];
    /** Initial camera for the orbit controls. */
    camera: { position: Vec3; target: Vec3 };
}

export interface ChoiceBeat {
    /** Historical figures standing in the scene. */
    cast?: CastPlacement[];
    kind: 'choice';
    id: string;
    place?: PlaceCard;
    environment: EnvironmentId;
    title: string;
    prompt: string;
    camera: { position: Vec3; target: Vec3 };
    options: ExperienceChoice[];
}

export interface BattleBeat {
    kind: 'battle';
    id: string;
    place?: PlaceCard;
    environment: EnvironmentId;
    battle: BattleConfig;
}

/** Which road is ridden; `ride/courses` lays it out. */
export type RideId = 'steppe' | 'marne' | 'mars' | 'airlift' | 'omaha' | 'lagoon' | 'champagne' | 'argonne' | 'delaware' | 'troika' | 'flour';
export type RideTime = 'early' | 'late';

/** What waits at the end of a ride. The flag is remembered in later lines and never decides an ending. */
export interface RideArrival {
    flag: string;
    narration: NarrationLine[];
}

/** The player steers a horse, a car, a rover, a boat or an aircraft from behind. Nobody can fail it. */
export interface RideBeat {
    kind: 'ride';
    id: string;
    place?: PlaceCard;
    environment: EnvironmentId;
    course: RideId;
    /** One line that says who you are and how to steer. */
    prompt: string;
    /** Said along the way; `at` is the share of the road behind the rider. */
    calls: (NarrationLine & { at: number })[];
    arrivals: Record<RideTime, RideArrival>;
    next: string;
}

/** Which night is crossed unseen; `sneak/courses` lays it out. */
export type SneakId = 'smolny' | 'marquee' | 'keller';

/** What can be done when a guard has you. */
export interface SneakAnswer {
    id: string;
    label: string;
    description: string;
    icon?: string;
    flags?: string[];
    historical?: boolean;
    /** The guard lets you go on, or you are back at the last safe corner. */
    to: 'on' | 'back';
    /** What comes of it, in one line. */
    reply: NarrationLine;
}

/** The player crosses a place without being seen. Being caught asks a question, and never ends the story. */
export interface SneakBeat {
    kind: 'sneak';
    id: string;
    place?: PlaceCard;
    environment: EnvironmentId;
    course: SneakId;
    /** One line that says who you are and where you have to go. */
    prompt: string;
    /** The errands on the way, by the ids of the course: the name over the place, the work done there, and what is said when it is done. */
    goals: { id: string; label: string; verb?: string; done?: NarrationLine }[];
    /** A guard has heard something, finds nothing, and catches somebody. */
    stir: NarrationLine;
    lost: NarrationLine;
    halt: NarrationLine;
    answers: SneakAnswer[];
    /** Remembered when nobody was ever stopped, and when the player took the long way round. */
    unseen: string;
    around: string;
    next: string;
    byFlag?: [flag: string, next: string][];
}

export interface EndingBeat {
    kind: 'ending';
    id: string;
    camera?: { position: Vec3; target: Vec3; fov?: number };
}

export type Beat = CinematicBeat | ExploreBeat | ChoiceBeat | BattleBeat | RideBeat | SneakBeat | EndingBeat;

// ─── Environments ──────────────────────────────────────────────────────────

/** Which world variant to render. The Samarkand world reads this to swap set pieces. */
export type EnvironmentId =
    | 'senate-1825'
    | 'senate-1825-dusk'
    | 'assembly-1825'
    | 'winter-palace-1825'
    | 'fortress-1826'
    | 'siberia-1828'
    | 'vasilkov-1825'
    | 'ustymivka-1826'
    | 'irkutsk-1827'
    | 'ai-campus'
    | 'ai-control'
    | 'ai-datacenter'
    | 'ai-city'
    | 'ai-border'
    | 'ai-cellar'
    | 'samarkand-day'
    | 'samarkand-dusk'
    | 'winter-march'
    | 'bibi-khanym-1404'
    | 'samarkand-roof-1404'
    | 'observatory-1405'
    | 'trebizond-1405'
    | 'great-wall'
    | 'anatolia'
    | 'philadelphia'
    | 'valley-forge'
    | 'delaware-1776'
    | 'trenton-1776'
    | 'yorktown'
    | 'versailles'
    | 'london'
    | 'philadelphia-winter'
    | 'paris-1789'
    | 'paris-terror'
    | 'varennes'
    | 'coach-house-1791'
    | 'sainte-menehould'
    | 'valmy'
    | 'marengo'
    | 'springfield'
    | 'washington-1861'
    | 'night-train-1861'
    | 'sleeping-car-1861'
    | 'charleston-harbor'
    | 'antietam'
    | 'gettysburg'
    | 'fords-theatre'
    | 'sarajevo-1914'
    | 'berlin-1914'
    | 'konopiste-1914'
    | 'konopiste-1916'
    | 'marne-1914'
    | 'paris-1914'
    | 'western-front'
    | 'compiegne'
    | 'washington-1917'
    | 'london-1940'
    | 'sudeten-1938'
    | 'harwich-1940'
    | 'scapa-1941'
    | 'midway-1942'
    | 'el-alamein'
    | 'southwick-1944'
    | 'channel-1944'
    | 'normandy-1944'
    | 'seoul-1945'
    | 'busan-1950'
    | 'incheon-1950'
    | 'chosin-1950'
    | 'panmunjom-1953'
    | 'seoul-1983'
    | 'kaesong-1950'
    | 'hungnam-1950'
    | 'yeongdo-1951'
    | 'moscow-1950'
    | 'washington-1950'
    | 'petrograd-1917'
    | 'smolny-1917'
    | 'telegraph-1917'
    | 'tauride-1918'
    | 'union-square-1991'
    | 'narva-1991'
    | 'viskuli-1991'
    | 'viskuli-hall-1991'
    | 'union-hall-1991'
    | 'barricade-1991'
    | 'covid-hospital'
    | 'covid-ward'
    | 'covid-depot'
    | 'covid-city'
    | 'covid-lane'
    | 'covid-flat'
    | 'munich-1923'
    | 'munich-court-1924'
    | 'reich-office-1933'
    | 'berlin-1933'
    | 'berlin-fire-1933'
    | 'wolfsschanze-1944'
    | 'berlin-1944'
    | 'berlin-1948'
    | 'berlin-1962'
    | 'white-house-1962'
    | 'caribbean-1962'
    | 'cuba-1962'
    | 'serpukhov-1983'
    | 'b59-1962'
    | 'sargasso-1962'
    | 'burgerbrau-1939'
    | 'konstanz-1939'
    | 'reykjavik-1986'
    | 'tunnel-1964'
    | 'bornholmer-1989'
    | 'elbe-1961'
    | 'post-1933'
   
    | 'earth-2100'
    | 'lagos-gate-2100'
    | 'lift-2111'
    | 'mars-2150'
    | 'space-2200'
    | 'council-3000';

// ─── Endings ───────────────────────────────────────────────────────────────

export interface EndingDef {
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    color: string;
    /** Existing chapter timeline this ending diverges into (deep-link target). */
    linkedTimelineId?: string;
    epilogue: NarrationLine[];
    /** All of these flags must be present for the ending to match. */
    requiresFlags?: string[];
    /** None of these flags may be present. */
    forbidsFlags?: string[];
    /** Optional stat gates, e.g. { chaos: ['<', 70] }. */
    statGates?: Partial<Record<StatKey, ['<' | '>=', number]>>;
    /** Higher wins when several endings match. */
    priority: number;
    /** Where the ending is shown, when that is not where the last scene was. */
    environment?: EnvironmentId;
    camera?: { position: Vec3; target: Vec3; fov?: number };
    /** This ending is (roughly) the world that really happened. */
    historical?: boolean;
}

// ─── Script ────────────────────────────────────────────────────────────────

export interface ExperienceScript {
    chapterId: string;
    title: string;
    era: string;
    startBeat: string;
    initialStats: Record<StatKey, number>;
    beats: Record<string, Beat>;
    endings: EndingDef[];
    /** Lines that join whichever ending is reached, before its last one, for players who carry their flag. */
    memories?: (NarrationLine & { when: string; unless?: string })[];
    /** Historical figures who appear in the episode, by id. */
    characters?: Record<string, CharacterDef>;
    /** Fallback ending id if nothing matches. */
    defaultEnding: string;
}
