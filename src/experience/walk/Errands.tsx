/* The people who wait for what the player carries, the crates and tables it is taken from, and what is different in the
   street once it has arrived. Everything is keyed by the id of the deed; places are scene units, sizes metres. */
import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, CylinderGeometry, Matrix4, type BufferGeometry, type Group, type PointLight, type Sprite } from 'three';
import { sound } from '../audio/sound';
import { join, piece } from '../battle/machines';
import type { ClipName } from '../people/clips';
import { Crowd, type Member } from '../people/Crowd';
import { buildSack } from '../world/narva/kit';
import { Model } from '../world/Model';
import { softSprite } from '../world/textures';
import type { Deed, Vec3 } from '../types';
import { sinceDone, useDone, useSettled, work } from './deeds';
import { Taker, Thing } from './DeedScene';
import { buildSandbag } from './things';

const wood = '#8a6742', dark = '#5d4328';
const rough = { roughness: .88, metalness: 0 } as const;

/** A plank box with battens, half a metre high. */
const buildCrate = () => {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.78, .5, .54), wood, [0, .25, 0])];
    for (const x of [-.36, .36]) for (const z of [-.275, .275]) out.push(piece(new BoxGeometry(.07, .52, .02), dark, [x, .26, z]));
    for (const y of [.13, .3]) out.push(piece(new BoxGeometry(.79, .008, .55), dark, [0, y, 0]));
    return join(out);
};
/** A trestle table with a cloth over one end. */
const buildTable = () => {
    const out: BufferGeometry[] = [piece(new BoxGeometry(1.3, .045, .66), wood, [0, .78, 0]), piece(new BoxGeometry(.5, .012, .69), '#d8d0bd', [-.41, .808, 0]), piece(new BoxGeometry(.5, .3, .012), '#cfc6b1', [-.41, .66, .345])];
    for (const x of [-.52, .52]) for (const z of [-.26, .26]) out.push(piece(new BoxGeometry(.055, .78, .055), dark, [x, .39, z], [z > 0 ? -.13 : .13, 0, 0]));
    return join(out);
};
/** A short stack of filled bags, `courses` high. */
const bags = (courses: number, long: number, from = 0) => {
    const out: BufferGeometry[] = [], m = new Matrix4();
    for (let y = from; y < courses; y++) for (let i = 0; i < long - y % 2; i++) for (const z of [-.18, .18]) {
        const bag = buildSandbag();
        bag.applyMatrix4(m.makeRotationY((i * 7 + y * 3) % 5 * .05 - .1).setPosition((i - (long - 1 - y % 2) / 2) * .53, y * .185, z + (i + y) % 3 * .02));
        out.push(bag);
    }
    return join(out);
};
const bagStart = () => bags(2, 3), wallLow = () => bags(4, 6), wallTop = () => bags(7, 6, 4);
const sacks = () => join([[-.3, 0, 0], [.5, 0, .1], [.1, .3, .03]].map(([x, y, z], i) => buildSack().rotateY(i * .3 - .2).translate(x, y, z)));
const stand = { crate: { build: buildCrate, high: .5 }, table: { build: buildTable, high: .81 }, bags: { build: bagStart, high: .37 }, sacks: { build: sacks, high: .64 }, ground: null };

/** What a thing waits on, by deed. The deed's own height follows from it. */
const FROM: Record<string, { on: keyof typeof stand; turn?: number }> = {
    telegram: { on: 'table', turn: -.4 }, keg: { on: 'crate', turn: .3 }, route: { on: 'crate', turn: .2 }, sandbag: { on: 'bags', turn: .6 }, loaf: { on: 'table', turn: 1.2 }, flask: { on: 'table', turn: -.5 }, sack: { on: 'sacks', turn: .4 }, typewriter: { on: 'table', turn: .3 }, oats: { on: 'crate', turn: .2 },
};

