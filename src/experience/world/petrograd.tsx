import { GrainYard } from './places/GrainYard';
import { BreadLine } from './StreetLife';
import { NewsStand } from './LivingSets';
import { WetStreet } from './Dispatches';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Land } from '../look/Land';
import { Sky, type SkyLook } from '../look/Sky';
import { useCurrentBeat, useExperience } from '../store';
import { SmolnyHall } from './petrograd/hall';
import { LeninCamera } from './petrograd/LeninCamera';
import { seeded } from './petrograd/model';
import { PetrogradStreet } from './petrograd/street';
import type { Hotspot } from '../types';

function Landmark({ spot, read }: { spot: Hotspot; read: boolean }) {
    const color = spot.advancesTo ? '#eec27f' : read ? '#87ad9f' : '#d4d9c6';
    const open = () => {
        const store = useExperience.getState();
        store.visitHotspot(spot.id);
        store.openHotspot(spot.id);
    };
    return <group position={spot.position}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .034, 0]}>
            <ringGeometry args={[.64, .72, 24]} />
            <meshBasicMaterial color={color} opacity={.56} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 2.83, 0]} rotation={[0, 0, Math.PI / 4]} onClick={open}>
            <boxGeometry args={[.46, .46, .26]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={.38} />
        </mesh>
        <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[.022, .022, 2.44, 6]} />
            <meshBasicMaterial color={color} transparent opacity={.53} depthWrite={false} />
        </mesh>
        <mesh position={[0, 2.68, 0]} onClick={open}>
            <sphereGeometry args={[.93, 8, 6]} />
            <meshBasicMaterial visible={false} />
        </mesh>
    </group>;
}

function DistrictLandmarks() {
    const beat = useCurrentBeat();
    const active = useExperience((s) => s.activeHotspotId);
    const visited = useExperience((s) => s.visitedHotspots);
    if (beat?.kind !== 'explore' || active) return null;
    return <>{beat.hotspots.filter(h=>!h.speaker?.startsWith('local-')).map((spot) => <Landmark key={spot.id} spot={spot} read={visited.includes(spot.id)} />)}</>;
}

const calm: SkyLook = { top: '#56799a', horizon: '#c9c0aa', ground: '#535b59', sun: '#ffdcae', sunAt: [32, 22, 21], cover: .62 };
const stormy: SkyLook = { ...calm, top: '#2f3f4c', horizon: '#7f908f', sun: '#b8d4e1', cover: .95 };

function CitySky({ storm, fine }: { storm: boolean; fine: boolean }) {
    return <>
        <Sky look={storm ? stormy : calm} light={.7} fine={fine} />
        <Land environment="petrograd-1917" base="#5d6261" variant="#6b706c" fine={fine} />
    </>;
}

function Rain({ animate }: { animate: boolean }) {
    const ref = useRef<THREE.LineSegments>(null);
    const drops = useMemo(() => {
        const rand = seeded(51);
        return Array.from({ length: 94 }, () => [-15 + rand() * 14, rand() * 7, 1 + rand() * 16]);
    }, []);
    const positions = useMemo(() => new Float32Array(drops.length * 6), [drops]);
    const time = useRef(0);
    useFrame((_, dt) => {
        if (!animate || !ref.current) return;
        time.current = (time.current + Math.min(dt, .06) * 4.6) % 7;
        for (let i = 0; i < drops.length; i++) {
            const [x, height, z] = drops[i];
            const y = (height + 7 - time.current) % 7;
            positions.set([x - y * .13, y, z, x - y * .13 - .031, y + .22, z], i * 6);
        }
        ref.current.geometry.attributes.position.needsUpdate = true;
    });
    if (!animate) return null;
    return <lineSegments ref={ref} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#b5c7ca" transparent opacity={.21} depthWrite={false} />
    </lineSegments>;
}

/** The shared world can mount this set using its environment flag. Lenin's own
 * renderer additionally supplies the chapter framing, grade and ending location. */
