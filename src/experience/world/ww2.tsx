import { WeatherPost } from './places/WeatherPost';
import { Transit } from "./places/Street";
import { Whitehall } from './places/Whitehall';
/* The Second World War, 1938–1944: Westminster under barrage balloons, the
   Czechoslovak border forts in the autumn of 1938, a US carrier deck off
   Midway, the desert at El Alamein, Southwick House on the stormy night
   before D-Day, and Omaha Beach. Same stylized-procedural approach as the
   other worlds. No Nazi flags or emblems anywhere: German forces are shown
   only by field grey and the plain cross on their vehicles. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Trees, mulberry32 } from './parts';
import { WindowGrid, gableGeometry } from './colonial';
import { Flag, Washington1861 } from './civilwar';
import { CityBlocks, Facade } from './greatwar';
import { buildTank, buildTrenchSoldier, figureMaterial } from './figures';
import type { Helmet, Vec3 } from '../types';
import { useExperience } from '../store';
import { brickTexture, groundNoise } from './textures';
import { Plume, Rain, Water, WeatherSky } from './ww2/atmosphere';
import { CarrierDeck, CarrierIsland, Hull, PacificCarrier, ShipMotion, Wake } from './ww2/naval';
import { DesertGround, DetailMesh, ImpactScars, OmahaTerrain, Woodland, type Detail } from './ww2/terrain';
import { coastHeight } from './ww2/coast';
import { Dispatch, NightSquare, PlanningRoom, StoneFrontage, StreetDetail } from './ww2/sets';
import { Portrait } from './ww2/portraits';

const SAND = '#d9c08a';

// ─── Shared props ───────────────────────────────────────────────────────────

/** A static tank prop built from the same merged geometry the battles use. */
export function TankProp({ position, rotation = 0, helmet = 'm1', color = '#556b2f', wrecked = false }: { position: [number, number, number]; rotation?: number; helmet?: Helmet; color?: string; wrecked?: boolean }) {
    const geom = useMemo(() => buildTank({ cloth: color, accent: color }, helmet), [helmet, color]);
    const mat = useMemo(() => {
        const m = figureMaterial();
        if (wrecked) m.color = new THREE.Color('#5a5650');
        return m;
    }, [wrecked]);
    useEffect(() => () => { geom.dispose(); }, [geom]);
    useEffect(() => () => { mat.dispose(); }, [mat]);
    return (
        <group position={position} rotation={[wrecked ? 0.06 : 0, rotation, wrecked ? -0.1 : 0]} scale={1.15}>
            <mesh geometry={geom} material={mat} castShadow receiveShadow />
        </group>
    );
}

/** A few soldiers standing about (same figure as the battle infantry). */
function Soldiers({ spots, cloth, accent = '#8a2a2a', helmet = 'm1', scale = 2.2 }: { spots: Vec3[]; cloth: string; accent?: string; helmet?: Helmet; scale?: number }) {
    const geom = useMemo(() => buildTrenchSoldier({ cloth, accent }, helmet), [cloth, accent, helmet]);
    const mat = useMemo(() => figureMaterial(), []);
    useEffect(() => () => { geom.dispose(); }, [geom]);
    useEffect(() => () => { mat.dispose(); }, [mat]);
    const fill = (mesh: THREE.InstancedMesh | null) => {
        if (!mesh) return;
        const d = new THREE.Object3D();
        spots.forEach(([x, z, rot], i) => {
            d.position.set(x, 0, z);
            d.rotation.set(0, rot, 0);
            d.scale.setScalar(scale);
            d.updateMatrix();
            mesh.setMatrixAt(i, d.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    };
    return <instancedMesh ref={fill} args={[geom, mat, spots.length]} castShadow />;
}

/** A barrage balloon tethered on its cable, bobbing gently. */
function BarrageBalloon({ position, phase = 0 }: { position: [number, number, number]; phase?: number }) {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.4 + phase) * 1.2;
            ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.15 + phase) * 0.3;
        }
    });
    return (
        <group>
            <group ref={ref} position={position}>
                <mesh castShadow scale={[1, 0.42, 0.42]}>
                    <sphereGeometry args={[6, 18, 12]} />
                    <meshStandardMaterial color="#b8bcbf" roughness={0.55} metalness={0.15} />
                </mesh>
                {/* three tail fins */}
                {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
                    <mesh key={a} position={[-5.4, Math.cos(a) * 1.6, Math.sin(a) * 1.6]} rotation={[a, 0, 0]}>
                        <boxGeometry args={[3, 2.4, 0.15]} />
                        <meshStandardMaterial color="#a9adb0" roughness={0.6} />
                    </mesh>
                ))}
            </group>
            <mesh position={[position[0], position[1] / 2, position[2]]}>
                <cylinderGeometry args={[0.11, 0.13, position[1], 5]} />
                <meshStandardMaterial color="#3a3a3a" />
            </mesh>
        </group>
    );
}

/** A monoplane fighter or bomber circling overhead, propeller spinning. */
export function Warplane({ radius, height, speed, phase, color, wing = 11, center = [0, 0] }: { radius: number; height: number; speed: number; phase: number; color: string; wing?: number; center?: [number, number] }) {
    const plane = useRef<THREE.Group>(null);
    const prop = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        const a = clock.elapsedTime * speed + phase;
        if (plane.current) {
            plane.current.position.set(center[0] + Math.cos(a) * radius, height + Math.sin(a * 2) * 2, center[1] + Math.sin(a) * radius);
            plane.current.rotation.set(0, -a + (speed < 0 ? Math.PI : 0), speed > 0 ? -0.4 : 0.4);
        }
        if (prop.current) prop.current.rotation.z = clock.elapsedTime * 44;
    });
    return (
        <group ref={plane}>
            <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.5, 0.22, 7, 10]} />
                <meshStandardMaterial color={color} roughness={0.55} metalness={0.25} />
            </mesh>
            {/* elliptical wing, tailplane and fin */}
            <mesh castShadow position={[0, -0.2, 0.8]} scale={[1, 0.08, 0.28]}>
                <sphereGeometry args={[wing / 2, 16, 6]} />
                <meshStandardMaterial color={color} roughness={0.55} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0.1, -3.1]} scale={[1, 0.08, 0.3]}>
                <sphereGeometry args={[1.8, 12, 5]} />
                <meshStandardMaterial color={color} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.8, -3.1]}>
                <boxGeometry args={[0.1, 1.3, 1]} />
                <meshStandardMaterial color={color} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.55, 0.9]} scale={[0.6, 0.5, 1.2]}>
                <sphereGeometry args={[0.6, 10, 8]} />
                <meshStandardMaterial color="#9fb6c4" roughness={0.1} metalness={0.4} />
            </mesh>
            {[-1, 1].map(side => (
                <group key={side} position={[side * wing * .31, -.33, .82]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh><circleGeometry args={[wing * .066, 12]} /><meshStandardMaterial color="#293951" side={THREE.DoubleSide} /></mesh>
                    <mesh position={[0, 0, .013]}><circleGeometry args={[wing * .034, 12]} /><meshStandardMaterial color="#e3d9be" side={THREE.DoubleSide} /></mesh>
                    <mesh position={[0, 0, .027]}><circleGeometry args={[wing * .017, 10]} /><meshStandardMaterial color="#873c33" side={THREE.DoubleSide} /></mesh>
                </group>
            ))}
            <mesh ref={prop} position={[0, 0, 3.6]}>
                <boxGeometry args={[3, 0.2, 0.06]} />
                <meshStandardMaterial color="#1a1a1a" />
            </mesh>
        </group>
    );
}

