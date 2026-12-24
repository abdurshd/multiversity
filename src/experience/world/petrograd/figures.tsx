import { useCallback, useMemo } from 'react';
import type { Vec3 } from '../../types';
import { Crowd, type Live } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { bystander, type Role } from './people';

const motions = { wait: 'wait', exchange: 'talk', walk: 'walk', watch: 'look' } as const;

export function Actor({ position, facing, role, variation, animate, action }: {
    position: Vec3; facing: number; role: Role; variation: number; animate: boolean;
    action: keyof typeof motions;
}) {
    const [x, y, z] = position;
    const members = useMemo(() => [bystander([x, y, z], facing, role, variation, motions[action])], [x, y, z, facing, role, variation, action]);
    const walk = useCallback((live: Live[], _time: number, delta: number) => {
        const p = live[0];
        const gone = Math.hypot(p.x - x, p.z - z);
        if (gone > 3.4) { p.clip = 'idle'; return; }
        p.x += Math.sin(facing) * delta;
        p.z += Math.cos(facing) * delta;
    }, [x, z, facing]);
    return <Crowd members={members} metre={.97} clips={['idle']} drive={animate && action === 'walk' ? walk : undefined} />;
}

export function LeninSpeaker({ animate }: { animate: boolean }) {
    return <Notable model="lenin" at={[0, .39, -11.14]} facing={-.12} metre={1} clip="urge" talking={animate} watch={false} />;
}
