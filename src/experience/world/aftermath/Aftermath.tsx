/* The hours after a battle: every line of the story has its own place on the field, with the people it speaks of. */
import { useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group, MathUtils } from 'three';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { ClipName } from '../../people/clips';
import { useExperience } from '../../store';
import { Flag } from '../civilwar';
import { Fire, SmokeColumn } from '../Flames';
import { Model } from '../Model';
import { Many } from '../ww2/Many';
import { MOMENTS, SCALE as M, type Litter, type Moment, type Walk } from './moments';
import { PROPS } from './props';

const wobble = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1 - .5;
const PACE: Partial<Record<ClipName, [metres: number, rate: number]>> = { trudge: [.75, 1], captive: [.8, 1], walk: [1.1, 1], march: [1.15, 1], run: [4.2, 1], charge: [3.6, 1], stroll: [.8, 1], carry: [.9, 1] };

/** People on the road in a loose file. They come from one side of the picture and leave by the other. */
function Walkers({ walk: { kinds, from, to, count, files = 2, gap = 1.7, clip = 'trudge', tints, mount } }: { walk: Walk }) {
    const [pace, rate] = PACE[clip] ?? [1, 1], long = Math.hypot(to[0] - from[0], to[1] - from[1]), facing = Math.atan2(to[0] - from[0], to[1] - from[1]);
    const members = useMemo(() => Array.from({ length: count }, (_, i): Member => ({
        kind: kinds[i % kinds.length], position: [0, -40, 0], facing: facing + wobble(i + 9) * .16, size: .97 + Math.abs(wobble(i)) * .1, clip: mount ? 'ride' : clip, phase: Math.abs(wobble(i + 3)) * 9, tint: tints?.[i % tints.length],
    })), [kinds, count, facing, clip, tints, mount]);
    const mounts = useMemo(() => mount ? members.map((m, i): Member => ({ kind: i % 2 ? 'horse-dark' : 'horse', position: [0, -40, 0], facing, clip: clip === 'run' ? 'run' : 'walk', phase: m.phase })) : [], [members, mount, facing, clip]);
    const herd = useRef<Live[] | null>(null);
    const drive = useCallback((live: Live[], time: number) => {
        const ux = (to[0] - from[0]) / long, uz = (to[1] - from[1]) / long, round = Math.max(long, Math.ceil(count / files) * gap);
        live.forEach((p, i) => {
            const d = MathUtils.euclideanModulo(long * .8 + time * pace - Math.floor(i / files) * gap - wobble(i + 5) * gap * .5, round), side = (i % files - (files - 1) / 2) * 1.15 + wobble(i + 7) * .55;
            p.x = from[0] + ux * d + uz * side; p.z = from[1] + uz * d - ux * side;
            p.y = mount ? .64 : 0; p.hidden = d > long; p.rate = rate;
            const horse = herd.current?.[i];
            if (horse) { horse.x = p.x; horse.z = p.z; horse.y = 0; horse.hidden = p.hidden; }
        });
    }, [from, to, long, count, files, gap, pace, rate, mount]);
    return <><Crowd members={members} drive={drive} />{mount && <Crowd members={mounts} live={herd} drive={still} />}</>;
}
const still = () => undefined;

/** Two men with a stretcher between them. */
function Bearing({ litter: { kinds: [bearer, wounded], from, to, tint, phase = 0 } }: { litter: Litter }) {
    const root = useRef<Group>(null), long = Math.hypot(to[0] - from[0], to[1] - from[1]), facing = Math.atan2(to[0] - from[0], to[1] - from[1]);
    const men = useMemo<Member[]>(() => [
        { kind: bearer, position: [0, 0, 1.13], clip: 'carry', tint }, { kind: bearer, position: [0, 0, -1.13], clip: 'carry', phase: .5, tint }, { kind: wounded, position: [0, .75, -.18], clip: 'lie', tint },
    ], [bearer, wounded, tint]);
    useFrame(({ clock }) => {
        const d = (clock.elapsedTime * .9 + long * (.45 + phase)) % long / long;
        root.current?.position.set(MathUtils.lerp(from[0], to[0], d), 0, MathUtils.lerp(from[1], to[1], d));
    });
    return <group ref={root} rotation-y={facing}><Crowd members={men} /><Model build={PROPS.stretcher} position={[0, .73, 0]} roughness={.9} metalness={0} grain="none" /></group>;
}

function Place({ moment: { at, turn, people, walks, litters, props, heroes, fires, smoke, flags } }: { moment: Moment }) {
    const kinds = useMemo(() => {
        const sorted = new Map<keyof typeof PROPS, { at: [number, number, number]; turn: number }[]>();
        for (const [name, x, z, turn = 0] of props ?? []) sorted.set(name, [...sorted.get(name) ?? [], { at: [x, .02, z], turn }]);
        return [...sorted];
    }, [props]);
    return <group position={at} rotation-y={turn ?? 0} scale={M}>
        <Crowd members={people} />
        {walks?.map((w, i) => <Walkers key={i} walk={w} />)}
        {litters?.map((l, i) => <Bearing key={i} litter={l} />)}
        {heroes?.map(h => <Notable key={h.model} model={h.model} at={[h.x, h.y ?? 0, h.z]} facing={h.facing} clip={h.clip} talking={h.talking} watch={false} />)}
        {kinds.map(([name, items]) => <Many key={name} build={PROPS[name]} items={items} />)}
        {fires?.map(([x, z], i) => <Fire key={i} position={[x, 0, z]} scale={.42} />)}
        {flags?.map(([kind, x, z, high = 4.2]) => <Flag key={`${kind}${x}`} kind={kind} position={[x, 0, z]} height={high} size={.5} />)}
        {smoke?.map(([x, z, high, color = '#5a5450'], i) => <SmokeColumn key={i} at={[x, 0, z]} height={high} color={color} spread={high < 12 ? .55 : 1.3} count={high < 12 ? 8 : 11} />)}
    </group>;
}

/** Both places stand from the start, so nobody appears while the picture changes. */
export function Aftermath() {
    const id = useExperience(s => s.beatId ?? '');
    return <>{MOMENTS[id]?.map((m, i) => <Place key={`${id}${i}`} moment={m} />)}</>;
}
