import { LikenessHeadpiece } from '../likeness/Headpiece';
import { LikenessHead } from '../likeness/Head';
import { useLikeness } from '../likeness/useLikeness';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { feltTexture } from '../textures';

const UNIFORM = {
    churchill: { coat: '#303c49', shirt: '#e2d3ba', cuff: '#182331', skin: '#c58f72', hat: '#343237', form: 'homburg' },
    roosevelt: { coat: '#30394d', shirt: '#ded5c7', cuff: '#182634', skin: '#c79779', hat: '#777a72', form: 'bare' },
    eisenhower: { coat: '#535746', shirt: '#b7a276', cuff: '#424533', skin: '#b98668', hat: '#68634a', form: 'cap' },
    montgomery: { coat: '#9b8357', shirt: '#bda174', cuff: '#776445', skin: '#bd8d71', hat: '#2b302a', form: 'beret' },
    hitler: { coat: '#534537', shirt: '#c6b391', cuff: '#3d3129', skin: '#c18d72', hat: '#514232', form: 'bare' },
    rommel: { coat: '#77745b', shirt: '#b4a475', cuff: '#575746', skin: '#b78668', hat: '#858374', form: 'cap' },
} as const;

type Officer = keyof typeof UNIFORM;
type Gesture = 'rest' | 'papers' | 'speech';

function Fabric({ color }: { color: string }) {
    return <meshStandardMaterial color={color} map={feltTexture('#d9d5cc', [2, 2])} roughness={.97} />;
}

