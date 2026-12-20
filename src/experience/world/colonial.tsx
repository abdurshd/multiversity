import { MessLine } from './places/MessLine';
import { PrintYard } from './places/Philadelphia';
/* 18th-century North America: Philadelphia 1776, Valley Forge winter camp,
   and the Yorktown siege field. Same stylized-procedural approach as the
   Samarkand set: deterministic layouts, shared textured materials, and
   instancing wherever a shape repeats. */
/* eslint-disable react-refresh/only-export-components */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { Fire, mulberry32 } from './parts';
import { useExperience } from '../store';
import { Arcade, Cathedral, ClockFace, FountainJets, Gate, LouverStage, PrintShop, YardDetails } from './colonial/architecture';
import { Aftermath, CampDetails, Capture, Fleet, GroundPatch, Grove, River, SiegeWorks, Snowfall, Standard } from './colonial/field';
import { beam, box, piece, place, Scenery } from './colonial/geometry';
import { Actor } from './colonial/people';
import { Charter, EndingFrame, MeetingRoom } from './colonial/stages';
import { brickTexture, pavingTexture } from './textures';

/** Triangular prism for gable roofs and pediments: base on y=0, ridge along X. */
export function gableGeometry(width: number, height: number, length: number) {
    const shape = new THREE.Shape([new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(0, height)]);
    const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
    g.translate(0, 0, -length / 2);
    g.rotateY(Math.PI / 2);
    g.computeVertexNormals();
    return g;
}

const COLONIAL = {
    brick: '#9a4b33',
    brickDark: '#7f3c29',
    mortar: '#d8c8b2',
    trim: '#f3efe6',
    slate: '#3d3f45',
};

let _mats: { brick: THREE.MeshStandardMaterial; brickDark: THREE.MeshStandardMaterial; trim: THREE.MeshStandardMaterial; slate: THREE.MeshStandardMaterial; glass: THREE.MeshStandardMaterial } | null = null;
export function colonialMats() {
    if (_mats) return _mats;
    _mats = {
        brick: new THREE.MeshStandardMaterial({ map: brickTexture(COLONIAL.brick, COLONIAL.mortar, [6, 3], 31), roughness: 0.9 }),
        brickDark: new THREE.MeshStandardMaterial({ map: brickTexture(COLONIAL.brickDark, '#c9b79f', [3, 2], 17), roughness: 0.92 }),
        trim: new THREE.MeshStandardMaterial({ color: COLONIAL.trim, roughness: 0.6 }),
        slate: new THREE.MeshStandardMaterial({ color: COLONIAL.slate, roughness: 0.75 }),
        glass: new THREE.MeshStandardMaterial({ color: '#1f2a36', roughness: 0.15, metalness: 0.5, emissive: '#0d1520', emissiveIntensity: 0.4 }),
    };
    return _mats;
}

/** A grid of white-framed sash windows on one facade (instanced). */
export function WindowGrid({
    width, rows, cols, y0, rowGap, z, x0 = 0,
}: { width: number; rows: number; cols: number; y0: number; rowGap: number; z: number; x0?: number }) {
    const m = colonialMats();
    const n = rows * cols;
    const place = (mesh: THREE.InstancedMesh | null, depth: number, scale: [number, number, number]) => {
        if (!mesh) return;
        const d = new THREE.Object3D();
        let i = 0;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const x = x0 - width / 2 + (width / cols) * (c + 0.5);
                d.position.set(x, y0 + r * rowGap, z + depth);
                d.scale.set(...scale);
                d.updateMatrix();
                mesh.setMatrixAt(i++, d.matrix);
            }
        }
        mesh.instanceMatrix.needsUpdate = true;
    };
    return (
        <group>
            <instancedMesh ref={(mm) => place(mm, 0, [1, 1, 1])} args={[undefined, m.trim, n]}>
                <boxGeometry args={[1.5, 2.3, 0.2]} />
            </instancedMesh>
            <instancedMesh ref={(mm) => place(mm, 0.06, [1, 1, 1])} args={[undefined, m.glass, n]}>
                <boxGeometry args={[1.15, 1.95, 0.2]} />
            </instancedMesh>
        </group>
    );
}

function SashDetails({ width, rows, cols, y0, rowGap, z }: { width: number; rows: number; cols: number; y0: number; rowGap: number; z: number }) {
    const model = useMemo(() => Array.from({ length: cols * rows }, (_, i) => {
        const x = -width / 2 + width / cols * (i % cols + 0.5);
        const y = y0 + Math.floor(i / cols) * rowGap;
        return [
            box([x, y, z + 0.22], [0.075, 1.94, 0.13], '#bfc1af'),
            box([x, y - 0.12, z + 0.22], [1.16, 0.085, 0.13], '#d1cbb4'),
            box([x, y + 0.52, z + 0.22], [1.16, 0.07, 0.13], '#bfc1af'),
            box([x, y - 1.18, z + 0.15], [1.61, 0.2, 0.48], '#cbbea1'),
            box([x, y + 1.19, z + 0.1], [1.66, 0.18, 0.34], '#ac775d'),
        ];
    }).flat(), [cols, rowGap, rows, width, y0, z]);
    return <Scenery pieces={model} />;
}

