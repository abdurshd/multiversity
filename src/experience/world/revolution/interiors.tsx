import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, PlaneGeometry, type Group } from 'three';
import type { Vec3 } from '../../types';
import { Arch, Batch, Beam, Block, People, Standard, Surface, Wall } from './scenery';
import { crowd, gold, oak, piece, slate, stone, tricolor, trim } from './sceneData';

type HallStyle = 'assembly' | 'orangery' | 'directory' | 'cathedral';

function ArchedBay({ at, turn, cathedral, interior }: {
    at: Vec3; turn: number; cathedral: boolean; interior: boolean;
}) {
    const r = cathedral ? 2.15 : 1.65;
    const top = cathedral ? 8.9 : 6.5;
    const glass = cathedral ? '#6c5265' : interior ? '#53605d' : '#a8abb0';
    return (
        <group position={at} rotation={[0, turn, 0]}>
            <Block at={[0, top / 2, -0.3]} size={[r * 2 + 1.2, top, 1.1]} color={stone} />
            <Block at={[0, (top + 0.5) / 2, 0.28]} size={[2 * r, top - 0.5, 0.13]} color={glass} />
            <mesh position={[0, top, 0.37]}>
                <circleGeometry args={[r, 24, 0, Math.PI]} />
                <meshStandardMaterial color={glass} emissive={glass} emissiveIntensity={interior ? 0.08 : 0.42} />
            </mesh>
            <Arch radius={r} spring={top} width={0.37} depth={0.35} count={11} />
            <Batch pieces={[
                ...[-r - 0.18, r + 0.18].map((x) => piece([x, top / 2, 0.48], [0.36, top, 0.33], trim)),
                ...[-0.5, 0, 0.5].map((ratio) => piece([r * ratio, top * 0.54, 0.46], [0.105, top * 0.89, 0.18], '#716453')),
                ...[0.37, 0.62, 0.85].map((ratio) => piece([0, top * ratio, 0.46], [r * 2, 0.11, 0.18], '#716453')),
                piece([0, 0.33, 0.5], [2 * r + 0.9, 0.29, 0.68], trim),
                ...(cathedral ? ['#8b4840', '#ae7d3c', '#475e82', '#77668f'].flatMap((color, index) => [
                    piece([r * (index - 1.5) * 0.5, top * 0.5, 0.37], [r * 0.44, top * 0.19, 0.09], color),
                    piece([r * (1.5 - index) * 0.5, top * 0.73, 0.37], [r * 0.44, top * 0.17, 0.09], color),
                ]) : []),
            ]} />
        </group>
    );
}

function Rostrum({ at, shade = oak }: { at: Vec3; shade?: string }) {
    return (
        <group position={at}>
            <Batch pieces={[
                piece([0, 0.18, 0], [6.4, 0.33, 4.4], '#624c3b'),
                piece([0, 0.46, -0.18], [5.7, 0.29, 3.5], '#86644a'),
                piece([0, 1.2, 0.48], [2.55, 1.32, 0.78], shade),
                piece([0, 1.95, 0.45], [2.65, 0.26, 1.03], '#a17c53', [-0.14, 0, 0]),
                piece([0, 1.98, 0.43], [1.0, 0.11, 0.54], '#e2d1ac', [-0.14, 0, 0]),
                ...[-0.78, 0.78].map((x) => piece([x, 1.21, 0.91], [0.14, 1.3, 0.09], '#a98860')),
            ]} />
        </group>
    );
}