export function Petrograd1917({ interior, animate = true, visiting = false }: { interior?: boolean; animate?: boolean; visiting?: boolean }) {
    const beat = useCurrentBeat();
    const ending = useExperience((s) => s.ending?.id);
    const phase = useExperience((s) => s.phase);
    const line = useExperience((s) => s.narrationIndex);
    const id = phase === 'loading' ? '' : beat?.id === 'election-bridge' && line === 1 ? 'election-pressure' : beat?.id ?? '';
    const inHall = interior ?? (id !== 'election-pressure' && (ending ? ending !== 'consolidation' && ending !== 'brittle' : beat?.kind !== 'ending' && beat?.environment === 'smolny-1917'));
    return inHall ? <SmolnyHall beat={id} ending={ending} animate={animate} /> : <>
        <WetStreet animate={animate} />
        <GrainYard empty={id==='defer-result'||ending==='brittle'}/>
        {!visiting && <NewsStand/>}
        <BreadLine animate={animate} empty={id==='defer-result'||ending==='brittle'}/>
        <PetrogradStreet beat={id} ending={ending} animate={animate} />
        <DistrictLandmarks />
        {(id === 'defer-result' || ending === 'brittle') && <Rain animate={animate} />}
    </>;
}

export function LeninWorld({ animate, shadows }: { animate: boolean; shadows: boolean }) {
    const gl = useThree((s) => s.gl);
    const beat = useCurrentBeat();
    const phase = useExperience((s) => s.phase);
    const line = useExperience((s) => s.narrationIndex);
    const ending = useExperience((s) => s.ending?.id);
    const active = useExperience((s) => s.activeHotspotId);
    const pressure = beat?.id === 'election-bridge' && line === 1;
    const storm = beat?.id === 'defer-result' || ending === 'brittle' || pressure;
    const occupied = beat?.id === 'party-bridge' || ending === 'consolidation';
    const interior = ending ? ending !== 'consolidation' && ending !== 'brittle'
        : !pressure && beat?.kind !== 'ending' && beat?.environment === 'smolny-1917';

    useLayoutEffect(() => {
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
    }, [gl, beat?.id, ending, line, phase, shadows]);

    const keyLight = storm ? '#b8d4e1' : occupied ? '#efbd8c' : '#ffe2b9';
    return <>
        <color attach="background" args={[interior ? '#695846' : storm ? '#687b83' : '#a6b3b0']} />
        {interior ? <fog attach="fog" args={['#a7b4b0', 46, 128]} /> : <fogExp2 attach="fog" args={[storm ? '#708288' : '#b3b7ae', storm ? .0042 : .0026]} />}
        {!interior && <CitySky storm={storm} fine={shadows} />}
        <hemisphereLight args={[interior ? '#dce0d8' : occupied ? '#8e9bab' : '#c5e0ee', interior ? '#69503d' : '#8e7762', interior ? 1.39 : occupied ? .6 : .7]} />
        <directionalLight position={interior ? [-4, 12, 2] : [32, 29, 21]} color={keyLight}
            intensity={interior ? 1.32 : storm ? 1.14 : occupied ? 1.69 : 2.52} castShadow={shadows && !interior}
            shadow-mapSize={[1024, 1024]} shadow-normalBias={.034} shadow-bias={-.00032}
            shadow-camera-left={-42} shadow-camera-right={42} shadow-camera-top={35} shadow-camera-bottom={-43} />
        <Petrograd1917 interior={interior} animate={animate} />
        {interior && <directionalLight position={[-9, 6, -10]} color="#a8cadd" intensity={.40} />}
        {occupied && !interior && <pointLight position={[0, 4.8, -35.7]} color="#ffbb70" intensity={45} distance={11} decay={2} />}
        <LeninCamera animate={animate} />
        {!animate && <StillScene beat={beat?.id} report={active} />}
    </>;
}

function StillScene({ beat, report }: { beat?: string; report: string | null }) {
    const invalidate = useThree((s) => s.invalidate);
    useLayoutEffect(() => { invalidate(); }, [beat, report, invalidate]);
    return null;
}
