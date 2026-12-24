/* 6 November 1860. Springfield waits for the wire: torches, a band, a bonfire, and two clerks who will know first. */
import { useCallback, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, SphereGeometry, type PointLight, type Points, type Sprite } from 'three';
import type { Vec3 } from '../../types';
import { gaitFor } from '../../people/casting';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { Building } from '../Building';
import { Model } from '../Model';
import { Particles } from '../parts';
import { Inscription } from '../places/Street';
import { softSprite } from '../textures';
import { buildLocomotive } from '../vehicles';
import { buildWagon } from '../colonial/market';
import { LandmarkSign } from './details';
import {
    buildBassDrum, buildCape, buildCoach, buildDepot, buildHorn, buildLanternRopes, buildLanterns, buildPyre, buildTorch, buildTrack, buildWalk, buildWireHouse, buildWireRoom, LANTERNS, TOWN, WIRE_LAMPS,
} from './electionKit';

const M = TOWN, rough = { roughness: .88, metalness: 0, grain: 'none' } as const;
const walk = () => buildWalk(54);
const who = (kind: string, x: number, z: number, facing: number, clip: Member['clip'], tint?: string, y = 0): Member => ({ kind, position: [x, y, z], facing, clip, tint, phase: Math.abs(x * 3.3 + z * 1.7) % 9 });

/** Two operators at the keys, a boy with a message, and the men who cannot go home yet. Metres, from the middle of the shop. */
const CLERKS: Member[] = [who('victorian-clerk', -1.02, -1.28, .12, 'desk', undefined, .12), who('victorian-clerk', 1.02, -1.28, -.12, 'desk', undefined, .12), who('victorian-gent', .1, -1.35, .3, 'think', '#3a3f4c', .12), who('victorian-elder', 1.45, .15, -1.2, 'listen', '#4a3a30', .12), who('victorian-man', -1.4, .1, 1.1, 'talk2', '#39463f', .12)];

export function TelegraphOffice({ label }: { label: string }) {
    const glow = useRef<PointLight>(null);
    useFrame(({ clock }) => { if (glow.current) glow.current.intensity = 34 + Math.sin(clock.elapsedTime * 7) * 1.6 + Math.sin(clock.elapsedTime * 17) * .8; });
    return <group position={[15, 0, -12]}>
        <Building build={buildWireHouse} lit={1} />
        <group scale={M}>
            <Model build={buildWireRoom} roughness={.7} metalness={.08} grain="none" />
            <Lamps at={WIRE_LAMPS} size={.055} />
            <Crowd members={CLERKS} />
        </group>
        <LandmarkSign label={label} position={[0, 8.86, 4.75]} width={9.4} height={1.05} />
        <pointLight ref={glow} position={[0, 6.4, -.4]} color="#ffbd74" distance={17} decay={1.6} />
        <pointLight position={[0, 5, 6.4]} color="#ffa95c" intensity={26} distance={20} decay={1.8} />
    </group>;
}

/** Points of lamplight that are bright in themselves, in one draw. */
function Lamps({ at, size, colour = '#ffd694' }: { at: Vec3[]; size: number; colour?: string }) {
    const mesh = useMemo(() => {
        const out = new InstancedMesh(new SphereGeometry(size, 10, 8), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(1.7), toneMapped: false }), at.length), spot = new Object3D();
        at.forEach((p, i) => { spot.position.set(...p); spot.updateMatrix(); out.setMatrixAt(i, spot.matrix); });
        return out;
    }, [at, size, colour]);
    return <primitive object={mesh} />;
}

