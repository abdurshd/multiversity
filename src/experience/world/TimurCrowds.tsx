import { useCallback, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gaitFor, resting, SADDLE } from '../people/casting';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { mulberry32 } from './parts';

export type Track = {
    floor?: number;
    x: number;
    z: number;
    angle: number;
    length: number;
    speed: number;
    offset: number;
    phase: number;
    scale: number;
    variant: number;
    mounted: boolean;
    military: boolean;
};
const { sin, cos, PI } = Math;

function marketTracks() {
    const tracks: Track[] = [];
    const rand = mulberry32(1404);
    function row(x: number, z: number, angle: number, length: number, n: number, speed: number) {
        for (let i = 0; i < n; i++)
            tracks.push({
                x,
                z,
                angle,
                length,
                speed,
                offset: (i + 0.07 + rand() * 0.86) / n,
                scale: (rand() < 0.09 ? 0.94 : 1.26) + rand() * 0.17,
                phase: rand() * PI * 2,
                variant: Math.floor(rand() * 6),
                military: false,
                mounted: false,
            });
    }
    // A vendor remains inside each awning. The opposite row faces the counter.
    for (const [x, z, a, count] of [
        [0, -31, 0, 7],
        [-31, -2, PI / 2, 8],
        [31, 6, -PI / 2, 6],
    ]) {
        for (let i = 0; i < count; i++) {
            if (z === -31 && i === 3) continue;
            const dx = (i - (count - 1) * 0.5) * 6.52;
            for (const d of [3.18, 6.32, 7.63]) {
                const u = dx + (rand() - 0.5) * 3.81;
                row(
                    x + cos(a) * u + sin(a) * d,
                    z - sin(a) * u + cos(a) * d,
                    a + (d > 4 ? PI : 0) + (rand() - 0.5) * 0.84,
                    0,
                    1,
                    0,
                );
            }
        }
    }
    // Counter-flow along the bazaar axis, leaving the rills and council clear.
    for (let i = 0; i < 6; i++) {
        const d = (i - 2.5) * 1.46;
        row(11 + d, -11 + d, PI * 0.75, 39, 12, i % 2 ? 1.18 : -1.43);
    }
    for (const side of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
            row(side * 3, -19 + k * 2.7, (side * PI) / 2, 15, 7, k ? 1.21 : -1.39);
            row(side * (19.05 + 1.02 * k), -14, 0, 22, 12, k ? 1.24 : -1.38);
            row(side * 5.7, 6.82 + k * 1.72, (side * PI) / 2, 11, 4, k ? 1.34 : -1.32);
            row(side * (6.25 + k * 2.16), -14, 0, 12, 5, k ? 1.23 : -1.18);
        }
        row(side * 7, 24, (side * PI) / 2, 10, 5, 1.22);
    }
    return tracks;
}

function expedition(retreat: boolean, coastal: boolean) {
    const rand = mulberry32(1405);
    const tracks: Track[] = [];
    const length = coastal ? 104 : 184;
    for (let lane = -5; lane <= 5; lane++) {
        if (retreat && Math.abs(lane) > 2) continue;
        const mounted = Math.abs(lane) >= 4 || (retreat && Math.abs(lane) === 2);
        const count = Math.floor(length / (retreat ? 8 : mounted ? 4.7 : 2.55));
        for (let i = 0; i < count; i++) {
            tracks.push({
                x: (coastal ? -16 : -29) + lane * 1.35 + (rand() - 0.5) * 0.47,
                z: coastal ? -36 : -146,
                angle: 0,
                length,
                speed: retreat ? -1.31 : 1.89,
                offset: (i + rand() * 0.42) / count,
                scale: 1.23 + rand() * 0.15,
                phase: rand() * PI * 2,
                variant: i % 9 === 1 && lane % 2 === 0 ? 0 : 1 + Math.floor(rand() * 5),
                military: true,
                mounted,
            });
        }
    }
    return tracks;
}

// Articulated parts are shared by all instances. A separate low resolution
// silhouette carries the column into the distance without drawing facial detail.
const TOWN = ['timurid-man', 'timurid-woman', 'timurid-elder', 'timurid-man', 'timurid-woman', 'timurid-elder'];
const ARMY = ['timurid-spear', 'timurid-archer', 'timurid-spear', 'timurid-spear', 'timurid-archer', 'timurid-spear'];
const SILK = ['#a2394b', '#3c8a90', '#c97a3c', '#4a68a0', '#7d5a84', '#a98352'];