function Warship({ position, rotation = 0, length = 60, color = '#66757e', storm = false }: {
    position: Vec3; rotation?: number; length?: number; color?: string; storm?: boolean;
}) {
    const beam = length * .13;
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [
            [[0, 5.1, -length * .11], [beam * .85, 2.6, length * .43], color],
            [[0, 7.8, -length * .12], [beam * .66, 2.9, length * .15], '#687780'],
            [[0, 9.5, -length * .12], [beam * .74, .44, length * .17], '#424e55'],
            [[0, 8.1, length * .095], [beam * .33, 5.2, 3.8], '#48535b'],
            [[0, 10.72, length * .095], [beam * .39, .51, 4.3], '#2c3338'],
            [[0, 12, -length * .12], [.42, 9.3, .42], '#3a4347'],
            [[0, 13.4, -length * .12], [beam * .9, .2, .22], '#3a4347'],
        ];
        for (let i = -2; i <= 2; i++) result.push([[i * beam * .11, 8.16, -length * .197], [beam * .08, .57, .12], '#253943']);
        for (const z of [-length * .34, length * .34]) {
            result.push([[0, 4.9, z], [beam * .52, 1.6, 4.6], color]);
            for (const x of [-.72, .72]) result.push([[x, 5.17, z + Math.sign(z) * 3.1], [.21, .22, 4], '#39444a']);
        }
        return result;
    }, [beam, color, length]);
    return (
        <ShipMotion position={position} rotation={rotation} speed={storm ? -.8 : -2} storm={storm}>
            <Hull length={length} width={beam} height={3.9} color={color} />
            <DetailMesh parts={parts} shadows />
            <Wake length={length * 1.25} width={beam * 3.5} position={[0, storm ? 2.1 : 1.56, length * .44]} />
            {storm && <mesh position={[0, 8.6, -length * .21]}><sphereGeometry args={[.36, 8, 6]} /><meshBasicMaterial color="#e6af74" /></mesh>}
        </ShipMotion>
    );
}

