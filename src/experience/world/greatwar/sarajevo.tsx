import { Quay } from '../places/Quay';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import type { ClipName } from '../../people/clips';
import { Column } from '../../people/Column';
import { Crowd, type Member } from '../../people/Crowd';
import { mulberry32 } from '../parts';
import { Inscription } from '../places/Street';
import { Building } from '../Building';
import { buildHillside } from '../europe/houses';
import { Houses } from '../Houses';
import { Model } from '../Model';
import { Many, type Placed } from '../ww2/Many';
import { AXLES, buildCarWheel, buildPhaeton, buildStall, buildTram, TREAD } from './motors';
import { buildBunting, buildCorners, buildMosque, SARAJEVO_METRE, TOWN } from './sarajevoKit';
import { Batch, Grove, Surface, type Placement } from './scenery';
import { PeriodFigure } from './people';

const carLocation: Vec3 = [-14, 0.15, -17];
const stone = '#c8b89d';
const brass = '#c9aa67';

export function MotorWheel({ at, radius = 0.5, railway = false }: { at: Vec3; radius?: number; railway?: boolean }) {
    const spokes: Placement[] = Array.from({ length: 10 }, (_, i) => {
        const angle = i * Math.PI / 5;
        return { at: [0, Math.cos(angle) * radius * 0.53, Math.sin(angle) * radius * 0.53],
            size: [0.045, radius * 0.82, 0.031], rotation: [angle, 0, 0], color: railway ? '#514c45' : '#b48b58' };
    });
    return (
        <group position={at}>
            <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
                <torusGeometry args={[radius * 0.86, radius * (railway ? 0.13 : 0.16), 8, 23]} />
                <meshStandardMaterial color={railway ? '#403d38' : '#282926'} roughness={0.92} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[radius * 0.72, radius * 0.045, 5, 23]} />
                <meshStandardMaterial color={railway ? '#777166' : '#9c744c'} roughness={0.75} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[radius * 0.19, radius * 0.19, 0.19, 9]} />
                <meshStandardMaterial color={railway ? '#47463f' : brass} roughness={0.54} metalness={0.35} />
            </mesh>
            <Batch items={spokes} />
        </group>
    );
}

const CAR_WHEELS: Placed[] = [-1, 1].flatMap((side) => AXLES.map((z): Placed => ({ at: [side * TREAD, 0.52, z] })));

/** The Archduke's Gräf & Stift with the four people in it. `moving` drives it up the street, `incident` lets it roll back. */
export function Motorcar({ at, angle = 0, scale = 1, incident = false, moving = false }: { at: Vec3; angle?: number; scale?: number; incident?: boolean; moving?: boolean }) {
    const body = useRef<THREE.Group>(null);
    const clock = useRef(0);
    const wheels = useRef<THREE.Group>(null);
    useLayoutEffect(() => {
        clock.current = 0;
        body.current?.position.set(...at);
        body.current?.rotation.set(0, angle, 0);
        wheels.current?.children.forEach((wheel) => { wheel.rotation.x = 0; });
    }, [at, moving, incident, angle]);
    useFrame((_, delta) => {
        if ((!moving && !incident) || !body.current) return;
        clock.current += Math.min(delta, 0.25);
        const t = clock.current;
        const progress = Math.min(1, t / 8);
        const distance = moving ? 40 * progress * progress * (3 - 2 * progress) : -0.85 * (1 - Math.exp(-Math.max(0, t - 0.6) * 2));
        body.current.position.set(at[0] + Math.sin(angle) * distance, at[1] + Math.sin(t * 9) * (moving ? 0.03 : 0.01), at[2] + Math.cos(angle) * distance);
        body.current.rotation.z = Math.sin(t * 6) * 0.012 * (1 - progress);
        wheels.current?.children.forEach((wheel) => { wheel.rotation.x = distance / (0.52 * scale); });
    });
    return (
        <group ref={body} position={at} rotation={[0, angle, 0]} scale={scale}>
            <Model build={buildPhaeton} roughness={0.42} metalness={0.3} />
            <mesh position={[0, 1.69, 0.96]}>
                <planeGeometry args={[1.5, 0.56]} />
                <meshStandardMaterial color="#dbe9e6" transparent opacity={0.16} roughness={0.05} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <group ref={wheels}>{CAR_WHEELS.map(({ at: spot }, i) => <group key={i} position={spot}><Model build={buildCarWheel} roughness={0.6} metalness={0.12} /></group>)}</group>
            <PeriodFigure at={[0.36, 0.9, 0.02]} wardrobe="driver" coat="#5c6458" scale={0.92} />
            <PeriodFigure at={[-0.38, 0.9, 0.02]} wardrobe="officer" coat="#8fa0ad" scale={0.92} pose="seated" />
            <PeriodFigure at={[-0.38, 0.94, -1.42]} wardrobe="archduke" pose={incident ? 'recoil' : 'lean'} scale={0.95} />
            <PeriodFigure at={[0.4, 0.94, -1.42]} wardrobe="sophie" pose={incident ? 'recoil' : 'seated'} scale={0.88} />
            <Flag position={[0.62, 1.1, 2.3]} kind="habsburg" height={0.8} size={0.17} />
        </group>
    );
}