/** People walking their lanes, on foot or in the saddle, and bystanders along the way. */
export function People({ tracks, kinds = TOWN, colors = SILK }: { tracks: Track[]; kinds?: string[]; colors?: string[] }) {
    const camera = useThree(state => state.camera);
    const { walkers, mounts, ids, metre } = useMemo(() => {
        const metre = Math.max(...tracks.map(t => t.scale), .1);
        const walkers: Member[] = [], mounts: Member[] = [], ids: { track: Track; mount?: number }[] = [];
        tracks.forEach((track, i) => {
            const { variant, military, mounted, speed, phase } = track;
            const size = track.scale / metre;
            const place = { position: [track.x, track.floor ?? 0, track.z] as const, facing: track.angle, size, phase };
            const pace = Math.abs(speed) / track.scale;
            if (mounted) mounts.push({ kind: variant % 3 === 2 && !military ? 'camel' : variant % 2 ? 'horse-light' : 'horse', clip: speed ? 'walk' : 'idle', ...place });
            walkers.push({
                kind: mounted ? 'timurid-rider' : military ? ARMY[variant % 6] : kinds[variant % kinds.length], ...place,
                clip: mounted ? 'ride' : speed ? gaitFor(pace, military).clip : resting(i, military), tint: colors[variant % colors.length],
            });
            ids.push({ track, mount: mounted ? mounts.length - 1 : undefined });
        });
        return { walkers, mounts, ids, metre };
    }, [tracks, kinds, colors]);
    const herd = useRef<Live[] | null>(null);
    const drive = useCallback((live: Live[], time: number) => {
        ids.forEach(({ track: u, mount }, i) => {
            const { angle, length, speed, military, phase, scale } = u;
            const d = length ? THREE.MathUtils.euclideanModulo(u.offset * length + time * speed, length) : 0;
            const wander = military || !speed ? 0 : 0.46 * sin(0.48 * d + phase) + 0.18 * cos(phase);
            const z = u.z + cos(angle) * d - sin(angle) * wander;
            const x = u.x + sin(angle) * d + cos(angle) * wander + (military ? sin(z * 0.068) * 3.25 : 0);
            // Sit on the paving, with enough clearance over the two rill crossings.
            const y = u.floor ?? (military ? 0.015 : Math.abs(z - 2) < 1.07 && Math.abs(x) < 18.5 ? 0.43 : Math.hypot(x, z) < 28 ? 0.04 : 0);
            const p = live[i];
            p.x = x; p.y = y; p.z = z;
            p.hidden = (camera.position.x - x) ** 2 + (camera.position.z - z) ** 2 + camera.position.y ** 2 > 177 ** 2;
            p.facing = angle + (speed < 0 ? PI : 0) + (military ? 0.22 * cos(z * 0.068) : speed ? .2 * cos(.48 * d + phase) : 0);
            const pace = Math.abs(speed) / scale;
            if (speed) p.rate = gaitFor(pace, military).rate;
            const m = mount === undefined ? undefined : herd.current?.[mount];
            if (m) {
                Object.assign(m, { x, y, z, facing: p.facing, hidden: p.hidden, rate: Math.min(Math.max(pace / 1.5, .5), 1.6) });
                p.rate = 1;
                p.y = y + SADDLE[mounts[mount!].kind as keyof typeof SADDLE] * scale;
            }
        });
    }, [ids, mounts, camera]);
    return <>
        <Crowd members={walkers} metre={metre} drive={drive} />
        {!!mounts.length && <Crowd members={mounts} metre={metre} live={herd} drive={still} />}
    </>;
}
/** The riders' crowd moves the mounts. */
const still = () => undefined;

export function BazaarCrowd() {
    const tracks = useMemo(marketTracks, []);
    return <People tracks={tracks} />;
}
export function TimurColumn({ retreat = false, coastal = false }: { retreat?: boolean; coastal?: boolean }) {
    const tracks = useMemo(() => expedition(retreat, coastal), [retreat, coastal]);
    return <People tracks={tracks} />;
}