interface Waiting { model: string; tint?: string; at: [number, number]; facing: number; before?: ClipName; thanks?: ClipName; after?: ClipName }
const TAKERS: Record<string, Waiting> = {
    telegram: { model: 'c-victorian-woman-2', tint: '#5f3b57', at: [-16.9, -3.2], facing: 1.4, before: 'look', thanks: 'nod', after: 'clap' },
    keg: { model: 'c-guard-1793', tint: '#3f5490', at: [2.5, -14.2], facing: .5, before: 'urge', thanks: 'nod', after: 'look' },
    route: { model: 'c-officer-1914', tint: '#7d92b0', at: [-5.6, -19], facing: .4, before: 'look', thanks: 'nod', after: 'urge' },
    sandbag: { model: 'c-cap-worker', tint: '#4b525c', at: [9.6, -10.9], facing: .3, before: 'wait', thanks: 'nod', after: 'look' },
    loaf: { model: 'c-headscarf-woman', tint: '#5d4d47', at: [-14.4, 13.4], facing: 1.7, before: 'wait', thanks: 'nod', after: 'talk' },
    flask: { model: 'c-tanker-1991', at: [-6.4, 14.4], facing: 1.5, before: 'listen', thanks: 'nod', after: 'talk' },
    stretcher: { model: 'c-civilwar-b', tint: '#3c4a6b', at: [40.6, 69.4], facing: -1.2, before: 'look', thanks: 'nod', after: 'think' },
};

interface Scene { metre: number; floor: number }

/** A lamp lit in the window for whoever comes home late. */
function HomeLamp({ metre }: Scene) {
    const lit = useSettled('telegram', 'told-mary');
    const light = useRef<PointLight>(null), glow = useRef<Sprite>(null), level = useRef(0);
    useFrame(({ clock }, delta) => {
        level.current += ((lit ? 1 : 0) - level.current) * (1 - Math.exp(-Math.min(delta, .1) * 1.6));
        const flame = level.current * (.92 + Math.sin(clock.elapsedTime * 9) * .04 + Math.sin(clock.elapsedTime * 23) * .03);
        if (light.current) light.current.intensity = 95 * flame;
        if (glow.current) glow.current.material.opacity = .9 * flame;
    });
    return <group position={[-17.7, 0, -1]}>
        <Model build={buildPost} scale={metre} {...rough} />
        <sprite ref={glow} position={[0, 1.42 * metre, 0]} scale={metre * 1.3}><spriteMaterial map={softSprite()} color="#ffc873" transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></sprite>
        <pointLight ref={light} position={[.9, 1.5 * metre, .6]} color="#ffb45c" intensity={0} distance={26} decay={1.6} />
    </group>;
}
/** The gatepost with its lantern. */
const buildPost = () => join([
    piece(new BoxGeometry(.13, 1.2, .13), '#d6c9b3', [0, .6, 0]), piece(new BoxGeometry(.18, .04, .18), '#bfb49e', [0, 1.22, 0]), piece(new BoxGeometry(.15, .02, .15), '#2f2b28', [0, 1.26, 0]), piece(new CylinderGeometry(.018, .022, .15, 8), '#f0dfb6', [0, 1.34, 0]),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => piece(new BoxGeometry(.012, .27, .012), '#2f2b28', [x * .065, 1.4, z * .065])), piece(new CylinderGeometry(.03, .115, .08, 4), '#2f2b28', [0, 1.57, 0], [0, Math.PI / 4, 0]),
]);

