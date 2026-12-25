/* How a deed looks in the scene: the thing that waits, the place where it is wanted, and the person who takes it. */
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, type Group, type Mesh, type MeshBasicMaterial, type Sprite } from 'three';
import type { ClipName } from '../people/clips';
import { Person } from '../people/Person';
import type { Grip } from '../people/arms';
import { softSprite } from '../world/textures';
import { Model } from '../world/Model';
import type { Deed, ThingId, Vec3 } from '../types';
import { sinceDone, THANKS, useDeeds, useDone } from './deeds';
import { THINGS } from './things';
import { walker, walkTo } from './walkState';

/** Steam over something hot, in metres. */
export function Steam({ at = [0, 0, 0], wide = .16, high = .5 }: { at?: Vec3; wide?: number; high?: number }) {
    const wisps = useRef<(Sprite | null)[]>([]);
    useFrame(({ clock }) => wisps.current.forEach((s, i) => {
        if (!s) return;
        const t = (clock.elapsedTime * .42 + i / 4) % 1;
        s.position.set(at[0] + Math.sin(clock.elapsedTime * 1.3 + i * 2) * wide * .3 * t, at[1] + t * high, at[2]);
        s.scale.setScalar(wide * (1 + t * 1.8));
        s.material.opacity = Math.sin(t * Math.PI) * .2;
    }));
    return <>{[0, 1, 2, 3].map(i => <sprite key={i} ref={s => { wisps.current[i] = s; }}><spriteMaterial map={softSprite()} color="#f4f1ea" transparent depthWrite={false} opacity={0} /></sprite>)}</>;
}

/** The object itself, on its foot or hanging from the hands that hold it. */
export function Thing({ id, held = false }: { id: ThingId; held?: boolean }) {
    const { build, hands, roughness, metalness, steam } = THINGS[id];
    // a litter on the ground turns its near handles to whoever comes
    return <group position-y={held ? -hands : 0} rotation-y={id === 'stretcher' && !held ? Math.PI : 0}>
        <Model build={build} roughness={roughness} metalness={metalness} grain="none" />
        {steam && <Steam at={[0, .34, 0]} wide={.2} high={.55} />}
        {id === 'stretcher' && <Casualty carried={held} />}
    </group>;
}

/** The wounded man on the litter, and the comrade who takes the front end once somebody has the other. */
function Casualty({ carried }: { carried: boolean }) {
    const gait = useRef({ speed: 0 });
    useFrame(() => { gait.current.speed = carried ? walker.pace * 2.2 : 0; });
    return <>
        <group position={[0, .95, 2.12]} rotation={[-Math.PI / 2, 0, 0]}><Person model="c-civilwar-b" tint="#46557a" clip="breathe" /></group>
        <mesh position={[0, .97, 1.62]} scale={[.28, .13, .62]} castShadow><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#6d6a5f" roughness={1} /></mesh>
        <Person model="c-civilwar" tint="#3f4f74" position={[0, 0, 2.72]} rotation={carried ? 0 : Math.PI} gait={gait} clip={carried ? 'breathe' : 'look'} />
    </>;
}

/** A pool of light on the ground that breathes, in the colour of the player's own path. */
function Beckon({ at, wide, floor }: { at: Vec3; wide: number; floor: number }) {
    const ring = useRef<Mesh>(null), pool = useRef<Mesh>(null);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        const beat = still ? .5 : .5 + Math.sin(clock.elapsedTime * 2.2) * .5;
        ring.current?.scale.setScalar(wide * (.92 + beat * .12));
        if (ring.current) (ring.current.material as MeshBasicMaterial).opacity = .14 + beat * .16;
        if (pool.current) (pool.current.material as MeshBasicMaterial).opacity = .2 + beat * .16;
    });
    return <group position={[at[0], floor + .1, at[2]]}>
        <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={.03}><ringGeometry args={[.95, 1, 48]} /><meshBasicMaterial color="#ffe2a3" transparent depthWrite={false} toneMapped={false} /></mesh>
        <mesh ref={pool} rotation-x={-Math.PI / 2}><planeGeometry args={[wide * 3.4, wide * 3.4]} /><meshBasicMaterial map={softSprite()} color="#ffcf7a" transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></mesh>
    </group>;
}

