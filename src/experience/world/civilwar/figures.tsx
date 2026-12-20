import { getLikeness } from '../likeness/profiles';
import { LikenessHead } from '../likeness/Head';
import { useMemo as useProfile } from 'react';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { Blocks, type Block } from './details';

type Person = 'lincoln' | 'douglass' | 'lee' | 'grant' | 'escort' | 'visitor';
type Gesture = 'listen' | 'speak' | 'sign' | 'oath' | 'walk' | 'rest';

const look = {
    lincoln: { skin: '#bf9274', hair: '#372e2b', coat: '#252b31', vest: '#3c4248', beard: '#403531' },
    douglass: { skin: '#8e5b43', hair: '#c4bbad', coat: '#303d47', vest: '#4e5149', beard: '#b6ada2' },
    lee: { skin: '#c09174', hair: '#ccc1b7', coat: '#747e83', vest: '#596666', beard: '#d8cdc3' },
    grant: { skin: '#ad7b60', hair: '#4e352b', coat: '#334958', vest: '#293944', beard: '#604136' },
    escort: { skin: '#ab765d', hair: '#382b26', coat: '#314754', vest: '#263840', beard: '#382b26' },
    visitor: { skin: '#a17766', hair: '#312a26', coat: '#352a32', vest: '#30282c', beard: '#312a26' },
};

function Form({ position, size, color, rotation = 0, detail = 1 }: {
    position: Vec3; size: Vec3; color: string; rotation?: number; detail?: number;
}) {
    return <mesh position={position} scale={size} rotation={[0, 0, rotation]}>
        <icosahedronGeometry args={[1, detail]} />
        <meshStandardMaterial color={color} roughness={0.91} flatShading />
    </mesh>;
}

