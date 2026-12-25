import type { ReactNode } from 'react';
import { softSprite } from '../world/textures';
import type { ClipName } from './clips';
import type { Mood } from './face';
import { Crowd } from './Crowd';
import { Person } from './Person';

type Spot = readonly [number, number, number];

/** One townsperson or soldier from the crowd wardrobe. */
export function Extra({ kind, at, facing = 0, metre = 1, clip = 'idle', tint, size }: {
    kind: string; at: Spot; facing?: number; metre?: number; clip?: ClipName; tint?: string; size?: number;
}) {
    return <Crowd metre={metre} members={[{ kind, position: at, facing, clip, tint, size, phase: Math.abs(at[0] * 3.1 + at[2] * 1.7) % 9 }]} />;
}

/** A named figure standing in a set, outside the script's cast. */
export function Notable({ model, at, facing = 0, metre = 1, clip = 'idle', talking = false, watch = true, mood, tint, children }: {
    model: string; at: Spot; facing?: number; metre?: number; clip?: ClipName; talking?: boolean; watch?: boolean; mood?: Mood; tint?: string; children?: ReactNode;
}) {
    return <Person model={model} position={at} rotation={facing} metre={metre} clip={clip} phase={Math.abs(at[0] * 3.1 + at[2] * 1.7) % 9} talking={talking} watch={watch} mood={mood} tint={tint}>
        <mesh rotation-x={-Math.PI / 2} position-y={.025 * metre} renderOrder={1}>
            <planeGeometry args={[1.3 * metre, 1.1 * metre]} />
            <meshBasicMaterial map={softSprite()} color="#15131a" transparent opacity={.5} depthWrite={false} />
        </mesh>
        {children}
    </Person>;
}