function Benches({ cathedral, opposing }: { cathedral: boolean; opposing: boolean }) {
    const layout = useMemo(() => {
        const furniture: ReturnType<typeof piece>[] = [];
        const delegates = [];
        for (const side of [-1, 1]) {
            for (let row = 0; row < 4; row++) {
                const z = 2.6 - row * 3.1;
                const y = cathedral ? 0 : row * 0.38;
                const x = side * (cathedral ? 6.9 : 8.1 + row * 0.47);
                const width = cathedral ? 5.25 : 6.1;
                const color = cathedral ? '#6e4932' : '#7d5739';
                furniture.push(piece([x, y + 0.21, z], [width + 0.5, y * 2 + 0.4, 2.2], '#806c53'));
                furniture.push(piece([x, y + 0.84, z - 0.2], [width, 0.18, 0.78], color));
                furniture.push(piece([x, y + 1.05, z - 0.65], [width, 0.95, 0.14], color));
                for (const d of [-2, -0.7, 0.72, 2.17]) {
                    delegates.push({
                        at: [x + d, y + 0.19, z + 0.6] as Vec3,
                        angle: side * -0.62,
                        coat: cathedral ? '#5d3d48' : ['#57534a', '#5c514d', '#554c62', '#6a5540'][Math.abs(Math.round(d * 10)) % 4],
                        gesture: opposing && row < 2 ? 'point' as const : undefined,
                    });
                }
            }
        }
        return { furniture, delegates };
    }, [cathedral, opposing]);
    return <><Batch pieces={layout.furniture} /><People people={layout.delegates} /></>;
}