function LatinBridge() {
    const arches = useMemo(() => {
        const shape = new THREE.Shape();
        shape.moveTo(-13.6, -0.24);
        for (const [center, radius] of [[-9.8, 2.4], [-3.65, 2.85], [3.1, 2.97], [9.65, 2.19]]) {
            shape.lineTo(center - radius, -0.24);
            shape.lineTo(center - radius, 0.65);
            for (let step = 12; step >= 0; step--) {
                const angle = Math.PI * step / 12;
                shape.lineTo(center + Math.cos(angle) * radius, 0.65 + Math.sin(angle) * radius);
            }
            shape.lineTo(center + radius, -0.24);
        }
        shape.lineTo(13.6, -0.24);
        shape.lineTo(13.6, 4.05);
        shape.lineTo(0, 4.72);
        shape.lineTo(-13.6, 4.05);
        shape.closePath();
        const geometry = new THREE.ExtrudeGeometry(shape, { depth: 5.2, bevelEnabled: false });
        geometry.translate(0, 0, -2.6);
        return geometry;
    }, []);
    const details: Placement[] = [];
    for (const side of [-1, 1]) {
        for (let index = 0; index < 19; index++) {
            const x = -13.05 + index * 1.45;
            const y = 4.68 - Math.abs(x) * 0.049;
            details.push(
                { at: [x, y, side * 2.32], size: [1.41, 0.72, 0.34], color: index % 4 ? stone : '#b5a48a' },
                { at: [x, y + 0.35, side * 2.32], size: [1.45, 0.14, 0.45], color: '#ded0af' },
            );
        }
        for (const [center, radius] of [[-9.8, 2.4], [-3.65, 2.85], [3.1, 2.97], [9.65, 2.19]]) {
            for (let step = 0; step <= 10; step++) {
                const angle = Math.PI * step / 10;
                details.push({ at: [center + Math.cos(angle) * (radius + 0.23), 0.65 + Math.sin(angle) * (radius + 0.23), side * 2.63],
                    size: [0.53, 0.38 + radius * 0.10, 0.18], rotation: [0, 0, angle], color: step % 3 ? '#bfab92' : '#d4c2a3' });
            }
        }
    }
    return (
        <group position={[-14, -1.4, -42]} rotation={[0, Math.PI / 2, 0]}>
            <mesh geometry={arches} castShadow receiveShadow><meshStandardMaterial color="#a19279" roughness={1} /></mesh>
            <Batch items={details} shadow />
        </group>
    );
}