const COAT = '#2b2f3a', FILES = 3, RANKS = 13, GAP = 1.75 * M, LONG = 150, PACE = 1.05;
/** The Wide Awakes: young men in capes with torches at the shoulder, marching up to the State House and round again. */
function WideAwakes({ x, from }: { x: number; from: number }) {
    const count = FILES * RANKS, light = useRef<PointLight>(null), halo = useRef<Points>(null), glow = useMemo(() => new Float32Array(count * 3), [count]);
    const members = useMemo(() => Array.from({ length: count }, (_, i): Member => ({ kind: 'wide-awake', position: [x, 0, from], facing: Math.PI, clip: gaitFor(PACE, true).clip, tint: COAT, size: .97 + i * 7 % 5 * .015, phase: i % 2 * .03 })), [count, x, from]);
    const spot = useCallback((i: number, time: number) => {
        const row = Math.floor(i / FILES), gone = (time * PACE * M + (RANKS - row) * GAP) % LONG;
        return [x + (i % FILES - 1) * 1.15 * M + Math.sin(i * 5.1) * .12, from - gone] as const;
    }, [x, from]);
    const [capes, torches, flames] = useMemo(() => {
        const oil = new MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: .1 }), plain = new MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .2 });
        oil.userData.grain = plain.userData.grain = 'none';
        const made = [new InstancedMesh(buildCape(), oil, count), new InstancedMesh(buildTorch(), plain, count), new InstancedMesh(new SphereGeometry(.07, 9, 8), new MeshBasicMaterial({ color: new Color('#ffb04a').multiplyScalar(2.2), toneMapped: false }), count)] as const;
        made.forEach(m => { m.frustumCulled = false; }); made[0].castShadow = true;
        return made;
    }, [count]);
    const drive = useCallback((live: Live[], time: number) => live.forEach((p, i) => { const [a, b] = spot(i, time); p.x = a; p.z = b; p.rate = gaitFor(PACE, true).rate; }), [spot]);
    const dummy = useMemo(() => new Object3D(), []);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        for (let i = 0; i < count; i++) {
            const [a, b] = spot(i, t), bob = Math.abs(Math.sin(t * 3.6 + i % 2)) * .05, size = (members[i].size ?? 1) * M;
            dummy.rotation.set(0, Math.PI, 0); dummy.scale.setScalar(size);
            dummy.position.set(a, bob, b); dummy.updateMatrix(); capes.setMatrixAt(i, dummy.matrix);
            dummy.position.set(a + .27 * M, bob, b - .16 * M); dummy.rotation.set(.1, Math.PI, 0); dummy.updateMatrix(); torches.setMatrixAt(i, dummy.matrix);
            const flick = 1 + Math.sin(t * 13 + i * 2.3) * .18;
            dummy.position.set(a + .27 * M, bob + 2.52 * size, b + .09 * M); dummy.scale.set(size * .85, size * 1.7 * flick, size * .85); dummy.updateMatrix(); flames.setMatrixAt(i, dummy.matrix);
            glow.set([a + .27 * M, 2.56 * size, b + .09 * M], i * 3);
        }
        capes.instanceMatrix.needsUpdate = torches.instanceMatrix.needsUpdate = flames.instanceMatrix.needsUpdate = true;
        if (halo.current) halo.current.geometry.attributes.position.needsUpdate = true;
        const [a, b] = spot(FILES * 3 + 1, t);
        light.current?.position.set(a, 8.4, b);
    });
    return <>
        <Crowd members={members} metre={M} drive={drive} />
        <primitive object={capes} /><primitive object={torches} /><primitive object={flames} />
        <points ref={halo} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[glow, 3]} /></bufferGeometry><pointsMaterial map={softSprite()} color="#ff9a3c" size={3} transparent opacity={.4} depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></points>
        <pointLight ref={light} color="#ff9a48" intensity={95} distance={34} decay={1.7} />
    </>;
}

/** The band by the west walk: [x, z, facing] in metres; the last man beats the drum. */
const PLAYERS: [number, number, number][] = [[0, 0, 1.4], [.1, .95, 1.5], [.05, 1.9, 1.7], [-1.05, .4, 1.4], [-1, 1.4, 1.6], [-.3, 2.95, 1.75]];
const BAND: Member[] = PLAYERS.map(([x, z, facing], i): Member => ({ kind: 'wide-awake', position: [x, 0, z], facing, tint: COAT, clip: i === 5 ? 'talk2' : 'breathe', phase: i * 1.3 }));
function BrassBand({ at }: { at: Vec3 }) {
    return <group position={at} scale={M}>
        <Crowd members={BAND} />
        {PLAYERS.map(([x, z, f], i) => <group key={i} position={[x, 0, z]} rotation-y={f}>{i === 5
            ? <Model build={buildBassDrum} position={[0, 1.02, .34]} {...rough} />
            : <Model build={buildHorn} position={[.06, 1.42, .24]} rotation={[.35, 0, 0]} scale={i > 2 ? 1.25 : .95} roughness={.25} metalness={.8} grain="none" />}</group>)}
    </group>;
}

