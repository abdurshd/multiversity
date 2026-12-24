import { families, townsfolk, usePeriod } from '../../people/casting';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { People, type Track } from '../TimurCrowds';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import type { Vec3 } from '../../types';
export { SetPieces, TimurSet as SetMesh } from '../TimurSet';

type Dress =
    'colonial' | 'worker' | 'imperial' | 'victorian' | 'coat' | 'hanbok' | 'crew' | 'medic' | 'modern' | 'winter' | 'future';
/** Dyes that wool and linen really took: greys, browns, and only now and then a colour. */
const WOOL = ['#8a6257', '#56646f', '#8d7f6c', '#61746b', '#66595f', '#a58c60', '#777b7c', '#76634f', '#4d5c68'];
/** No list of people means whoever walked the streets of that year. */
const DRESS: Record<Dress, { kinds?: string[]; colors: string[] }> = {
    colonial: { kinds: townsfolk.colonial, colors: WOOL },
    worker: { kinds: townsfolk.revolution, colors: WOOL },
    imperial: { kinds: ['victorian-man', 'victorian-man-2', 'coat-man'], colors: ['#33505f', '#4d6156', '#6a6158'] },
    victorian: { kinds: townsfolk.victorian, colors: WOOL },
    coat: { colors: WOOL },
    hanbok: { kinds: ['hanbok-woman', 'coat-man', 'hanbok-man', 'hanbok-woman', 'coat-man', 'hanbok-man'], colors: ['#e3cfad', '#6b7a68', '#f3e5cd', '#c9808a', '#4c6176', '#d8cfb4'] },
    crew: { kinds: ['m1', 'sailor', 'm1', 'sailor', 'm1', 'm1'], colors: ['#68775f', '#6f7f7f', '#8a7a62', '#5b6a5d', '#64809b', '#6b706b'] },
    medic: { kinds: ['doctor-woman', 'nurse', 'medic', 'doctor', 'nurse', 'doctor-woman'], colors: ['#ebefef', '#6eaca7', '#689fad'] },
    modern: { kinds: townsfolk.modern, colors: WOOL },
    winter: { kinds: ['winter-man', 'winter-woman', 'winter-man-2'], colors: WOOL },
    future: { kinds: ['future-man', 'future-woman', 'modern-man-3', 'future-woman', 'future-man', 'modern-woman-2'], colors: ['#3a8f97', '#d99a62', '#3f6d8a'] },
};
type Lane = [x: number, z: number, yaw: number, length: number, count: number, speed?: number];
// A lane is a procession or a row of bystanders. Height is in the host set's units.
export function Street({
    lanes,
    height,
    floor,
    dress,
    calm = false,
}: {
    lanes: Lane[];
    height: number;
    floor: number;
    dress: Dress;
    /** A peaceful day, with children out of doors. */
    calm?: boolean;
}) {
    const period = usePeriod();
    const kinds = useMemo(() => DRESS[dress].kinds ?? (calm ? families(period) : townsfolk[period]), [dress, calm, period]);
    const tracks = useMemo(() => {
        const rand = mulberry32(1809),
            rows: Track[] = [];
        for (const [x, z, angle, length, count, speed = 0] of lanes)
            for (let i = 0; i < count; i++) {
                const offset = (i + 0.28 + rand() * 0.45) / count;
                const d = speed ? 0 : offset * length;
                const drift = (rand() - 0.5) * height * 0.33;
                rows.push({
                    floor,
                    angle: speed ? angle : angle + Math.PI / 2 + rand() - 0.5,
                    x: x + d * Math.sin(angle) + drift * Math.cos(angle),
                    z: z + d * Math.cos(angle) - drift * Math.sin(angle),
                    offset,
                    length: speed ? length : 0,
                    speed,
                    scale: height * (0.65 + 0.09 * rand()),
                    phase: rand() * 6.28,
                    variant: Math.floor(rand() * 997),
                    mounted: false,
                    military: false,
                });
            }
        return rows;
    }, [lanes, height, floor]);
    return <People tracks={tracks} kinds={kinds} colors={DRESS[dress].colors} />;
}

export function Inscription({
    at,
    size,
    lines,
    paper = '#ebd6a5',
    ink = '#352923',
    yaw = 0,
}: {
    at: Vec3;
    size: [number, number];
    lines: string[];
    paper?: string;
    ink?: string;
    yaw?: number;
}) {
    const words = lines.join('\n'),
        aspect = size[0] / size[1];
    const map = useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 768;
        c.height = Math.round(768 / aspect);
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.strokeRect(12, 12, 744, c.height - 24);
        ctx.strokeRect(20, 20, 728, c.height - 40);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = ink;
        const rows = words.split('\n'),
            h = (c.height - 56) / rows.length;
        rows.forEach((v, i) => {
            ctx.font = 'bold ' + Math.floor(h * 0.8) + 'px Georgia';
            ctx.fillText(v, 384, 28 + h * (i + 0.54), 680);
        });
        const m = new T.CanvasTexture(c);
        m.colorSpace = T.SRGBColorSpace;
        m.anisotropy = 4;
        return m;
    }, [words, aspect, ink, paper]);
    useEffect(() => () => map.dispose(), [map]);
    return (
        <mesh position={at} rotation-y={yaw}>
            <planeGeometry args={size} />
            <meshStandardMaterial map={map} />
        </mesh>
    );
}

export function Drift({
    at,
    width,
    color = '#e6d9c9',
    strength = 0.23,
}: {
    at: Vec3;
    width: number;
    color?: string;
    strength?: number;
}) {
    const g = useRef<T.Group>(null),
        still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) =>
        g.current?.children.forEach((s, i) => {
            const t = ((still ? 0 : clock.elapsedTime * 0.098) + i / 11) % 1;
            s.position.set(t * t * 2.7 + 0.17 * Math.sin(i * 2), 3.7 * t, 0);
            s.scale.setScalar(0.52 + t * 2.35);
            (s as T.Sprite).material.opacity = strength * (1 - t);
        }),
    );
    return (
        <group ref={g} position={at} scale={width}>
            {Array.from({ length: 11 }, (_, i) => (
                <sprite key={i}>
                    <spriteMaterial map={softSprite()} color={color} transparent depthWrite={false} />
                </sprite>
            ))}
        </group>
    );
}

export function Transit({
    from,
    to,
    seconds,
    children,
}: {
    from: Vec3;
    to: Vec3;
    seconds: number;
    children: ReactNode;
}) {
    const g = useRef<T.Group>(null),
        still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        const t = ((still ? 0 : clock.elapsedTime / seconds) + 0.38) % 1;
        g.current?.position.set(...(from.map((x, i) => x + t * (to[i] - x)) as Vec3));
    });
    return <group ref={g}>{children}</group>;
}