function Miljacka() {
    const water = useRef<THREE.ShaderMaterial>(null);
    useFrame(({ clock }) => { if (water.current) water.current.uniforms.time.value = clock.elapsedTime; });
    return (
        <mesh position={[0, 0.045, -42]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[360, 21]} />
            <shaderMaterial ref={water} uniforms={{ time: { value: 0 } }}
                vertexShader={`
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`}
                fragmentShader={`
uniform float time;
varying vec2 vUv;
void main() {
    float current = sin(vUv.x * 870.0 + sin(vUv.y * 40.0 - time * 0.8) * 3.0 - time * 1.1);
    float ripple = pow(max(0.0, sin(vUv.y * 155.0 + current * 0.45 - time * 0.55)), 10.0);
    float depth = smoothstep(0.02, 0.22, min(vUv.y, 1.0 - vUv.y));
    vec3 shallow = vec3(0.24, 0.33, 0.27);
    vec3 deep = vec3(0.17, 0.33, 0.36);
    gl_FragColor = vec4(mix(shallow, deep, depth) + ripple * (0.022 + 0.045 * depth), 1.0);
    #include <colorspace_fragment>
}`} />
        </mesh>
    );
}

/** Bystanders who move when the car does. The first two are the student with the pistol and the man beside him. */
const crowd: { at: Vec3; coat: string; facing: number; scale: number; kind: string }[] = [
    { at: [-20.8, 0.1, -17.2], coat: '#4b5054', facing: 0.9, scale: 1.24, kind: 'cap-man' },
    { at: [-20, 0.1, -20], coat: '#8d7f6c', facing: 1.1, scale: 1.3, kind: 'victorian-man-2' },
    { at: [-9.1, 0.1, -17.9], coat: '#c9bda4', facing: -1.2, scale: 1.29, kind: 'fez-man' },
    { at: [-7.6, 0.1, -20.2], coat: '#d9b7ac', facing: -1.15, scale: 1.22, kind: 'victorian-woman-3' },
    { at: [-7.5, 0.1, -14.9], coat: '#5a5f6b', facing: -1.1, scale: 1.3, kind: 'fez-elder' },
    { at: [-4.6, 0.1, -19.9], coat: '#e6ddca', facing: -1.3, scale: 1.24, kind: 'victorian-woman-3' },
    { at: [-23.4, 0.1, -20.6], coat: '#8d9db0', facing: 1.1, scale: 1.28, kind: 'officer-1914' },
    { at: [-29.4, 0.1, -18.2], coat: '#7a4a3a', facing: 1.1, scale: 1.3, kind: 'fez-man' },
    { at: [-38, 0.1, -19.3], coat: '#6e6a78', facing: 1.1, scale: 1.24, kind: 'headscarf-woman' },
    { at: [4.1, 0.1, -18.4], coat: '#6b6558', facing: -1.1, scale: 1.26, kind: 'elder-coat' },
    { at: [-5.9, 0.1, -17.4], coat: '#a9544c', facing: -1.5, scale: 1.24, kind: 'boy' },
];

const M = SARAJEVO_METRE * 1.06;
const LINEN = ['#efe6d4', '#dfd3bd', '#e8cfc4', '#cfd8dc', '#d9b7ac', '#c8cfb8', '#e9d9a8'], CLOTH = ['#7c6d5c', '#6a7078', '#8b8172', '#5d6660', '#7a5f52', '#9a8a6c', '#585c6a'];
/** What people wore on a hot Sunday: straw hats and linen, fezzes and waistcoats, veils, sailor suits. */
const SUNDAY = ['victorian-woman-3', 'fez-man', 'victorian-man-2', 'victorian-woman-3', 'fez-elder', 'boy', 'suit-hat', 'headscarf-woman', 'fez-man', 'victorian-woman-2', 'girl', 'cap-man', 'elder-coat', 'victorian-woman'];
const CHEER: ClipName[] = ['look', 'cheer', 'wait', 'talk', 'clap', 'listen', 'cheer', 'talk2', 'look', 'clap'];
function person(kind: string, position: Vec3, facing: number, n: number, clip: ClipName, rand: () => number): Member {
    const pale = /woman|girl/.test(kind) && kind !== 'headscarf-woman';
    return { kind, position, facing, clip, phase: rand() * 9, size: /boy|girl/.test(kind) ? undefined : 0.95 + rand() * 0.09, tint: (pale ? LINEN : CLOTH)[Math.floor(rand() * 7 + n) % 7] };
}