/** A tall fire: tongues that rise, lean and die, from yellow to red. */
function Blaze() {
    const tongues = useRef<(Sprite | null)[]>([]);
    useFrame(({ clock }) => tongues.current.forEach((s, i) => {
        if (!s) return;
        const t = (clock.elapsedTime * (.75 + i % 4 * .09) + i / 14) % 1, a = i * 2.4;
        s.position.set(Math.sin(a) * 1.7 * (1 - t * .8) + Math.sin(clock.elapsedTime * 3 + i) * .25 * t, .9 + t * 8.4, Math.cos(a) * 1.7 * (1 - t * .8));
        s.scale.set(3.3 * (1 - t * .72), 5 * (1 - t * .5), 1); s.material.opacity = Math.min(1, t * 6) * (1 - t) * .95;
    }));
    return <>{Array.from({ length: 14 }, (_, i) => <sprite key={i} ref={s => { tongues.current[i] = s; }}><spriteMaterial map={softSprite()} color={['#ffd27a', '#ffa43c', '#ff6d24'][i % 3]} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} opacity={0} /></sprite>)}</>;
}

/** People drawn to the fire and to the office door, in units on the street. */
const CROWD: Member[] = [
    ...Array.from({ length: 15 }, (_, i): Member => { const a = i / 15 * 5.2 - .9, r = 6.6 + i % 3 * 1.5; return { kind: ['victorian-man', 'victorian-woman', 'victorian-gent', 'worker', 'victorian-man-2', 'victorian-woman-2', 'victorian-free'][i % 7], position: [-9 + Math.sin(a) * r, 0, -41 + Math.cos(a) * r], facing: a + Math.PI, clip: (['cheer', 'talk', 'clap', 'wait', 'cheer', 'listen', 'nod'] as const)[i * 3 % 7], phase: i * 1.7 % 8, tint: ['#3d4452', '#6b3b3a', '#4b4035', '#5d5b46', '#39463f'][i % 5] }; }),
    who('victorian-man', 10.6, -4.6, 2.6, 'look', '#3d4452'), who('victorian-woman-2', 12.4, -3.8, 2.9, 'talk', '#6a4a55'), who('victorian-gent', 18.4, -4.3, -2.6, 'listen', '#4b4035'), who('worker', 20.2, -3.2, -2.5, 'talk2', '#5d5b46'), who('victorian-free', 8.4, -.6, 2.4, 'wait', '#4b4438'),
    who('victorian-man-2', -11.4, 3.4, 1.4, 'cheer', '#39463f'), who('victorian-woman-3', -11.7, 6, 1.5, 'clap', '#5b4a66'), who('victorian-man', -11.2, -16.4, 1.6, 'cheer', '#4b4035'), who('victorian-woman', -11.8, -28, 1.5, 'clap', '#6b3b3a'), who('victorian-man', 11.4, -27, -1.6, 'cheer', '#3d4452'), who('worker', 11.6, -30, -1.5, 'cheer', '#5d5b46'), who('victorian-gent', 11.4, 12, -1.6, 'clap', '#3d4452'),
];
/** Without those who would stand between the lens and the office door in the opening. */
const ASIDE = CROWD.filter(({ position: [x, , z] }) => !(x > 9 && z > -6 && z < 14));
const TEAM: Member[] = [{ kind: 'draught', position: [26.6, 0, 29.6], facing: Math.PI / 2, clip: 'idle' }, { kind: 'draught', position: [26.6, 0, 33.2], facing: Math.PI / 2, clip: 'idle', phase: 2.4 }];
const PLATFORM: Member[] = [who('victorian-man', -2.6, 3.9, .4, 'look', '#3d4452', .47), who('victorian-woman', -1.8, 4.2, -.6, 'talk', '#6a4a55', .47), who('worker', 3.2, 4.3, .8, 'wait', '#5d5b46', .47), who('victorian-elder', -.9, 2.9, 0, 'sit', '#4b4035', .47), who('victorian-free', 4.9, 5, .1, 'look', '#4b4438', .47)];