export function Portrait({ officer, position, facing = 0, gesture = 'rest', scale = 1 }: {
    officer: Officer; position: Vec3; facing?: number; gesture?: Gesture; scale?: number;
}) {
    const head = useRef<THREE.Group>(null);
    const palm = useRef<THREE.Group>(null);
    const cut = UNIFORM[officer];
    const profile = useLikeness(officer, cut.skin);
    const civilian = officer === 'churchill' || officer === 'roosevelt' || officer === 'hitler';
    const broad = officer === 'churchill' ? 1.13 : 1;
    const isSpeaking = gesture === 'speech';
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        if (head.current) {
            head.current.rotation.y = Math.sin(t * .49 + .3) * .14;
            head.current.rotation.x = (gesture === 'papers' ? .12 : -.045) + Math.sin(t * 1.1) * .04;
        }
        if (palm.current) palm.current.rotation.x = (isSpeaking ? -1.01 : gesture === 'papers' ? -.85 : -.08) + Math.sin(t * 1.45) * (isSpeaking ? .16 : .045);
    });

    return (
        <group position={position} rotation={[0, facing, 0]} scale={scale}>
            <group scale={[broad, 1, 1]}>
                <mesh position={[0, 3.18, 0]} scale={[1, 1, .65]} castShadow>
                    <cylinderGeometry args={[.89, .71, 1.93, 8]} /><Fabric color={cut.coat} />
                </mesh>
                <mesh position={[0, 2.07, 0]} scale={[1, 1, .62]} castShadow>
                    <cylinderGeometry args={[.71, .77, .5, 8]} /><Fabric color={cut.coat} />
                </mesh>
                <mesh position={[0, 3.73, .53]} scale={[.42, .72, .055]}>
                    <coneGeometry args={[.78, 1.22, 3]} /><meshStandardMaterial color={cut.shirt} />
                </mesh>
                <mesh position={[0, 3.66, .581]} rotation={[0, 0, officer === 'churchill' ? Math.PI / 2 : 0]}>
                    {officer === 'churchill' ? <boxGeometry args={[.15, .41, .105]} /> : <boxGeometry args={[.13, .63, .08]} />}
                    <meshStandardMaterial color={officer === 'churchill' ? '#78403d' : cut.cuff} />
                </mesh>
                {[-1, 1].map(side => (
                    <group key={side}>
                        <mesh position={[side * .27, 3.6, .52]} rotation={[0, 0, side * -.28]}>
                            <boxGeometry args={[.26, 1.0, .14]} /><Fabric color={cut.cuff} />
                        </mesh>
                        <mesh position={[side * .38, 1.18, .02]} rotation={[0, 0, side * -.031]} castShadow>
                            <cylinderGeometry args={[.33, .21, 1.9, 7]} /><Fabric color={cut.coat} />
                        </mesh>
                        <mesh position={[side * .42, .24, .18]} castShadow>
                            <boxGeometry args={[.49, .38, .82]} /><meshStandardMaterial color="#262525" roughness={.71} />
                        </mesh>
                        <group position={[side * .76, 3.79, 0]} rotation={[side === -1 ? -.24 : isSpeaking ? -.59 : -.16, 0, side * .17]}>
                            <mesh position={[0, -.42, 0]} castShadow>
                                <cylinderGeometry args={[.32, .25, 1.02, 7]} /><Fabric color={cut.coat} />
                            </mesh>
                            <group ref={side === 1 ? palm : undefined} position={[0, -.87, 0]} rotation={[-.32, 0, 0]}>
                                <mesh position={[0, -.37, 0]} castShadow>
                                    <cylinderGeometry args={[.25, .182, .75, 7]} /><Fabric color={cut.coat} />
                                </mesh>
                                <mesh position={[0, -.73, 0]}>
                                    <cylinderGeometry args={[.184, .172, .16, 8]} /><Fabric color={civilian ? cut.shirt : cut.cuff} />
                                </mesh>
                                <mesh position={[0, -.87, .02]} scale={[.75, 1.13, .54]}>
                                    <sphereGeometry args={[.235, 9, 7]} /><meshStandardMaterial color={profile.skin} />
                                </mesh>
                            </group>
                        </group>
                    </group>
                ))}
                {!civilian && <mesh position={[-.45, 3.57, .52]}><boxGeometry args={[.28, .09, .13]} /><meshStandardMaterial color="#ae8e53" metalness={.3} /></mesh>}
                {[2.6, 2.98, 3.31].map(y => <mesh key={y} position={[.04, y, .514]}><sphereGeometry args={[.051, 6, 5]} /><meshStandardMaterial color={civilian ? '#262421' : '#a18452'} metalness={.4} /></mesh>)}
            </group>
            <group ref={head} position={[0, 4.62, 0]}>
                <mesh position={[0, -.48, 0]}>
                    <cylinderGeometry args={[.22, .249, .32, 12]} />
                    <meshStandardMaterial color={profile.skin} roughness={.84} />
                </mesh>
                <group scale={1.46}>
                    <LikenessHead profile={profile} />
                    {cut.form === 'cap' && <LikenessHeadpiece style="service-cap" accent={cut.cuff} hat={cut.hat} />}
                </group>
                {cut.form === 'homburg' && <>
                    <mesh position={[0, .48, .02]} scale={[1.18, 1, .91]} rotation={[.09, 0, -.05]} castShadow><cylinderGeometry args={[.72, .78, .11, 24]} /><Fabric color="#242328" /></mesh>
                    <mesh position={[0, .71, -.025]} scale={[1.04, 1, .83]} castShadow><cylinderGeometry args={[.51, .64, .4, 18]} /><Fabric color={cut.hat} /></mesh>
                    <mesh position={[0, .56, -.023]} scale={[1.04, 1, .83]}><cylinderGeometry args={[.623, .638, .1, 18]} /><Fabric color="#202126" /></mesh>
                </>}
                {cut.form === 'beret' && <group rotation={[.06, 0, -.15]}>
                    <mesh position={[.11, .655, -.065]} scale={[1.18, .35, .95]} castShadow>
                        <sphereGeometry args={[.65, 28, 16]} /><Fabric color={cut.hat} />
                    </mesh>
                    <mesh position={[0, .478, -.029]} scale={[1, .20, .89]}>
                        <sphereGeometry args={[.58, 24, 12]} /><Fabric color="#242721" />
                    </mesh>
                    {[-.32, -.16].map((x, i) => <mesh key={x} position={[x, .562 + i * .013, .519 + i * .024]} scale={[.72, 1, .34]}>
                        <octahedronGeometry args={[.069]} /><meshStandardMaterial color={i ? '#c0a06b' : '#b2b4a8'} metalness={.44} roughness={.46} />
                    </mesh>)}
                </group>}
            </group>
        </group>
    );
}