/** The gun before the drawbridge speaks as soon as it has its powder, and again whenever it is loaded. */
const MUZZLE: Vec3 = [.18, 1.9, -17];
function Cannonade() {
    const loaded = useSettled('keg', 'brought-powder');
    const smoke = useRef<(Sprite | null)[]>([]), flash = useRef<PointLight>(null), clockAt = useRef({ from: -1, shot: -1 });
    useFrame(({ clock }) => {
        const c = clockAt.current, now = clock.elapsedTime;
        if (loaded && c.from < 0) c.from = now + .8;
        const t = c.from < 0 ? -1 : now - c.from, shot = Math.floor(t / 19), since = t < 0 ? 99 : t % 19;
        if (t >= 0 && shot !== c.shot) { c.shot = shot; sound.thud(); sound.bump('stone', 1); }
        if (flash.current) flash.current.intensity = since < .22 ? 900 * (1 - since / .22) : 0;
        smoke.current.forEach((s, i) => {
            if (!s) return;
            const k = Math.min(1, since / (5.5 + i % 4)), out = 1 - Math.exp(-since * 2.4);
            s.position.set(MUZZLE[0] + Math.sin(i * 2.4) * (.3 + k * 2.6), MUZZLE[1] + k * (1.4 + i % 3) + Math.cos(i * 1.7) * .4 * out, MUZZLE[2] - out * (1.2 + i * .42));
            s.scale.setScalar(.9 + out * 2.4 + k * 3.4);
            s.material.opacity = since > 9 ? 0 : (1 - k) * .72;
        });
    });
    return <>
        <pointLight ref={flash} position={[MUZZLE[0], MUZZLE[1] + .2, MUZZLE[2] - .8]} color="#ffbd6a" intensity={0} distance={26} />
        {Array.from({ length: 13 }, (_, i) => <sprite key={i} ref={s => { smoke.current[i] = s; }}><spriteMaterial map={softSprite()} color={i % 3 ? '#d9d5cb' : '#c2bdb2'} transparent opacity={0} depthWrite={false} /></sprite>)}
    </>;
}

/** The wall before the Commons, higher by the player's own bags. */
function SandbagWall({ metre, floor }: Scene) {
    const built = useSettled('sandbag', 'raised-sandbags');
    return <group position={[14.6, floor, -12.4]} rotation-y={.04} scale={metre}><Model build={wallLow} {...rough} />{built && <Model build={wallTop} {...rough} />}</group>;
}

/** Her two boys, who were asleep on their feet until the bread came. */
const HUNGRY: Member[] = [{ kind: 'boy', position: [-15.6, .24, 12.2], facing: 1.3, size: .66, clip: 'wait', tint: '#6c6455' }, { kind: 'girl', position: [-15.9, .24, 14.1], facing: 1.6, size: .56, clip: 'wait', phase: 2, tint: '#7a5f5a' }];
const FED = HUNGRY.map((m, i): Member => ({ ...m, clip: i ? 'clap' : 'cheer' }));
function Children({ metre }: Scene) {
    const fed = useSettled('loaf', 'shared-bread');
    return <Crowd key={String(fed)} members={fed ? FED : HUNGRY} metre={metre} />;
}

/** The crew climb down for something hot. */
const COLD: Member[] = [{ kind: 'tanker-1991', position: [-9.2, .05, 14.9], facing: 1.3, clip: 'breathe', phase: 3 }, { kind: 'soldat-1991', position: [-8.6, .05, 12.8], facing: .9, clip: 'wait', phase: 1 }];
const WARM = COLD.map((m, i): Member => ({ ...m, clip: i ? 'nod' : 'talk2' }));
function TankCrew({ metre }: Scene) {
    const warm = useSettled('flask', 'tea-for-the-crew');
    return <Crowd key={String(warm)} members={warm ? WARM : COLD} metre={metre} />;
}

