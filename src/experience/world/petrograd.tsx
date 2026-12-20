import { GrainYard } from './places/GrainYard';
import { BreadLine } from './StreetLife';
import { NewsStand } from './LivingSets';
import { WetStreet } from './Dispatches';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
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

function CitySky({ storm }: { storm: boolean }) {
    const horizon = storm ? '#728684' : '#b4b3a1';
    const zenith = storm ? '#303f4b' : '#5b7988';
    const uniforms = useMemo(() => ({
        horizon: { value: new THREE.Color(horizon) },
        zenith: { value: new THREE.Color(zenith) },
    }), [horizon, zenith]);
    return <mesh>
        <sphereGeometry args={[220, 22, 12]} />
        <shaderMaterial side={THREE.BackSide} depthWrite={false} uniforms={uniforms}
            vertexShader={`
                varying vec3 vDirection;
                void main() { vDirection = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
            `}
            fragmentShader={`
                varying vec3 vDirection;
                uniform vec3 horizon;
                uniform vec3 zenith;
                void main() {
                    vec3 dir = normalize(vDirection);
                    float h = max(0.0, dir.y);
                    vec3 c = mix(horizon, zenith, smoothstep(0.0, .61, h));
                    float haze = sin(h * 42.0 + sin(dir.x * 13.0) * 1.3) * sin(h * 12.0 + dir.x * 8.0);
                    c += vec3(.078, .070, .056) * haze * smoothstep(.045, .19, h) * (1.0 - h);
                    c += vec3(.14, .11, .078) * pow(max(0.0, dot(dir, normalize(vec3(-.54,.36,-.82)))), 13.);
                    gl_FragColor = vec4(c, 1.0);
                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>
                }
            `} />
    </mesh>;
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
        <fog attach="fog" args={[storm ? '#708288' : '#a7b4b0', interior ? 46 : 68, interior ? 128 : 190]} />
        {!interior && <CitySky storm={storm} />}
        <hemisphereLight args={[interior ? '#dce0d8' : occupied ? '#8e9bab' : '#c5e0ee', interior ? '#69503d' : '#8e7762', interior ? 1.39 : occupied ? 1.09 : 1.44]} />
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
