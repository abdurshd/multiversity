import { LikenessHeadpiece } from '../likeness/Headpiece';
import { LikenessHead } from '../likeness/Head';
import { useLikeness } from '../likeness/useLikeness';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3, type Group } from 'three';
import type { Vec3 } from '../../types';
import { beam, box, piece, place, Scenery } from './geometry';

export type Person = 'franklin' | 'jefferson' | 'washington' | 'king' | 'louis' | 'cornwallis' | 'british' | 'continental' | 'french' | 'delegate';
type Gesture = 'listen' | 'offer' | 'read' | 'sign' | 'warm' | 'yield' | 'guard';

const costumes = {
    franklin: { coat: '#70503e', cuff: '#cca778', vest: '#d6ba91', hair: '#bcb9ae', skin: '#bd896c' },
    jefferson: { coat: '#743c37', cuff: '#c99963', vest: '#dbcab2', hair: '#793e2e', skin: '#c88a6b' },
    washington: { coat: '#293d63', cuff: '#d0ab67', vest: '#d3b989', hair: '#d7d2c3', skin: '#c28a6d' },
    king: { coat: '#8d2337', cuff: '#d4af5c', vest: '#efe2be', hair: '#c7c0b1', skin: '#ba846d' },
    louis: { coat: '#365b76', cuff: '#d6b26a', vest: '#f1dfba', hair: '#d5cbb8', skin: '#c7997c' },
    cornwallis: { coat: '#a12e35', cuff: '#dfc38b', vest: '#ede4c5', hair: '#c6bca8', skin: '#c99c80' },
    british: { coat: '#a12e35', cuff: '#dfc38b', vest: '#ede4c5', hair: '#5f4333', skin: '#c68b6a' },
    continental: { coat: '#354964', cuff: '#b39367', vest: '#ccc2a7', hair: '#554536', skin: '#a66f53' },
    french: { coat: '#d4cfb9', cuff: '#486181', vest: '#b9a481', hair: '#b6aca1', skin: '#b18166' },
    delegate: { coat: '#4a5b4b', cuff: '#b29675', vest: '#d2bc96', hair: '#5c4b44', skin: '#bf876c' },
};

const cast = {
    franklin: 'franklin', jefferson: 'jefferson', washington: 'washington', king: 'king-george', louis: 'louis', cornwallis: 'cornwallis',
} as const satisfies Partial<Record<Person, string>>;

const ink = '#211f23';
const linen = '#e9dfc6';

function body(role: Person, seated: boolean, skin: string) {
    const { coat, cuff, vest } = costumes[role];
    const king = role === 'king' || role === 'louis';
    const uniform = role === 'washington' || role === 'continental' || role === 'french' || role === 'british' || role === 'cornwallis';
    const y = seated ? -1.1 : 0;
    return [
        ...[-0.36, 0.36].flatMap(x => [
            box([x, 0.2, 0.14], [0.46, 0.39, 0.8], '#2c2727'),
            beam([x, 0.28, 0], [x, seated ? 1.13 : 1.84, 0], 0.34, '#4b4540'),
            piece('oval', [x, 1.47 + y * 0.6, seated ? 0.34 : 0], [0.5, 1.18, 0.52], vest),
            box([x * 1.04, 1.93 + y, -0.13], [0.43, 1.12, 0.61], coat, [0, 0, -x * 0.48]),
            box([x, 0.27, 0.49], [0.23, 0.12, 0.05], cuff),
        ]),
        piece('oval', [0, 2.96 + y, 0], [1.38, 1.94, 0.86], coat),
        piece('oval', [0, 2.96 + y, 0.39], [0.57, 1.45, 0.21], vest),
        box([0, 3.64 + y, 0.35], [0.5, 0.38, 0.33], linen, [0.17, 0, 0]),
        box([0, 2.3 + y, 0.28], [1.03, 0.18, 0.28], uniform ? '#ddc996' : coat),
        ...[-1, 1].flatMap(s => [
            box([s * 0.32, 3.22 + y, 0.43], [0.18, 0.92, 0.08], cuff, [0, 0, s * 0.3]),
            ...(uniform ? [
                box([s * 0.55, 2.94 + y, 0.39], [0.19, 1.55, 0.09], linen, [0, 0, -s * 0.55]),
                piece('oval', [s * 0.64, 3.69 + y, 0], [0.48, 0.2, 0.53], cuff),
            ] : []),
            ...Array.from({ length: 4 }, (_, i) => piece('oval', [s * 0.22, 2.59 + y + i * 0.18, 0.513], [0.08, 0.084, 0.04], cuff)),
        ]),
        piece('post', [0, 3.77 + y, 0.02], [0.35, 0.39, 0.35], skin),
        ...(king ? [
            piece('oval', [-0.43, 2.72 + y, -0.06], [0.58, 2.12, 0.92], '#9f253d', [0, 0, -0.2]),
            box([-0.52, 3.16 + y, 0.46], [0.18, 1.32, 0.16], linen, [0, 0, -0.26]),
        ] : []),
        ...[-1, 1].map(s => piece('oval', [s * 0.62, 3.51 + y, 0], [0.43, 0.57, 0.47], coat)),
    ];
}