// ─── Independence Hall (Pennsylvania State House) ──────────────────────────
export function IndependenceHall({ position = [0, 0, 0] as [number, number, number] }) {
    const m = colonialMats();
    const roof = useMemo(() => gableGeometry(14.9, 4.1, 38.8), []);
    return (
        <group position={position}>
            {/* main block */}
            <mesh position={[0, 6, 0]} material={m.brick} castShadow receiveShadow>
                <boxGeometry args={[38, 12, 14]} />
            </mesh>
            {/* white cornice + belt course */}
            <mesh position={[0, 12.2, 0]} material={m.trim}>
                <boxGeometry args={[38.6, 0.6, 14.6]} />
            </mesh>
            <mesh position={[0, 6.2, 0]} material={m.trim}>
                <boxGeometry args={[38.2, 0.35, 14.2]} />
            </mesh>
            <mesh position={[0, 12.46, 0]} geometry={roof} material={m.slate} castShadow />
            <Scenery pieces={[
                box([0, 16.55, 0], [38.7, 0.16, 0.19], '#695d53'),
                ...[-1, 1].flatMap(side => [-15, -8.5, 8.5, 15].flatMap(x => [
                    box([x, 13.93, side * 4.6], [1.9, 1.66, 1.29], '#c6bda4'),
                    box([x, 14, side * 5.28], [0.98, 1.25, 0.09], '#35464a'),
                    piece('wedge', [x, 15.09, side * 4.66], [2.13, 0.7, 1.59], '#4b4c4f'),
                ])),
            ]} />
            {/* chimneys */}
            {[-15, 15].map((x) => (
                <group key={x}>
                    <mesh position={[x, 16.1, 0]} material={m.brickDark} castShadow>
                        <boxGeometry args={[1.68, 4.5, 2.67]} />
                    </mesh>
                    <Scenery pieces={[
                        box([x, 18.31, 0], [1.98, 0.37, 2.98], '#a18067'),
                        box([x, 18.55, 0], [1.85, 0.15, 2.86], '#6a5750'),
                    ]} />
                </group>
            ))}
            <WindowGrid width={34} rows={2} cols={9} y0={3.4} rowGap={5.6} z={7.05} />
            <SashDetails width={34} rows={2} cols={9} y0={3.4} rowGap={5.6} z={7.05} />
            {/* front door with fanlight */}
            <mesh position={[0, 2, 7.1]} material={m.trim}>
                <boxGeometry args={[3, 4.2, 0.3]} />
            </mesh>
            <mesh position={[0, 1.9, 7.25]}>
                <boxGeometry args={[2.2, 3.6, 0.1]} />
                <meshStandardMaterial color="#3a2618" roughness={0.6} />
            </mesh>
            <Scenery pieces={[
                piece('arch', [0, 3.55, 7.43], [2.91, 2.48, 1], '#e1d8c0'),
                box([0, 0.22, 7.93], [3.69, 0.43, 1.63], '#a79b83'),
                box([0, 0.11, 8.7], [4.05, 0.2, 0.74], '#b2a38a'),
            ]} />
            {/* tower on the back, rising above the roof */}
            <group position={[0, 0, -10]}>
                <mesh position={[0, 11, 0]} material={m.brick} castShadow>
                    <boxGeometry args={[8, 22, 8]} />
                </mesh>
                <mesh position={[0, 22.3, 0]} material={m.trim}>
                    <boxGeometry args={[8.6, 0.6, 8.6]} />
                </mesh>
                <LibertyBell position={[0,22.6,0]} />
                {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+','+z} material={m.trim} position={[x*2.83,25,z*2.83]}>
                    <boxGeometry args={[.68,5.1,.68]}/>
                </mesh>))}
                <mesh material={m.trim} position={[0,27.28,0]}><boxGeometry args={[6.72,.47,6.72]}/></mesh>
                {/* octagonal belfry, dome and spire */}
                <mesh position={[0, 29.6, 0]} material={m.trim} castShadow>
                    <cylinderGeometry args={[2.6, 2.9, 4.2, 8]} />
                </mesh>
                <LouverStage at={[0, 29.5, 0]} />
                <mesh position={[0, 31.64, 0]} material={m.trim}>
                    <cylinderGeometry args={[2.72, 2.93, 0.39, 8]} />
                </mesh>
                <mesh position={[0, 32.4, 0]}>
                    <sphereGeometry args={[2.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#6f8a7a" roughness={0.5} metalness={0.4} />
                </mesh>
                <mesh position={[0, 36.4, 0]} material={m.trim}>
                    <coneGeometry args={[0.7, 6, 8]} />
                </mesh>
                <mesh position={[0, 39.6, 0]}>
                    <sphereGeometry args={[0.35, 10, 8]} />
                    <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.25} />
                </mesh>
            </group>
            {/* wing buildings joined by arcades */}
            {[-1, 1].map((side) => (
                <group key={side} position={[side * 30, 0, 2]}>
                    <mesh position={[0, 4.5, 0]} material={m.brick} castShadow>
                        <boxGeometry args={[10, 9, 10]} />
                    </mesh>
                    <mesh position={[0, 10.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]} material={m.slate}>
                        <coneGeometry args={[7.4, 2.8, 4]} />
                    </mesh>
                    <WindowGrid width={8} rows={2} cols={3} y0={2.8} rowGap={4} z={5.05} />
                    <SashDetails width={8} rows={2} cols={3} y0={2.8} rowGap={4} z={5.05} />
                    <Arcade at={[-side * 8.25, 0, 1.9]} />
                </group>
            ))}
        </group>
    );
}

// ─── Georgian rowhouses lining the streets (instanced bodies + roofs) ──────
function Rowhouses({ district = 'philadelphia' }: { district?: 'philadelphia' | 'london' | 'winter' }) {
    const model = useMemo(() => {
        const london = district === 'london';
        const winter = district === 'winter';
        const rand = mulberry32(london ? 33 : winter ? 8 : 4);
        const brick = london ? ['#7d6659', '#94806a', '#77594e', '#a9947d']
            : ['#a0664f', '#965c46', '#ac7558', '#886350'];
        const rows: [number, number, number, number][] = london
            ? [[-83, -62, 0, 12], [67, -56, 0, 10], [-97, -142, 0, 16], [59, -141, 0, 18], [53, 7, -Math.PI / 2, 11]]
            : winter ? [[-45, -91, 0, 7], [44, -90, 0, 7], [0, -113, 0, 13]]
                : [[-58, -5, 0, 7], [53, -12, 0, 5], [-48, 30, Math.PI / 2, 7], [69, 31, -Math.PI / 2, 8], [0, -57, 0, 15]];
        return rows.flatMap(([x, z, yaw, count], row) => Array.from({ length: count }, (_, i) => {
            const width = london ? 5.2 : 5.9;
            const y = (winter ? 5 : london ? 8.6 : 7) + rand() * 3.25;
            const a = (i - (count - 1) / 2) * (width + (london ? 0.56 : 0.84));
            const lotX = x + Math.cos(yaw) * a;
            const lotZ = z - Math.sin(yaw) * a;
            const depth = 6 + rand() * 1.9;
            const roof = 1.4 + rand() * 1.28;
            const base = london && row >= 2 && row <= 3 ? 2.6 : 0;
            return place([
                box([0, y / 2, 0], [width, y, depth], brick[(i + row) % brick.length]),
                piece('wedge', [0, y + roof / 2, 0], [width + 0.22, roof, depth + 0.55], winter ? '#bec9c8' : i % 3 ? '#584f4c' : '#51413c'),
                box([0, y - 0.15, depth / 2], [width + 0.3, 0.27, 0.29], '#bdab91'),
                box([width * 0.26, y + roof * 0.7, -0.29], [0.75, roof * 1.4, 0.86], brick[i % brick.length]),
                box([width * 0.26, y + roof * 1.4, -0.29], [0.98, 0.22, 1.01], '#998473'),
                box([0, 1.04, depth / 2 + 0.11], [0.98, 2.16, 0.19], i % 3 ? '#423934' : '#40554d'),
                ...[0, 1].flatMap(floor => [-1.43, 1.43].flatMap(n => {
                    const wy = 2.41 + floor * (y - 3.28);
                    const wx = n + (i % 2 ? 0.14 : -0.08);
                    return [
                        box([wx, wy, depth / 2 + 0.05], [0.98, 1.49, 0.16], '#c6ad8b'),
                        box([wx, wy, depth / 2 + 0.15], [0.75, 1.22, 0.12], i % 5 === 1 && floor === 0 ? '#ae885c' : '#394549'),
                        box([wx, wy, depth / 2 + 0.23], [0.71, 0.079, 0.13], '#a69984'),
                        box([wx, wy - 0.77, depth / 2 + 0.13], [1.08, 0.13, 0.34], '#bba587'),
                    ];
                })),
            ], [lotX, base, lotZ], yaw);
        }).flat());
    }, [district]);
    return <Scenery pieces={model} shadow />;
}