/** Casemate with a recessed embrasure, layered lintel and earth-packed flanks. */
function Bunker({ position, rotation = 0, size = 1, damaged = false }: {
    position: Vec3; rotation?: number; size?: number; damaged?: boolean;
}) {
    const concrete = useMemo(() => groundNoise('#c5c0ab', [3, 2], 36), []);
    const grain = useMemo(() => groundNoise('#efebda', [2, 2], 36), []);
    const parts = useMemo<Detail[]>(() => [
        [[0, .8, 2.13], [6.4, 1.65, 1.42], '#908b7a'],
        [[0, 2.24, 1.64], [5.1, 1.07, .16], '#222b29'],
        [[-2.48, 2.17, 2.42], [1.45, 1.24, 1.1], '#aba28d', -.22],
        [[2.48, 2.17, 2.42], [1.45, 1.24, 1.1], '#a39985', .22],
        [[0, 2.84, 2.55], [6.18, .56, 1.46], '#b1aa98'],
        [[0, 1.56, 2.7], [3.59, .2, .7], '#746f60'],
        [[0, 3.15, 0], [damaged ? 4.3 : 6.8, .44, 5.9], '#827e6b', damaged ? .28 : .02, damaged ? -.19 : 0],
        [[-3.14, .56, .59], [.64, .92, 4], '#726c59', .08],
        [[3.11, .46, .38], [.7, .75, 4.6], '#79715e', -.13],
        [[.14, 2.02, 2.36], [.23, .24, 1.52], '#41433a'],
        ...(damaged ? [
            [[3, .7, 2.92], [2.2, 1.39, 1.2], '#766e5d', .54, .59],
            [[1.44, .35, 3.49], [1.1, .58, .78], '#948978', -.31, .31],
        ] satisfies Detail[] : []),
    ], [damaged]);
    return (
        <group position={position} rotation={[0, rotation, 0]} scale={size}>
            <mesh castShadow receiveShadow position={[0, 1.39, -.54]}>
                <boxGeometry args={[6.1, 2.79, 4.5]} />
                <meshStandardMaterial map={concrete} roughness={.94} />
            </mesh>
            <DetailMesh parts={parts} map={grain} shadows />
            <mesh position={[0, -.31, -2.45]} scale={[1.35, .56, 1.11]} receiveShadow>
                <sphereGeometry args={[3.45, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#66684e" map={concrete} roughness={1} />
            </mesh>
        </group>
    );
}

/** Czech hedgehogs: three steel beams welded into an anti-tank obstacle (instanced). */
function Hedgehogs({ spots }: { spots: [number, number][] }) {
    const fill = (mesh: THREE.InstancedMesh | null, axis: number) => {
        if (!mesh) return;
        const d = new THREE.Object3D();
        spots.forEach(([x, z], i) => {
            d.position.set(x, 0.9 + Math.sin(i * 3) * .18, z);
            d.scale.setScalar(.82 + (i % 5) * .075);
            d.rotation.set(axis === 0 ? 0.62 : axis === 1 ? -0.62 : 0, (i * 0.7) % Math.PI + axis * 1.05, axis === 2 ? Math.PI / 2 - 0.3 : 0.62);
            d.updateMatrix();
            mesh.setMatrixAt(i, d.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    };
    return (
        <group>
            {[0, 1, 2].map((axis) => (
                <instancedMesh key={axis} ref={(m) => fill(m, axis)} args={[undefined, undefined, spots.length]} castShadow>
                    <boxGeometry args={[0.22, 2.6, 0.22]} />
                    <meshStandardMaterial color="#4a3f36" roughness={0.7} metalness={0.4} />
                </instancedMesh>
            ))}
        </group>
    );
}

/** A low wall of sandbags (instanced capsules). */
export function Sandbags({ from, to, rows = 3 }: { from: [number, number]; to: [number, number]; rows?: number }) {
    const bags = useMemo(() => {
        const out: [number, number, number, number][] = [];
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
        for (let d = 0; d < len; d += 1.3) {
            for (let r = 0; r < rows; r++) {
                const dd = d + (r % 2) * 0.65;
                out.push([from[0] + Math.cos(ang) * dd, 0.3 + r * 0.5, from[1] + Math.sin(ang) * dd, -ang]);
            }
        }
        return out;
    }, [from, to, rows]);
    const fill = (mesh: THREE.InstancedMesh | null) => {
        if (!mesh) return;
        const d = new THREE.Object3D();
        bags.forEach(([x, y, z, a], i) => {
            d.position.set(x + Math.sin(i * 12.3) * .11, y, z + Math.cos(i * 8.1) * .12);
            d.rotation.set(0, a + Math.sin(i * 1.7) * .18, Math.PI / 2 + Math.sin(i * 2.4) * .11);
            d.scale.set(.9 + (i % 5) * .08, .93 + (i % 3) * .08, .94 + (i % 7) * .04);
            mesh.setColorAt(i, new THREE.Color(['#aca083', '#95815e', '#bbab8c', '#85775d'][i % 4]));
            d.updateMatrix();
            mesh.setMatrixAt(i, d.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    };
    return (
        <instancedMesh ref={fill} args={[undefined, undefined, bags.length]} castShadow receiveShadow>
            <capsuleGeometry args={[0.26, 0.8, 3, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={1} />
        </instancedMesh>
    );
}

// ─── London, 1938–1940: Westminster ──────────────────────────────────────────

/** Elizabeth Tower ("Big Ben"): square shaft, clock stage with four faces, belfry and spire. */
function ClockTower({ position, night = false }: { position: Vec3; night?: boolean }) {
    const stone = useMemo(() => brickTexture(night ? '#786d76' : '#b4a78b', night ? '#665969' : '#9e9178', [4, 4], 187), [night]);
    const moldings = useMemo<Detail[]>(() => {
        const parts: Detail[] = [];
        for (const y of [5, 16, 29, 41, 43.7, 53.9, 59.8, 61.4]) {
            const width = y > 41 ? 9.8 : 8.42;
            parts.push([[0, y, 0], [width, .32, width], '#aa9d7e']);
        }
        for (const side of [-1, 1]) {
            for (const offset of [-2.56, -1, 1, 2.56]) {
                for (const y of [31.5, 56.9]) {
                    parts.push([[offset, y, side * (y > 50 ? 3.84 : 4.01)], [.56, y > 50 ? 2.58 : 9.2, .12], '#6d6757']);
                    parts.push([[side * (y > 50 ? 3.84 : 4.01), y, offset], [.12, y > 50 ? 2.58 : 9.2, .56], '#6d6757']);
                }
            }
        }
        return parts;
    }, []);
    return (
        <group position={position}>
            <mesh castShadow position={[0, 22, 0]}>
                <boxGeometry args={[8, 44, 8]} />
                <meshStandardMaterial map={stone} roughness={0.85} />
            </mesh>
            <DetailMesh parts={moldings} shadows />
            {/* vertical Gothic panelling */}
            {[-1, 1].map((sx) => [-1, 1].map((sz) => (
                <mesh key={`${sx}${sz}`} castShadow position={[sx * 3.9, 24, sz * 3.9]}>
                    <boxGeometry args={[0.7, 48, 0.7]} />
                    <meshStandardMaterial color="#bfb28e" roughness={0.85} />
                </mesh>
            )))}
            <mesh castShadow position={[0, 49, 0]}>
                <boxGeometry args={[9.4, 10, 9.4]} />
                <meshStandardMaterial color="#c8bb94" roughness={0.8} />
            </mesh>
            {/* four clock dials */}
            {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((a) => (
                <group key={a} rotation={[0, a, 0]}>
                    <mesh position={[0, 49, 4.75]}>
                        <circleGeometry args={[3.4, 32]} />
                        <meshStandardMaterial color="#f4ecd2" emissive="#f6e7b0" emissiveIntensity={0.25} roughness={0.4} />
                    </mesh>
                    <mesh position={[0, 49, 4.73]}>
                        <ringGeometry args={[3.4, 3.9, 32]} />
                        <meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.35} />
                    </mesh>
                    {Array.from({ length: 12 }, (_, i) => {
                        const a = i * Math.PI / 6;
                        return <mesh key={i} position={[Math.sin(a) * 2.92, 49 + Math.cos(a) * 2.92, 4.79]} rotation={[0, 0, -a]}>
                            <boxGeometry args={[.15, .47, .05]} /><meshStandardMaterial color="#3f3b32" />
                        </mesh>;
                    })}
                    {/* hands at about 11 o'clock */}
                    <mesh position={[-0.55, 50.1, 4.8]} rotation={[0, 0, 0.5]}>
                        <boxGeometry args={[0.18, 2.4, 0.05]} />
                        <meshStandardMaterial color="#1a1a1a" />
                    </mesh>
                    <mesh position={[0, 49.9, 4.8]}>
                        <boxGeometry args={[0.24, 1.8, 0.05]} />
                        <meshStandardMaterial color="#1a1a1a" />
                    </mesh>
                </group>
            ))}
            <mesh castShadow position={[0, 57, 0]}>
                <boxGeometry args={[7.6, 6, 7.6]} />
                <meshStandardMaterial color="#bdb08a" roughness={0.85} />
            </mesh>
            <mesh castShadow position={[0, 66, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[5.6, 12, 4]} />
                <meshStandardMaterial color="#59625e" roughness={0.6} metalness={0.3} />
            </mesh>
            <mesh castShadow position={[0, 74, 0]}>
                <coneGeometry args={[0.6, 5, 6]} />
                <meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.35} />
            </mesh>
        </group>
    );
}

/** The Palace of Westminster: long Gothic river front with pinnacles and Victoria Tower. */
function Parliament({ position, night = false }: { position: Vec3; night?: boolean }) {
    const pinnacles = useMemo(() => Array.from({ length: 23 }, (_, i) => -66 + i * 6), []);
    const stone = useMemo(() => brickTexture(night ? '#746874' : '#a99c81', night ? '#5b5563' : '#958b75', [12, 2], 925), [night]);
    const trim = useMemo<Detail[]>(() => {
        const parts: Detail[] = [];
        for (let x = -65; x < 68; x += 3.25) {
            const pier = Math.round(x / 3.25) % 2 === 0;
            if (pier) parts.push([[x, 9.4, 11.3], [.49, 16.5, 1.02], '#aca288']);
            for (const y of [3.17, 7.8, 12.4]) {
                parts.push([[x, y, 11.47], [1.55, 2.9, .32], '#786d57']);
                parts.push([[x, y, 11.66], [1.22, 2.32, .13], '#434a48']);
                parts.push([[x, y + 1.27, 11.74], [1.09, .17, .17], '#b6a889']);
                parts.push([[x, y, 11.75], [.11, 2.53, .2], '#a79b81']);
                parts.push([[x, y - .29, 11.73], [1.46, .12, .17], '#a79b81']);
            }
        }
        for (const y of [1.1, 5.4, 10.15, 15.05, 17.86]) parts.push([[0, y, 11.45], [139, .4, 1.23], '#a89c83']);
        return parts;
    }, []);
    return (
        <group position={position}>
            <mesh castShadow receiveShadow position={[0, 9, 0]}>
                <boxGeometry args={[140, 18, 22]} />
                <meshStandardMaterial map={stone} roughness={0.85} />
            </mesh>
            <mesh castShadow position={[0, 19.5, 0]}>
                <boxGeometry args={[136, 3, 18]} />
                <meshStandardMaterial color="#5d6a66" roughness={0.6} metalness={0.2} />
            </mesh>
            {pinnacles.map((x) => (
                <group key={x}>
                    <mesh castShadow position={[x, 20, 11.2]}>
                        <boxGeometry args={[0.9, 4, 0.9]} />
                        <meshStandardMaterial color="#c2b58f" roughness={0.85} />
                    </mesh>
                    <mesh castShadow position={[x, 23, 11.2]}>
                        <coneGeometry args={[0.6, 2.4, 4]} />
                        <meshStandardMaterial color="#c2b58f" roughness={0.85} />
                    </mesh>
                </group>
            ))}
            <DetailMesh parts={trim} shadows />
            {/* the central lantern over the Lobby */}
            <mesh castShadow position={[0, 27, 0]}>
                <cylinderGeometry args={[3.4, 3.8, 12, 8]} />
                <meshStandardMaterial color="#c2b58f" roughness={0.85} />
            </mesh>
            <mesh castShadow position={[0, 37, 0]}>
                <coneGeometry args={[3.6, 9, 8]} />
                <meshStandardMaterial color="#59625e" roughness={0.6} />
            </mesh>
            {/* Victoria Tower at the south end */}
            <group position={[-62, 0, -2]}>
                <mesh castShadow position={[0, 30, 0]}>
                    <boxGeometry args={[16, 60, 16]} />
                    <meshStandardMaterial color="#c4b790" roughness={0.85} />
                </mesh>
                {[-1, 1].map((sx) => [-1, 1].map((sz) => (
                    <mesh key={`${sx}${sz}`} castShadow position={[sx * 7.6, 64, sz * 7.6]}>
                        <cylinderGeometry args={[0.9, 1.1, 8, 8]} />
                        <meshStandardMaterial color="#c4b790" roughness={0.85} />
                    </mesh>
                )))}
                <WindowGrid width={12} rows={6} cols={3} y0={14} rowGap={6.5} z={8.05} />
            </group>
        </group>
    );
}

/** A period double-decker with a separate engine hood and rear boarding bay. */
function DoubleDecker({ position, rotation = 0 }: { position: Vec3; rotation?: number }) {
    const parts = useMemo<Detail[]>(() => {
        const body: Detail[] = [
            [[0, 2.06, -.84], [2.92, 1.57, 6.28], '#9b332d'],
            [[0, 3.11, -.7], [2.97, .67, 6.6], '#b7a584'],
            [[0, 3.92, -.7], [2.89, 1.25, 6.54], '#903431'],
            [[0, 4.58, -.7], [2.95, .25, 6.68], '#8c3731'],
            [[.72, 1.76, 3.3], [1.26, 1.08, 1.6], '#97382f'],
            [[.72, 1.76, 4.11], [.86, .63, .1], '#48403a'],
            [[-.69, 2.19, 2.84], [1.23, 1.58, 1.3], '#97382f'],
            [[-.69, 2.61, 3.5], [.97, .55, .1], '#374953'],
            [[0, 3.83, 2.6], [2.3, .67, .09], '#3e5054'],
            [[0, .89, -3.74], [2.52, .25, 1.28], '#43403a'],
            [[0, 1, 3.75], [2.83, .2, .2], '#3e3b39'],
        ];
        for (const side of [-1, 1]) {
            body.push([[side * 1.51, 3.12, -.72], [.11, .16, 6.67], '#d3b895']);
            for (let i = 0; i < 6; i++) {
                body.push([[side * 1.465, 2.34, i * .92 - 3.18], [.14, .68, .75], '#3b4c51']);
                body.push([[side * 1.461, 3.98, i * .94 - 3.12], [.14, .72, .77], '#45565b']);
            }
        }
        return body;
    }, []);
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <DetailMesh parts={parts} shadows />
            {[-1, 1].map(side => <group key={side}>
                {[-2.34, 2.53].map(z => <group key={z} position={[side * 1.37, .76, z]} rotation={[0, 0, Math.PI / 2]}>
                    <mesh castShadow><cylinderGeometry args={[.69, .69, .44, 16]} /><meshStandardMaterial color="#262628" /></mesh>
                    <mesh position={[0, side * -.23, 0]}><cylinderGeometry args={[.28, .28, .08, 12]} /><meshStandardMaterial color="#635549" /></mesh>
                </group>)}
                <mesh position={[side * .99, 1.45, 3.91]}><sphereGeometry args={[.18, 9, 7]} /><meshStandardMaterial color="#dbb989" /></mesh>
            </group>)}
        </group>
    );
}

export function London1940({visiting=false}:{visiting?:boolean}) {
    const turf = useMemo(() => groundNoise('#819659', [7, 3], 61), []);
    const gravel = useMemo(() => groundNoise('#b4a78b', [1, 5], 60), []);
    useEffect(() => () => { turf.dispose(); gravel.dispose(); }, [turf, gravel]);
    const beat = useExperience(state => state.beatId);
    const night = useExperience(s=>visiting ? s.flags.includes('bombed-berlin') || s.flags.includes('negotiated-1940') || s.ending?.id==='d-day-fails' : beat==='the-blitz');
    const cabinet = beat === 'cabinet-1940' || beat === 'halifax-peace';
    if (!visiting && beat === 'pearl-harbor') return (
        <group>
            <WeatherSky top="#4d7186" haze="#a8b6b7" warm="#e4c59b" />
            <Washington1861 year={1917} />
            <Portrait officer="roosevelt" position={[0, .6, -41]} facing={.1} gesture="speech" />
            <Dispatch position={[0, .42, -38.8]} />
            <Flag position={[-6, 0, -46]} kind="us-1917" height={9} />
            <Flag position={[7, 0, -46]} kind="us-1917" height={9} />
            <Soldiers spots={[[-6, -33, -.39], [6, -31, -2.7], [-7, -28, .26], [7, -28, -2.8]]} cloth="#4f5148" helmet="m1" />
        </group>
    );
    if (!visiting && (cabinet || beat === 'battle-of-britain')) return (
        <group>
            <PlanningRoom dark={beat === 'halifax-peace'} radar={beat === 'battle-of-britain'} />
            <Portrait officer="churchill" position={[-.9, 0, -3.8]} facing={.19} gesture={beat === 'halifax-peace' ? 'rest' : 'papers'} />
            <Soldiers spots={[[-7.1, -6.3, .58], [7.7, -7.1, -.62]]} cloth="#54544a" helmet="brodie" />
        </group>
    );
    const soldiers: [number, number, number][] = night
        ? [[-15, 22, 2.2], [-11, 25, 3.2], [-8, 24, -2.5]]
        : [[-31, -6, .24], [-26, -9, -.9], [38, -8, .75], [22, 7, 2.61]];
    return (
        <group>
            <WeatherSky top={night ? '#1b2640' : '#4f687e'} haze={night ? '#414253' : '#aeb2a9'} warm={night ? '#a96656' : '#ddbb89'} />
            <StreetDetail />
            <group position={[40,0,-28]}><StoneFrontage /></group>
            {night && <>
                <NightSquare />
                <Plume position={[-37, 2, -3]} height={49} color="#443940" />
                <Plume position={[39, 8, -29]} height={62} color="#3d3845" />
            </>}
            {!night && <Portrait officer="churchill" position={[4, 0, -4]} facing={.18} gesture={beat === 'the-few' ? 'speech' : beat === 'munich-choice' ? 'papers' : 'rest'} />}
            {beat === 'peace-for-our-time' && <Dispatch position={[-14, 0, 17]} sealed />}
            {/* the Thames behind the palace, Westminster Bridge at the north end */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, -80]} receiveShadow>
                <planeGeometry args={[700, 70]} />
                <meshStandardMaterial color="#4a5a5e" roughness={0.2} metalness={0.4} />
            </mesh>
            <mesh position={[78, 3, -80]} castShadow receiveShadow>
                <boxGeometry args={[16, 1.2, 70]} />
                <meshStandardMaterial color="#6e7a68" roughness={0.8} />
            </mesh>
            {/* Parliament Square: road and green */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
                <planeGeometry args={[260, 20]} />
                <meshStandardMaterial color="#5c5a56" roughness={0.95} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, 0.05, 26]} receiveShadow>
                <planeGeometry args={[70, 30]} />
                <meshStandardMaterial map={turf} roughness={1} />
            </mesh>
            <mesh position={[16, .08, 26]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[7, 30]} />
                <meshStandardMaterial map={gravel} />
            </mesh>
            <Parliament position={[-8, 0, -36]} night={night} />
            <Whitehall day={!night}/>
            <ClockTower position={[66, 0, -32]} night={night} />
            {/* government offices along Whitehall and the square */}
            <Facade position={[-70, 0, 34]} rotation={Math.PI} width={40} height={18} color="#d8d0bc" roof="#5d6a66" rows={4} cols={10} />

            <CityBlocks seed={41} count={60} inner={120} outer={240} palette={['#b9ad94', '#a89c84', '#c9bea6', '#8f857a']} clear={(_x, z) => z > -118 && z < 34} />
            {!night && <Transit from={[-128,0,2]} to={[132,0,2]} seconds={27}><group scale={1.87}><DoubleDecker position={[0,0,0]} rotation={Math.PI / 2} /></group></Transit>}
            {/* sandbagged ARP post with its anti-aircraft gun */}
            <Sandbags from={[-36, -14]} to={[-22, -14]} />
            <Sandbags from={[-36, -14]} to={[-36, -4]} />
            <Sandbags from={[30, -16]} to={[44, -16]} />
            <group position={[37, 0, -11]} rotation={[0, 0.4, 0]}>
                <mesh position={[0, 1, 0]}>
                    <cylinderGeometry args={[1.2, 1.5, 2, 8]} />
                    <meshStandardMaterial color="#4a5040" roughness={0.8} />
                </mesh>
                <mesh position={[0, 3, -1.4]} rotation={[0.9, 0, 0]}>
                    <cylinderGeometry args={[0.16, 0.2, 5, 8]} />
                    <meshStandardMaterial color="#3a3d36" />
                </mesh>
            </group>
            <Soldiers spots={soldiers} cloth="#7a6a44" helmet="brodie" />
            <Flag position={[-8, 0, -18]} kind="uk" height={12} size={1.06} />
            <BarrageBalloon position={[-90, 70, -120]} />
            <BarrageBalloon position={[20, 82, -150]} phase={1.5} />
            <BarrageBalloon position={[120, 64, -60]} phase={3} />
            <BarrageBalloon position={[-140, 76, 40]} phase={4.2} />
            <Warplane radius={beat === 'the-few' ? 48 : 94} height={beat === 'the-few' ? 32 : 61} speed={.23} phase={.9} color="#62624d" center={[5, -62]} />
            <Warplane radius={59} height={38} speed={.23} phase={1.1} color="#596156" center={[5, -62]} />
            <Woodland seed={44} spots={[[ -48, 0, 26], [-44, 0, 36], [-36, 0, 45], [-56, 0, 41], [47, 0, 39], [53, 0, 30], [56, 0, 47], [43, 0, 35]]} />
        </group>
    );
}

// ─── The Czechoslovak border forts, September 1938 ──────────────────────────
export function Sudeten1938() {
    const beat = useExperience(state => state.beatId);
    const lost = beat === 'czech-falls';
    const coup = beat === 'hitler-falls';
    const terrain = useMemo(() => groundNoise('#838568', [46, 40], 239), []);
    const forests = useMemo<Vec3[]>(() => {
        const random = mulberry32(219);
        return Array.from({ length: 130 }, (_, i) => {
            const x = (i % 2 ? -1 : 1) * (71 + 65 * random());
            const z = i % 3 ? -112 + random() * 74 : 45 + random() * 66;
            return [x, Math.max(0, Math.hypot(x, z) - 144) * .066, z];
        });
    }, []);
    const wire = useMemo<Detail[]>(() => {
        const parts: Detail[] = [];
        for (let i = -14; i < 14; i++) {
            const x = i * 7.9 + Math.sin(i * 1.4) * 1.2;
            if (Math.abs(x - 6) < 8) continue;
            parts.push([[x, .78, 22.3 + Math.sin(i * .83)], [.095, 1.56, .12], '#514d3f', i * .35]);
        }
        for (const y of [.49, 1.02]) for (const side of [-1, 1]) {
            parts.push([[side * 59, y, 22.36], [100, .072, .087], '#5c5649']);
        }
        return parts;
    }, []);
    const hogs = useMemo<[number, number][]>(() => {
        const out: [number, number][] = [];
        for (let x = -110; x <= 110; x += 7) if (Math.abs(x - 6) > 8) out.push([x, 28 + Math.sin(x) * 3], [x + 3.5, 34 + Math.cos(x * .18) * 2]);
        return out;
    }, []);
    return (
        <group>
            <WeatherSky top="#4f6777" haze="#9eaa98" warm="#d8b28a" />
            <mesh position={[0, .062, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[266, 250]} /><meshStandardMaterial map={terrain} roughness={.98} />
            </mesh>
            <Woodland spots={forests} />
            {coup && <group position={[-30, .1, -92]}><PlanningRoom dark /><Dispatch position={[0, 0, 5.6]} cabinet sealed /></group>}
            {lost && <>
                <Plume position={[0, 2, 71]} height={34} />
                <TankProp position={[9.5, 0, 64]} rotation={.9} helmet="adrian" color="#62704e" wrecked />
                <Soldiers spots={[[10, 77, .5], [15, 79, .48], [19, 85, .6], [24, 89, .7]]} cloth="#74805c" helmet="adrian" />
            </>}
            {/* the Czechoslovak line (+z, where the player deploys): forts, wire and hedgehogs */}
            {[-80, -40, 0, 40, 80].map((x, i) => (
                <Bunker key={x} position={[x, 0, 70 + (i % 2) * 6]} rotation={Math.PI - Math.sin(i) * .27} size={i === 2 ? 1.82 : 1.4} damaged={lost && i > 0 && i < 4} />
            ))}
            <Hedgehogs spots={hogs} />
            <DetailMesh parts={wire} />
            <Sandbags from={[-28, 64]} to={[-9, 66]} rows={3} />
            <Sandbags from={[9, 66]} to={[30, 62]} rows={3} />
            <TankProp position={[-14, 0, 59]} rotation={Math.PI} helmet="adrian" color="#5d6440" />
            <TankProp position={[55, 0, 92]} rotation={Math.PI + 0.2} helmet="adrian" color="#5d6440" />
            <Flag position={[0, 0, 80]} kind="czechoslovakia" height={10} />
            <Flag position={[-36, 0, 84]} kind="czechoslovakia" height={8} />
            {/* the wooded border hills in autumn */}

            {/* Gravel and low masonry tie the village buildings together. */}
            <mesh position={[-42, .088, -113]} rotation={[-Math.PI / 2, 0, -.14]} receiveShadow>
                <planeGeometry args={[8, 55]} /><meshStandardMaterial color="#a79874" />
            </mesh>
            <Sandbags from={[-61, -111]} to={[-47, -111]} rows={2} />
            <Sandbags from={[-30, -108]} to={[-18, -109]} rows={2} />
            {/* a Sudeten village in the valley, on the German side */}
            <group position={[-40, 0, -120]}>
                {[[0, 0], [16, 4], [-14, 8], [6, -14], [-18, -12]].map(([x, z], i) => (
                    <group key={i} position={[x, 0, z]}>
                        <mesh castShadow receiveShadow position={[0, 3, 0]}>
                            <boxGeometry args={[7, 6, 9]} />
                            <meshStandardMaterial color="#e6dcc4" roughness={0.9} />
                        </mesh>
                        <WindowGrid width={5.9} rows={2} cols={3} y0={2.1} rowGap={2.4} z={4.53} />
                        <mesh castShadow position={[2.1, 8.25, -2.5]}><boxGeometry args={[.67, 2.28, .76]} /><meshStandardMaterial color="#857063" /></mesh>
                        <mesh castShadow geometry={gableGeometry(8, 4, 10)} position={[0, 6, 0]}>
                            <meshStandardMaterial color="#8c3a2a" roughness={0.9} />
                        </mesh>
                    </group>
                ))}
                <mesh castShadow position={[4, 10, 18]}>
                    <boxGeometry args={[4, 20, 4]} />
                    <meshStandardMaterial color="#e2d8c0" roughness={0.9} />
                </mesh>
                <mesh castShadow position={[4, 22, 18]}>
                    <coneGeometry args={[2.7, 7.2, 4]} />
                    <meshStandardMaterial color="#3d5a4a" roughness={0.6} />
                </mesh>
            </group>

        </group>
    );
}

// ─── Midway, 4 June 1942: the flight deck of a US carrier ───────────────────
/** SBD Dauntless dive bomber parked with wings out (static). */
function ParkedPlane({ position, rotation = 0, color = '#5d6f7d' }: { position: [number, number, number]; rotation?: number; color?: string }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <mesh castShadow position={[0, 1.4, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
                <cylinderGeometry args={[0.55, 0.25, 7.5, 10]} />
                <meshStandardMaterial color={color} roughness={0.55} />
            </mesh>
            <mesh castShadow position={[0, 1.1, 0.8]} scale={[1, 0.08, 0.3]}>
                <sphereGeometry args={[6.2, 14, 6]} />
                <meshStandardMaterial color={color} roughness={0.55} />
            </mesh>
            <mesh castShadow position={[0, 2.2, -3.2]}>
                <boxGeometry args={[0.1, 1.3, 1]} />
                <meshStandardMaterial color={color} roughness={0.55} />
            </mesh>
            <mesh position={[0, 1.7, -3.3]} scale={[1, 0.08, 0.3]}>
                <sphereGeometry args={[1.8, 10, 5]} />
                <meshStandardMaterial color={color} roughness={0.55} />
            </mesh>
            <mesh position={[0, 2.05, 0.4]} scale={[0.55, 0.45, 1.8]}>
                <sphereGeometry args={[0.6, 10, 8]} />
                <meshStandardMaterial color="#9fb6c4" roughness={0.1} metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.54, 3.48]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[.62, .56, .48, 15]} /><meshStandardMaterial color="#35434a" roughness={.7} />
            </mesh>
            {[0, -.52, .5].map(z => <mesh key={z} position={[0, 2.13, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.27, .029, 5, 14]} /><meshStandardMaterial color="#526670" /></mesh>)}
            {/* Fleet markings on the wings. */}
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 4, 1.48, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.7, 14]} />
                    <meshStandardMaterial color="#1f3264" />
                </mesh>
            ))}
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 1.2, 0.45, 1.2]}>
                    <cylinderGeometry args={[0.4, 0.4, 0.2, 10]} />
                    <meshStandardMaterial color="#1a1a1a" />
                </mesh>
            ))}
            <mesh position={[0, 1.6, 4]}>
                <boxGeometry args={[3, 0.2, 0.06]} />
                <meshStandardMaterial color="#1a1a1a" />
            </mesh>
        </group>
    );
}