/** The rope that hangs down the tower from the belfry of the State House; it jerks while the bell swings. */
const BELFRY: Vec3 = [1.6, 27, -13.2], ROPE_END: Vec3 = [7.8, 2.2, -9.8];
const buildRope = () => {
    const pieces: BufferGeometry[] = [], n = 14;
    let last = BELFRY;
    for (let i = 1; i <= n; i++) {
        const k = i / n, now: Vec3 = [BELFRY[0] + (ROPE_END[0] - BELFRY[0]) * k * k, BELFRY[1] + (ROPE_END[1] - BELFRY[1]) * k, BELFRY[2] + (ROPE_END[2] - BELFRY[2]) * k * k];
        const [dx, dy, dz] = [now[0] - last[0], now[1] - last[1], now[2] - last[2]], long = Math.hypot(dx, dy, dz);
        pieces.push(piece(new CylinderGeometry(.05, .05, long, 6).translate(0, long / 2, 0).rotateX(Math.acos(dy / long)).rotateY(Math.atan2(dx, dz)), '#c2a874', last));
        last = now;
    }
    pieces.push(piece(new CylinderGeometry(.11, .11, 1.1, 10), '#a5333a', [ROPE_END[0], ROPE_END[1] + .8, ROPE_END[2]]), piece(new CylinderGeometry(.16, .13, .2, 10), '#c2a874', ROPE_END));
    return join(pieces);
};
function BellRope() {
    const root = useRef<Group>(null), rung = useDone('rang-the-bell');
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, since = rung ? sinceDone('ring', t) : 99, pull = work.on === 'ring:start' ? 1 : since < 15 ? 1 - since / 15 : 0;
        if (root.current) root.current.position.y = Math.sin(t * 5.2) * .4 * pull - pull * .3;
    });
    return <group ref={root}><Model build={buildRope} {...rough} /></group>;
}

/** Litters set down beside the surgeon's tent wagon. */
const SURGEONS: Member[] = [{ kind: 'civilwar', position: [42.4, .05, 71.6], facing: -.6, clip: 'crouch', tint: '#4a5876' }, { kind: 'civilwar-b', position: [38.4, .05, 73.4], facing: 1.4, clip: 'sit', phase: 3, tint: '#46557a' }];
const AFTER: Partial<Record<string, (scene: Scene) => ReactNode>> = {
    ring: BellRope, telegram: HomeLamp, keg: Cannonade, sandbag: SandbagWall, loaf: Children, flask: TankCrew, stretcher: ({ metre }) => <Crowd members={SURGEONS} metre={metre} />,
};

/** Where a thing rests once the taker has put it down. */
const REST: Partial<Record<string, { at: Vec3; turn: number; size?: number }>> = {
    keg: { at: [3.4, 0, -13], turn: .6 }, loaf: { at: [-13.1, 0, 14.9], turn: 1.2 }, flask: { at: [-5.3, 0, 13], turn: .8 }, stretcher: { at: [43.4, 0, 70.6], turn: .3 },
};

function Errand({ deed, metre, floor }: { deed: Deed } & Scene) {
    const from = FROM[deed.id], waiting = TAKERS[deed.id], base = from && stand[from.on], rest = REST[deed.id], After = AFTER[deed.id];
    const down = useSettled(deed.id, deed.flag);
    return <>
        {base && <Model build={base.build} position={[deed.at[0], floor, deed.at[2]]} rotation={[0, from.turn ?? 0, 0]} scale={metre} {...rough} />}
        {waiting && deed.carry && <Taker deed={deed.id} flag={deed.flag} thing={deed.carry.thing} metre={metre} model={waiting.model} tint={waiting.tint} at={[waiting.at[0], floor, waiting.at[1]]} facing={waiting.facing} before={waiting.before} thanks={waiting.thanks} after={waiting.after} />}
        {rest && down && deed.carry && <group position={[rest.at[0], floor, rest.at[2]]} rotation-y={rest.turn} scale={metre * (rest.size ?? 1)}>
            {deed.id !== 'stretcher' && <Model build={buildCrate} {...rough} />}
            <group position-y={deed.id === 'stretcher' ? -.42 : .5}><Thing id={deed.carry.thing} /></group>
        </group>}
        {After && <After metre={metre} floor={floor} />}
    </>;
}

export function Errands({ deeds, metre, floor }: { deeds: readonly Deed[] } & Scene) {
    return <>{deeds.map(deed => <Errand key={deed.id} deed={deed} metre={metre} floor={floor} />)}</>;
}