function Steam({ at }: { at: Vec3 }) {
    const puffs = useRef<(Sprite | null)[]>([]);
    useFrame(({ clock }) => puffs.current.forEach((s, i) => {
        if (!s) return;
        const t = (clock.elapsedTime * .16 + i / 9) % 1;
        s.position.set(at[0] + t * 7 + Math.sin(i * 2.6) * t * 1.6, at[1] + t * 13, at[2] + Math.cos(i * 1.9) * t * 2); s.scale.setScalar(2 + t * 11); s.material.opacity = Math.sin(Math.min(1, t * 1.15) * Math.PI) * .34;
    }));
    return <>{Array.from({ length: 9 }, (_, i) => <sprite key={i} ref={s => { puffs.current[i] = s; }}><spriteMaterial map={softSprite()} color="#aeb4c6" transparent opacity={0} depthWrite={false} /></sprite>)}</>;
}

export function Depot({ label }: { label: string }) {
    return <group>
        <Model build={buildTrack} position={[0, 0, 62]} scale={M} roughness={.8} metalness={.15} grain="none" />
        <group position={[24, .5, 62]}>
            <Model build={buildLocomotive} rotation={[0, -Math.PI / 2, 0]} scale={2.36} roughness={.42} metalness={.4} />
            <Steam at={[-8.2, 10.4, 0]} /><Lamps at={HEADLIGHT} size={.5} />
            <pointLight position={[-14, 6.8, 0]} color="#ffdca0" intensity={90} distance={36} decay={1.6} />
            {[34.6, 69].map(x => <Model key={x} build={buildCoach} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={2.36} roughness={.6} metalness={.05} grain="none" />)}
        </group>
        <group position={[30, 0, 84]} rotation-y={Math.PI}>
            <Building build={buildDepot} lit={.95} />
            <group scale={M}><Crowd members={PLATFORM} /></group>
            <LandmarkSign label={label} position={[0, 12.1, 13.2]} width={13} height={1.3} />
            {[-11, 9].map(x => <pointLight key={x} position={[x, 7.2, 12]} color="#ffb768" intensity={60} distance={24} decay={1.7} />)}
        </group>
    </group>;
}
const HEADLIGHT: Vec3[] = [[-10.4, 6.96, 0]];

const PUDDLES = [[-3.4, 6, 3.4, 1.2], [4.6, -8, 2.6, 1], [-5.4, -14, 2.2, 1.5], [6.2, 11, 3.8, 1.1], [1.6, -30, 3, 1.3], [-6, 24, 4.2, 1.2], [9, 21, 3.2, .9]] as const;

/** Everything that this one night adds to the town. */
export function ElectionNight({ opening = false }: { opening?: boolean }) {
    return <group>
        {[-1, 1].map(s => <Model key={s} build={walk} position={[s * 11.9, 0, -20]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={M} roughness={.82} metalness={0} grain="none" />)}
        {PUDDLES.map(([x, z, w, d]) => <mesh key={x} position={[x, .075, z]} rotation-x={-Math.PI / 2} scale={[w, d, 1]}><circleGeometry args={[1, 26]} /><meshStandardMaterial color="#6b7899" roughness={.14} metalness={.85} /></mesh>)}
        <WideAwakes x={-1.4} from={44} />
        <BrassBand at={[-10.4, 0, -7]} />
        <Crowd members={opening ? ASIDE : CROWD} metre={M} />
        <group position={[-9, 0, -41]}><Model build={buildPyre} scale={[M, M * .72, M]} {...rough} /><Blaze /><pointLight position={[0, 7, 0]} color="#ff8f3c" intensity={210} distance={52} decay={1.6} /><Particles count={46} area={5} height={17} color="#ff9b45" size={.3} speed={1.5} /></group>
        <group position={[19.4, 0, 31.4]} rotation-y={Math.PI / 2} scale={M}><Model build={buildWagon} {...rough} both /></group>
        <Crowd members={TEAM} metre={M} />
        <group scale={M}><Model build={buildLanternRopes} {...rough} /><Lanterns /></group>
        <Inscription lines={['LINCOLN  &  HAMLIN']} at={[0, 15.6, -26]} size={[19, 3]} paper="#e9dfc6" ink="#7d2a26" />
        <pointLight position={[0, 11, -9]} color="#ffa65a" intensity={70} distance={34} decay={1.7} />
    </group>;
}

function Lanterns() {
    const paint = useMemo(() => new MeshBasicMaterial({ vertexColors: true, toneMapped: false }), []), shape = useMemo(() => buildLanterns(), []);
    return <mesh geometry={shape} material={paint} userData={{ count: LANTERNS.length }} />;
}