/** Two lines of townspeople along the quay and both pavements of the street, held back by soldiers. */
function onlookers(): Member[] {
    const rand = mulberry32(628), out: Member[] = [];
    let n = 0;
    const line = (x0: number, z0: number, x1: number, z1: number, count: number, facing: number, depth = 1) => {
        for (let i = 0; i < count; i++) for (let row = 0; row < depth; row++) {
            if (rand() < 0.14) continue;
            const t = (i + 0.2 + rand() * 0.6) / count, back = row * 1.25 + rand() * 0.35;
            out.push(person(SUNDAY[n % SUNDAY.length], [x0 + (x1 - x0) * t - Math.sin(facing) * back, 0.16, z0 + (z1 - z0) * t - Math.cos(facing) * back], facing + (rand() - 0.5) * 0.6, n++, CHEER[Math.floor(rand() * 10)], rand));
        }
    };
    line(-62, -18.9, -40, -18.9, 13, Math.PI, 2); line(8, -18.9, 58, -18.9, 26, Math.PI, 2);
    line(-64, -28.4, -23, -28.4, 17, 0, 1); line(14, -28.4, 60, -28.4, 20, 0, 1);
    line(-19.1, -9, -19.1, 60, 30, Math.PI / 2, 1); line(-9, -7, -9, 60, 30, -Math.PI / 2, 1);
    for (let i = 0; i < 9; i++) if (Math.abs(i * 13 - 50) < 40) out.push({ kind: 'soldier-1914', position: [-62 + i * 14.5, 0.07, i % 2 ? -26.6 : -19.6], facing: i % 2 ? Math.PI : 0, clip: 'wait', phase: i * 1.7, tint: '#8d9db0' });
    for (let i = 0; i < 6; i++) out.push({ kind: 'soldier-1914', position: [i % 2 ? -18.5 : -9.7, 0.1, 0 + i * 9], facing: i % 2 ? Math.PI / 2 : -Math.PI / 2, clip: 'breathe', phase: i * 2.1, tint: '#8d9db0' });
    // the bridge, and sellers behind their stands
    for (let i = 0; i < 7; i++) out.push(person(SUNDAY[(i * 3 + 1) % SUNDAY.length], [-15.2 + (i % 2) * 2.4, 3.05 - Math.abs(i * 3.1 - 9) * 0.04, -51 + i * 3.1], (i % 2 ? 0.2 : -0.3), i, CHEER[i % 10], rand));
    STANDS.forEach(({ at: [x, , z], turn = 0 }, i) => {
        out.push({ kind: ['fez-elder', 'headscarf-woman', 'fez-man'][i % 3], position: [x - Math.sin(turn) * 1.3, 0.16, z - Math.cos(turn) * 1.3], facing: turn, clip: 'talk', phase: i * 2, tint: CLOTH[i + 1] });
        out.push(person(SUNDAY[(i * 4 + 3) % SUNDAY.length], [x + Math.sin(turn) * 1.9 + 0.5, 0.16, z + Math.cos(turn) * 1.9], turn + Math.PI, i, 'present', rand));
    });
    return out;
}
const STANDS: Placed[] = [{ at: [11.6, 0.14, -15.6], turn: Math.PI, size: 1.35 }, { at: [-42.5, 0.14, -15.6], turn: Math.PI, size: 1.35 }, { at: [-46.6, 0.14, -15.8], turn: Math.PI + 0.1, size: 1.35 }];
const standA = () => buildStall(1), standB = () => buildStall(2);
const TREES: Vec3[] = [[-68, 0, -29], [-76, 0, -25], [37, 0, -28.6], [51, 0, -28.6], [65, 0, -28.6], [-52, 0, -28.6], [-39, 0, -28.6], [-38, 0, 86], [10, 0, 84], [-32, 0, 95], [4, 0, 97], [18, 0, 91], [-46, 0, 78], [-60, 0, 14], [26, 0, 14]];

