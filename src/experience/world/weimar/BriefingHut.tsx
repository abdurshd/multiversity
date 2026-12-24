/* The briefing hut at the Wolf's Lair, 20 July 1944: the map table on its two oak supports, the staff bent over it, and the bomb that breaks it.
   Hitler is not shown and no signs of the party are either. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group, MathUtils } from 'three';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import type { Vec3 } from '../../types';
import { Explosion } from '../Explosion';
import { Chairs, type Place, Table } from '../Furniture';
import { planks } from '../floors';
import { Batch, Grove, type Placement } from '../greatwar/scenery';
import { buildDoors } from '../joinery';
import { Model } from '../Model';
import { b, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { type Opening, Room, type RoomLook, Sash } from '../Rooms';
import { softSprite } from '../textures';
import { Flames } from '../ww2/Flames';

const METRE = 3.2, WIDE = 44, DEEP = 32, HIGH = 15.4, TOP = 3.96, WAIT = 1.3;
const LEFT: Opening[] = [-10, -2, 6].map(at => ({ at, y: 4.6, w: 4.8, h: 6 }));
const BACK: Opening[] = [-12, 12].map(at => ({ at, y: 4.6, w: 5.4, h: 6 }));
const look = (): RoomLook => ({ wall: '#f4ecdc', ceiling: '#c9bda4', trim: '#7b6146', floor: planks('#8a6d4e', 8, 9), polish: .62, boards: planks('#b9a486', 12, 9.6), cornice: false, beams: '#8d7253' });
const CHAIRS: Place[] = [{ at: [-17, .2, -13], turn: .2 }, { at: [17.4, .2, -12.4], turn: -.5 }, { at: [19.6, .2, 2], turn: -1.6 }, { at: [19.6, .2, 6], turn: -1.5 }];
const FALLEN: [Vec3, Vec3][] = [[[-16, .9, -11], [1.5, .4, 0]], [[14.4, .9, -10.4], [-1.45, .9, 0]], [[17, .9, 4], [0, .8, 1.5]], [[12, .9, 9.6], [1.4, 2.2, .2]]];
const doors = () => buildDoors('#8a6c4a', '#55524c');
const WOOD = '#6e4b2e', OAK = '#5b3d25';

/** Where the case stood: beside the man it was meant for, or behind the oak support. */
const NEAR: Vec3 = [3.2, .95, 1], BEHIND: Vec3 = [9.4, .95, .4];

const cloth = ['#6d7258', '#646a53', '#757a60', '#5f6551'];
/** Two of them stand where the walk through the hut expects somebody. */
const STAFF: Member[] = ([
    [-9.6, -7.1, .1, 'look'], [-6.4, -7.3, .25, 'listen'], [-3.2, -7.1, .1, 'nod'], [-.2, -7.3, 0, 'think'], [2.8, -7.1, -.1, 'present'], [6, -7.3, -.3, 'listen'], [9.2, -7.1, -.2, 'look'],
    [-14.2, -3.4, 1.4, 'wait'], [14.3, -3.2, -1.5, 'listen'], [-14, -.4, 1.6, 'breathe'], [14.1, .2, -1.7, 'think'],
    [-7, 3, Math.PI, 'talk'], [-1, 3.4, Math.PI - .1, 'listen'],
] as [number, number, number, ClipName][]).map(([x, z, facing, clip], i) => ({ kind: i % 4 === 3 ? 'officer' : 'general', position: [x, .2, z], facing, clip, tint: cloth[i % cloth.length], phase: i * 1.9 % 8, size: .97 + i % 5 * .017 }));
/** The officer who finds the case in his way. */
const TIDY: Member = { kind: 'general', position: [8.4, .2, 3.4], facing: Math.PI + .25, clip: 'crouch', tint: cloth[1], phase: 1 };

type Blast = 'none' | 'shielded' | 'full';

function maps(): Placement[] {
    return [
        b(-6.5, 1.75, -2, .7, 3.5, 5.6, OAK), b(6.5, 1.75, -2, .7, 3.5, 5.6, OAK),
        b(-4, 4.04, -2.4, 9, .06, 5.6, '#cdbf8e', [0, .04, 0]), b(5, 4.06, -1.8, 8, .06, 5, '#b8c298', [0, -.06, 0]), b(0, 4.1, -1, 1.2, .05, .8, '#ece2cc'),
        b(-9.8, 4.06, -3.4, 2, .1, 1.4, '#7c2f26', [0, .3, 0]), b(9.8, 4.06, -.4, 1.3, .05, 1.8, '#efe6cf', [0, -.4, 0]), b(-1.8, 4.1, .8, .1, .1, 1.4, '#c9a24a', [0, .9, 0]), b(2.4, 4.12, -3.6, .1, .1, 1.3, '#a33a2c', [0, .4, 0]),
    ];
}

