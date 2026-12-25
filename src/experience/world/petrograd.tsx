import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { LineSegments } from 'three';
import { Mood } from '../look/Mood';
import { useCurrentBeat, useExperience } from '../store';
import { GrainYard } from './places/GrainYard';
import { WetStreet } from './Dispatches';
import { NewsStand } from './LivingSets';
import { BreadLine } from './StreetLife';
import { SmolnyHall, SmolnyRoom } from './petrograd/hall';
import { seeded } from './petrograd/model';
import { October } from './petrograd/October';
import { PetrogradStreet } from './petrograd/street';
import { PollingPlace } from './petrograd/Polling';
import { Returning } from './petrograd/Returning';

/** The set is measured in metres; the story's people and cameras stand in a scene this much larger. */
const METRE = 1.75;

function Rain({ animate }: { animate: boolean }) {
    const ref = useRef<LineSegments>(null);
    const drops = useMemo(() => {
        const rand = seeded(51);
        return Array.from({ length: 900 }, () => [-17 + rand() * 40, rand() * 11, -34 + rand() * 56]);
    }, []);
    const positions = useMemo(() => new Float32Array(drops.length * 6), [drops]);
    const time = useRef(0);
    useFrame((_, dt) => {
        if (!animate || !ref.current) return;
        time.current = (time.current + Math.min(dt, .06) * 8.5) % 11;
        for (let i = 0; i < drops.length; i++) {
            const [x, height, z] = drops[i];
            const y = (height + 11 - time.current) % 11;
            positions.set([x - y * .13, y, z, x - y * .13 - .035, y + .27, z], i * 6);
        }
        ref.current.geometry.attributes.position.needsUpdate = true;
    });
    if (!animate) return null;
    return <lineSegments ref={ref} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#b5c7ca" transparent opacity={.2} depthWrite={false} />
    </lineSegments>;
}

/** On election day the sun stands over the street and not behind the houses. */
const NOON: [number, number, number] = [-12, 34, 48];

/** Petrograd in 1917: the bread street before Smolny, or the hall inside it. */
export function Petrograd1917({ interior, animate = true, visiting = false }: { interior: boolean; animate?: boolean; visiting?: boolean }) {
    const beat = useCurrentBeat();
    const ending = useExperience((s) => s.ending?.id);
    const id = beat?.id ?? '';
    if (interior) return <>
        <SmolnyRoom />
        <group scale={METRE}><SmolnyHall beat={id} ending={ending} animate={animate} /></group>
    </>;
    const hungry = id === 'defer-result' || ending === 'brittle';
    const uprising = id === 'party-bridge' || id === 'october-court' || ending === 'consolidation';
    return <group scale={METRE}>
        {uprising && <October settled={ending === 'consolidation'} onFoot={id === 'october-court'} />}
        {hungry && <Mood top="#2f3f4c" horizon="#7f908f" sun="#b8d4e1" cover={.95} />}
        {id === 'polling-day' && <Mood top="#5b7185" horizon="#c6cac4" sun="#f6e6cb" cover={.7} sunAt={NOON} glare="#ffe9cb" />}
        <WetStreet animate={animate} />
        {!uprising && <GrainYard empty={hungry} />}
        {!visiting && !uprising && <NewsStand />}
        {!uprising && <BreadLine animate={animate} empty={hungry} />}
        <PetrogradStreet beat={id} ending={ending} animate={animate} uprising={uprising} />
        {hungry && <Rain animate={animate} />}
        {id === 'polling-day' && !visiting && <PollingPlace />}
        {id === 'election-street' && !visiting && <Returning />}
    </group>;
}