function Steeple({ position }: { position: [number, number, number] }) {
    const m = colonialMats();
    const roof = useMemo(() => gableGeometry(12.6, 4.1, 22.7), []);
    return (
        <group position={position}>
            <mesh position={[0, 5, 0]} material={m.brick} castShadow>
                <boxGeometry args={[12, 10, 22]} />
            </mesh>
            <mesh position={[0, 10.12, 0]} rotation={[0, Math.PI / 2, 0]} geometry={roof} material={m.slate} />
            <mesh position={[0, 9.15, 12.7]} material={m.brickDark} castShadow>
                <boxGeometry args={[6, 18.3, 6]} />
            </mesh>
            <WindowGrid width={11} rows={2} cols={3} y0={3.2} rowGap={4.95} z={11.03} />
            <SashDetails width={11} rows={2} cols={3} y0={3.2} rowGap={4.95} z={11.03} />
            <Scenery pieces={[
                box([0, 0.37, 15.5], [5.1, 0.74, 2], '#a4977f'),
                box([0, 2.17, 15.83], [2.22, 3.89, 0.22], '#584334'),
                piece('arch', [0, 3.45, 15.96], [2.78, 2.14, 1], '#ddc9a5'),
                ...[7.5, 13.35, 18.21, 23.53, 27.15].map((y, i) =>
                    box([0, y, 12.7], [6.28 - i * 0.49, 0.38, 6.38 - i * 0.49], '#e0d4b6')),
            ]} />
            <mesh position={[0, 20.99, 12.7]} material={m.trim}>
                <cylinderGeometry args={[2.48, 2.75, 5.37, 8]} />
            </mesh>
            <LouverStage at={[0, 21.03, 12.7]} />
            <mesh position={[0, 25.19, 12.7]} material={m.trim}>
                <cylinderGeometry args={[1.38, 1.88, 3.3, 8]} />
            </mesh>
            <mesh position={[0, 32.03, 12.7]} material={m.slate} castShadow>
                <coneGeometry args={[1.48, 10.7, 8]} />
            </mesh>
            <Scenery pieces={[
                piece('oval', [0, 37.56, 12.7], [0.54, 0.59, 0.54], '#b38f50'),
                box([0, 38.41, 12.7], [0.15, 1.59, 0.15], '#b38f50'),
                box([0, 38.61, 12.7], [1.36, 0.15, 0.15], '#b38f50'),
            ]} />
        </group>
    );
}

export function Philadelphia({visiting=false}:{visiting?:boolean}) {
    const paving = useMemo(() => pavingTexture([10, 10]), []);
    const beat = useExperience(s => s.beatId);
    const active = useExperience(s => s.activeHotspotId);
    const ending = useExperience(s => s.ending?.id);
    if (!visiting && beat === 'declaration-choice') return <MeetingRoom kind="assembly" />;
    if (!visiting && beat === 'convention-choice') return <MeetingRoom kind="convention" />;
    if (!visiting && beat === 'ending' && ending) {
        const charter = ending === 'confederated-states' ? 'states' : ending === 'republic-alone' ? 'solo' : 'charter';
        return <><MeetingRoom kind="convention" /><Charter variant={charter} /></>;
    }
    return (
        <group>
            {/* State House yard: brick paths across a lawn */}
            <GroundPatch at={[0, 0.031, 4]} size={[70, 60]} color="#748051" />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 6]} receiveShadow>
                <planeGeometry args={[10, 56]} />
                <meshStandardMaterial map={paving} roughness={0.9} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 30]} receiveShadow>
                <planeGeometry args={[200, 10]} />
                <meshStandardMaterial map={paving} roughness={0.9} />
            </mesh>
            <IndependenceHall position={[0, 0, -22]} />
            <Steeple position={[56, 0, 44]} />
            <Rowhouses />
            <YardDetails />
            <PrintShop at={[-37, 0, 35]} />
            <Grove at={[-26, 0, 5]} count={7} span={[12, 22]} seed={82} />
            <Grove at={[31, 0, 19]} count={8} span={[12, 23]} seed={76} />
            <Grove at={[3, 0, -51]} count={24} span={[170, 12]} seed={71} />
            {!active && <PrintYard visiting={visiting}/>}
            {beat === 'explore-philadelphia' && !active && (
                <>
                    <Actor role="franklin" at={[-11.6, 0.09, 0.05]} yaw={0.66} gesture="read" />
                    <Actor role="jefferson" at={[-9.2, 0.09, -0.13]} yaw={-0.73} />
                </>
            )}
        </group>
    );
}