/** What is left of the table: planks broken off where the charge stood, splinters under it, and the laths that hang from the ceiling. */
function wreck(shielded: boolean): Placement[] {
    const out: Placement[] = [], r = mulberry32(shielded ? 1242 : 2044), cut = shielded ? 8 : 2.6, tones = [WOOD, '#7a5636', '#5e3f27', '#83603d'];
    const piece = (from: number, to: number, z: number, lean: number, base: number, tone: string) => {
        const long = to - from, mid = (from + to) / 2;
        out.push(b(mid, base, z, long, .26, 1.18, tone, [(r() - .5) * .05, 0, lean]));
    };
    for (let i = 0; i < 6; i++) {
        const z = -5.05 + i * 1.22, rough = (r() - .5) * 2.4, tone = tones[i % 4];
        if (shielded) {
            // the oak support took the blow: only the end behind it is gone
            piece(-13, cut + rough, z, 0, TOP - .1, tone);
            if (i % 2) piece(9 + r(), 13.4, z + 1.6 + r() * 3, .05 + r() * .22, .9 + r() * .7, tone);
        } else {
            piece(-13, cut - 2.6 + rough, z, -.1, TOP - .72, tone);
            piece(cut + 2.4 + rough, 13, z, .34, TOP - 1.55, tone);
        }
    }
    out.push(b(-6.5, 1.75, -2, .7, 3.5, 5.6, OAK));
    out.push(shielded ? b(6.6, 1.7, -2, .7, 3.4, 5.6, '#3a2a1c', [0, 0, .06]) : b(7.4, .6, -2.6, 3.4, .7, 5.6, '#3a2a1c', [.05, .3, .1]));
    const [x0, , z0] = shielded ? BEHIND : NEAR;
    for (let i = 0; i < 190; i++) {
        const a = r() * Math.PI * 2, d = r() ** .7 * 12, x = MathUtils.clamp(x0 + Math.cos(a) * d, -21, 21), z = MathUtils.clamp(z0 + Math.sin(a) * d, -15, 15), long = .5 + r() ** 3 * 3.6;
        out.push(b(x, .28 + r() * .3, z, long, .06 + r() * .12, .12 + r() * .4, [...tones, '#c9b48c', '#b7a17c', '#4a3422'][i % 7], [(r() - .5) * .3, r() * 6, (r() - .5) * .4]));
    }
    // reed ceiling and laths coming down over the place
    for (let i = 0; i < 30; i++) {
        const x = x0 + (r() - .5) * 17, z = z0 - 1 + (r() - .5) * 13, long = 2 + r() * 4.6, lean = (r() > .5 ? 1 : -1) * (.5 + r() * 1);
        out.push(b(MathUtils.clamp(x, -19, 19), HIGH - .2 - Math.abs(Math.sin(lean)) * long / 2, MathUtils.clamp(z, -14, 14), long, .09, .34 + r() * .4, ['#a98f6a', '#8d7253', '#c4b28f', '#6f573c'][i % 4], [r() * .5, r() * 6, lean]));
    }
    return out;
}

/** The staff are flung down, and those who can get up after a while. */
function useFall(blast: Blast, at: Vec3) {
    const born = useRef<number | null>(null), was = useRef<Blast>('none');
    return useMemo(() => (live: Live[], time: number) => {
        if (was.current !== blast) { was.current = blast; born.current = time; }
        if (blast === 'none' || born.current === null) return;
        const age = time - born.current - WAIT;
        live.forEach((l, i) => {
            const dx = l.x - at[0], dz = l.z - at[2], near = Math.hypot(dx, dz), hit = near / 90;
            const set = (clip: ClipName, since: number) => { if (l.clip !== clip) { l.clip = clip; l.since = since; } };
            if (age < hit) return;
            if (l.clip !== 'blast' && l.clip !== 'fall' && l.clip !== 'fall2' && l.clip !== 'crouch' && l.clip !== 'kneel') {
                // away from the charge, but never into a wall or under the table top
                const far = Math.max(1, near), push = near < 9 ? 3.4 : near < 15 ? 1.4 : .3;
                l.x = MathUtils.clamp(l.x + dx / far * push, -19.5, 19.5); l.z = MathUtils.clamp(l.z + dz / far * push + (l.z < -6 ? -1.4 : 0), -13.2, 13);
            }
            const hurt = near < (blast === 'full' ? 9.5 : 7.4);
            if (hurt) set('blast', time);
            else if (age < 5.4 + i * .5 && near < 17) set(i % 2 ? 'fall' : 'fall2', time);
            else set(i % 3 ? 'crouch' : 'kneel', time);
        });
    }, [blast, at]);
}

