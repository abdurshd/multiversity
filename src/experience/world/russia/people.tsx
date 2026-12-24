import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ClipName } from '../../people/clips';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { palette as p, seeded } from './geometry';

/** The set is built about 1.72 units to the metre. */
const METRE = 1.72;
type Costume = 'rebel' | 'loyal' | 'courier' | 'delegate';
const costumes: Record<Costume, { kind: string; tint: string }> = {
    rebel: { kind: 'guard-1825', tint: '#4f7563' },
    loyal: { kind: 'guard-1825', tint: '#465a75' },
    courier: { kind: 'coat-man', tint: '#83594e' },
    delegate: { kind: 'victorian-man', tint: '#54707f' },
};

type SquareAction = 'gathered' | 'truce';

function Standard({ position, side, planted }: { position: Vec3; side: -1 | 1; planted: boolean }) {
    const cloth = useRef<THREE.Mesh<THREE.PlaneGeometry>>(null);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const geometry = useMemo(() => {
        const geometry = new THREE.PlaneGeometry(2.12, 1.29, 24, 12);
        const positions = geometry.attributes.position;
        const color = new THREE.Color();
        const colors = new Float32Array(positions.count * 3);
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i), y = positions.getY(i);
            const crest = Math.abs((x+.21)*.85) + Math.abs(y) < .19;
            const seam = Math.abs(y) > .48 || Math.abs(x) > .88;
            color.set(crest || seam ? (side === -1 ? '#d3ae6b' : '#98634a') : (side === -1 ? '#754046' : '#bfa46b'));
            color.toArray(colors, i * 3);
        }
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geometry;
    }, [side]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    useFrame(({ clock }) => {
        if (!cloth.current || reduced) return;
        const positions = cloth.current.geometry.attributes.position;
        const time = clock.getElapsedTime();
        for (let i=0;i<positions.count;i++){
            const x=positions.getX(i)+1.06;
            positions.setZ(i, x * .25 * Math.sin(time * 3.1 - x * 2.1 + positions.getY(i)));
        }
        positions.needsUpdate = true;
    });
    return <group position={position} rotation={[0,.2 * side,planted ? .1 * side : 0]}>
        <mesh position={[0,2.62,0]}><cylinderGeometry args={[.045,.055,5.02,8]} /><meshStandardMaterial color={p.oak} /></mesh>
        <mesh position={[0,5.2,0]}><octahedronGeometry args={[.15]} /><meshStandardMaterial color={p.gold} metalness={.5} roughness={.42} /></mesh>
        <mesh ref={cloth} position={[1.067,4.27,.022]} geometry={geometry}>
            <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.92} />
        </mesh>
    </group>;
}

function RegimentColumns({ side, action, beatId }: { side: -1 | 1; action: SquareAction; beatId: string | null }) {
    const costume = costumes[side < 0 ? 'rebel' : 'loyal'];
    const members = useMemo(() => {
        const random = seeded(521 + side * 883);
        const files = window.innerWidth < 768 ? 5 : 10;
        return Array.from({ length: files * 12 }, (_, i): Member => {
            const file = Math.floor(i / 12), rank = i % 12;
            return {
                ...costume, size: .96 + random() * .08, clip: 'breathe', phase: random() * 9, facing: -side * (.9 + random() * .16),
                position: [side * (9.6 + file * 1.53) + (random() - .5) * .22, .23, -6.4 + rank * 1.24 + (file > 3 ? 3.4 : 0) + (random() - .5) * .2],
            };
        });
    }, [side, costume]);
    const progress = useRef({ action, beatId, time: 0 });
    const drive = useCallback((live: Live[], now: number, delta: number) => {
        if (progress.current.action !== action || progress.current.beatId !== beatId && beatId !== 'ending') progress.current = { action, beatId, time: 0 };
        const time = progress.current.time += Math.min(delta, .25);
        const away = (Math.PI / 2 + .28) * side;
        live.forEach((soldier, i) => {
            const { position: [x, , z], facing = 0 } = members[i];
            const lag = action === 'truce' ? Math.max(0, time - Math.floor(i / 12) * .5 - i % 12 * .06) : 0;
            const distance = Math.min(23, Math.max(0, lag - .6) * METRE * 1.05);
            const walking = distance > 0 && distance < 23;
            soldier.x = x + side * distance;
            soldier.z = z - distance * (side === -1 ? .35 : .26);
            soldier.facing = THREE.MathUtils.lerp(facing, away, THREE.MathUtils.smoothstep(lag, 0, .8));
            const clip: ClipName = walking ? 'march' : 'breathe';
            if (soldier.clip !== clip) { soldier.clip = clip; soldier.since = walking ? now : -i; }
        });
    }, [action, beatId, members, side]);
    return <Crowd members={members} metre={METRE} clips={['march']} drive={drive} />;
}

export function Regiments({ action, beatId }: { action: SquareAction; beatId: string | null }) {
    const banners = useRef<THREE.Group>(null);
    const elapsed = useRef(0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    useFrame((_, dt) => {
        if (!banners.current) return;
        elapsed.current += Math.min(dt,.25);
        const progress = reduced ? 13 : Math.min(23,Math.max(0,elapsed.current-.65)*2.16);
        for (const [i, flag] of banners.current.children.entries()) {
            const side = i===0?-1:1;
            flag.position.x = side * (9.2 + (action==='truce'?progress:0));
            flag.position.z = 4.8 - (action==='truce'?progress*.32:0);
        }
    });
    return <>
        {([-1, 1] as const).map(side => <RegimentColumns key={side} side={side} action={action} beatId={beatId} />)}
        <group ref={banners} key={action}>
            <Standard side={-1} position={[-9.2,.21,4.8]} planted={action==='gathered'} />
            <Standard side={1} position={[9.2,.21,4.8]} planted={action==='gathered'} />
        </group>
    </>;
}

export function Person({ position, costume, variant = 0, angle = 0, pose = 'idle', moving = false }: {
    position: Vec3; costume: Costume; variant?: number; angle?: number;
    pose?: 'idle' | 'sign' | 'agree' | 'talk'; moving?: boolean;
}) {
    const clip: ClipName = moving ? 'walk' : pose === 'sign' ? 'think' : pose === 'agree' ? 'nod' : pose === 'talk' ? 'talk' : 'wait';
    const [x, y, z] = position;
    const members = useMemo((): Member[] => [{ ...costumes[costume], position: [x, y, z], facing: moving ? Math.atan2(5.4, -2.2) : angle, clip, phase: variant * 2.3 }], [x, y, z, costume, angle, clip, variant, moving]);
    const time = useRef(0);
    const drive = useCallback((live: Live[], _now: number, delta: number) => {
        time.current += Math.min(delta, .25);
        const walk = Math.min(1, time.current / 3.2);
        live[0].x = x + walk * 5.4;
        live[0].z = z - walk * 2.2;
        if (walk === 1) live[0].clip = 'idle';
    }, [x, z]);
    return <Crowd members={members} metre={METRE} clips={['idle']} drive={moving ? drive : undefined} />;
}