/** The State House Bell hung in the wooden steeple until 1777. */
function LibertyBell({ position }: { position: [number, number, number] }) {
    const bell = useRef<THREE.Group>(null);
    const { t } = useTranslation('experience-us-independence');
    const engraving = t('objects.bellInscription');
    const inscription = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 48;
        const brush = canvas.getContext('2d');
        if (!brush) return canvas;
        brush.font = 'bold 24px serif';
        brush.textAlign = 'center';
        for (const x of [128, 384]) {
            brush.fillStyle = '#c9aa6f';
            brush.fillText(engraving, x, 33, 235);
            brush.fillStyle = '#604c37';
            brush.fillText(engraving, x, 31, 235);
        }
        return canvas;
    }, [engraving]);
    const shape = useMemo(() => new THREE.LatheGeometry([
        [0.27, -1.5], [1.24, -1.5], [1.31, -1.44], [1.29, -1.36], [1.16, -1.36], [0.99, -1.19],
        [0.78, -0.92], [0.68, -0.62], [0.63, -0.26], [0.52, -0.07], [0.32, 0.08], [0.16, 0.13],
        [0.11, 0.11], [0.24, 0.03], [0.47, -0.13], [0.54, -0.27], [0.59, -0.65], [0.68, -0.98],
        [0.94, -1.28], [1.14, -1.41], [0.27, -1.43],
    ].map(([x, y]) => new THREE.Vector2(x, y)), 44), []);
    const hardware = useMemo(() => [
        ...[-1.75, 1.75].flatMap(x => [
            box([x, 2.22, 0], [0.47, 4.44, 0.55], '#72523a'),
            box([x, 0.21, 0], [0.94, 0.42, 1.03], '#9b8e79'),
            beam([x, 3.16, 0.02], [x * 0.42, 4.42, 0.02], 0.27, '#755640', 'box'),
            box([x, 4.27, 0], [0.53, 0.24, 0.59], '#534940'),
            ...[3.47, 4.4].map(y => piece('post', [x, y, 0.29], [0.14, 0.14, 0.14], '#4c4b43', [Math.PI / 2, 0, 0])),
        ]),
        box([0, 4.45, 0], [4.24, 0.53, 0.69], '#69503b'),
        box([0, 4.77, 0], [4.42, 0.19, 0.76], '#8b6d4c'),
        ...[-0.42, 0.42].map(x => box([x, 4.43, 0], [0.21, 0.62, 0.76], '#444744')),
    ], []);
    useFrame(({ clock }) => {
        if (bell.current) bell.current.rotation.z = Math.sin(clock.elapsedTime * 1.06) * 0.09;
    });
    return (
        <group position={position}>
            <Scenery pieces={hardware} shadow />
            <group ref={bell} position={[0, 4.12, 0]}>
                <mesh geometry={shape} castShadow>
                    <meshStandardMaterial color="#a88450" roughness={0.37} metalness={0.69} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, -0.44, 0]}>
                    <cylinderGeometry args={[0.654, 0.681, 0.18, 44, 1, true]} />
                    <meshStandardMaterial transparent depthWrite={false} roughness={0.54}>
                        <canvasTexture attach="map" args={[inscription]} colorSpace={THREE.SRGBColorSpace} />
                    </meshStandardMaterial>
                </mesh>
                <Scenery pieces={[
                    piece('ring', [0, -1.36, 0], [2.52, 2.52, 0.64], '#b69661', [Math.PI / 2, 0, 0]),
                    piece('ring', [0, -0.59, 0], [1.36, 1.36, 0.34], '#967650', [Math.PI / 2, 0, 0]),
                    beam([0, -0.16, 0], [0.08, -1.6, 0], 0.13, '#4f4c44'),
                    piece('oval', [0.08, -1.63, 0], [0.32, 0.37, 0.33], '#665849'),
                ]} />
            </group>
        </group>
    );
}

// ─── Valley Forge: log huts in the snow ────────────────────────────────────
function CampTents({ at, count = 6 }: { at: [number, number, number]; count?: number }) {
    const geometry = useMemo(() => gableGeometry(3.72, 2.36, 5.7), []);
    const fastening = useMemo(() => Array.from({ length: count }, (_, i) => {
        const x = (i % 3) * 8;
        const z = Math.floor(i / 3) * -7.3;
        return [
            piece('canvasOpening', [x, 0.82, z + 2.86], [2.17, 1.58, 1], '#675d4e'),
            beam([x - 1.14, 0.06, z + 2.94], [x, 1.66, z + 2.94], 0.115, '#b8aa91'),
            beam([x + 1.14, 0.06, z + 2.94], [x, 1.66, z + 2.94], 0.115, '#b8aa91'),
            ...[-1, 1].flatMap(s => [
                beam([x - 2.4, 0.13, z + s * 3.19], [x - 1.12, 0.96, z + s * 2.32], 0.05, '#887962'),
                beam([x + 2.3, 0.13, z + s * 3.19], [x + 1.1, 0.96, z + s * 2.32], 0.05, '#887962'),
                box([x + s * 2.25, 0.15, z + 3.14], [0.13, 0.25, 0.13], '#6e5840'),
            ]),
        ];
    }).flat(), [count]);
    return (
        <group position={at}>
            {Array.from({ length: count }, (_, i) => (
                <mesh key={i} position={[(i % 3) * 8, 0.02, Math.floor(i / 3) * -7.3]} rotation={[0, Math.PI / 2, 0]} geometry={geometry} castShadow>
                    <meshStandardMaterial color={i % 3 ? '#d5cbb2' : '#bab9a7'} roughness={1} />
                </mesh>
            ))}
            <Scenery pieces={fastening} />
        </group>
    );
}