export function Midway1942() {
    const beat = useExperience(state => state.beatId);
    const strike = beat === 'midway-victory';
    const withdraw = beat === 'midway-defeat';
    return (
        <group>
            <WeatherSky top="#4b7289" haze="#9bb3b4" warm="#d7c59c" />
            <Water color="#295568" y={.78} z={0} size={2400} />
            {strike ? (
                <>
                    <PacificCarrier position={[0, 0, 155]} rotation={-.29} burning />
                    <PacificCarrier position={[-125, 0, 214]} rotation={-.38} burning />
                    <PacificCarrier position={[151, 0, 240]} rotation={-.21} burning />
                    <Warplane radius={64} height={36} speed={.32} phase={1.7} color="#78858b" center={[8, 100]} />
                    <Warplane radius={80} height={47} speed={.34} phase={1.45} color="#647981" center={[0, 124]} />
                    <Warship position={[-67, 0, 98]} rotation={.1} length={39} />
                </>
            ) : (
                <>
                    <ShipMotion key={withdraw ? 'withdrawal' : 'deck'} position={[0, 0, 0]} rotation={withdraw ? -.42 : 0} speed={withdraw ? 3.9 : 0} travel={35} turn={withdraw ? -.57 : 0}>
                        <CarrierDeck />
                        <CarrierIsland position={[12.5, 8.45, 6]} />
                        <Flag position={[12.5, 24.7, 10]} kind="us-1917" height={4.8} size={1.12} />
                        {[[-6, -53, .1], [5, -42, -.1], [-6, -29, .17], [4, -18, 0], [-7, 26, -.31]].map(([x, z, turn], i) => (
                            <ParkedPlane key={i} position={[x, 8.48, z]} rotation={turn} />
                        ))}
                        <Wake position={[0, 1.85, 92]} length={135} width={62} />
                    </ShipMotion>
                    <Warship position={[49, 0, -7]} rotation={Math.PI - .16} length={57} />
                    <Warship position={[-52, 0, 37]} rotation={Math.PI - .24} length={67} />
                    <PacificCarrier position={[132, 0, 222]} rotation={.26} />
                    <PacificCarrier position={[219, 0, 303]} rotation={.23} />
                    <Warplane radius={57} height={31} speed={.24} phase={1.35} color="#667d8a" center={[0, -15]} />
                </>
            )}
        </group>
    );
}

