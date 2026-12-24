import { Camp } from './Camp';
import { PrintYard } from './places/Philadelphia';
/* 18th-century North America: Philadelphia 1776, Valley Forge winter camp,
   and the Yorktown siege field. Same stylized-procedural approach as the
   Samarkand set: deterministic layouts, shared textured materials, and
   instancing wherever a shape repeats. */
/* eslint-disable react-refresh/only-export-components */
import { useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { Fire } from './parts';
import { useExperience } from '../store';
import { sound } from '../audio/sound';
import { sinceDone, work } from '../walk/deeds';
import { Cathedral, FountainJets, Gate, PrintShop, YardDetails } from './colonial/architecture';
import { Aftermath, CampDetails, Capture, Fleet, GroundPatch, Grove, River, SiegeWorks, Snowfall, Standard } from './colonial/field';
import { beam, box, piece, Scenery } from './colonial/geometry';
import { Actor, Courier, Formation } from './colonial/people';
import { Charter, EndingFrame } from './colonial/stages';
import { JamesCamp, TheCall } from './colonial/JamesCamp';
import { MeetingRoom } from './colonial/StateRooms';
import { WinterCamp } from './colonial/winter';
import { pavingTexture } from './textures';
import type { Vec3 } from '../types';
import { Building } from './Building';
import { BELL_AT, buildChurch, buildStateHouse, buildTerraces, STATE_METRE, type Row } from './colonial/buildings';
import { buildBuckingham, palaceWing } from './landmarks';
import { brickwork } from './masonry';
import { mason } from './mason';
import { Aftermath as FieldAfter } from './aftermath/Aftermath';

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
    brick: '#8f4c38',
    brickDark: '#7b4030',
    mortar: '#b7a78f',
    trim: '#f3efe6',
    slate: '#3d3f45',
};

let _mats: { brick: THREE.MeshStandardMaterial; brickDark: THREE.MeshStandardMaterial; trim: THREE.MeshStandardMaterial; slate: THREE.MeshStandardMaterial } | null = null;
export function colonialMats() {
    if (_mats) return _mats;
    _mats = {
        brick: brickwork({ colour: COLONIAL.brick, mortar: COLONIAL.mortar }),
        brickDark: brickwork({ colour: COLONIAL.brickDark, mortar: '#c9b79f' }),
        trim: new THREE.MeshStandardMaterial({ color: COLONIAL.trim, roughness: 0.6 }),
        slate: new THREE.MeshStandardMaterial({ color: COLONIAL.slate, roughness: 0.75 }),
    };
    return _mats;
}

/** Rows of sash windows on one facade, each with a room behind the glass. */
export function WindowGrid({
    width, rows, cols, y0, rowGap, z, x0 = 0,
}: { width: number; rows: number; cols: number; y0: number; rowGap: number; z: number; x0?: number }) {
    const build = useCallback(() => {
        const m = mason(Math.round(width * 7 + rows + cols * 3)), face = m.face([x0, 0, z]);
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            face.sash(-width / 2 + width / cols * (c + .5), y0 + r * rowGap, 1.15, 1.95, { cols: 3, rows: 4, head: 'keystone' });
        }
        return m.done();
    }, [width, rows, cols, y0, rowGap, z, x0]);
    return <Building build={build} />;
}

// ─── Independence Hall (Pennsylvania State House) ──────────────────────────
export function IndependenceHall({ position = [0, 0, 0] as [number, number, number] }) {
    const [x, y, z] = BELL_AT;
    return (
        <group position={position}>
            <Building build={buildStateHouse} lit={.05} />
            <group position={[x * STATE_METRE, y * STATE_METRE, z * STATE_METRE]} scale={1.15}><LibertyBell position={[0, 0, 0]} /></group>
        </group>
    );
}

// ─── Georgian rowhouses lining the streets ──────
const TERRACES: Record<'philadelphia' | 'london' | 'winter', { metre: number; rows: Row[] }> = {
    philadelphia: { metre: 1.35, rows: [
        { at: [-62, 0, 3], turn: 0, count: 6 }, { at: [58, 0, -3], turn: 0, count: 5 }, { at: [-47, 0, 27], turn: Math.PI / 2, count: 6 },
        { at: [64, 0, 27], turn: -Math.PI / 2, count: 6 }, { at: [0, 0, -62], turn: 0, count: 15 },
    ] },
    london: { metre: 1.2, rows: [
        { at: [-83, 0, -58], turn: 0, count: 12 }, { at: [67, 0, -52], turn: 0, count: 10 }, { at: [-97, 2.6, -138], turn: 0, count: 16 },
        { at: [59, 2.6, -137], turn: 0, count: 18 }, { at: [50, 0, 7], turn: -Math.PI / 2, count: 11 },
    ] },
    winter: { metre: 1.25, rows: [{ at: [-45, 0, -87], turn: 0, count: 7 }, { at: [44, 0, -86], turn: 0, count: 7 }, { at: [0, 0, -109], turn: 0, count: 13 }] },
};
const terraces = Object.fromEntries((['philadelphia', 'london', 'winter'] as const).map(style => {
    const { metre, rows } = TERRACES[style];
    const scaled = rows.map(r => ({ ...r, at: r.at.map(v => v / metre) as Vec3 }));
    return [style, () => buildTerraces(scaled, style, metre)];
})) as Record<'philadelphia' | 'london' | 'winter', () => ReturnType<typeof buildTerraces>>;