function head(role: Person, y: number, hair: string, skin: string) {
    const hat = role !== 'delegate';
    return [
        piece('oval', [0, 4.24 + y, -0.09], [0.88, 1.08, 0.77], hair),
        piece('oval', [0, 4.23 + y, 0.13], [0.76, 0.96, 0.65], skin),
        piece('oval', [0, 3.97 + y, 0.26], [0.59, 0.42, 0.46], skin),
        piece('oval', [0, 4.19 + y, 0.48], [0.17, 0.24, 0.19], '#c59476', [-0.16, 0, 0]),
        box([0, 4 + y, 0.485], [0.22, 0.032, 0.032], '#804f45'),
        ...[-1, 1].flatMap(s => [
            piece('oval', [s * 0.38, 4.2 + y, 0.03], [0.15, 0.24, 0.16], skin),
            piece('oval', [s * 0.35, 4.23 + y, -0.12], [0.19, 0.52, 0.43], hair),
            piece('oval', [s * 0.15, 4.29 + y, 0.42], [0.146, 0.074, 0.041], '#e9d8c5'),
            piece('oval', [s * 0.143, 4.29 + y, 0.442], [0.051, 0.059, 0.022], ink),
            box([s * 0.15, 4.37 + y, 0.423], [0.16, 0.031, 0.05], hair, [0, 0, s * -0.1]),
        ]),
        ...(hat ? [
            piece('oval', [0, 4.62 + y, 0.01], [1.21, 0.13, 0.93], '#a68752'),
            piece('oval', [0, 4.68 + y, -0.025], [1.19, 0.15, 0.91], ink),
            piece('oval', [0, 4.82 + y, -0.11], [0.77, 0.38, 0.64], '#332c29'),
            box([0, 4.75 + y, 0.42], [0.94, 0.13, 0.11], ink, [0, 0, 0.05]),
        ] : []),

    ];
}

function Crown({ y }: { y: number }) {
    const pieces = [
        piece('post', [0, 4.72 + y, 0], [.99, .16, .9], '#c6a053'),
        piece('oval', [0, 4.84 + y, -.02], [.87, .42, .78], '#6a2636'),
        ...Array.from({ length: 8 }, (_, index) => {
            const angle = index * Math.PI / 4;
            return piece('cone', [Math.sin(angle) * .413, 4.97 + y, Math.cos(angle) * .37], [.19, .32, .18], '#e5bf6a');
        }),
    ];
    return <Scenery pieces={pieces} />;
}