// ─── El Alamein, October 1942 ───────────────────────────────────────────────
function Dunes({ count, inner, outer }: { count: number; inner: number; outer: number }) {
    const dunes = useMemo(() => {
        const rand = mulberry32(9);
        return Array.from({ length: count }, () => {
            const a = rand() * Math.PI * 2;
            const r = inner + rand() * (outer - inner);
            return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 6 + rand() * 14, h: 0.18 + rand() * 0.2, rot: rand() * 3 };
        });
    }, [count, inner, outer]);
    return (
        <group>
            {dunes.map((d, i) => (
                <mesh key={i} position={[d.x, 0, d.z]} rotation={[0, d.rot, 0]} scale={[d.s * 1.6, d.s * d.h, d.s]} receiveShadow castShadow>
                    <sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color={i % 2 ? '#bfa77b' : '#c5a978'} roughness={1} />
                </mesh>
            ))}
        </group>
    );
}

export function ElAlamein() {
    const beat = useExperience(state => state.beatId);
    const night = beat === 'alamein-battle';
    const lost = beat === 'alamein-lost';
    const won = beat === 'alamein-won';
    const markers = useMemo<Detail[]>(() => {
        const parts: Detail[] = [];
        for (let i = -12; i <= 12; i++) {
            for (const lane of [-29, -42]) {
                if (won && Math.abs(i) <= 1) continue;
                const x = i * 8.8 + Math.sin(i * 4) * 2.2;
                const z = lane + Math.sin(i * 2) * 2.3;
                parts.push([[x, 1.06, z], [.12, 2.1, .14], '#635349', .14]);
                parts.push([[x + .36, 1.73, z], [.8, .4, .1], i % 3 ? '#cc9460' : '#e4c28a', .14]);
            }
        }
        return parts;
    }, [won]);
    return (
        <group>
            <WeatherSky top={night ? '#1d263e' : '#5c788b'} haze={night ? '#534b58' : '#c3ac82'} warm={night ? '#956448' : '#e0b17d'} />
            <DesertGround night={night} />
            {!night && <Dunes count={36} inner={105} outer={275} />}
            <ImpactScars seed={211} />
            <DetailMesh parts={markers} shadows />
            {(beat === 'alamein-intro' || won) && <Portrait officer="montgomery" position={[0, 0, 73]} facing={.22} gesture={won ? 'rest' : 'papers'} />}
            {(beat === 'alamein-intro' || lost) && <Portrait officer="rommel" position={[10, 0, -63]} facing={Math.PI - .22} gesture="papers" />}
            {won && <Flag position={[7, 0, -41]} kind="uk" height={11} />}
            {lost && <>
                <TankProp position={[11, 0, -24]} rotation={.42} helmet="brodie" color="#ad945e" wrecked />
                <TankProp position={[-6, 0, -23]} rotation={-.4} helmet="brodie" color="#ad945e" wrecked />
            </>}
            <Plume position={[-30, 2, -8]} height={night ? 19 : 29} color={night ? '#393338' : '#51433b'} />
            <Plume position={[48, 1.4, 14]} height={16} color="#55443c" />
            {night && <>
                <pointLight position={[-30, 3, -8]} intensity={350} color="#ed914f" distance={35} />
                <pointLight position={[48, 3, 14]} intensity={470} color="#e4874e" distance={38} />
            </>}
            {/* the British line (+z) with its Shermans and Grants, and the guns */}
            <Sandbags from={[-50, 64]} to={[-20, 64]} />
            <Sandbags from={[20, 66]} to={[50, 66]} />
            <TankProp position={[-70, 0, 80]} rotation={Math.PI} helmet="brodie" color={SAND} />
            <TankProp position={[70, 0, 84]} rotation={Math.PI - 0.15} helmet="brodie" color={SAND} />
            <Flag position={[-10, 0, 74]} kind="uk" height={9} />
            {/* knocked-out vehicles from the summer fighting */}
            <TankProp position={[-30, 0, -8]} rotation={0.8} helmet="stahlhelm" wrecked />
            <TankProp position={[48, 0, 14]} rotation={-2.2} helmet="brodie" color={SAND} wrecked />
            {/* the coast railway and its little halt, with the sea beyond */}
            <group position={[0, .3, -138]}>
                <mesh position={[0, 0.2, 0]}>
                    <boxGeometry args={[600, 0.4, 3]} />
                    <meshStandardMaterial color="#6a5a48" roughness={1} />
                </mesh>
                {[-0.7, 0.7].map((d) => (
                    <mesh key={d} position={[0, 0.5, d]}>
                        <boxGeometry args={[600, 0.15, 0.12]} />
                        <meshStandardMaterial color="#6a6d70" metalness={0.7} roughness={0.4} />
                    </mesh>
                ))}
                <mesh castShadow position={[30, 3, -8]}>
                    <boxGeometry args={[14, 6, 7]} />
                    <meshStandardMaterial color="#efe8d6" roughness={0.9} />
                </mesh>
                <mesh castShadow position={[30, 3.65, -3.3]}><boxGeometry args={[19, .31, 5.02]} /><meshStandardMaterial color="#7a6551" /></mesh>
                <group position={[30, 0, 0]}><WindowGrid width={11} rows={1} cols={3} y0={3.3} rowGap={2} z={-4.45} /></group>
                {[-8, -2, 4, 8].map(x => <mesh key={x} position={[30 + x, 1.8, -.98]}><boxGeometry args={[.2, 3.52, .23]} /><meshStandardMaterial color="#695749" /></mesh>)}
                <mesh position={[30, 6.2, -8]}>
                    <boxGeometry args={[15, 0.5, 8]} />
                    <meshStandardMaterial color="#b9a888" roughness={0.9} />
                </mesh>
                {Array.from({ length: 14 }, (_, i) => (
                    <mesh key={i} position={[-260 + i * 40, 4, 6]}>
                        <cylinderGeometry args={[0.12, 0.15, 8, 5]} />
                        <meshStandardMaterial color="#5a4a36" />
                    </mesh>
                ))}
            </group>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.5, -420]}>
                <planeGeometry args={[1400, 300]} />
                <meshStandardMaterial color="#3f7a8c" roughness={0.2} metalness={0.3} />
            </mesh>
            <Warplane radius={72} height={night ? 47 : 55} speed={.2} phase={1.4} color="#857b65" center={[8, -67]} />
            {!night && <Warplane radius={92} height={58} speed={.2} phase={1.65} color="#a08d65" center={[8, -67]} />}

        </group>
    );
}