/** The tram comes along the quay from the east and has to wait: the street is full. */
function Tram({ still }: { still: boolean }) {
    const car = useRef<THREE.Group>(null), clock = useRef(0);
    useFrame((_, delta) => {
        if (!car.current) return;
        clock.current += Math.min(delta, 0.1);
        const t = still ? 1 : Math.min(1, clock.current / 9);
        car.current.position.x = 30 + 46 * (1 - t) ** 2;
    });
    return <group ref={car} position={[30, 0.07, -22.3]} rotation={[0, -Math.PI / 2, 0]} scale={1.4}><Model build={buildTram} roughness={0.5} metalness={0.12} /></group>;
}

/** Everyone who only watches. They are one crowd, drawn together. */
function Townspeople({ quiet }: { quiet: boolean }) {
    const people = useMemo(onlookers, []);
    const near = useMemo(() => quiet ? people.filter(({ position: [x, , z] }) => Math.abs(x + 24) > 5.5 || z > -12) : people, [people, quiet]);
    return <Crowd members={near} metre={M} detail={20} />;
}

function StreetWitness({ person, index, incident, escape }: { person: typeof crowd[number]; index: number; incident: boolean; escape: boolean }) {
    const marker = useRef<THREE.Group>(null);
    const clock = useRef(0);
    useLayoutEffect(() => { clock.current = 0; }, [incident, escape]);
    useFrame((_, delta) => {
        if (!marker.current) return;
        clock.current += Math.min(delta, 0.08);
        const t = Math.max(0, clock.current - 0.5 - index * 0.04);
        const side = person.at[0] < -14 ? -1 : 1;
        const move = incident ? (index < 2 ? -side * 1.35 : side * 1.45) : escape ? side * 1.1 : 0;
        const offset = (1 - Math.exp(-t * 2.1)) * move;
        marker.current.position.x = person.at[0] + offset;
        marker.current.position.y = person.at[1] + Math.abs(Math.sin(t * 9)) * 0.14 * Math.exp(-t) * Math.abs(move);
        marker.current.rotation.y = (incident && index > 1 ? side * 0.45 : 0) * (1 - Math.exp(-t * 2));
    });
    return (
        <group ref={marker} position={person.at}>
            <PeriodFigure at={[0, 0, 0]} facing={person.facing} scale={person.scale} coat={person.coat} kind={person.kind}
                pose={incident ? index < 2 ? 'reach' : index < 6 ? 'recoil' : 'stand' : index === 1 ? 'lean' : 'stand'} />
        </group>
    );
}

/** The old town climbs both sides of the street from the bridge. */
const HILLSIDE = buildHillside((x, z) => Math.abs(x + 14) < 24 && z < 110);

/** She stands before the delicatessen with a parcel while the column goes by. */
const MOTHER: Member[] = [{ kind: 'headscarf-woman', position: [-21.8, .1, -20.9], facing: Math.PI, clip: 'carry', phase: 1, tint: '#5d4d47' }];