/** The case under the table; in the first scene a boot and a hand move it to the other side of the support. */
function Case({ moved, settled }: { moved: boolean; settled: boolean }) {
    const ref = useRef<Group>(null), born = useRef<number | null>(null);
    const items = useMemo(() => [b(0, 0, 0, 1.7, 1.24, .56, '#4a2f1f'), b(0, .3, 0, 1.74, .1, .6, '#36210f'), b(0, .72, 0, .62, .1, .12, '#2c1a0d'), b(-.3, .66, 0, .08, .16, .12, '#2c1a0d'), b(.3, .66, 0, .08, .16, .12, '#2c1a0d'), b(-.5, .24, .3, .16, .2, .04, '#c8a85a'), b(.5, .24, .3, .16, .2, .04, '#c8a85a')], []);
    useFrame(({ clock }) => {
        if (!ref.current) return;
        born.current ??= clock.elapsedTime;
        const k = !moved ? 0 : settled ? 1 : MathUtils.smoothstep(clock.elapsedTime - born.current, 2.6, 4.6);
        // round the front of the support, not through it
        ref.current.position.set(MathUtils.lerp(NEAR[0], BEHIND[0], k), .82, MathUtils.lerp(NEAR[2], BEHIND[2], k) + Math.sin(k * Math.PI) * 1.4);
        ref.current.rotation.y = k * .5;
    });
    return <group ref={ref} position={NEAR}><Batch items={items} shadow /></group>;
}

export function BriefingHut() {
    const { id, line } = useStage();
    const blast: Blast = id === 'bomb-fails' ? line > 0 ? 'shielded' : 'none' : id === 'bomb-kills' ? 'full' : 'none';
    const room = useMemo(look, []), gone = blast !== 'none', shielded = blast !== 'full', at = shielded ? BEHIND : NEAR, tidying = id === 'bomb-fails';
    const broken = useBroken(gone), table = useMemo(maps, []), left = useMemo(() => wreck(shielded), [shielded]), fall = useFall(blast, at);
    const staff = useMemo(() => tidying ? [...STAFF, TIDY] : STAFF, [tidying]);
    return <group>
        <Room width={WIDE} depth={DEEP} height={HIGH} look={room} back={BACK} left={LEFT} />
        <group ref={broken.whole}>
            {BACK.map(({ at, y, w, h }) => <Sash key={at} at={[at, y, -16]} w={w} h={h} cols={2} rows={3} frame="#7a6248" open />)}
            {LEFT.map(({ at, y, w, h }) => <Sash key={at} at={[-22, y, at]} turn={Math.PI / 2} w={w} h={h} cols={2} rows={3} frame="#7a6248" open />)}
            <Chairs style="plain" cloth="#5b4a36" frame="#7a5a3c" scale={3.2} places={CHAIRS} />
            <Batch items={table} shadow />
            <Table at={[0, 0, -2]} long={26} deep={7.4} high={TOP} wood={WOOD} scale={4.6} />
            <Case moved={tidying} settled={gone} />
        </group>
        {gone && <group ref={broken.ruin} visible={false}>
            <Batch items={left} shadow />
            {FALLEN.map(([at, turn], i) => <group key={i} position={at} rotation={turn}><Chairs style="plain" cloth="#5b4a36" frame="#7a5a3c" scale={3.2} places={[{ at: [0, -1.4, 0] }]} /></group>)}
            {/* scorched boards where it stood */}
            {[[7, .75], [3.6, .95]].map(([wide, dark], i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[at[0], .235 + i * .004, at[2]]} renderOrder={1}><planeGeometry args={[wide, wide * .8]} /><meshBasicMaterial map={softSprite()} color="#120d09" transparent opacity={dark} depthWrite={false} /></mesh>)}
            <Flames spots={[[[at[0] + .4, .4, at[2] - .3], 1.5], [[at[0] - 1.8, .5, at[2] + .6], .8]]} />
            <pointLight position={[at[0], 2, at[2]]} color="#ff8a3a" intensity={46} distance={17} decay={1.6} />
        </group>}
        <Model build={doors} position={[22, .2, 12]} rotation={[0, -Math.PI / 2, 0]} scale={3.3} roughness={.7} metalness={.03} grain="none" />
        <Crowd members={staff} metre={METRE} clips={['blast', 'fall', 'fall2', 'crouch', 'kneel']} drive={fall} />
        {gone && <Explosion key={blast} at={at} low={[-WIDE / 2 + .3, .2, -DEEP / 2 + .3]} high={[WIDE / 2 - .3, HIGH - .2, DEEP / 2 + 2]} metre={METRE} wait={WAIT} seed={shielded ? 12 : 42} />}
        <Grove positions={[[-34, 0, -14], [-40, 0, 0], [-36, 0, 14], [-12, 0, -34], [10, 0, -36], [26, 0, -32], [-28, 0, -30]]} style="forest" seed={17} />
        <directionalLight position={[-30, 26, 10]} intensity={1.3} color="#fff4d8" />
        <hemisphereLight args={['#f2ecd6', '#4f4232', .6]} />
    </group>;
}

/** The room as it was stands until the moment of the flash; the wreck takes its place behind it. */
function useBroken(gone: boolean) {
    const whole = useRef<Group>(null), ruin = useRef<Group>(null), born = useRef<number | null>(null);
    useFrame(({ clock }) => {
        if (!gone) born.current = null; else born.current ??= clock.elapsedTime;
        const over = born.current !== null && clock.elapsedTime - born.current > WAIT + .06;
        if (whole.current) whole.current.visible = !over;
        if (ruin.current) ruin.current.visible = over;
    });
    return { whole, ruin };
}