// ─── Southwick House, 4–5 June 1944: Eisenhower's headquarters ──────────────
function SouthwickHouse({ position }: { position: [number, number, number] }) {
    const roof = useMemo(() => gableGeometry(44, 4, 18), []);
    const trim = useMemo<Detail[]>(() => {
        const parts: Detail[] = [];
        for (const y of [1.1, 6.75, 10.7, 13.95]) parts.push([[0, y, 8.13], [42.8, .34, .48], '#cec8b7']);
        for (const x of [-18, -14, -10, 10, 14, 18]) {
            for (const y of [3.55, 8.48, 11.8]) {
                parts.push([[x, y, 8.19], [2.05, 2.73, .21], '#c9c3b3']);
                parts.push([[x, y, 8.33], [1.66, 2.36, .19], y < 9 && Math.abs(x) !== 18 ? '#c7a16d' : '#3f5062']);
                parts.push([[x, y, 8.45], [.115, 2.38, .14], '#bab2a2']);
                parts.push([[x, y, 8.45], [1.72, .14, .14], '#bab2a2']);
                parts.push([[x, y - 1.23, 8.47], [2.01, .18, .43], '#a29d90']);
            }
        }
        parts.push([[0, .14, 17.05], [14.5, .29, 3.3], '#8a887e']);
        parts.push([[0, .33, 16.69], [14, .34, 2.75], '#9a9788']);
        parts.push([[0, .55, 16.27], [13.6, .37, 2.3], '#b1a999']);
        parts.push([[0, 3.1, 15.11], [4.9, 5.7, .45], '#8b8170']);
        parts.push([[0, 2.93, 15.41], [3.68, 5.25, .16], '#383833']);
        parts.push([[0, 5.21, 15.54], [3.26, .67, .12], '#be9a68']);
        parts.push([[0, 3.12, 15.54], [.13, 4.99, .12], '#82725a']);
        return parts;
    }, []);
    return (
        <group position={position}>
            <mesh castShadow receiveShadow position={[0, 7, 0]}>
                <boxGeometry args={[42, 14, 16]} />
                <meshStandardMaterial color="#efece2" roughness={0.85} />
            </mesh>
            <mesh castShadow geometry={roof} position={[0, 14, 0]}>
                <meshStandardMaterial color="#4f5459" roughness={0.8} />
            </mesh>
            {/* curved central bow with its colonnade */}
            <mesh castShadow position={[0, 7, 8]}>
                <cylinderGeometry args={[7, 7, 14, 24, 1, false, -Math.PI / 2, Math.PI]} />
                <meshStandardMaterial color="#efece2" roughness={0.85} />
            </mesh>
            {Array.from({ length: 7 }, (_, i) => {
                const a = -Math.PI / 2 + (i / 6) * Math.PI;
                return (
                    <mesh key={i} castShadow position={[Math.sin(a) * 9, 3.2, 8 + Math.cos(a) * 9]}>
                        <cylinderGeometry args={[0.4, 0.45, 6.4, 10]} />
                        <meshStandardMaterial color="#f6f3ea" roughness={0.7} />
                    </mesh>
                );
            })}
            <mesh castShadow position={[0, 6.6, 8]}>
                <cylinderGeometry args={[9.6, 9.6, 0.6, 24, 1, false, -Math.PI / 2, Math.PI]} />
                <meshStandardMaterial color="#e6e2d6" roughness={0.8} />
            </mesh>
            <DetailMesh parts={trim} shadows />
            <pointLight position={[3, 4, 17]} color="#ffcf8e" intensity={23} distance={19} />
        </group>
    );
}