function Rowhouses({ district = 'philadelphia' }: { district?: 'philadelphia' | 'london' | 'winter' }) {
    return <Building build={terraces[district]} lit={district === 'winter' ? .35 : .08} />;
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
            <IndependenceHall position={[0, 0, -36]} />
            <Building build={buildChurch} at={[88, 0, -46]} />
            <Rowhouses />
            <YardDetails />
            <PrintShop at={[-37, 0, 35]} />
            <Grove at={[-28, 0, -7]} count={7} span={[12, 18]} seed={82} />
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
    const swing = useRef({ force: 0, turn: 0, side: 1 });
    useFrame(({ clock }, delta) => {
        // the player's pull on the rope sets it going; it swings out by itself
        const s = swing.current, since = sinceDone('ring', clock.elapsedTime), dt = Math.min(delta, .1);
        const wanted = work.on === 'ring:start' ? .35 + work.done * .3 : since < 18 ? .72 * (1 - since / 18) : 0;
        s.force += (wanted - s.force) * (1 - Math.exp(-dt * 3));
        s.turn += dt * (1.06 + Math.min(1, s.force * 4) * 1.7);
        const side = Math.sign(Math.cos(s.turn));
        if (side !== s.side && s.force > .2) sound.toll(Math.min(1, s.force * 1.5));
        s.side = side;
        if (bell.current) bell.current.rotation.z = Math.sin(s.turn) * (.09 + s.force);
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
export function ValleyForge() {
    return (
        <group>
            <GroundPatch at={[1.4, 0.028, -20]} size={[12, 96]} color="#b9c4cf" seed={9} snow />
            <GroundPatch at={[0, 0.019, 17]} size={[84, 9]} color="#c3cdd7" seed={73} snow />
            <WinterCamp />
            <Fire position={[-2.5, 0, 12]} scale={0.78} />
            <Fire position={[-23, 0, 13]} scale={0.85} />
            <Fire position={[21, 0, 15]} scale={0.8} />
            <Standard side="continental" at={[8.6, 0.04, -1]} height={10.4} />
            <Camp at={[-31, 0, 26]} long={3} rows={1} scale={2.28} bells={false} />
            <Grove at={[0, 0, -86]} count={46} span={[190, 22]} snowy seed={8} />
            <Grove at={[-76, 0, -20]} count={24} span={[17, 95]} snowy seed={41} />
            <Grove at={[76, 0, -20]} count={24} span={[17, 95]} snowy seed={462} />
            <CampDetails />
            <Snowfall center={2} count={1100} />
        </group>
    );
}

// ─── Yorktown, October 1781: redoubts, rail fences, the York River ─────────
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
    const line = useExperience(s => s.narrationIndex);
    const alone = beat === 'yorktown-alone' || beat === 'surrender-alone';
    const french = beat === 'yorktown-protectorate' || beat === 'french-victory';
    const lost = beat === 'yorktown-defeat';
    const ending = useExperience(s => s.ending?.id);
    const mode = lost || ending === 'british-victory-yorktown' ? 'defeat'
        : french || ending === 'french-america' ? 'french' : alone ? 'alone' : 'allied';
    const fighting = useExperience(s => s.phase === 'battle');
    const aftermath = beat === 'surrender' || beat === 'surrender-alone' || beat === 'french-victory'
        || beat === 'yorktown-defeat' || beat === 'ending';
    if (beat.startsWith('james-')) return <JamesCamp beat={beat} />;
    return (
        <group>
            <GroundPatch at={[0, 0.032, -38]} size={[115, 72]} color="#8a8660" />
            <GroundPatch at={[0, 0.05, -2]} size={[13, 140]} color="#a09469" seed={71} />
            <SiegeWorks />
            <River at={[0, 0.53, -119]} width={540} depth={49} />
            <Fleet mode={mode} />
            {!aftermath && !fighting && <Actor role={french ? 'french' : 'washington'} at={[-22, 0, 24]} yaw={2.44} gesture="offer" />}
            <RailFence sturdy from={[-88, 22]} to={[-47, 59]} />
            <RailFence sturdy from={[41, 13]} to={[92, 51]} />
            <RailFence sturdy from={[-90, -25]} to={[-51, -12]} />
            <Camp at={[-13, 0, 52]} long={3} rows={2} scale={1.75} bells={false} />
            <Standard side={french ? 'french' : 'continental'} at={[-27, 0, 48]} />
            {mode === 'allied' && <Standard side="french" at={[22, 0, 49]} />}
            <Grove at={[-69, 0, -52]} count={21} span={[28, 69]} seed={19} />
            <Grove at={[67, 0, -44]} count={24} span={[30, 80]} seed={41} />
            <Grove at={[0, 4.5, -158]} count={28} span={[205, 8]} seed={21} />
            {beat === 'french-victory' && <><Standard side="french" at={[-9, 0, -24]} height={10} /><Standard side="french" at={[7.5, 0, -27]} height={10} /><Standard side="continental" at={[-3, 0, -31]} height={7} /></>}
            {beat === 'french-victory' || lost ? <FieldAfter /> : aftermath && <Aftermath mode={mode} />}
            {(beat === 'surrender' && line === 2 || beat === 'surrender-alone' && line === 1) && <TheCall />}
            {beat === 'ending' && <EndingFrame scene={mode === 'french' ? 'french' : 'siege-loss'} />}
        </group>
    );
}

// ─── Versailles, 1778: the court where Franklin bargains for a navy ────────
const CORPS = palaceWing(17, 13, true, 21), WING_LEFT = palaceWing(8, 11, false, 22), WING_RIGHT = palaceWing(8, 11, false, 23);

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
            <Building build={CORPS} at={[0, 0, -45]} clean />
            <Building build={WING_LEFT} at={[-41, 0, -19]} turn={Math.PI / 2} clean />
            <Building build={WING_RIGHT} at={[41, 0, -19]} turn={-Math.PI / 2} clean />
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
            <Building build={buildBuckingham} at={[0, 0, -34]} />
            <Grove at={[-10.5, 0, 49]} count={15} span={[5, 79]} seed={11} />
            <Grove at={[10.5, 0, 49]} count={15} span={[5, 79]} seed={19} />
            <Cathedral at={[-62, 0.9, -124]} />
            <Formation role="british" at={[-6.6, 0.05, -6]} yaw={Math.PI / 2} count={8} columns={8} />
            <Formation role="british" at={[6.6, 0.05, -6]} yaw={-Math.PI / 2} count={8} columns={8} />
            <Courier from={[0.4, 0.05, 30]} to={[0.4, 0.05, -20]} seconds={5} />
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
    const masonry = useMemo(() => brickwork({ colour: '#8d8474', mortar: '#a99f89', course: .42, long: 1.9, flemish: false, vary: 1.2 }), []);
    const roof = useMemo(() => gableGeometry(12.8, 3.9, 19.4), []);
    const snowRoof = useMemo(() => gableGeometry(12.55, 3.85, 18.86), []);
    return (
        <group position={position}>
            <mesh position={[0, 5.3, 0]} material={masonry} castShadow receiveShadow>
                <boxGeometry args={[18, 10.6, 12]} />
            </mesh>
            <mesh position={[0, 10.57, 0]} geometry={roof} material={m.slate} castShadow />
            <mesh position={[0.14, 10.82, 0.04]} geometry={snowRoof}>
                <meshStandardMaterial color="#d5e0e3" roughness={1} />
            </mesh>
            <WindowGrid width={15} rows={2} cols={5} y0={2.55} rowGap={4.72} z={6.05} />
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
    const fighting = useExperience(s => s.phase === 'battle');
    const captured = beat === 'captured' || ending === 'british-victory';
    return (
        <group>
            <GroundPatch at={[0, 0.03, -15]} size={[11.4, 134]} color="#b9c4cf" seed={73} snow />
            <GroundPatch at={[-24, 0.025, -66]} size={[65, 12]} color="#c3cdd7" seed={88} snow />
            <StoneHouse position={[0, 0, -71]} />
            <Rowhouses district="winter" />
            <RailFence sturdy from={[-53, -9]} to={[-31, 18]} />
            <RailFence sturdy from={[30, -16]} to={[59, 4]} />
            <RailFence sturdy from={[-31, -54]} to={[-15, -65]} />
            <RailFence sturdy from={[14, -64]} to={[30, -55]} />
            <Camp at={[-18, 0, 50]} long={3} rows={2} scale={1.75} bells={false} />
            <Fire position={[-13, 0, 59]} scale={0.86} />
            <Standard side="british" at={[8.8, 0.03, -64]} height={7.3} />
            <Grove at={[0, 0, -91]} count={27} span={[108, 19]} snowy seed={61} />
            <Grove at={[-69, 0, -21]} count={27} span={[24, 104]} snowy seed={11} />
            <Grove at={[69, 0, -25]} count={24} span={[26, 101]} snowy seed={53} />
            {beat === 'captured' ? <FieldAfter /> : captured ? <Capture /> : !fighting && <Actor role="washington" at={[-23, 0, 24]} yaw={2.58} gesture="offer" />}
            {beat === 'ending' && <EndingFrame scene="prisoner" />}
            <Snowfall center={-34} count={900} />
        </group>
    );
}