function Place({ deed, metre, floor }: { deed: Deed; metre: number; floor: number }) {
    const done = useDone(deed.flag);
    const held = useDeeds(s => s.carrying === deed.id), busy = useDeeds(s => s.carrying !== null);
    const body = useRef<Group>(null);
    useFrame(({ clock }) => {
        // it stirs a little when somebody comes near who has his hands free
        if (!body.current) return;
        const near = Math.max(0, 1 - Math.hypot(walker.position.x - deed.at[0], walker.position.z - deed.at[2]) / (metre * 7));
        body.current.position.y = deed.at[1] + Math.abs(Math.sin(clock.elapsedTime * 2.2)) * .035 * metre * near;
    });
    if (done || busy && !held) return null;
    const go = (at: Vec3, step: string) => walkTo(at[0], at[2], undefined, false, `${deed.id}:${step}`);
    if (held) return <group onClick={event => { event.stopPropagation(); go(deed.carry!.to, 'give'); }}>
        <Beckon at={deed.carry!.to} wide={metre * .55} floor={floor} />
    </group>;
    return <group onClick={event => { if (event.delta > 6) return; event.stopPropagation(); go(deed.at, 'start'); }}>
        <Beckon at={deed.at} wide={metre * .42} floor={floor} />
        {deed.carry && <group ref={body} position={deed.at} scale={metre}><Thing id={deed.carry.thing} /></group>}
        <mesh position={[deed.at[0], deed.at[1] + metre * .4, deed.at[2]]} visible={false}><sphereGeometry args={[Math.max(1.3, metre * .6), 8, 6]} /><meshBasicMaterial /></mesh>
    </group>;
}

export function DeedPlaces({ deeds, metre, floor }: { deeds: readonly Deed[]; metre: number; floor: number }) {
    return <>{deeds.map(deed => <Place key={deed.id} deed={deed} metre={metre} floor={floor} />)}</>;
}

/** The person who waits for the thing: looks up as it comes, takes it with both hands, and turns back to work. */
export function Taker({ deed, flag, thing, model, tint, at, facing = 0, metre, before = 'wait', thanks = 'nod', after = 'talk' }: {
    deed: string; flag: string; thing: ThingId; model: string; tint?: string; at: Vec3; facing?: number; metre: number; before?: ClipName; thanks?: ClipName; after?: ClipName;
}) {
    const root = useRef<Group>(null), turn = useRef(facing);
    const grip = useRef<Grip>({ weight: 0, ...THINGS[thing].grip }) as RefObject<Grip>;
    const done = useDone(flag);
    const [mood, setMood] = useState<'before' | 'thanks' | 'after'>(done ? 'after' : 'before');
    useEffect(() => { if (!done) setMood('before'); }, [done]);
    useFrame(({ clock }, delta) => {
        const dt = Math.min(delta, .1), since = done ? sinceDone(deed, clock.elapsedTime) : -1;
        const now = since < 0 ? 'before' : since < THANKS ? 'thanks' : 'after';
        if (now !== mood) setMood(now);
        const awaited = useDeeds.getState().carrying === deed, gap = Math.hypot(walker.position.x - at[0], walker.position.z - at[2]);
        const seen = walker.active && (awaited && gap < metre * 9 || since >= 0 && since < 6);
        const aim = seen ? Math.atan2(walker.position.x - at[0], walker.position.z - at[2]) : facing;
        const off = aim - turn.current;
        turn.current += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 4));
        if (root.current) root.current.rotation.y = turn.current;
        const g = grip.current, reaching = awaited && gap < metre * 2.6;
        g.weight += ((since >= 0 && since < THANKS ? 1 : reaching ? .85 : 0) - g.weight) * (1 - Math.exp(-dt * 7));
    });
    return <Person model={model} tint={tint} rootRef={root} position={at} metre={metre} clip={mood === 'before' ? before : mood === 'thanks' ? thanks : after} talking={mood === 'thanks'} watch
        grip={grip} load={mood === 'thanks' && <Thing id={thing} held />}>
        <mesh rotation-x={-Math.PI / 2} position-y={.03 * metre} renderOrder={1}>
            <planeGeometry args={[1.3 * metre, 1.1 * metre]} /><meshBasicMaterial map={softSprite()} color="#15131a" transparent opacity={.5} depthWrite={false} />
        </mesh>
    </Person>;
}