export function Actor({ role, at, yaw = 0, gesture = 'listen', seated = false }: {
    role: Person; at: Vec3; yaw?: number; gesture?: Gesture; seated?: boolean;
}) {
    const hand = useRef<Group>(null);
    const figure = useRef<Group>(null);
    const headPivot = useRef<Group>(null);
    const eyeline = useMemo(() => new Vector3(), []);
    const { coat, cuff, hair, skin: costumeSkin } = costumes[role];
    const named = role in cast;
    const profile = useLikeness(named ? cast[role as keyof typeof cast] : role, costumeSkin);
    const skin = named ? profile.skin : costumeSkin;
    const isPaper = gesture === 'read';
    const signing = gesture === 'sign';
    const offered = gesture === 'offer' || gesture === 'yield' || gesture === 'warm';
    const y = seated ? -1.1 : 0;
    const costume = useMemo(() => [
        ...body(role, seated, skin),
        ...(named ? [] : head(role, y, hair, skin)),
        beam([-0.61, 3.58 + y, 0], [-0.78, 2.55 + y, 0.15], 0.35, coat),
        piece('oval', [-0.76, 2.43 + y, 0.21], [0.22, 0.35, 0.23], skin),
    ], [coat, hair, named, role, seated, skin, y]);
    const elbow: Vec3 = [0.72, offered ? -0.53 : -0.72, 0.21];
    const palm: Vec3 = signing
        ? [0.29, -0.14, 1.33]
        : [0.66, gesture === 'listen' || gesture === 'guard' ? -1.04 : -0.61, offered ? 1.0 : 0.58];
    const arm = [
        beam([0.59, 0, 0], elbow, 0.34, coat),
        beam(elbow, palm, 0.32, coat),
        piece('oval', palm, [0.34, 0.24, 0.31], cuff),
        piece('oval', [palm[0], palm[1] - 0.03, palm[2] + 0.21], [0.22, 0.17, 0.28], skin),
        ...(isPaper ? [box([palm[0] - 0.16, palm[1] + 0.42, palm[2] + 0.3], [0.71, 0.9, 0.045], '#ecdcb5', [-0.42, 0, 0.16])] : []),
        ...(signing ? [beam([0.25, -0.26, 1.58], [0.46, 0.40, 1.29], 0.066, '#ecd7af')] : []),
        ...(gesture === 'yield' ? [
            box([0.64, -0.57, 1.33], [0.3, 0.09, 0.08], '#c7a46a'),
            box([0.64, -0.57, 2], [0.09, 0.06, 1.3], '#b7b8b2'),
        ] : []),
    ];
    useFrame(({ clock, camera }, delta) => {
        const time = clock.elapsedTime + at[0] * 0.19;
        if (hand.current) {
            hand.current.rotation.x = Math.sin(time * (signing ? 3 : 1.35)) * (signing || gesture === 'listen' ? 0.05 : 0.16);
            hand.current.rotation.y = Math.sin(time * 0.76) * 0.09;
        }
        if (figure.current) figure.current.rotation.z = Math.sin(time * 0.87) * 0.014;
        if (headPivot.current && figure.current) {
            figure.current.worldToLocal(eyeline.copy(camera.position));
            const turn = MathUtils.clamp(Math.atan2(eyeline.x, eyeline.z), -.28, .28);
            headPivot.current.rotation.y = MathUtils.damp(headPivot.current.rotation.y, turn, 4, delta);
        }
    });
    return (
        <group position={at} rotation={[0, yaw, 0]}>
            <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 0.74, 1]}>
                <circleGeometry args={[0.86, 20]} />
                <meshBasicMaterial color="#25242a" transparent opacity={0.23} depthWrite={false} />
            </mesh>
            <group ref={figure}>
                <Scenery pieces={costume} />
                {named && <group ref={headPivot} position={[0, 4.23 + y, .055]} scale={1.08} rotation={[signing ? .13 : 0, 0, 0]}>
                    <LikenessHead profile={profile} />
                    {profile.headwear && <LikenessHeadpiece style={profile.headwear} accent={cuff} />}
                </group>}
                {role === 'king' && <Crown y={y} />}
                <group ref={hand} position={[0, 3.51 + y, 0]}>
                    <Scenery pieces={arm} />
                </group>
            </group>
        </group>
    );
}

/** Background extras are assembled into a few batches per moving rank. */
export function Formation({ role, at, yaw = 0, march = false, count = 8, columns = 4, seated = false }: {
    role: Person; at: Vec3; yaw?: number; march?: boolean; count?: number; columns?: number; seated?: boolean;
}) {
    const ref = useRef<Group>(null);
    const models = useMemo(() => {
        const { coat, vest, skin, hair } = costumes[role];
        const y = seated ? -1.04 : 0;
        return Array.from({ length: count }, (_, i) => {
            const x = (i % columns - (columns - 1) / 2) * 2.65;
            const z = Math.floor(i / columns) * -2.3;
            const model = [
                box([0, 2.61 + y, 0], [0.98, 1.56, 0.68], i % 3 === 1 && role === 'delegate' ? '#765845' : coat),
                box([0, 2.77 + y, 0.36], [0.29, 1.32, 0.1], vest),
                piece('oval', [0, 3.68 + y, 0.09], [0.55, 0.71, 0.59], skin),
                piece('oval', [0, 3.86 + y, -0.06], [0.62, 0.47, 0.64], hair),
                ...[-1, 1].flatMap(s => [
                    box([s * 0.24, 0.85 + y / 2, 0], [0.34, 1.7 + y, 0.43], '#443e3b'),
                    box([s * 0.24, 0.19, 0.13], [0.38, 0.35, 0.68], '#27272a'),
                    beam([s * 0.49, 3.16 + y, 0], [s * 0.58, 2.15 + y, 0.32], 0.32, coat),
                ]),
            ];
            if (role !== 'delegate') {
                model.push(
                    piece('oval', [0, 3.97 + y, 0], [1.03, 0.19, 0.71], ink),
                    piece('oval', [0, 4.1 + y, -0.1], [0.62, 0.34, 0.51], '#342f30'),
                    box([0, 2.8 + y, 0.43], [0.17, 1.45, 0.085], linen, [0, 0, 0.58]),
                    beam([-0.52, 0.73, 0.43], [-0.72, 4.08, 0.42], 0.11, '#635243'),
                );
            }
            return place(model, [x, 0, z], (i % 3 - 1) * 0.09, 0.88 + (i % 4) * 0.018);
        }).flat();
    }, [columns, count, role, seated]);
    useFrame(({ clock }) => {
        if (march && ref.current) {
            const time = clock.elapsedTime;
            ref.current.position.z = -1.2 + Math.sin(time * 0.36) * 1.2;
            ref.current.position.y = Math.abs(Math.sin(time * 5)) * 0.09;
        }
    });
    return <group position={at} rotation={[0, yaw, 0]}><group ref={ref}><Scenery pieces={models} /></group></group>;
}