export function Hall({ style, arrest = false, refusal = false }: { style: HallStyle; arrest?: boolean; refusal?: boolean }) {
    const cathedral = style === 'cathedral';
    const orangery = style === 'orangery';
    const directory = style === 'directory';
    const width = cathedral ? 31 : 28;
    const rear = cathedral ? -24 : -18;
    const height = cathedral ? 27 : orangery ? 14 : 13;
    const plaster = cathedral ? '#8c8382' : orangery ? '#c2af92' : '#9d907e';
    return (
        <group>
            <Surface at={[0, 0.055, -5]} size={[width, 40]} color={orangery ? '#b4a58b' : '#a18c70'} style={orangery || cathedral ? 'cobbles' : 'dirt'} repeat={[4, 5]} />
            <Batch pieces={[
                piece([0, 0.066, -6], [cathedral ? 4.4 : 3.75, 0.018, 29], cathedral ? '#76313b' : orangery ? '#8f836e' : '#544c40'),
                ...[-1, 1].map((side) => piece([side * width * 0.39, 0.07, -5], [0.19, 0.032, 37], '#c6a781')),
                piece([0, height + 0.05, -7], [width, 0.7, 34], cathedral ? '#53505c' : '#a39479'),
                ...[-16, -8, 0, 8].map((z) => piece([0, height - 0.5, z], [width, 0.49, 0.72], '#716456')),
                ...[-1, 1].flatMap((s) => [
                    piece([s * (width / 2 - 0.61), 1.24, -6.0], [0.55, 2.4, 33], orangery ? '#b6a185' : '#827364'),
                    piece([s * (width / 2 - 0.61), 2.48, -6.0], [0.67, 0.27, 33], '#ba9e7c'),
                ]),
            ]} />
            <Block at={[0, height / 2, rear - 0.8]} size={[width + 1, height, 1.7]} color={plaster} />
            {[-1, 1].map((side) => (
                <group key={side}>
                    {cathedral
                        ? <Wall at={[side * width / 2, height / 2, -6]} size={[0.8, height, 31]} color={plaster} courses={[2, 3]} />
                        : <Block at={[side * width / 2, height / 2, -6]} size={[0.8, height, 31]} color={plaster} />}
                    {[-15, -7.2, 0.6, 8.4].map((z) => (
                        <ArchedBay key={z} at={[side * (width / 2 - 0.85), 0.26, z]} turn={-side * Math.PI / 2} cathedral={cathedral} interior={!orangery} />
                    ))}
                    <Batch shape="round" pieces={[-17, -10, -3, 4, 11].flatMap((z) => [
                        piece([side * (width / 2 - 0.8), height * 0.46, z], [1.07, height * 0.88, 1.07], trim),
                        piece([side * (width / 2 - 0.8), 0.41, z], [1.47, 0.77, 1.47], stone),
                        piece([side * (width / 2 - 0.8), height * 0.87, z], [1.48, 0.51, 1.48], trim),
                    ])} />
                </group>
            ))}
            {cathedral ? (
                <>
                    {[-18.9, -11.2, -3.5, 4.3].map((z) => (
                        <group position={[0, 0, z]} key={z}>
                            <Arch radius={14.1} spring={11.7} width={0.65} depth={0.54} color="#a69c8c" count={25} />
                        </group>
                    ))}
                    <group position={[0, 0, rear + 1.1]}>
                        <ArchedBay at={[0, 0, 0]} turn={0} cathedral interior />
                        <ArchedBay at={[-7, 0, 0]} turn={0} cathedral interior />
                        <ArchedBay at={[7, 0, 0]} turn={0} cathedral interior />
                        <Batch pieces={[
                            piece([0, 1.58, 1.8], [6.7, 1.3, 1.85], '#9e7a43'),
                            piece([0, 2.29, 1.8], [6.95, 0.21, 2.05], trim),
                            ...[-2.3, -1.45, 1.45, 2.3].map((x) => piece([x, 2.69, 1.8], [0.15, 0.68, 0.14], '#e5c685')),
                        ]} />
                    </group>
                    <Batch pieces={[
                        piece([0, 0.22, -13], [10, 0.4, 7.3], '#a18c73'),
                        piece([0, 0.54, -14.3], [9, 0.32, 5.8], '#ae9e82'),
                        piece([0, 0.86, -15.4], [8.4, 0.31, 4.65], '#bcac8f'),
                        piece([0, 0.88, -14.6], [4.4, 0.04, 6.16], '#762c3a'),
                        ...[-1, 1].map((s) => piece([s * 4.08, 8.6, -20], [1.5, 12.9, 0.4], '#7e394b')),
                    ]} />
                    <pointLight position={[0, 8, -9]} color="#ffc890" intensity={155} distance={32} />
                </>
            ) : (
                <>
                    <group position={[0, 0, rear + 1]}>
                        <ArchedBay at={[0, 0, 0.04]} turn={0} cathedral={false} interior={!orangery} />
                        <ArchedBay at={[-7, 0, 0.12]} turn={0} cathedral={false} interior={!orangery} />
                        <ArchedBay at={[7, 0, 0.12]} turn={0} cathedral={false} interior={!orangery} />
                    </group>
                    {orangery ? <Batch pieces={[-11.7, 11.7].flatMap((x) =>
                        [-11, -3, 6].map((z) => piece([x, 0.72, z], [1.65, 1.4, 1.65], '#8d633d'))
                    )} /> : <Rostrum at={[0, 0, -6.5]} />}
                    {orangery && <Batch shape="oval" pieces={[-11.7, 11.7].flatMap((x) => [-11, -3, 6].map((z) => piece([x, 2.6, z], [2.45, 3.2, 2.25], '#5c693e')))} />}
                    <Standard at={[-4.8, 0.45, -10.7]} colors={tricolor} height={7} />
                    <Standard at={[4.3, 0.45, -10.7]} colors={tricolor} height={7} turned={0.3} />
                    {directory && <Batch pieces={[
                        piece([0, 1.23, -3.5], [5.5, 0.25, 1.66], oak),
                        ...[-2.28, 2.28].map((x) => piece([x, 0.58, -3.5], [0.33, 1.12, 1.1], oak)),
                        ...[-1.6, -0.5, 0.63, 1.77].map((x, i) => piece([x, 1.38, -3.55], [0.59, 0.08, 0.66], '#dbc294', [0, i * 0.16, 0])),
                    ]} />}
                </>
            )}
            <Benches cathedral={cathedral} opposing={arrest || refusal || orangery} />
            {(arrest || orangery) && <People people={[
                ...crowd(-4.5, -4.5, 5, 19, 2.1, 1.8, 0.2, '#303e59'),
                ...crowd(4.6, -4.9, 5, 9, 2.1, 1.5, -0.25, '#303e59'),
            ]} />}
            <pointLight position={[-4, 7, 8]} color={orangery ? '#f3dbc0' : '#ffd0a4'} intensity={130} distance={30} />
            <pointLight position={[10, 8, -8]} color={cathedral ? '#afb9fa' : '#d5deed'} intensity={115} distance={31} />
            <directionalLight position={[-14, 14, 8]} color={orangery ? '#f4e3d1' : '#e0c7ac'} intensity={0.45} />
        </group>
    );
}