export function SarajevoStreet({visiting=false}:{visiting?:boolean}) {
    const beat = useExperience((s) => s.beatId);
    const narration = useExperience((s) => s.narrationIndex);
    const incident = beat === 'shots';
    const escape = beat === 'escape';
    const leaving = beat === 'manoeuvres';
    const stonework = useMemo(() => {
        const random = mulberry32(114);
        const pavers: Placement[] = [];
        for (let index = -50; index < 51; index++) {
            const x = index * 2.22;
            for (const z of [-31.65, -52.4]) {
                pavers.push(
                    { at: [x, 0.022, z], size: [2.17, 1.52, 0.81], color: ['#a9a294', '#b0a99a', '#bcb4a4'][Math.floor(random() * 3)] },
                    { at: [x, 0.83, z], size: [2.19, 0.18, 0.97], color: '#cfc7b6' },
                );
            }
            pavers.push({ at: [x, 0.12, -24.75], size: [2.18, 0.24, 0.36], color: '#c4bcac' });
        }
        for (let z = -18; z < 73; z += 1.3) for (const x of [-18.78, -9.26]) {
            pavers.push({ at: [x, 0.14, z], size: [0.35, 0.23, 1.26], color: '#cbc3b2' });
        }
        return pavers;
    }, []);
    return (
        <group>
            <Surface at={[0, 0.06, -24]} size={[240, 15]} kind="setts" tile={9} />
            <Surface at={[-14, 0.085, 36]} size={[9.7, 106]} kind="setts" tile={9} />
            {[-19.6, -8.4].map((x) => <Surface key={x} at={[x, 0.12, 30]} size={[1.9, 88]} kind="limestone" />)}
            <Surface at={[-14, 0.1, 82]} size={[52, 20]} kind="limestone" />
            <Surface at={[0, 0.13, -16.6]} size={[230, 4.8]} kind="limestone" />
            <Surface at={[0, 0.09, -29]} size={[230, 5.2]} kind="limestone" />
            <Miljacka />
            <Batch items={stonework} shadow />
            <LatinBridge />
            <Quay />
            <Houses list={TOWN} metre={SARAJEVO_METRE} lit={.06} day={1} goods />
            <Building build={buildCorners} lit={.1} day={1} />
            <Model build={buildBunting} roughness={0.9} metalness={0} grain="none" both />
            <Building build={buildMosque} at={[-14, 0, 104]} turn={Math.PI} day={1} />
            <Building build={HILLSIDE} lit={.05} day={1} />
            <Inscription lines={['MORITZ SCHILLER']} size={[9.6, .74]} at={[-29.4, 4.46, -12.98]} yaw={Math.PI} paper="#28463e" ink="#edd298" />
            <Inscription lines={['DELIKATESSEN']} size={[8, .72]} at={[-19.12, 4.47, -7]} yaw={Math.PI / 2} paper="#28463e" ink="#edd298" />
            <Many build={standA} items={STANDS.slice(0, 1)} /><Many build={standB} items={STANDS.slice(1)} />
            <Grove positions={TREES} style="linden" seed={72} />
            <Tram still={beat !== 'intro'} />
            <hemisphereLight args={['#e8ebda', '#8d7358', 0.2]} />
            {!leaving && <Motorcar at={carLocation} scale={1.45} incident={incident} moving={escape} />}
            <Townspeople quiet={visiting || incident || escape || beat === 'sarajevo-choice' || beat === 'drina-choice'} />
            {/* 1917: the reservists of the city march down to the station along the quay */}
            {leaving && <Column kind="soldier-1914" from={[34, -25.2]} to={[-46, -25.2]} files={2} ranks={40} gap={1.5} metre={SARAJEVO_METRE} pace={1.1} tint="#8d99a5" />}
            {leaving && <><Crowd members={MOTHER} metre={SARAJEVO_METRE} /><mesh position={[-21.8, 1.5, -21.42]} castShadow><boxGeometry args={[.46, .26, .34]} /><meshStandardMaterial color="#a98a5c" roughness={.9} /></mesh></>}
            {crowd.filter(p=>!visiting||Math.abs(p.at[0]+24)>5).map((person, index) => <StreetWitness key={index} person={person} index={index} incident={incident} escape={escape} />)}
            {incident && narration >= 1 && <PeriodFigure at={[-12, 0.2, -21.1]} facing={-0.2} coat="#8d9db0" kind="officer-1914" pose="reach" scale={1.3} />}
        </group>
    );
}