const JEEP_TRIM: Detail[] = [
    [[0, 1.22, 1.97], [1.62, .56, .12], '#333b31'],
    [[0, .86, 2.03], [1.88, .14, .2], '#3b4538'],
    [[-.61, 1.34, 2.05], [.3, .28, .16], '#c7b998'],
    [[.61, 1.34, 2.05], [.3, .28, .16], '#c7b998'],
    [[0, 1.98, .71], [1.4, .08, .09], '#535a4d'],
    [[-.71, 1.7, .71], [.083, .57, .11], '#535a4d'],
    [[.71, 1.7, .71], [.083, .57, .11], '#535a4d'],
    ...[-.38, -.25, -.12, 0, .12, .25, .38].map(x => [[x, 1.22, 2.057], [.057, .35, .08], '#777865'] satisfies Detail),
];

/** A US jeep. */
export function Jeep({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
    return (
        <group position={position} rotation={[0, rotation, 0]}>
            <mesh castShadow position={[0, 1, 0]}>
                <boxGeometry args={[1.6, 0.7, 3.4]} />
                <meshStandardMaterial color="#4e5634" roughness={0.8} />
            </mesh>
            <mesh castShadow position={[0, 1.1, 1.4]}>
                <boxGeometry args={[1.5, 0.5, 1]} />
                <meshStandardMaterial color="#4e5634" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.7, 0.75]} rotation={[-0.2, 0, 0]}>
                <boxGeometry args={[1.5, 0.6, 0.05]} />
                <meshStandardMaterial color="#9fb6c4" transparent opacity={0.5} />
            </mesh>
            <mesh position={[0, 1.36, 1.15]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.3, 5]} />
                <meshStandardMaterial color="#e8e4d6" />
            </mesh>
            <DetailMesh parts={JEEP_TRIM} />
            {[[-0.8, 1.1], [0.8, 1.1], [-0.8, -1.1], [0.8, -1.1]].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x, 0.42, z]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.42, 0.42, 0.3, 12]} />
                    <meshStandardMaterial color="#151515" />
                </mesh>
            ))}
        </group>
    );
}

export function Southwick1944() {
    const beat = useExperience(state => state.beatId);
    const reduced = beat.endsWith('-b');
    const storm = beat.startsWith('storm');
    const briefing = beat.startsWith('dday-choice');
    const yard = useMemo(() => groundNoise('#5b5e56', [9, 7], 71), []);
    const fleet: [number, number][] = reduced
        ? [[-16, 232], [-64, 264], [70, 295]]
        : [[-16, 232], [-64, 264], [70, 264], [3, 300], [113, 305], [-104, 315]];
    if (briefing) return (
        <group>
            <PlanningRoom dark naval subdued={reduced} />
            <Portrait officer="eisenhower" position={[.9, 0, -3.75]} facing={.22} gesture="papers" />
            <Soldiers spots={[[-7.2, -4.8, .69], [6.9, -7, -.61]]} cloth="#525647" helmet="m1" />
        </group>
    );
    return (
        <group>
            <WeatherSky top="#26384d" haze="#647783" warm="#8f8990" />
            {!storm && <>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .07, 0]} receiveShadow>
                    <planeGeometry args={[78, 52]} />
                    <meshStandardMaterial map={yard} color="#83909a" roughness={.52} />
                </mesh>
                <SouthwickHouse position={[0, 0, -34]} />
            <WeatherPost reduced={reduced}/>
                <Jeep position={[-14, 0, -6]} rotation={.4} />
                <Jeep position={[16, 0, -8]} rotation={-.6} />
                <Soldiers spots={[[-22, -16, .2], [20, -18, -.65], [-8, -2, 1.13]]} cloth="#626950" helmet="m1" />
                <Flag position={[-25, 0, -20]} kind="us-1917" height={12} size={1.1} />
                <Flag position={[25, 0, -20]} kind="uk" height={12} size={1.1} />
                <Portrait officer="eisenhower" position={[1, 0, -12]} facing={.34} gesture="papers" />
                <Trees count={45} innerRadius={52} outerRadius={143} seed={71} />
                <Rain center={[0, 0, -7]} />
                <pointLight position={[-4, 4, -15]} color="#ffc288" intensity={24} distance={18} />
            </>}
            <Water z={830} y={28} size={1850} depth={1310} color="#293c4a" rough />
            {fleet.map(([x, z], i) => <Warship key={x} position={[x, 27.4, z]} rotation={Math.PI * .48 + i * .035} length={58 + i % 3 * 14} storm />)}
            {storm && <>
                <Rain center={[0, 27, 223]} span={160} />
                <Rain center={[3, 27, 298]} span={126} />
                <BarrageBalloon position={[-55, 61, 250]} />
                <BarrageBalloon position={[78, 66, 292]} phase={2} />
            </>}
        </group>
    );
}