export function CoronationRegalia() {
    const crown = useRef<Group>(null);
    const progress = useRef(0);
    useFrame((_, dt) => {
        if (!crown.current) return;
        progress.current = Math.min(1, progress.current + Math.min(0.2, dt) * 0.42);
        const rise = progress.current ** 2 * (3 - 2 * progress.current);
        crown.current.position.set(0, 2.57 + rise * 3.86, -13.35 - rise * 1.15);
    });
    return (
        <group>
            <Batch pieces={[
                piece([0, 1.59, -13.35], [1.06, 1.4, 0.92], oak),
                piece([0, 2.32, -13.35], [1.36, 0.13, 1.11], '#612c37'),
                piece([0, 2.41, -13.35], [0.91, 0.12, 0.81], '#854254'),
            ]} />
            <group ref={crown} position={[0, 2.57, -13.35]} rotation={[Math.PI / 2, 0, 0]}>
                <Batch shape="disk" pieces={[
                    piece([0, 0, 0], [0.96, 0.96, 1.1], gold),
                    piece([0, 0, -0.16], [0.83, 0.83, 0.6], '#eab765'),
                ]} />
                <Batch shape="oval" pieces={Array.from({ length: 9 }, (_, i) => {
                    const a = i * Math.PI * 2 / 9;
                    return piece([0.39 * Math.sin(a), 0.39 * Math.cos(a), -0.12], [0.13, 0.14, 0.34], i % 2 ? '#b1773a' : '#d9af67');
                })} />
            </group>
            <People people={[
                { at: [-2.35, 0.98, -14.1], angle: 0.58, coat: '#e3d4b6', hat: 'bonnet' },
                { at: [2.25, 0.98, -14.2], angle: -0.5, coat: '#71323c', hat: 'bonnet' },
                { at: [3.5, 0.98, -15.2], angle: -0.45, coat: '#71323c', hat: 'bonnet' },
            ]} />
            <pointLight position={[0, 4.5, -10.5]} color="#ffdba3" intensity={60} distance={12} />
        </group>
    );
}

function ShipSails() {
    const { main, lower } = useMemo(() => {
        const curve = (width: number, height: number, belly: number) => {
            const geometry = new PlaneGeometry(width, height, 12, 8);
            const positions = geometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                const x = positions.getX(i) * 2 / width;
                const y = positions.getY(i) * 2 / height;
                const fullness = (1 - x * x) * (1 - y * y);
                positions.setZ(i, fullness * belly);
                positions.setY(i, positions.getY(i) + (1 - x * x) * (1 - y) * 0.15);
            }
            geometry.computeVertexNormals();
            return geometry;
        };
        return { main: curve(4.9, 3.4, 0.56), lower: curve(4.1, 2.76, 0.47) };
    }, []);
    useEffect(() => () => {
        main.dispose();
        lower.dispose();
    }, [main, lower]);
    return (
        <>
            {[-7.4, 0, 7.2].map((x, i) => (
                <group key={x} position={[x, -(i % 2) * 0.8, 0]}>
                    <mesh position={[0, 9.31, 0.67]} geometry={main}>
                        <meshStandardMaterial color="#d1bf9a" side={DoubleSide} roughness={0.94} />
                    </mesh>
                    <mesh position={[0, 6.07, 0.63]} geometry={lower}>
                        <meshStandardMaterial color="#c4ae8e" side={DoubleSide} roughness={0.94} />
                    </mesh>
                    <Beam from={[0, 12.1, 0]} to={[-3.14, 2.54, 2.03]} width={0.055} color="#554e43" />
                    <Beam from={[0, 12.1, 0]} to={[2.9, 2.54, 2.03]} width={0.057} color="#615649" />
                </group>
            ))}
            <Beam from={[-10.2, 2.43, -0.05]} to={[6.8, 13.46, -0.1]} width={0.06} color="#5a4f45" />
        </>
    );
}

