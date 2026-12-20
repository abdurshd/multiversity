import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { SetPieces } from '../TimurSet';
import { People, type Track } from '../TimurCrowds';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import type { Vec3 } from '../../types';
export { SetPieces, TimurSet as SetMesh } from '../TimurSet';

type Dress =
    'colonial' | 'worker' | 'imperial' | 'victorian' | 'coat' | 'hanbok' | 'crew' | 'medic' | 'modern' | 'future';
type Lane = [x: number, z: number, yaw: number, length: number, count: number, speed?: number];
// A lane is a procession or a row of bystanders. Height is in the host set's units.
export function Street({
    lanes,
    height,
    floor,
    dress,
}: {
    lanes: Lane[];
    height: number;
    floor: number;
    dress: Dress;
}) {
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
                    variant: Math.floor(rand() * 6),
                    mounted: false,
                    military: false,
                });
            }
        return rows;
    }, [lanes, height, floor]);
    const figure = useMemo(
        () => (v: number, _army: boolean, _horse: boolean, far: boolean) => {
            const s = new SetPieces(),
                dark = '#252733',
                ivory = '#f3e5cb';
            const korean = dress === 'hanbok',
                crew = dress === 'crew';
            const jacket = korean
                ? ['#e3cfad', '#536050', '#f3e5cd', '#e5dbb2', '#344454', '#c19571'][v]
                : crew
                  ? ['#546253', '#5f6b6b', '#776852', '#47534a', '#526781', '#545953'][v]
                  : (dress === 'medic'
                        ? ['#ebefef', '#6eaca7', '#689fad']
                        : dress === 'imperial'
                          ? ['#233642', '#344439', '#4a554f']
                          : dress === 'future'
                            ? ['#216971', '#c78747', '#1b455c']
                            : ['#8e3f36', '#324857', '#73604d', '#2d5753', '#4a3940', '#a27c48'])[
                        v % (dress === 'medic' || dress === 'imperial' || dress === 'future' ? 3 : 6)
                    ];
            const skin = korean
                ? ['#c98e69', '#db9f79', '#d89b6d', '#deb28a', '#ac7558', '#e1b58b'][v]
                : dress === 'future'
                  ? ['#774631', '#753b26', '#633324', '#975337', '#a46941', '#804732'][v]
                  : ['#b27351', '#d99c75', '#975337', '#d09067', '#e0a37c', '#774631'][v];
            const recent = dress === 'modern' || dress === 'future' || dress === 'medic';
            const skirt = korean
                ? [0, 3].includes(v)
                : !crew && v === 3 && !['imperial', 'medic', 'modern', 'future'].includes(dress);
            const historic = ['colonial', 'worker', 'imperial', 'victorian', 'coat'].includes(dress);
            s.cylinder(jacket, 0.19, 0.16, 0.45, [0, 0.86, 0], 9);
            s.cylinder(
                skirt ? (v === 0 ? '#344e6a' : '#863a49') : korean && v === 2 ? '#e1ddc6' : jacket,
                0.15,
                skirt ? 0.29 : 0.196,
                skirt ? 0.62 : 0.236,
                [0, skirt ? 0.374 : 0.55, 0],
                10,
            );
            s.cylinder(ivory, 0.098, 0.11, 0.08, [0, 1.091, 0]);
            s.orb(skin, [0.111, 0.147, 0.122], [0, 1.247, 0.018]);
            s.orb(v === 2 ? '#766459' : '#312727', [0.121, 0.116, 0.122], [0, 1.296, -0.014]);
            if (korean) {
                if (skirt) {
                    s.orb('#272328', [0.075, 0.069, 0.086], [0, 1.237, -0.124]);
                    s.cylinder(v === 0 ? '#79393a' : '#304451', 0.185, 0.177, 0.064, [0, 0.844, 0]);
                    s.rod('#853535', [0.056, 0.963, 0.179], [0.089, 0.739, 0.184], 0.021);
                } else if (v === 2 || v === 5) {
                    s.cylinder('#dcd1b3', 0.171, 0.168, 0.061, [0, 0.699, 0]);
                    s.rod(ivory, [0.09, 1.078, 0.139], [0.098, 0.74, 0.15], 0.012);
                } else {
                    s.rod('#242b32', [0, 1.064, 0.179], [0, 0.844, 0.189], 0.029);
                    s.box(ivory, [0.061, 0.026, 0.043], [0.089, 0.976, 0.159]);
                }
            }
            if (crew || (korean && v === 1)) {
                if (v !== 2 && v !== 4) {
                    s.orb('#434b40', [0.128, 0.074, 0.137], [0, 1.348, 0]);
                    s.box('#4c5246', [0.197, 0.016, 0.115], [0, 1.341, 0.127]);
                }
                if (crew) {
                    s.cylinder('#343330', 0.176, 0.176, 0.041, [0, 0.707, 0]);
                    for (const side of [-1, 1]) s.box('#727869', [0.105, 0.09, 0.04], [side * 0.082, 0.935, 0.155]);
                }
            }
            if (historic && (dress !== 'coat' || v % 3 !== 0)) {
                const cap =
                    dress === 'coat'
                        ? ['#3e3936', '#303337', '#513d34'][v % 3]
                        : dress === 'worker' && v % 2
                          ? '#8f292b'
                          : skirt
                            ? ivory
                            : dark;
                s.cylinder(
                    cap,
                    0.136,
                    0.131,
                    dress === 'imperial' ? 0.235 : dress === 'victorian' ? 0.16 : dress === 'coat' ? 0.055 : 0.085,
                    [0, dress === 'imperial' ? 1.45 : 1.381, 0],
                );
                if (dress === 'coat' && v % 2) s.orb(cap, [0.134, 0.024, 0.11], [0, 1.344, 0.064]);
                else s.cylinder(cap, 0.196, 0.183, 0.022, [0, 1.335, 0.019], dress === 'colonial' ? 3 : 12);
            }
            for (const side of [-1, 1]) {
                const elbow: Vec3 = [0.216 * side, 0.788, 0.026],
                    hand: Vec3 = [side * 0.159, v % 2 && side === 1 ? 0.957 : 0.629, 0.192];
                s.rod(jacket, [side * 0.149, 1.035, 0], elbow, 0.067);
                s.rod(jacket, elbow, hand, 0.055);
                if (far) {
                    s.rod(dark, [side * 0.088, 0.561, 0], [side * 0.098, 0.014, 0.025], 0.068);
                    continue;
                }
                s.orb(skin, [0.041, 0.056, 0.055], hand);
                s.orb(dark, [0.015, 0.009, 0.009], [side * 0.043, 1.257, 0.13]);
                if (recent) {
                    s.box(
                        dress === 'future' ? '#86ccd2' : '#566879',
                        [0.102, 0.088, 0.045],
                        [side * 0.115, 0.932, 0.154],
                    );
                    if (side === 1) s.box(ivory, [0.103, 0.05, 0.031], [side * 0.113, 0.95, 0.18]);
                } else if (dress === 'coat') s.rod('#493831', [side * 0.092, 1.068, 0.14], [0, 0.94, 0.18], 0.021);
                else if (!crew && (!korean || skirt))
                    s.rod(ivory, [side * 0.116, 1.074, 0.136], [0, 0.91, 0.181], 0.019);
            }
            if (!far) {
                s.orb(skin, [0.019, 0.032, 0.024], [0, 1.229, 0.139]);
                s.box(
                    dress === 'medic' ? '#abdede' : '#853c38',
                    dress === 'medic' ? [0.18, 0.1, 0.049] : [0.052, 0.008, 0.01],
                    [0, 1.196, 0.138],
                );
                if (!recent && !crew && !korean)
                    for (let i = 0; i < 4; i++)
                        s.box(
                            dress === 'coat' ? '#584d40' : '#cfa765',
                            [0.022, 0.021, 0.021],
                            [0, 0.72 + i * 0.053, 0.18],
                        );
                if (!crew && (v === 1 || v === 5))
                    s.box(
                        recent ? '#203447' : ivory,
                        [0.213, 0.259, 0.016],
                        [0.114, 0.944, 0.244],
                        [-0.43, 0.17, 0.22],
                    );
            }
            return s.finish();
        },
        [dress],
    );
    return <People tracks={tracks} figure={figure} />;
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