export function ValleyForge() {
    const huts = useMemo(() => {
        const rand = mulberry32(72);
        return Array.from({ length: 29 }, (_, i) => {
            const row = Math.floor(i / 8);
            return {
                x: (i % 8 - 3.5) * 9.1 + (row % 2) * 2.6 + rand() * 1.4,
                z: 1.5 - row * 12.4 + rand() * 1.7, yaw: (rand() - 0.5) * 0.16,
                style: i % 4,
            };
        }).filter(p => Math.abs(p.x) > 5.5 || p.z < -12);
    }, []);
    const walls = useMemo(() => huts.flatMap(({ x, z, yaw, style }) => place([
        box([0, 1.42, 0], [6.18, 2.91, 4.7], '#614b3b'),
        ...Array.from({ length: 8 }, (_, i) => {
            const tint = ['#785c43', '#6d5340', '#8a6d52', '#735942'][(i + style) % 4];
            const h = 0.25 + i * 0.36;
            return [
                ...[-1, 1].map(f => beam([-3.22, h, f * 2.27], [3.24, h, f * 2.27], 0.35, tint)),
                ...[-1, 1].map(f => beam([f * 3.03, h, -2.51], [f * 3.03, h, 2.51], 0.33, tint)),
            ];
        }).flat(),
        box([style % 2 ? 0.91 : -0.77, 1.05, 2.5], [1.21, 2.18, 0.21], '#413a34'),
        box([style % 2 ? 0.91 : -0.77, 0.12, 2.74], [1.65, 0.24, 0.72], '#80786d'),
        box([style % 2 ? -1.26 : 1.24, 1.72, 2.48], [1.14, 0.92, 0.25], '#a88b67'),
        box([style % 2 ? -1.26 : 1.24, 1.72, 2.63], [0.86, 0.69, 0.13], style ? '#5d6260' : '#ad895c'),
        box([2.12, 3.65, -1.06], [0.89, 2.8 + style * 0.11, 0.88], '#79736c'),
        box([2.12, 5.02 + style * 0.055, -1.06], [1.08, 0.22, 1.04], '#9e9a8c'),
    ], [x, 0, z], yaw)), [huts]);
    const roof = useMemo(() => gableGeometry(5.4, 1.9, 6.75), []);
    const snow = useMemo(() => gableGeometry(5.24, 1.84, 6.43), []);
    const setRoofs = (mesh: THREE.InstancedMesh | null, y: number) => {
        if (!mesh) return;
        const shape = new THREE.Object3D();
        huts.forEach(({ x, z, yaw, style }, i) => {
            shape.position.set(x, y + style * 0.014, z);
            shape.rotation.y = yaw;
            shape.updateMatrix();
            mesh.setMatrixAt(i, shape.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    };
    return (
        <group>
            <GroundPatch at={[0, 0.028, -3]} size={[8, 71]} color="#b7b9ae" seed={9} />
            <GroundPatch at={[0, 0.019, 11]} size={[57, 5.6]} color="#c3c7bd" seed={73} />
            <Scenery pieces={walls} shadow />
            <instancedMesh ref={mesh => setRoofs(mesh, 2.86)} args={[roof, undefined, huts.length]} castShadow>
                <meshStandardMaterial color="#665143" roughness={1} />
            </instancedMesh>
            <instancedMesh ref={mesh => setRoofs(mesh, 3.04)} args={[snow, undefined, huts.length]}>
                <meshStandardMaterial color="#d9e2e4" roughness={1} />
            </instancedMesh>
            <Fire position={[-2.5, 0, 12]} scale={0.78} />
            <Fire position={[-24, 0, 16]} scale={0.85} />
            <Fire position={[22, 0, 14]} scale={0.77} />
            <Standard side="continental" at={[6.9, 0.04, 7.6]} height={6.8} />
            <CampTents at={[-32, 0, 22]} />
            <Grove at={[0, 0, -54]} count={41} span={[171, 19]} snowy seed={8} />
            <Grove at={[-55, 0, -12]} count={20} span={[17, 75]} snowy seed={41} />
            <Grove at={[54, 0, -12]} count={20} span={[17, 75]} snowy seed={462} />
            <CampDetails />
            <MessLine/>
            <Snowfall center={-5} />
        </group>
    );
}

// ─── Yorktown, October 1781: redoubts, rail fences, the York River ─────────
export function TallShip({ position, rotation = 0, flag }: { position: [number, number, number]; rotation?: number; flag: string }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <mesh position={[0, 1.2, 0]} castShadow>
                <boxGeometry args={[5, 2.6, 18]} />
                <meshStandardMaterial color="#3e2a1a" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.6, -7]}>
                <boxGeometry args={[5.2, 1.4, 4]} />
                <meshStandardMaterial color="#2c1e12" roughness={0.8} />
            </mesh>
            {[-5, 0, 5].map((z, i) => (
                <group key={z} position={[0, 0, z]}>
                    <mesh position={[0, 9, 0]}>
                        <cylinderGeometry args={[0.18, 0.24, 15, 6]} />
                        <meshStandardMaterial color="#4a3423" roughness={1} />
                    </mesh>
                    {[6, 10.5].map((y) => (
                        <mesh key={y} position={[0, y, 0.1]}>
                            <planeGeometry args={[i === 1 ? 7 : 5.6, 3.6]} />
                            <meshStandardMaterial color="#efe6d2" roughness={1} side={THREE.DoubleSide} />
                        </mesh>
                    ))}
                </group>
            ))}
            <mesh position={[0, 16.6, -5]}>
                <planeGeometry args={[2, 1.2]} />
                <meshStandardMaterial color={flag} side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
}

export function RailFence({ from, to, sturdy = false }: { from: [number, number]; to: [number, number]; sturdy?: boolean }) {
    // zigzag "worm" fence: alternating angled rails
    const rails = useMemo(() => {
        const out: { x: number; z: number; rot: number }[] = [];
        const dx = to[0] - from[0];
        const dz = to[1] - from[1];
        const len = Math.hypot(dx, dz);
        const n = Math.floor(len / 3.2);
        const base = Math.atan2(dx, dz);
        for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n;
            const side = i % 2 ? 0.35 : -0.35;
            out.push({ x: from[0] + dx * t + Math.cos(base) * side, z: from[1] + dz * t - Math.sin(base) * side, rot: base + (i % 2 ? 0.35 : -0.35) });
        }
        return out;
    }, [from, to]);
    return (
        <instancedMesh
            ref={(m) => {
                if (!m) return;
                const d = new THREE.Object3D();
                let i = 0;
                rails.forEach((r) => {
                    for (const y of sturdy ? [0.42, 0.88, 1.39] : [0.45, 0.9, 1.35]) {
                        d.position.set(r.x, y, r.z);
                        d.rotation.set(0, r.rot, 0);
                        d.updateMatrix();
                        m.setMatrixAt(i++, d.matrix);
                    }
                });
                m.instanceMatrix.needsUpdate = true;
            }}
            args={[undefined, undefined, rails.length * 3]}
            castShadow
        >
            <boxGeometry args={sturdy ? [0.23, 0.24, 3.6] : [0.16, 0.14, 3.6]} />
            <meshStandardMaterial color={sturdy ? "#735740" : "#7a6248"} roughness={1} />
        </instancedMesh>
    );
}