export function Port() {
    return (
        <>
            <Surface at={[0, 0.065, -25]} size={[100, 70]} color="#79949e" style="water" repeat={[7, 5]} wet />
            <Surface at={[0, 0.08, 8]} size={[100, 15]} color="#afa18c" style="cobbles" repeat={[9, 2]} />
            <Wall at={[0, 0.17, 0.7]} size={[100, 0.34, 1.1]} color="#b5a68d" />
            <group position={[0, 0, -10]} rotation={[0, -0.18, 0]}>
                <Batch shape="oval" pieces={[
                    piece([0, 0.31, 0], [23, 2.2, 5.3], '#42363a'),
                    piece([0, 1.25, 0], [23.3, 2.6, 5.35], '#674936'),
                    piece([0, 2.32, 0], [21, 1.25, 4.5], '#876148'),
                ]} shadows />
                <Batch pieces={[-7.4, 0, 7.2].flatMap((x, i) => [
                    piece([x, 8.0, 0], [0.24, 12.16, 0.23], oak),
                    piece([x, 11.1 - i % 2, 0.32], [5.3, 0.22, 0.22], oak),
                    piece([x, 7.6 - i % 2, 0.45], [4.8, 0.17, 0.17], oak),
                    ...[-1.4, 1.4].map((z) => piece([x, 2.53, z], [5.0, 0.17, 0.075], '#ac855d')),
                ])} />
                <ShipSails />
                <Standard at={[-9.8, 2.1, 0]} colors={tricolor} height={4.6} />
                <Block at={[1, 0.68, 4.1]} size={[1.7, 0.31, 7.4]} color={oak} rotate={[0.19, 0, 0.03]} />
            </group>
            <Batch shape="round" pieces={[-9, -5, 4, 8].map((x) => piece([x, 0.91, 1.58], [0.54, 1.77, 0.54], oak))} />
            <People people={[...crowd(-5, 4.3, 6, 3, 4.7, 2.5, Math.PI), ...crowd(5.8, 4.3, 5, 13, 4.6, 2.2, Math.PI)]} />
            <pointLight position={[2, 4, 5]} color="#d5b485" intensity={60} distance={19} />
        </>
    );
}

export function Scaffold({ dismantled = false }: { dismantled?: boolean }) {
    return (
        <group position={[0, 0, -8.5]}>
            <Batch pieces={[
                piece([0, 0.79, 0], [6.8, 1.5, 5.8], '#644537'),
                ...Array.from({ length: 11 }, (_, i) => piece([-3.15 + i * 0.63, 1.55, 0], [0.61, 0.09, 5.87], i % 2 ? '#9a7150' : '#876248')),
                ...Array.from({ length: 5 }, (_, i) => piece([0, 0.12 + i * 0.14, 4.45 - i * 0.4], [2.7, 0.24 + i * 0.28, 0.42], '#76543f')),
                ...[-1, 1].flatMap((s) => [
                    piece([s * 3.13, 1.67, -2.24], [0.25, 0.38, 0.24], oak),
                    piece([s * 3.13, 1.67, 2.24], [0.25, 0.38, 0.24], oak),
                    piece([s * 3.17, 1.87, 0], [0.14, 0.15, 4.8], '#563830'),
                ]),
            ]} shadows />
            <Batch pieces={dismantled ? [
                ...[-1, 0, 1].map((x) => piece([x * 0.48 + 1.3, 1.76, 0], [0.25, 0.26, 5.1], '#713b32', [0, -0.16, 0])),
                piece([1.3, 1.97, 0.6], [2.22, 0.22, 0.57], '#836650'),
            ] : [
                ...[-0.88, 0.88].flatMap((x) => [
                    piece([x, 4.43, -0.21], [0.25, 5.72, 0.31], '#653028'),
                    piece([x * 0.86, 4.5, -0.04], [0.08, 5.85, 0.09], ironClasp),
                ]),
                piece([0, 7.35, -0.21], [2.23, 0.48, 0.4], '#6b3b32'),
                piece([0, 5.8, -0.16], [1.5, 0.73, 0.11], '#a5a4a1', [0, 0, 0.26]),
                piece([0, 6.76, -0.16], [0.05, 1.03, 0.055], '#a18460'),
                piece([0, 2.18, -0.21], [1.58, 0.54, 0.35], '#67362b'),
                piece([0, 1.88, -1.66], [0.8, 0.47, 2.8], '#71523d'),
            ]} shadows />
        </group>
    );
}