export function PeriodFigure({ person, position, facing = 0, scale = 1, gesture = 'listen' }: {
    person: Person; position: Vec3; facing?: number; scale?: number; gesture?: Gesture;
}) {
    const profile=useProfile(()=>getLikeness({id:person}),[person]);
    const head = useRef<THREE.Group>(null);
    const arms = useRef<(THREE.Group | null)[]>([]);
    const forearms = useRef<(THREE.Group | null)[]>([]);
    const legs = useRef<(THREE.Group | null)[]>([]);
    const body = useRef<THREE.Group>(null);
    const style = look[person];
    const uniform = person === 'lee' || person === 'grant' || person === 'escort';
    const civilian = !uniform;
    const manes = person === 'douglass';
    const hat = person === 'lincoln' || uniform || person === 'visitor';
    useFrame(({ clock }, delta) => {
        const t = clock.elapsedTime + position[0] * 0.22;
        const ease = 1 - Math.exp(-delta * 6);
        if (head.current) {
            head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, Math.sin(t * 0.72) * 0.13, ease);
            head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, (gesture === 'sign' ? 0.28 : gesture === 'rest' ? 0.14 : 0.025) + Math.sin(t * 1.3) * 0.035, ease);
        }
        if (body.current) body.current.position.y = gesture === 'walk' ? Math.abs(Math.sin(t * 3.9)) * 0.09 : Math.sin(t * 1.4) * 0.026;
        arms.current.forEach((arm, i) => {
            const forearm = forearms.current[i];
            if (!arm || !forearm) return;
            const side = i === 0 ? -1 : 1;
            let shoulder = 0.06 * Math.sin(t * 1.4 + i);
            let elbow = -0.16;
            if (gesture === 'walk') shoulder += side * 0.41 * Math.sin(t * 3.9);
            if (gesture === 'speak' && i === 1) {
                shoulder -= 0.45 + Math.sin(t * 1.6) * 0.13;
                elbow = -0.86 + Math.sin(t * 2.2) * 0.21;
            }
            if (gesture === 'oath' && i === 0) {
                shoulder = -1.03;
                elbow = -1.42;
            }
            if (gesture === 'sign' && i === 0) {
                shoulder = -0.63 + Math.sin(t * 4.2) * 0.045;
                elbow = -0.52 + Math.sin(t * 5.1) * 0.12;
            }
            if (gesture === 'rest') { shoulder = -0.32; elbow = -0.46; }
            arm.rotation.x = THREE.MathUtils.lerp(arm.rotation.x, shoulder, ease);
            arm.rotation.z = side * (gesture === 'sign' ? 0.035 : 0.12);
            forearm.rotation.x = THREE.MathUtils.lerp(forearm.rotation.x, elbow, ease);
            const leg = legs.current[i];
            if (leg) leg.rotation.x = gesture === 'walk' ? -side * 0.42 * Math.sin(t * 3.9) : 0;
        });
    });
    return <group position={position} rotation={[0, facing, 0]} scale={scale}>
        <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.87, 20]} />
            <meshBasicMaterial color="#241c17" transparent opacity={0.15} depthWrite={false} />
        </mesh>
        <group ref={body}>
            {[-1, 1].map((side, i) => <group key={side} position={[side * 0.32, 2.12, 0]}
                ref={node => { legs.current[i] = node; }}>
                <Form position={[0, -1.04, 0]} size={[0.33, 1.15, 0.33]} color={style.vest} />
                <Form position={[0, -1.99, 0.16]} size={[0.31, 0.24, 0.54]} color="#211e1f" />
            </group>)}
            <Form position={[0, 2.44, 0]} size={[0.79, 0.91, 0.49]} color={style.coat} />
            <Form position={[0, 3.36, 0]} size={[0.94, 1.02, 0.55]} color={style.coat} />
            <Form position={[0, 3.47, 0.47]} size={[0.43, 0.72, 0.13]} color={style.vest} />
            <Form position={[0, 4.02, 0.45]} size={[0.3, 0.36, 0.14]} color={civilian ? '#eadfc8' : style.vest} />
            <Form position={[0, 4.0, 0.57]} size={[0.30, 0.11, 0.075]} color={civilian ? '#2b2624' : '#9c784e'} />
            <Blocks shadows={false} pieces={[
                ...[-1, 1].map((side): Block => ({ position: [side * 0.31, 3.79, 0.513], size: [0.15, 0.64, 0.10], color: style.coat })),
                ...[0, 1, 2].flatMap(row => (uniform ? [-0.25, 0.25] : [0]).map((x): Block => ({
                    position: [x, 3.03 + row * 0.27, 0.572], size: [0.09, 0.09, 0.06], color: uniform ? '#ba9957' : '#6e6256',
                }))),
            ]} />
            {[-1, 1].map((side, i) => <group key={side} position={[side * 0.86, 3.87, 0]}
                ref={node => { arms.current[i] = node; }}>
                <Form position={[0, -0.43, 0]} size={[0.31, 0.63, 0.32]} color={style.coat} />
                <group position={[0, -0.86, 0]} ref={node => { forearms.current[i] = node; }}>
                    <Form position={[0, -0.43, 0]} size={[0.25, 0.55, 0.24]} color={style.coat} />
                    <Form position={[0, -0.76, 0.02]} size={[0.22, 0.13, 0.22]} color={civilian ? '#d6ccb5' : style.vest} />
                    <Form position={[0, -0.94, 0.04]} size={[0.19, 0.27, 0.17]} color={style.skin} />
                    {gesture === 'sign' && i === 0 && <mesh position={[0.1, -1.08, 0.22]} rotation={[0.55, 0, -0.3]}>
                        <cylinderGeometry args={[0.022, 0.035, 0.64, 5]} />
                        <meshStandardMaterial color="#c2a57c" />
                    </mesh>}
                </group>
            </group>)}
            <group ref={head} position={[0, 4.23, 0]}>
                <Form position={[0, 0.07, 0]} size={[0.33, 0.35, 0.31]} color={style.skin} />
                 {['lincoln','grant','lee','douglass'].includes(person)?<group position={[0,.648,.066]} scale={1.61}><LikenessHead profile={profile}/></group>:<>
                <Form position={[0, 0.76, -0.06]} size={[0.65, 0.77, 0.57]} color={style.hair} />
                {manes && [-1, 1].flatMap(side => [0, 1, 2, 3].map(i =>
                    <Form key={`${side}-${i}`} position={[side * (0.45 + (i % 2) * 0.15), 0.55 + i * 0.22, -0.13]}
                        size={[0.35, 0.28, 0.45]} color={i % 2 ? '#d9d2c1' : style.hair} rotation={side * 0.36} />))}
                <Form position={[0, 0.68, 0.22]} size={[person === 'lincoln' ? 0.46 : 0.52, 0.64, 0.43]} color={style.skin} />
                <Form position={[0, 0.46, 0.43]} size={[0.14, 0.24, 0.22]} color={style.skin} rotation={-0.06} />
                {[-1, 1].map(side => <group key={side}>
                    <Form position={[side * 0.47, 0.60, 0.19]} size={[0.13, 0.21, 0.14]} color={style.skin} />
                    <Form position={[side * 0.21, 0.72, 0.56]} size={[0.13, 0.051, 0.043]} color={style.hair} rotation={side * 0.1} />
                    <Form position={[side * 0.2, 0.641, 0.58]} size={[0.086, 0.037, 0.029]} color="#393335" />
                </group>)}
                {person !== 'escort' && person !== 'visitor' && <Form position={[0, 0.28, 0.35]}
                    size={[0.47, person === 'lincoln' ? 0.26 : 0.36, 0.38]} color={style.beard} />}
                {person === 'lincoln' && <Form position={[0, 0.41, 0.584]} size={[0.26, 0.105, 0.10]} color={style.skin} />}
                <Form position={[0, 0.378, 0.649]} size={[0.17, 0.025, 0.018]} color="#5a3c32" />
                </>}
                {hat && <group position={[0, 1.21, 0]}>
                    <mesh>
                        <cylinderGeometry args={[0.82, 0.81, 0.12, 24]} />
                        <meshStandardMaterial color={uniform ? style.vest : '#23262b'} roughness={0.89} />
                    </mesh>
                    <mesh position={[0, person === 'lincoln' ? 0.53 : 0.21, 0]}>
                        <cylinderGeometry args={[0.51, 0.56, person === 'lincoln' ? 1.03 : 0.40, 20]} />
                        <meshStandardMaterial color={uniform ? style.vest : '#292a2d'} roughness={0.88} />
                    </mesh>
                    <mesh position={[0, 0.12, 0]}>
                        <cylinderGeometry args={[0.566, 0.57, 0.15, 20]} />
                        <meshStandardMaterial color={uniform ? '#ad8950' : '#414044'} roughness={0.85} />
                    </mesh>
                </group>}
            </group>
        </group>
    </group>;
}