export function YorktownField() {
    const beat = useExperience(s => s.beatId);
    const alone = beat === 'yorktown-alone' || beat === 'surrender-alone';
    const french = beat === 'yorktown-protectorate' || beat === 'french-victory';
    const lost = beat === 'yorktown-defeat';
    const ending = useExperience(s => s.ending?.id);
    const mode = lost || ending === 'british-victory-yorktown' ? 'defeat'
        : french || ending === 'french-america' ? 'french' : alone ? 'alone' : 'allied';
    const aftermath = beat === 'surrender' || beat === 'surrender-alone' || beat === 'french-victory'
        || beat === 'yorktown-defeat' || beat === 'ending';
    return (
        <group>
            <GroundPatch at={[0, 0.032, -38]} size={[115, 72]} color="#8a8660" />
            <GroundPatch at={[0, 0.05, -2]} size={[13, 140]} color="#a09469" seed={71} />
            <SiegeWorks />
            <River at={[0, 0.53, -119]} width={540} depth={49} />
            <Fleet mode={mode} />
            {!aftermath && <Actor role={french ? 'french' : 'washington'} at={[-22, 0, 24]} yaw={2.44} gesture="offer" />}
            <RailFence sturdy from={[-88, 22]} to={[-47, 59]} />
            <RailFence sturdy from={[41, 13]} to={[92, 51]} />
            <RailFence sturdy from={[-90, -25]} to={[-51, -12]} />
            <CampTents at={[-21, 0, 59]} count={6} />
            <Standard side={french ? 'french' : 'continental'} at={[-27, 0, 48]} />
            {mode === 'allied' && <Standard side="french" at={[22, 0, 49]} />}
            <Grove at={[-69, 0, -52]} count={21} span={[28, 69]} seed={19} />
            <Grove at={[67, 0, -44]} count={24} span={[30, 80]} seed={41} />
            <Grove at={[0, 4.5, -158]} count={28} span={[205, 8]} seed={21} />
            {aftermath && <Aftermath mode={mode} />}
            {beat === 'ending' && <EndingFrame scene={mode === 'french' ? 'french' : 'siege-loss'} />}
        </group>
    );
}

// ─── Versailles, 1778: the court where Franklin bargains for a navy ────────
function PalaceBlock({ width, depth, height, position, rotation = 0 }: { width: number; depth: number; height: number; position: [number, number, number]; rotation?: number }) {
    const m = colonialMats();
    const cols = Math.max(3, Math.round(width / 4.2));
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[width, height, depth]} />
                <meshStandardMaterial color="#e9dfc6" roughness={0.85} />
            </mesh>
            {/* rusticated ground floor */}
            <mesh position={[0, 2.2, 0]}>
                <boxGeometry args={[width + 0.3, 4.4, depth + 0.3]} />
                <meshStandardMaterial color="#ddd0b1" roughness={0.9} />
            </mesh>
            {/* gilded cornice and slate mansard */}
            <mesh position={[0, height + 0.25, 0]}>
                <boxGeometry args={[width + 0.8, 0.5, depth + 0.8]} />
                <meshStandardMaterial color="#d6c49a" roughness={0.6} />
            </mesh>
            <mesh position={[0, height + 2.1, 0]} material={m.slate} castShadow>
                <boxGeometry args={[width - 1.6, 3.4, depth - 1.6]} />
            </mesh>
            <mesh position={[0, height + 3.9, 0]}>
                <boxGeometry args={[width - 1.4, 0.25, depth - 1.4]} />
                <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
            </mesh>
            <WindowGrid width={width - 3} rows={3} cols={cols} y0={2.6} rowGap={4.6} z={depth / 2 + 0.05} />
            <SashDetails width={width - 3} rows={3} cols={cols} y0={2.6} rowGap={4.6} z={depth / 2 + 0.05} />
            <Scenery pieces={[4.7, 9.1].map(y => box([0, y, depth / 2 + 0.2], [width + 0.12, 0.2, 0.48], '#c0ad8b'))} />
        </group>
    );
}

