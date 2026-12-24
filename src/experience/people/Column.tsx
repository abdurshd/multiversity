/* Soldiers on the march, in step and in ranks, on foot or in the saddle. */
import { useCallback, useMemo, useRef } from 'react';
import { MathUtils } from 'three';
import { gaitFor, SADDLE } from './casting';
import { Crowd, type Live, type Member } from './Crowd';

type Ground = readonly [number, number];

/** A column walking from one point to another and starting again out of sight. Sizes are in metres. */
export function Column({ kind, from, to, files = 4, ranks = 12, gap = 1.35, abreast = .95, metre = 1, pace = 1.15, mount, tint, height }: {
    kind: string; from: Ground; to: Ground; files?: number; ranks?: number;
    /** Between ranks, and between men in a rank. */
    gap?: number; abreast?: number;
    metre?: number; pace?: number;
    mount?: keyof typeof SADDLE;
    tint?: string;
    height?: (x: number, z: number) => number;
}) {
    const [x0, z0] = from, dx = to[0] - x0, dz = to[1] - z0;
    const long = Math.hypot(dx, dz), facing = Math.atan2(dx, dz);
    const spots = useMemo(() => Array.from({ length: files * ranks }, (_, i) => {
        const wobble = (n: number) => (Math.abs(Math.sin(i * 12.9 + n) * 43758.5) % 1 - .5);
        return { back: Math.floor(i / files) * gap * metre + wobble(1) * .16 * metre, side: (i % files - (files - 1) / 2) * abreast * metre + wobble(2) * .1 * metre, size: 1 + wobble(3) * .07 };
    }), [files, ranks, gap, abreast, metre]);
    const people = useMemo(() => spots.map((s, i): Member => ({ kind, position: [x0, 0, z0], facing, size: s.size, tint, clip: mount ? 'ride' : gaitFor(pace, true).clip, phase: mount ? i * .37 % 2 : i % 2 * .03 })),
        [spots, kind, x0, z0, facing, tint, mount, pace]);
    const horses = useMemo(() => mount ? spots.map((s, i): Member => ({ kind: mount, position: [x0, 0, z0], facing, size: s.size, clip: 'walk', phase: i * .41 % 2 })) : [], [spots, mount, x0, z0, facing]);
    const herd = useRef<Live[] | null>(null);
    const drive = useCallback((live: Live[], time: number) => {
        const ux = dx / long, uz = dz / long;
        spots.forEach((s, i) => {
            const d = MathUtils.euclideanModulo(long * .62 + time * pace * metre - s.back, long);
            const x = x0 + ux * d + uz * s.side, z = z0 + uz * d - ux * s.side, y = height?.(x, z) ?? 0;
            Object.assign(live[i], { x, y: y + (mount ? SADDLE[mount] * metre * s.size : 0), z, rate: mount ? 1 : gaitFor(pace, true).rate });
            const horse = herd.current?.[i];
            if (horse) Object.assign(horse, { x, y, z, rate: MathUtils.clamp(pace / .96, .6, 1.7) });
        });
    }, [spots, dx, dz, long, x0, z0, pace, metre, mount, height]);
    return <>
        <Crowd members={people} metre={metre} drive={drive} />
        {mount && <Crowd members={horses} metre={metre} live={herd} drive={still} />}
    </>;
}
/** The riders move their own horses. */
const still = () => undefined;