// ─── Omaha Beach, 6 June 1944 ───────────────────────────────────────────────
function LandingCraft({ position, retreat = false, rotation = 0, beached = false, crewed = false }: {
    position: Vec3; retreat?: boolean; rotation?: number; beached?: boolean; crewed?: boolean;
}) {
    const details = useMemo<Detail[]>(() => [
        [[0, 1.01, 0], [3.2, .32, 9.65], '#374445'],
        [[-1.59, 1.64, -.25], [.31, 1.28, 8.4], '#65736f'],
        [[1.59, 1.64, -.25], [.31, 1.28, 8.4], '#586661'],
        [[0, beached ? .67 : 1.62, beached ? -5.84 : -4.55], [3.21, .21, beached ? 3.74 : 2.4], '#737e77', 0, beached ? -.31 : 1.36],
        [[0, 1.67, 4.06], [3.23, 1.18, 1.6], '#556560'],
        [[1.04, 2.42, 3.47], [1.14, 1.21, 1.27], '#63716a'],
        [[1.04, 2.7, 2.81], [.86, .41, .15], '#21363b'],
        [[-1.59, 2.34, -.28], [.18, .11, 8.25], '#8b9387'],
        [[1.59, 2.34, -.28], [.18, .11, 8.25], '#8b9387'],
    ], [beached]);
    return (
        <ShipMotion position={position} rotation={rotation + (retreat ? Math.PI : 0)} speed={beached ? 0 : -3.65} travel={retreat ? 42 : 13}>
            <Hull length={10.3} width={3.78} height={1.03} color="#4e625f" />
            <DetailMesh parts={details} shadows />
            {crewed && <group position={[0, 1.11, 0]}>
                <Soldiers spots={[[-.63, -2.2, 2.83], [.55, -1.6, 2.75], [-.55, -.69, 3.08], [.61, .43, -2.9], [-.52, 1.39, 2.95]]}
                    scale={.88} cloth="#657056" helmet="m1" />
            </group>}
            {!beached && <Wake position={[0, 1.35, 4.1]} length={24} width={11} />}
        </ShipMotion>
    );
}

export function Normandy1944() {
    const beat = useExperience(state => state.beatId);
    const fighting = useExperience(state => state.phase === 'battle');
    const loss = beat === 'dday-fails';
    const won = beat === 'liberation';
    const reduced = beat.endsWith('-b');
    const delayed = beat.includes('delay');
    const defenses = Number(reduced) + Number(delayed);
    const reinforced = defenses > 0;
    const obstacles = useMemo<[number, number][]>(() => {
        const random = mulberry32(31);
        const count = 55 + defenses * 22;
        return Array.from({ length: count }, (_, i) => {
            const x = (random() - .5) * 256;
            const z = [13, 30, 48][i % (reinforced ? 3 : 2)] + (random() - .5) * 12 + Math.sin(x * .061) * 5;
            return [x, z] satisfies [number, number];
        }).filter(([x]) => Math.abs(x - 9) > 11 && Math.abs(x + 76) > 8);
    }, [defenses, reinforced]);
    const stakes = useMemo<Detail[]>(() => {
        const random = mulberry32(32);
        return Array.from({ length: 35 + defenses * 14 }, (_, i) => {
            const x = (random() - .5) * 252;
            const z = 49 + i % 3 * 7 + random() * 5;
            return [[x, 1.45, z], [.2, 3.55, .24], i % 2 ? '#564b3f' : '#6d6051', random(), -.65] satisfies Detail;
        }).filter(([[x]]) => Math.abs(x - 12) > 9);
    }, [defenses]);
    const trees = useMemo<Vec3[]>(() => {
        const random = mulberry32(91);
        return Array.from({ length: 106 }, (_, i) => {
            const x = (random() - .5) * 460;
            const z = -120 - random() * 100 - i % 4 * 8;
            return [x, coastHeight(x, z) - .3, z];
        });
    }, []);
    const craft: [number, number][] = reduced
        ? [[-21, 107], [22, 116], [-55, 127]]
        : [[-21, 104], [12, 123], [-51, 116], [44, 124], [76, 139], [-86, 144]];
    return (
        <group>
            <WeatherSky top={loss || delayed ? '#303d53' : '#566e7f'} haze={loss || delayed ? '#81858a' : '#aeb2a6'} warm={won ? '#dca66f' : '#bd9b80'} />
            <OmahaTerrain />
            <Water z={642} y={.9} size={2500} depth={1180} color={delayed ? '#203e58' : '#156276'} shore rough={delayed} />
            {fighting && <>
                {[-63,-32,-4,18,40,66].map((x,i) => <group key={x} position={[x,0,76 + 4*Math.sin(x*.035) + 2*Math.sin(x*.087)]} scale={1.6}>
                    <LandingCraft position={[0,0,1]} rotation={i % 2 ? .11 : -.16} beached crewed={i % 2 === 0}/>
                </group>)}
                <Warship position={[-122,0,146]} rotation={1.28} length={83} />
                <Warship position={[-73,0,177]} rotation={1.52} length={54} />
                <Plume position={[-46,.4,81]} height={34} width={1.3} />
                <Plume position={[-82,.5,154]} height={49} width={1.4} />
                <Warplane radius={49} height={24} speed={.46} phase={2.2} color="#414947" center={[-31,18]} />
            </>}
            {craft.map(([x, z], i) => <LandingCraft key={`${beat}-${x}`} position={[x, .25, z + (loss ? 8 : won ? -30 : 0)]} rotation={Math.sin(i) * .14} beached={won} retreat={loss} crewed={i === 0 || (i < 3 && beat.includes('landing'))} />)}
            <Warship position={[-111, 0, 233]} rotation={Math.PI / 2 + .25} length={100} />
            <Warship position={[100, 0, 279]} rotation={Math.PI / 2 + .1} length={74} />
            {!reduced && <Warship position={[0, 0, 355]} rotation={Math.PI / 2} length={104} />}
            <Hedgehogs spots={obstacles} />
            <DetailMesh parts={stakes} shadows />
            {[-94, -46, 4, 48, 92].map((x, i) => {
                const z = i === 2 ? -48 : -73 - (i % 2) * 8;
                return <Bunker key={x} position={[x, coastHeight(x, z) - .3, z]} rotation={i % 2 ? -.2 : .16} size={i === 2 ? 1.5 : 1.9} damaged={won && i < 3} />;
            })}
            {reinforced && <>
                <Bunker position={[-28, coastHeight(-28, -47), -47]} size={1.6} />
                <Bunker position={[29, coastHeight(29, -48), -48]} size={1.6} rotation={-.31} />
                <Sandbags from={[-27, -40]} to={[-10, -34]} rows={3} />
                <Sandbags from={[25, -38]} to={[44, -43]} rows={3} />
            </>}
            {defenses === 2 && <Bunker position={[9, coastHeight(9, -82) - .1, -82]} size={1.4} rotation={.24} />}
            {delayed && <>
                <TankProp position={[24, coastHeight(24, -51), -51]} helmet="stahlhelm" color="#5f655c" />
                <TankProp position={[-34, coastHeight(-34, -62), -62]} helmet="stahlhelm" color="#5f655c" />
            </>}
            <Woodland spots={trees} />
            <ImpactScars coast seed={441} />
            {!loss && <Flag position={[16, coastHeight(16, won ? -55 : 58), won ? -55 : 58]} kind="us-1917" height={won ? 12 : 8} size={1.15} />}
            {won && <Soldiers spots={[[8, -37, Math.PI], [11, -31, Math.PI], [14, -23, -2.8], [4, -28, 3.1]]} cloth="#68734e" />}
            {loss && <Soldiers spots={[[-19, 61, .18], [-14, 58, -.3], [-10, 65, .35], [-21, 65, .17]]} cloth="#68734e" />}
            {loss ? <>
                <Plume position={[-12, .5, 39]} height={30} width={1.2} />
                <Plume position={[42, .5, 49]} height={22} color="#5b5651" />
            </> : <>
                <Plume position={[-25, coastHeight(-25, -55), -55]} height={27} />
                <Plume position={[50, coastHeight(50, -72), -72]} height={43} color="#5c5955" />
            </>}
            <Warplane radius={79} height={won ? 35 : 57} speed={loss ? -.32 : .27} phase={loss ? .35 : 2.5} color="#53645d" center={[5, 30]} />
            {!loss && <Warplane radius={84} height={won ? 38 : 63} speed={.27} phase={2.75} color="#637064" center={[5, 30]} />}
        </group>
    );
}