function VersaillesGardens() {
    const paving = useMemo(() => pavingTexture([12, 12]), []);
    // boxwood parterre: rows of low hedges either side of the central alley
    const hedges = useMemo(() => {
        const out: { x: number; z: number; w: number; d: number }[] = [];
        for (const side of [-1, 1]) {
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 2; c++) {
                    const cx = side * (24 + c * 13);
                    const cz = 14 + r * 12;
                    out.push({ x: cx, z: cz - 4, w: 11, d: 0.8 }, { x: cx, z: cz + 4, w: 11, d: 0.8 });
                    out.push({ x: cx - 5.2, z: cz, w: 0.8, d: 8.8 }, { x: cx + 5.2, z: cz, w: 0.8, d: 8.8 });
                    out.push({ x: cx, z: cz, w: 6, d: 0.6 }, { x: cx, z: cz, w: 0.6, d: 6 });
                }
            }
        }
        return out;
    }, []);
    const topiary = useMemo(() => {
        const out: [number, number][] = [];
        for (let i = 0; i < 9; i++) out.push([-19.7, 10 + i * 6], [19.7, 10 + i * 6]);
        return out;
    }, []);
    return (
        <group>
            {/* gravel forecourt + garden lawn */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -14]} receiveShadow>
                <planeGeometry args={[90, 40]} />
                <meshStandardMaterial map={paving} color="#efe6d2" roughness={0.95} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 34]} receiveShadow>
                <planeGeometry args={[80, 56]} />
                <meshStandardMaterial color="#6f8f4a" roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 34]} receiveShadow>
                <planeGeometry args={[8, 56]} />
                <meshStandardMaterial color="#e6dcc4" roughness={1} />
            </mesh>
            {/* the palace: corps de logis with two forward wings round the court */}
            <PalaceBlock width={64} depth={14} height={14} position={[0, 0, -42]} />
            <PalaceBlock width={30} depth={12} height={13} position={[-38, 0, -22]} rotation={Math.PI / 2} />
            <PalaceBlock width={30} depth={12} height={13} position={[38, 0, -22]} rotation={-Math.PI / 2} />
            {/* central pavilion with a gilded clock pediment */}
            <group position={[0, 0, -34.6]}>
                <mesh position={[0, 8.5, 0]} castShadow>
                    <boxGeometry args={[14, 17, 1.6]} />
                    <meshStandardMaterial color="#f1e8d2" roughness={0.8} />
                </mesh>
                {[-5, -1.7, 1.7, 5].map((x) => (
                    <mesh key={x} position={[x, 8, 1]} castShadow>
                        <cylinderGeometry args={[0.45, 0.5, 11, 12]} />
                        <meshStandardMaterial color="#f6efdc" roughness={0.6} />
                    </mesh>
                ))}
                <ClockFace at={[0, 15.22, 1.03]} ornate />
                <Scenery pieces={[
                    piece('arch', [0, 14.22, 1.16], [5.66, 4.39, 1.4], '#b99251'),
                    ...[-1, 1].map(s => piece('oval', [s * 3.08, 14.76, 1.18], [2.1, 1.09, 0.33], '#c3a375', [0, 0, s * 0.35])),
                ]} />
                {/* balcony of the king's bedchamber */}
                <mesh position={[0, 9.4, 1.6]}>
                    <boxGeometry args={[9, 0.4, 2]} />
                    <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
                </mesh>
            </group>
            <Gate at={[0, 0, -2]} />
            {/* boxwood parterre */}
            <instancedMesh
                ref={(mesh) => {
                    if (!mesh) return;
                    const d = new THREE.Object3D();
                    hedges.forEach((h, i) => {
                        d.position.set(h.x, 0.45, h.z);
                        d.scale.set(h.w, 0.85 + (i % 9) * 0.021, h.d);
                        d.updateMatrix();
                        mesh.setMatrixAt(i, d.matrix);
                        mesh.setColorAt(i, new THREE.Color(['#496747', '#426344', '#56724b'][i % 3]));
                    });
                    mesh.instanceMatrix.needsUpdate = true;
                    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
                }}
                args={[undefined, undefined, hedges.length]}
                castShadow
                receiveShadow
            >
                <sphereGeometry args={[0.69, 8, 6]} />
                <meshStandardMaterial roughness={1} />
            </instancedMesh>
            <Scenery pieces={topiary.flatMap(([x, z], i) => {
                const size = 1 + (Math.floor(i / 2) % 5) * 0.055;
                return [
                    piece('post', [x, 0.45, z], [0.48, 0.88, 0.48], '#635744'),
                    piece('cone', [x, 2.05 * size, z], [2.3, 3.96 * size, 2.1], i % 2 ? '#416344' : '#36593c'),
                    piece('oval', [x, 1.37, z], [2.2, 1.4, 2.08], '#496749'),
                ];
            })} shadow />
            {/* Latona fountain: tiered basin with a gilded figure group */}
            <group position={[0, 0, 40]}>
                <mesh position={[0, 0.4, 0]} receiveShadow>
                    <cylinderGeometry args={[8, 8.3, 0.8, 32]} />
                    <meshStandardMaterial color="#e3d8bf" roughness={0.8} />
                </mesh>
                <mesh position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[7.5, 32]} />
                    <meshStandardMaterial color="#4f8aa0" roughness={0.1} metalness={0.4} />
                </mesh>
                <mesh position={[0, 1.6, 0]}>
                    <cylinderGeometry args={[3, 3.4, 1.6, 24]} />
                    <meshStandardMaterial color="#e3d8bf" roughness={0.8} />
                </mesh>
                <mesh position={[0, 3.4, 0]}>
                    <cylinderGeometry args={[0.7, 1, 2.2, 12]} />
                    <meshStandardMaterial color="#d9a441" metalness={0.85} roughness={0.25} />
                </mesh>
                <Scenery pieces={[
                    piece('oval', [0, 5.03, 0], [0.65, 0.75, 0.62], '#bf9a56'),
                    piece('oval', [0, 4.34, 0], [1.31, 1.29, 0.89], '#b98d48', [0, 0, 0.18]),
                    beam([0.27, 4.68, 0], [0.89, 5.22, 0.19], 0.25, '#b98d48'),
                    ...[-1, 1].flatMap(s => [
                        piece('oval', [s * 1.53, 2.54, 0], [1.21, 0.62, 1.22], '#a68657'),
                        piece('oval', [s * 1.89, 2.82, 0.13], [0.49, 0.46, 0.61], '#ba985a'),
                    ]),
                ]} />
            </group>
            <FountainJets at={[0, 0, 40]} />
            <Grove at={[-61, 0, 29]} count={18} span={[18, 81]} seed={23} />
            <Grove at={[59, 0, 32]} count={19} span={[17, 83]} seed={12} />
        </group>
    );
}

export function Versailles() {
    return (
        <>
            <group position={[0, -0.025, -13]}><VersaillesGardens /></group>
            <MeetingRoom kind="versailles" />
        </>
    );
}

// ─── London, 1776: the King's house at the end of the Mall ─────────────────
/** Buckingham House as George III knew it: a red-brick Georgian mansion. */
function BuckinghamHouse({ position }: { position: [number, number, number] }) {
    const m = colonialMats();
    const pediment = useMemo(() => gableGeometry(11.4, 2.6, 1.4), []);
    return (
        <group position={position}>
            <mesh position={[0, 8, 0]} material={m.brick} castShadow receiveShadow>
                <boxGeometry args={[40, 16, 14]} />
            </mesh>
            <mesh position={[0, 16.3, 0]} material={m.trim}>
                <boxGeometry args={[40.8, 0.7, 14.8]} />
            </mesh>
            {/* balustrade + statues on the parapet */}
            <mesh position={[0, 17.3, 6.6]} material={m.trim}>
                <boxGeometry args={[40, 1.3, 0.5]} />
            </mesh>
            {[-14, -5, 5, 14].map((x) => (
                <mesh key={x} position={[x, 18.8, 6.6]} material={m.trim} castShadow>
                    <capsuleGeometry args={[0.4, 1.4, 4, 8]} />
                </mesh>
            ))}
            <WindowGrid width={36} rows={3} cols={9} y0={3.2} rowGap={4.8} z={7.05} />
            <SashDetails width={36} rows={3} cols={9} y0={3.2} rowGap={4.8} z={7.05} />
            <Scenery pieces={[
                ...[1.15, 5.5, 10.8, 15.7].map(y => box([0, y, 7.05], [40.5, 0.24, 0.31], '#bfb194')),
                ...[-19.78, 19.78].flatMap(x => Array.from({ length: 17 }, (_, i) =>
                    box([x, 0.48 + 0.94 * i, 7.17], [0.63 + (i % 2) * 0.21, 0.53, 0.36], '#c9bba4'))),
            ]} />
            {/* pedimented portico */}
            <group position={[0, 0, 7.6]}>
                {[-4.5, -1.5, 1.5, 4.5].map((x) => (
                    <mesh key={x} position={[x, 5, 0]} material={m.trim} castShadow>
                        <cylinderGeometry args={[0.5, 0.55, 10, 12]} />
                    </mesh>
                ))}
                <mesh position={[0, 10.3, 0]} material={m.trim}>
                    <boxGeometry args={[11.4, 0.7, 1.6]} />
                </mesh>
                <mesh position={[0, 10.65, 0]} rotation={[0, Math.PI / 2, 0]} geometry={pediment} material={m.trim} castShadow />
            </group>
            {/* service wings with quadrant colonnades */}
            {[-1, 1].map((s) => (
                <group key={s} position={[s * 30, 0, 10]}>
                    <mesh position={[0, 5, 0]} material={m.brick} castShadow>
                        <boxGeometry args={[10, 10, 18]} />
                    </mesh>
                    <mesh position={[0, 10.4, 0]} material={m.slate}>
                        <boxGeometry args={[9.4, 1.2, 17.4]} />
                    </mesh>
                    <group rotation={[0, s * Math.PI / 2, 0]}>
                        <WindowGrid width={14} rows={2} cols={4} y0={2.8} rowGap={4} z={5.05} />
                        <SashDetails width={14} rows={2} cols={4} y0={2.8} rowGap={4} z={5.05} />
                    </group>
                </group>
            ))}
        </group>
    );
}