const ironClasp = '#3a3434';

export function SquareArchitecture() {
    return (
        <>
            {[-20, 20].map((x) => (
                <group key={x} position={[x, 0, -30.5]}>
                    <Wall at={[0, 6.9, -1.7]} size={[28, 13.8, 6.2]} color="#ad9d89" courses={[2, 1]} />
                    <Batch shape="roof" pieces={[piece([0, 14.8, -1.6], [28.4, 3.8, 7.0], slate)]} shadows />
                    <Batch pieces={[
                        piece([0, 13.7, 1.84], [28.7, 0.6, 1.67], trim),
                        piece([0, 6, 1.85], [28.3, 0.42, 1.27], trim),
                        ...Array.from({ length: 8 }, (_, i) => piece([-11.9 + 3.4 * i, 9.5, 1.51], [1.24, 2.8, 0.21], '#594f49')),
                    ]} />
                    <Batch shape="round" pieces={Array.from({ length: 9 }, (_, i) =>
                        piece([-13.6 + i * 3.4, 9.78, 2.05], [0.56, 6.95, 0.56], trim)
                    )} />
                    {Array.from({ length: 7 }, (_, i) => (
                        <group key={i} position={[-10.2 + i * 3.4, 0, 1.64]}>
                            <Block at={[0, 1.57, -0.09]} size={[1.81, 2.77, 0.17]} color="#635953" />
                            <Arch radius={0.88} spring={2.76} width={0.23} depth={0.3} count={9} />
                        </group>
                    ))}
                </group>
            ))}
            <group position={[-10.5, 0, -10]} rotation={[0, 0.22, 0]}>
                <Batch pieces={[
                    piece([0, 0.17, 0], [3.7, 0.29, 3.7], '#898077'),
                    piece([0, 1.06, 0], [2.55, 1.65, 2.48], '#bcae99'),
                    piece([0, 1.96, 0], [3.02, 0.27, 2.88], '#aa9b85'),
                    piece([0.73, 3.85, 0.2], [0.08, 3.29, 0.1], '#c2af96', [0, 0, -0.15]),
                ]} shadows />
                <Batch shape="oval" pieces={[
                    piece([0, 3, 0], [1.12, 1.98, 0.86], '#cdbda6', [0, 0, -0.07]),
                    piece([-0.13, 4.1, 0.04], [0.48, 0.58, 0.48], '#d2c5af'),
                    piece([-0.11, 4.43, 0.07], [0.52, 0.31, 0.46], '#a25340', [0, 0, -0.18]),
                    piece([0.37, 3.92, 0.105], [0.23, 1.0, 0.24], '#c9b8a1', [0, 0, -0.9]),
                    piece([-0.4, 3.44, 0.11], [0.22, 0.91, 0.24], '#c9b8a1', [0, 0, 0.4]),
                ]} shadows />
            </group>
        </>
    );
}