export function London() {
    const beat = useExperience(s => s.beatId);
    const line = useExperience(s => s.narrationIndex);
    const ending = useExperience(s => s.ending?.id);
    const paving = useMemo(() => pavingTexture([10, 10]), []);
    if (beat === 'dominion-cinematic') return <MeetingRoom kind="dominion" />;
    if (ending === 'crown-dominion') return (
        <>
            <MeetingRoom kind="dominion" />
            <Standard side="british" at={[4.8, 0.15, -4.4]} height={8.1} />
            <EndingFrame scene="parliament" />
        </>
    );
    if (beat === 'london-talks') return <MeetingRoom kind="talks" />;
    if (beat === 'london-reaction' && line > 0) return <MeetingRoom kind="george" />;
    return (
        <group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 4]} receiveShadow>
                <planeGeometry args={[64, 40]} />
                <meshStandardMaterial map={paving} color="#d9d1c2" roughness={0.95} />
            </mesh>
            <GroundPatch at={[0, 0.04, 57]} size={[16, 77]} color="#9f9273" seed={47} />
            <GroundPatch at={[-14.5, 0.041, 56]} size={[3.6, 77]} color="#978972" seed={14} />
            <GroundPatch at={[14.5, 0.041, 56]} size={[3.6, 77]} color="#978972" seed={14} />
            <BuckinghamHouse position={[0, 0, -31]} />
            <Grove at={[-10.5, 0, 49]} count={15} span={[5, 79]} seed={11} />
            <Grove at={[10.5, 0, 49]} count={15} span={[5, 79]} seed={19} />
            <Cathedral at={[-62, 0.9, -124]} />
            <River at={[0, 0.41, -90]} width={510} depth={29} />
            <Rowhouses district="london" />
            <Standard side="british" at={[-10, 0, -13]} height={8} />
            <Standard side="british" at={[10, 0, -13]} height={8} />
        </group>
    );
}

// ─── Outside Philadelphia, winter 1777–78: a field battle in the snow ──────
function StoneHouse({ position }: { position: [number, number, number] }) {
    const m = colonialMats();
    const masonry = useMemo(() => brickTexture('#81796b', '#a99f89', [3, 3], 88), []);
    const roof = useMemo(() => gableGeometry(12.8, 3.9, 19.4), []);
    const snowRoof = useMemo(() => gableGeometry(12.55, 3.85, 18.86), []);
    return (
        <group position={position}>
            <mesh position={[0, 5.3, 0]} castShadow receiveShadow>
                <boxGeometry args={[18, 10.6, 12]} />
                <meshStandardMaterial map={masonry} roughness={1} />
            </mesh>
            <mesh position={[0, 10.57, 0]} geometry={roof} material={m.slate} castShadow />
            <mesh position={[0.14, 10.82, 0.04]} geometry={snowRoof}>
                <meshStandardMaterial color="#d5e0e3" roughness={1} />
            </mesh>
            <WindowGrid width={15} rows={2} cols={5} y0={2.55} rowGap={4.72} z={6.05} />
            <SashDetails width={15} rows={2} cols={5} y0={2.55} rowGap={4.72} z={6.05} />
            {[-6.5, 6.5].map(x => (
                <mesh key={x} position={[x, 13.2, 0]} material={m.brickDark}>
                    <boxGeometry args={[1.3, 4.5, 1.42]} />
                </mesh>
            ))}
            <Scenery pieces={[
                box([0, 1.83, 6.18], [2.03, 3.64, 0.38], '#564a3e'),
                piece('arch', [0, 3.42, 6.43], [2.79, 1.8, 0.9], '#a29983'),
                ...[-6, -3, 3, 6].flatMap(x => [
                    box([x, 1.97, 6.43], [1.52, 0.21, 0.22], '#6e533f', [0, 0, 0.41]),
                    box([x, 2.41, 6.45], [1.51, 0.21, 0.21], '#826651', [0, 0, -0.29]),
                ]),
                ...[-1, 1].flatMap(s => Array.from({ length: 10 }, (_, i) =>
                    piece('stone', [s * (2.87 + i * 0.66), 0.48 + (i % 3) * 0.13, 9.3 + i * 0.13], [1.03, 1.18, 0.78], ['#938b80', '#807971', '#a9a095'][i % 3]))),
            ]} shadow />
        </group>
    );
}

export function PhiladelphiaWinter() {
    const beat = useExperience(s => s.beatId);
    const ending = useExperience(s => s.ending?.id);
    const captured = beat === 'captured' || ending === 'british-victory';
    return (
        <group>
            <GroundPatch at={[0, 0.03, -15]} size={[11.4, 134]} color="#bfc2ba" seed={73} />
            <GroundPatch at={[-24, 0.025, -66]} size={[65, 12]} color="#cac9bd" seed={88} />
            <StoneHouse position={[0, 0, -71]} />
            <Rowhouses district="winter" />
            <RailFence sturdy from={[-53, -9]} to={[-31, 18]} />
            <RailFence sturdy from={[30, -16]} to={[59, 4]} />
            <RailFence sturdy from={[-31, -54]} to={[-15, -65]} />
            <RailFence sturdy from={[14, -64]} to={[30, -55]} />
            <CampTents at={[-26, 0, 56]} count={4} />
            <Fire position={[-13, 0, 59]} scale={0.86} />
            <Standard side="british" at={[8.8, 0.03, -64]} height={7.3} />
            <Grove at={[0, 0, -91]} count={27} span={[108, 19]} snowy seed={61} />
            <Grove at={[-69, 0, -21]} count={27} span={[24, 104]} snowy seed={11} />
            <Grove at={[69, 0, -25]} count={24} span={[26, 101]} snowy seed={53} />
            {captured ? <Capture /> : <Actor role="washington" at={[-23, 0, 24]} yaw={2.58} gesture="offer" />}
            {beat === 'ending' && <EndingFrame scene="prisoner" />}
            <Snowfall center={-34} />
        </group>
    );
}
