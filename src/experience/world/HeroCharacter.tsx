import { WorkClothes } from "./WorkClothes";
import { useMemo, useRef, type CSSProperties, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { useExperience } from '../store';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { LikenessHead } from './likeness/Head';
import { LikenessHeadpiece } from './likeness/Headpiece';
import { getLikeness } from './likeness/profiles';
import { feltTexture, softSprite } from './textures';
import type { CastPlacement, CharacterDef, CharacterPose } from '../types';

const FUR = '#6b4a32';
const STEEL = '#a7b0ba';
const GOLD = '#d9a441';

function Headwear({ outfit, accent, hat }: Pick<CharacterDef, 'outfit' | 'accent' | 'hat'>) {
    switch (outfit) {
        case 'suit': case 'labcoat': case 'scrubs': case 'jumpsuit': case 'casual': case 'fatigues':
            return null;
        case 'stovepipe':
            // dark hair under a tall silk stovepipe hat
            return (
                <group>

                    <group position={[0, 0.34, -0.04]} rotation={[-0.08, 0, 0]}>
                        <mesh castShadow position={[0, 0, 0]}>
                            <cylinderGeometry args={[0.62, 0.62, 0.04, 28]} />
                            <meshStandardMaterial color="#121214" roughness={0.45} />
                        </mesh>
                        <mesh castShadow position={[0, 0.5, 0]}>
                            <cylinderGeometry args={[0.38, 0.35, 1.0, 28]} />
                            <meshStandardMaterial color="#121214" roughness={0.35} metalness={0.1} />
                        </mesh>
                        <mesh position={[0, 0.1, 0]}>
                            <cylinderGeometry args={[0.36, 0.36, 0.14, 28]} />
                            <meshStandardMaterial color="#2a2a2e" roughness={0.6} />
                        </mesh>
                    </group>
                </group>
            );
        case 'homburg':
            // black homburg hat with a curled brim and silk band
            return (
                <group>

                    <group position={[0, 0.33, -0.04]} rotation={[-0.08, 0, 0]}>
                        <mesh castShadow scale={[1, 1, 0.92]}>
                            <cylinderGeometry args={[0.62, 0.64, 0.04, 28]} />
                            <meshStandardMaterial color={hat ?? '#151517'} roughness={0.55} />
                        </mesh>
                        <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.92, 1]}>
                            <torusGeometry args={[0.62, 0.035, 6, 28]} />
                            <meshStandardMaterial color={hat ?? '#151517'} roughness={0.55} />
                        </mesh>
                        <mesh castShadow position={[0, 0.24, 0]} scale={[1, 1, 0.9]}>
                            <cylinderGeometry args={[0.34, 0.38, 0.46, 24]} />
                            <meshStandardMaterial color={hat ?? '#151517'} roughness={0.5} />
                        </mesh>
                        <mesh position={[0, 0.07, 0]} scale={[1, 1, 0.9]}>
                            <cylinderGeometry args={[0.385, 0.385, 0.1, 24]} />
                            <meshStandardMaterial color="#2c2c30" roughness={0.3} />
                        </mesh>
                    </group>
                </group>
            );
        case 'peaked-cap':
            // officer's peaked cap: crown, coloured band, glossy visor and badge
            return (
                <group>

                    <group position={[0, 0.3, -0.02]} rotation={[-0.1, 0, 0]}>
                        <mesh castShadow position={[0, 0.2, -0.03]} scale={[1, 0.5, 1.08]}>
                            <cylinderGeometry args={[0.58, 0.44, 0.5, 26]} />
                            <meshStandardMaterial color={hat ?? '#5a5c48'} roughness={0.85} />
                        </mesh>
                        <mesh position={[0, 0.05, 0]}>
                            <cylinderGeometry args={[0.45, 0.45, 0.16, 26]} />
                            <meshStandardMaterial color={accent} roughness={0.7} />
                        </mesh>
                        <mesh position={[0, -0.02, 0.36]} rotation={[0.45, 0, 0]} scale={[1, 1, 0.7]}>
                            <cylinderGeometry args={[0.42, 0.42, 0.03, 20, 1, false, -Math.PI / 2.6, (Math.PI * 2) / 2.6]} />
                            <meshStandardMaterial color="#121212" roughness={0.2} metalness={0.3} />
                        </mesh>
                        <mesh position={[0, 0.22, 0.47]} rotation={[-0.3, 0, 0]}>
                            <cylinderGeometry args={[0.09, 0.09, 0.03, 10]} />
                            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                        </mesh>
                    </group>
                </group>
            );
        case 'beret':
            // black tank-corps beret pulled to one side, with two cap badges
            return (
                <group>

                    <group position={[0.05, 0.38, -0.03]} rotation={[-0.08, 0, -0.2]}>
                        <mesh castShadow scale={[1, 0.3, 1]}>
                            <sphereGeometry args={[0.5, 24, 14]} />
                            <meshStandardMaterial color={hat ?? '#141416'} roughness={0.95} />
                        </mesh>
                        {[-0.14, 0.14].map((x) => (
                            <mesh key={x} position={[x - 0.1, 0.03, 0.46]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
                                <cylinderGeometry args={[0.07, 0.07, 0.03, 8]} />
                                <meshStandardMaterial color={x < 0 ? GOLD : '#c9ccd1'} metalness={0.8} roughness={0.3} />
                            </mesh>
                        ))}
                    </group>
                </group>
            );
        case 'frock-coat':
        case 'statesman':
            return null;
        case 'pickelhaube':
            // black leather spiked helmet with brass eagle plate
            return (
                <group>

                    <group position={[0, 0.28, -0.04]} rotation={[-0.12, 0, 0]}>
                        <mesh castShadow scale={[1, 0.85, 1.05]}>
                            <sphereGeometry args={[0.47, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
                            <meshStandardMaterial color="#121214" roughness={0.3} metalness={0.2} />
                        </mesh>
                        {/* front visor and neck guard */}
                        <mesh position={[0, 0.02, 0.3]} rotation={[0.35, 0, 0]}>
                            <cylinderGeometry args={[0.5, 0.5, 0.03, 20, 1, false, -Math.PI / 3, (Math.PI * 2) / 3]} />
                            <meshStandardMaterial color="#121214" roughness={0.3} />
                        </mesh>
                        <mesh position={[0, 0.04, -0.3]} rotation={[-0.4, 0, 0]}>
                            <cylinderGeometry args={[0.5, 0.5, 0.03, 20, 1, false, Math.PI * 0.66, (Math.PI * 2) / 3]} />
                            <meshStandardMaterial color="#121214" roughness={0.3} />
                        </mesh>
                        <mesh position={[0, 0.2, 0.42]} rotation={[-0.35, 0, 0]}>
                            <cylinderGeometry args={[0.14, 0.14, 0.03, 6]} />
                            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                        </mesh>
                        {/* the spike */}
                        <mesh position={[0, 0.42, 0]}>
                            <cylinderGeometry args={[0.07, 0.09, 0.08, 10]} />
                            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                        </mesh>
                        <mesh castShadow position={[0, 0.6, 0]}>
                            <coneGeometry args={[0.05, 0.3, 10]} />
                            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                        </mesh>
                    </group>
                </group>
            );
        case 'plumed-helmet':
            // Austrian general's cocked hat with a cascade of green feathers
            return (
                <group>

                    <group position={[0, 0.34, -0.04]}>
                        <mesh castShadow rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[1, 1, 0.55]}>
                            <cylinderGeometry args={[0.6, 0.6, 0.3, 24, 1, false, Math.PI / 2, Math.PI]} />
                            <meshStandardMaterial color="#141418" roughness={0.6} side={THREE.DoubleSide} />
                        </mesh>
                        {Array.from({ length: 11 }, (_, i) => {
                            const a = (i / 10 - 0.5) * 2.4;
                            return (
                                <mesh key={i} castShadow position={[Math.sin(a) * 0.32, 0.3 + Math.cos(a) * 0.12, Math.cos(a) * 0.05]} rotation={[0, 0, -a * 0.9]} scale={[0.12, 0.42, 0.06]}>
                                    <sphereGeometry args={[1, 10, 8]} />
                                    <meshStandardMaterial color={i % 2 ? '#2f7a3a' : '#3f9a4a'} roughness={0.8} />
                                </mesh>
                            );
                        })}
                        <mesh position={[0.36, 0.16, 0.1]}>
                            <sphereGeometry args={[0.07, 10, 8]} />
                            <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} />
                        </mesh>
                    </group>
                </group>
            );
        case 'civil-war-general':
            // felt slouch hat with a gold cord
            return (
                <group>

                    <group position={[0, 0.33, -0.04]} rotation={[-0.12, 0, 0]}>
                        <mesh castShadow position={[0, 0, 0]} scale={[1, 1, 0.95]}>
                            <cylinderGeometry args={[0.7, 0.72, 0.04, 28]} />
                            <meshStandardMaterial color={hat ?? '#1b1b1d'} roughness={0.9} />
                        </mesh>
                        <mesh castShadow position={[0, 0.2, 0]} scale={[1, 0.8, 1]}>
                            <sphereGeometry args={[0.4, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                            <meshStandardMaterial color={hat ?? '#1b1b1d'} roughness={0.9} />
                        </mesh>
                        <mesh position={[0, 0.02, 0]}>
                            <cylinderGeometry args={[0.41, 0.41, 0.2, 24, 1, true]} />
                            <meshStandardMaterial color={hat ?? '#1b1b1d'} roughness={0.9} side={THREE.DoubleSide} />
                        </mesh>
                        <mesh position={[0, 0.08, 0]}>
                            <torusGeometry args={[0.41, 0.02, 6, 28]} />
                            <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.35} />
                        </mesh>
                    </group>
                </group>
            );
        case 'colonial-general':
            // powdered hair under a black tricorne edged in gold
            return (
                <group>

                    <group position={[0, 0.36, -0.04]} rotation={[-0.1, 0, 0]}>
                        <mesh castShadow position={[0, 0.08, 0]}>
                            <cylinderGeometry args={[0.3, 0.38, 0.26, 20]} />
                            <meshStandardMaterial color="#17171b" roughness={0.75} />
                        </mesh>
                        {/* flat brim, then three sides cocked up into a triangle with a point at the front */}
                        <mesh castShadow position={[0, -0.03, 0]}>
                            <cylinderGeometry args={[0.66, 0.66, 0.04, 3]} />
                            <meshStandardMaterial color="#17171b" roughness={0.75} />
                        </mesh>
                        {[Math.PI / 3, Math.PI, (Math.PI * 5) / 3].map((a) => (
                            <group key={a} rotation={[0, a, 0]}>
                                <group position={[0, -0.02, 0.33]} rotation={[0.32, 0, 0]}>
                                    <mesh castShadow position={[0, 0.15, 0]}>
                                        <boxGeometry args={[1.14, 0.3, 0.04]} />
                                        <meshStandardMaterial color="#17171b" roughness={0.75} />
                                    </mesh>
                                    <mesh position={[0, 0.3, 0.01]}>
                                        <boxGeometry args={[1.16, 0.035, 0.06]} />
                                        <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.35} />
                                    </mesh>
                                </group>
                            </group>
                        ))}
                        {/* black cockade on the left side */}
                        <mesh position={[-0.3, 0.16, 0.22]} rotation={[0.3, -Math.PI / 3, 0]}>
                            <cylinderGeometry args={[0.08, 0.08, 0.03, 12]} />
                            <meshStandardMaterial color="#111111" roughness={0.6} />
                        </mesh>
                    </group>
                </group>
            );
        case 'queen':
            return (
                <group position={[.21, .51, -.01]} rotation={[-.22, 0, -.3]}>
                    <mesh>
                        <torusGeometry args={[.073, .028, 8, 16]} />
                        <meshStandardMaterial color={accent} roughness={0.62} />
                    </mesh>
                    <mesh position={[0, .156, -.027]} scale={[.55, 1, .19]}>
                        <sphereGeometry args={[.19, 14, 10]} />
                        <meshStandardMaterial color="#eee2cd" roughness={0.92} />
                    </mesh>
                </group>
            );
        case 'napoleonic':
            // short unpowdered hair and the bicorne worn side to side
            return (
                <group>
                    <group position={[0, 0.3, -0.02]}>
                        <mesh castShadow rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.62]}>
                            <cylinderGeometry args={[0.78, 0.78, 0.34, 28, 1, false, Math.PI / 2, Math.PI]} />
                            <meshStandardMaterial color="#141418" roughness={0.75} side={THREE.DoubleSide} />
                        </mesh>
                        <mesh position={[0.36, 0.2, 0.18]}>
                            <cylinderGeometry args={[0.1, 0.1, 0.03, 14]} />
                            <meshStandardMaterial color="#c4232f" roughness={0.6} />
                        </mesh>
                        <mesh position={[0.36, 0.2, 0.2]}>
                            <cylinderGeometry args={[0.06, 0.06, 0.03, 14]} />
                            <meshStandardMaterial color="#f2efe6" roughness={0.6} />
                        </mesh>
                    </group>
                </group>
            );
        case 'king':
            // powdered wig under a jewelled crown
            return (
                <group>

                    <group position={[0, 0.36, -0.02]}>
                        <mesh castShadow>
                            <cylinderGeometry args={[0.34, 0.34, 0.18, 24, 1, true]} />
                            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
                        </mesh>
                        <mesh position={[0, 0.12, 0]} scale={[1, 0.6, 1]}>
                            <sphereGeometry args={[0.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                            <meshStandardMaterial color="#8c1023" roughness={0.6} />
                        </mesh>
                        {Array.from({ length: 8 }, (_, i) => {
                            const a = (i / 8) * Math.PI * 2;
                            return (
                                <mesh key={i} position={[Math.sin(a) * 0.34, 0.14, Math.cos(a) * 0.34]}>
                                    {i % 2 === 0 ? <octahedronGeometry args={[0.06]} /> : <sphereGeometry args={[0.04, 8, 6]} />}
                                    <meshStandardMaterial color={i % 2 === 0 ? GOLD : '#f2efe6'} metalness={0.7} roughness={0.25} />
                                </mesh>
                            );
                        })}
                        <mesh position={[0, 0.34, 0]}>
                            <boxGeometry args={[0.04, 0.16, 0.04]} />
                            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                        </mesh>
                        <mesh position={[0, 0.36, 0]}>
                            <boxGeometry args={[0.12, 0.04, 0.04]} />
                            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                        </mesh>
                        <mesh position={[0, 0.02, 0.34]}>
                            <sphereGeometry args={[0.05, 10, 8]} />
                            <meshStandardMaterial color="#1d3fa8" roughness={0.2} metalness={0.3} emissive="#081a50" />
                        </mesh>
                    </group>
                </group>
            );
        case 'emir':
            // brocade crown cone with a fur band and a ruby, as in the portrait
            return (
                <group position={[0, 0.3, -0.02]}>
                    <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[0.38, 0.13, 10, 24]} />
                        <meshStandardMaterial color={FUR} roughness={1} />
                    </mesh>
                    <mesh castShadow position={[0, 0.3, 0]}>
                        <coneGeometry args={[0.34, 0.62, 20]} />
                        <meshStandardMaterial color={accent} roughness={0.45} metalness={0.45} />
                    </mesh>
                    <mesh position={[0, 0.2, 0.3]}>
                        <sphereGeometry args={[0.06, 10, 8]} />
                        <meshStandardMaterial color="#b3122e" roughness={0.2} metalness={0.3} emissive="#5a0010" />
                    </mesh>
                </group>
            );
        case 'general':
            return (
                <group position={[0, 0.3, 0]}>
                    <mesh castShadow position={[0, 0.12, 0]}>
                        <coneGeometry args={[0.44, 0.55, 18]} />
                        <meshStandardMaterial color={STEEL} roughness={0.3} metalness={0.8} />
                    </mesh>
                    <mesh position={[0, 0.48, 0]}>
                        <cylinderGeometry args={[0.02, 0.04, 0.3, 6]} />
                        <meshStandardMaterial color={STEEL} metalness={0.8} roughness={0.3} />
                    </mesh>
                </group>
            );
        case 'scholar':
        case 'prince':
        default: {
            // layered turban; the prince gets a jewelled plume
            const big = outfit === 'scholar';
            return (
                <group position={[0, 0.3, -0.02]}>
                    <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[big ? 0.4 : 0.36, big ? 0.17 : 0.14, 12, 24]} />
                        <meshStandardMaterial color="#f2ead8" roughness={0.9} />
                    </mesh>
                    <mesh castShadow position={[0, 0.16, 0]} scale={[1, 0.75, 1]}>
                        <sphereGeometry args={[big ? 0.4 : 0.34, 18, 14]} />
                        <meshStandardMaterial color="#efe5cf" roughness={0.9} />
                    </mesh>
                    {!big && (
                        <group position={[0, 0.2, 0.33]}>
                            <mesh>
                                <sphereGeometry args={[0.055, 10, 8]} />
                                <meshStandardMaterial color={accent} metalness={0.6} roughness={0.25} />
                            </mesh>
                            <mesh position={[0, 0.2, -0.04]} rotation={[-0.25, 0, 0]}>
                                <coneGeometry args={[0.05, 0.4, 8]} />
                                <meshStandardMaterial color="#f7f1e3" roughness={0.8} />
                            </mesh>
                        </group>
                    )}
                </group>
            );
        }
    }
}

/** 18th-century silhouette: knee breeches, stockings, buckled shoes, a long
    coat open over a waistcoat, with turned-back facings in the accent colour. */
/** 1860s body: long trousers, knee-length frock coat, waistcoat, white collar and black tie. */
type LegRefs = [RefObject<THREE.Group | null>, RefObject<THREE.Group | null>];

function FrockBody({ coat, accent, trousers, military, tunic = false, bowTie = false, legs }: {
    legs?: LegRefs;
    coat: string;
    accent: string;
    trousers: string;
    military: boolean;
    tunic?: boolean;
    bowTie?: boolean;
}) {
    return (
        <group>
            {[-0.22, 0.22].map((x, i) => (
                <group key={x} ref={legs?.[i]} position={[x, 1.24, 0]}><group position={[0, -1.24, 0]}>
                    <mesh castShadow position={[0, 0.08, 0.06]}>
                        <boxGeometry args={[0.24, 0.14, 0.42]} />
                        <meshStandardMaterial color="#121212" roughness={0.45} />
                    </mesh>
                    <mesh castShadow position={[0, 0.66, 0]}>
                        <cylinderGeometry args={[0.19, 0.15, 1.16, 12]} />
                        <meshStandardMaterial color={trousers} roughness={0.85} />
                    </mesh>
                    {tunic && (
                        <mesh castShadow position={[0, 0.42, 0]}>
                            <cylinderGeometry args={[0.18, 0.17, 0.8, 12]} />
                            <meshStandardMaterial color="#141210" roughness={0.35} metalness={0.1} />
                        </mesh>
                    )}
                    {military && !tunic && (
                        <mesh position={[x > 0 ? 0.19 : -0.19, 0.66, 0]}>
                            <boxGeometry args={[0.02, 1.1, 0.06]} />
                            <meshStandardMaterial color={accent} roughness={0.6} />
                        </mesh>
                    )}
                </group></group>
            ))}
            {/* waistcoat */}
            <mesh castShadow position={[0, 1.6, 0.02]}>
                <cylinderGeometry args={[0.45, 0.44, 1.0, 20]} />
                <meshStandardMaterial color={military ? coat : '#1f1d1c'} roughness={0.75} />
            </mesh>
            {/* knee-length skirt of the frock coat */}
            <mesh castShadow receiveShadow position={[0, tunic ? 1.3 : 1.02, 0]}>
                <cylinderGeometry args={[0.5, tunic ? 0.58 : 0.66, tunic ? 0.64 : 1.2, 24, 1, true, Math.PI * (military ? 0.04 : 0.12), Math.PI * (military ? 1.92 : 1.76)]} />
                <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.75} side={THREE.DoubleSide} />
            </mesh>
            {/* chest */}
            <mesh castShadow position={[0, 1.94, -0.02]}>
                <cylinderGeometry args={[0.52, 0.5, 0.8, 24, 1, true, Math.PI * (military ? 0.04 : 0.2), Math.PI * (military ? 1.92 : 1.6)]} />
                <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.75} side={THREE.DoubleSide} />
            </mesh>
            {military ? (
                <>
                    {/* double row of buttons and a sash at the waist */}
                    {[-0.13, 0.13].map((x) =>
                        [1.5, 1.7, 1.9, 2.1].map((y) => (
                            <mesh key={`${x}${y}`} position={[x, y, 0.5]}>
                                <sphereGeometry args={[0.035, 8, 6]} />
                                <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} />
                            </mesh>
                        )),
                    )}
                    <mesh position={[0, 1.36, 0]}>
                        <cylinderGeometry args={[0.53, 0.53, 0.14, 24]} />
                        <meshStandardMaterial color={accent} roughness={0.6} />
                    </mesh>
                </>
            ) : (
                /* lapels */
                [-1, 1].map((sd) => (
                    <mesh key={sd} position={[sd * 0.2, 1.98, 0.44]} rotation={[-0.2, sd * 0.4, sd * 0.25]}>
                        <boxGeometry args={[0.14, 0.6, 0.04]} />
                        <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.6} />
                    </mesh>
                ))
            )}
            {/* white shirt collar and black tie */}
            <mesh position={[0, 2.3, 0.1]}>
                <cylinderGeometry args={[0.24, 0.3, 0.14, 18]} />
                <meshStandardMaterial color="#f4f2ec" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.24, 0.34]} scale={[1.6, 0.7, 0.6]}>
                <sphereGeometry args={[0.07, 10, 8]} />
                <meshStandardMaterial color="#0f0f10" roughness={0.6} />
            </mesh>
            {bowTie && [-1, 1].map((side) => (
                <mesh key={side} position={[side * 0.125, 2.25, 0.355]} rotation={[0, side * 0.21, side * 0.15]}>
                    <boxGeometry args={[0.15, 0.09, 0.04]} />
                    <meshStandardMaterial color="#1a222d" roughness={0.65} />
                </mesh>
            ))}
            {[-1, 1].map((sd) => (
                <group key={sd} position={[sd * 0.49, 2.23, 0]}>
                    <mesh castShadow scale={[1.07, 0.62, 0.96]}>
                        <sphereGeometry args={[0.205, 12, 9]} />
                        <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.75} />
                    </mesh>
                    {military && (
                        <mesh position={[0, 0.2, 0]} rotation={[0, 0, sd * 0.2]}>
                            <boxGeometry args={[0.16, 0.04, 0.34]} />
                            <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.35} />
                        </mesh>
                    )}
                </group>
            ))}
        </group>
    );
}

function CoatBody({ coat, accent, breeches, epaulettes, legs }: { legs: LegRefs; coat: string; accent: string; breeches: string; epaulettes: boolean }) {
    return (
        <group>
            {[-0.22, 0.22].map((x, i) => (
                <group key={x} ref={legs[i]} position={[x, 1.2, 0]}><group position={[0,-1.2,0]}>
                    <mesh castShadow position={[0, 0.08, 0.06]}>
                        <boxGeometry args={[0.24, 0.14, 0.42]} />
                        <meshStandardMaterial color="#141414" roughness={0.5} />
                    </mesh>
                    <mesh position={[0, 0.16, 0.25]}>
                        <boxGeometry args={[0.12, 0.05, 0.03]} />
                        <meshStandardMaterial color="#c9ccd1" metalness={0.8} roughness={0.3} />
                    </mesh>
                    {/* white stockings */}
                    <mesh castShadow position={[0, 0.48, 0]}>
                        <cylinderGeometry args={[0.13, 0.11, 0.6, 12]} />
                        <meshStandardMaterial color="#efece4" roughness={0.85} />
                    </mesh>
                    {/* breeches */}
                    <mesh castShadow position={[0, 0.98, 0]}>
                        <cylinderGeometry args={[0.2, 0.15, 0.5, 12]} />
                        <meshStandardMaterial color={breeches} roughness={0.8} />
                    </mesh>
                </group></group>
            ))}
            {/* waistcoat */}
            <mesh castShadow position={[0, 1.55, 0.02]}>
                <cylinderGeometry args={[0.46, 0.44, 1.0, 20]} />
                <meshStandardMaterial color={breeches} roughness={0.75} />
            </mesh>
            {/* coat: open skirt (C-shaped) + closed chest */}
            <mesh castShadow receiveShadow position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.5, 0.7, 1.0, 24, 1, true, Math.PI * 0.16, Math.PI * 1.68]} />
                <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.7} side={THREE.DoubleSide} />
            </mesh>
            {/* facings along the opening */}
            {[-1, 1].map((sd) => (
                <mesh key={sd} position={[sd * 0.17, 1.35, 0.5]} rotation={[-0.15, sd * 0.35, sd * 0.12]}>
                    <boxGeometry args={[0.13, 1.4, 0.04]} />
                    <meshStandardMaterial color={accent} roughness={0.6} />
                </mesh>
            ))}
            <mesh castShadow position={[0, 1.98, -0.04]}>
                <cylinderGeometry args={[0.52, 0.5, 0.72, 24, 1, true, Math.PI * 0.22, Math.PI * 1.56]} />
                <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.7} side={THREE.DoubleSide} />
            </mesh>
            {/* gilt buttons */}
            {[1.25, 1.45, 1.65, 1.85, 2.05].map((y) => (
                <mesh key={y} position={[0, y, 0.47]}>
                    <sphereGeometry args={[0.035, 8, 6]} />
                    <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} />
                </mesh>
            ))}
            {/* white cravat */}
            <mesh position={[0, 2.26, 0.22]} rotation={[0.3, 0, 0]}>
                <coneGeometry args={[0.16, 0.3, 10]} />
                <meshStandardMaterial color="#f5f2ea" roughness={0.9} />
            </mesh>
            <mesh position={[0, 2.34, 0]}>
                <cylinderGeometry args={[0.26, 0.42, 0.14, 20]} />
                <meshStandardMaterial color={accent} roughness={0.6} />
            </mesh>
            {[-1, 1].map((sd) => (
                <group key={sd} position={[sd * 0.56, 2.22, 0]}>
                    <mesh castShadow>
                        <sphereGeometry args={[0.22, 14, 12]} />
                        <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.7} />
                    </mesh>
                    {epaulettes && (
                        <group position={[0, 0.16, 0]}>
                            <mesh>
                                <cylinderGeometry args={[0.2, 0.22, 0.06, 14]} />
                                <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                            </mesh>
                            <mesh position={[0, -0.1, 0]}>
                                <cylinderGeometry args={[0.23, 0.24, 0.16, 14, 1, true]} />
                                <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.5} side={THREE.DoubleSide} />
                            </mesh>
                        </group>
                    )}
                </group>
            ))}
        </group>
    );
}

/** Royal mantle: velvet cape down the back with an ermine edge. */
function ErmineCape({ color }: { color: string }) {
    const spots = useMemo(() => Array.from({ length: 14 }, (_, i) => {
        const a = Math.PI * 0.62 + (i / 13) * Math.PI * 0.76;
        return [Math.sin(a) * 0.86, 0.2 + (i % 3) * 0.08, Math.cos(a) * 0.86] as [number, number, number];
    }), []);
    return (
        <group>
            <mesh castShadow position={[0, 1.2, -0.04]}>
                <cylinderGeometry args={[0.58, 0.88, 2.1, 24, 1, true, Math.PI * 0.6, Math.PI * 0.8]} />
                <meshStandardMaterial color={color} roughness={0.55} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.25, -0.04]}>
                <cylinderGeometry args={[0.85, 0.9, 0.24, 24, 1, true, Math.PI * 0.6, Math.PI * 0.8]} />
                <meshStandardMaterial color="#f4f1ea" roughness={1} side={THREE.DoubleSide} />
            </mesh>
            {spots.map((p, i) => (
                <mesh key={i} position={[p[0] * 1.03, p[1], p[2] * 1.03 - 0.04]}>
                    <boxGeometry args={[0.03, 0.07, 0.03]} />
                    <meshStandardMaterial color="#111111" />
                </mesh>
            ))}
        </group>
    );
}

/** Upper arm and forearm pivot independently around the elbow. */
type ModernOutfit = 'suit' | 'labcoat' | 'scrubs' | 'jumpsuit' | 'casual' | 'fatigues';
const MODERN = new Set<string>(['suit', 'labcoat', 'scrubs', 'jumpsuit', 'casual', 'fatigues']);

/** Twentieth-century-and-later bodies: separate legs that swing at the hip when the figure walks. */
function ModernBody({ outfit, main, accent, trousers, legs }: {
    outfit: ModernOutfit;
    main: string;
    accent: string;
    trousers: string;
    legs?: LegRefs;
}) {
    const future = outfit === 'jumpsuit';
    const coat = outfit === 'labcoat' ? '#f1f3f2' : main;
    const shoe = future ? '#dfe6ea' : outfit === 'fatigues' ? '#2b241c' : outfit === 'scrubs' ? '#e9ecec' : '#17171a';
    const legColor = outfit === 'scrubs' || future || outfit === 'fatigues' ? main : trousers;
    const lapel = useMemo(() => `#${new THREE.Color(coat).multiplyScalar(0.62).getHexString()}`, [coat]);
    return (
        <group>
            {[-0.2, 0.2].map((x, i) => (
                <group key={x} ref={legs?.[i]} position={[x, 1.26, 0]}>
                    <mesh castShadow position={[0, -0.58, 0]}>
                        <cylinderGeometry args={[0.2, 0.15, 1.16, 12]} />
                        <meshStandardMaterial color={legColor} roughness={0.85} />
                    </mesh>
                    <mesh castShadow position={[0, -1.17, 0.07]}>
                        <boxGeometry args={[0.25, 0.16, 0.46]} />
                        <meshStandardMaterial color={shoe} roughness={0.5} />
                    </mesh>
                    {(future || outfit === 'fatigues') && (
                        <mesh castShadow position={[0, -0.95, 0]}>
                            <cylinderGeometry args={[0.175, 0.17, 0.36, 12]} />
                            <meshStandardMaterial color={future ? accent : '#2b241c'} roughness={0.5} metalness={future ? 0.3 : 0} />
                        </mesh>
                    )}
                </group>
            ))}
            {/* hips and torso */}
            <mesh castShadow position={[0, 1.3, 0]}>
                <cylinderGeometry args={[0.44, 0.4, 0.3, 18]} />
                <meshStandardMaterial color={legColor} roughness={0.85} />
            </mesh>
            <mesh castShadow position={[0, 1.86, 0]}>
                <cylinderGeometry args={[0.52, 0.44, 0.92, 22]} />
                <meshStandardMaterial color={outfit === 'labcoat' ? main : coat} roughness={future ? 0.45 : 0.8} metalness={future ? 0.15 : 0} />
            </mesh>
            {[-1, 1].map((sd) => (
                <mesh key={sd} castShadow position={[sd * 0.49, 2.23, 0]} scale={[1.07, 0.62, 0.96]}>
                    <sphereGeometry args={[0.205, 12, 9]} />
                    <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.75} />
                </mesh>
            ))}
            {outfit === 'labcoat' && (
                <>
                    <mesh castShadow position={[0, 1.5, 0]}>
                        <cylinderGeometry args={[0.55, 0.6, 1.7, 22, 1, true, Math.PI * 0.11, Math.PI * 1.78]} />
                        <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.8} side={THREE.DoubleSide} />
                    </mesh>
                    <mesh position={[0.24, 1.95, 0.5]}>
                        <boxGeometry args={[0.16, 0.2, 0.03]} />
                        <meshStandardMaterial color={accent} roughness={0.5} />
                    </mesh>
                </>
            )}
            {outfit === 'suit' && (
                <>
                    <mesh position={[0, 2.0, 0.455]} rotation={[-0.06, 0, 0]}>
                        <boxGeometry args={[0.2, 0.56, 0.04]} />
                        <meshStandardMaterial color="#f3f1ec" roughness={0.8} />
                    </mesh>
                    <mesh position={[0, 1.97, 0.485]} rotation={[-0.06, 0, 0]}>
                        <boxGeometry args={[0.07, 0.5, 0.03]} />
                        <meshStandardMaterial color={accent} roughness={0.55} />
                    </mesh>
                    {[-1, 1].map((sd) => (
                        <mesh key={sd} position={[sd * 0.155, 2.03, 0.47]} rotation={[-0.06, 0, sd * 0.2]}>
                            <boxGeometry args={[0.11, 0.6, 0.05]} />
                            <meshStandardMaterial color={lapel} roughness={0.7} />
                        </mesh>
                    ))}
                    {[1.72, 1.56].map((y) => (
                        <mesh key={y} position={[0, y, 0.5]}>
                            <sphereGeometry args={[0.035, 8, 6]} />
                            <meshStandardMaterial color={lapel} roughness={0.5} />
                        </mesh>
                    ))}
                </>
            )}
            {outfit === 'scrubs' && (
                <>
                    <mesh position={[0, 2.16, 0.42]} rotation={[0, 0, Math.PI / 4]}>
                        <boxGeometry args={[0.26, 0.26, 0.04]} />
                        <meshStandardMaterial color={accent} roughness={0.7} />
                    </mesh>
                    <mesh position={[-0.24, 1.88, 0.5]}>
                        <boxGeometry args={[0.15, 0.2, 0.03]} />
                        <meshStandardMaterial color="#f4f4f1" roughness={0.6} />
                    </mesh>
                </>
            )}
            {outfit === 'casual' && (
                <mesh position={[0, 2.3, -0.06]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
                    <torusGeometry args={[0.3, 0.11, 8, 20]} />
                    <meshStandardMaterial color={coat} map={feltTexture('#fcfaf7', [4, 2])} roughness={0.9} />
                </mesh>
            )}
            {outfit === 'fatigues' && (
                <mesh position={[0, 1.42, 0]}>
                    <cylinderGeometry args={[0.46, 0.46, 0.13, 20]} />
                    <meshStandardMaterial color="#2b241c" roughness={0.6} />
                </mesh>
            )}
            {future && (
                <>
                    <mesh position={[0, 1.9, 0.47]}>
                        <boxGeometry args={[0.1, 0.8, 0.04]} />
                        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.9} roughness={0.4} />
                    </mesh>
                    <mesh position={[0, 2.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[0.3, 0.06, 8, 24]} />
                        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.9} roughness={0.4} />
                    </mesh>
                    <mesh position={[0, 1.42, 0]}>
                        <cylinderGeometry args={[0.47, 0.47, 0.1, 20]} />
                        <meshStandardMaterial color="#e9eef2" roughness={0.4} metalness={0.4} />
                    </mesh>
                </>
            )}
            {/* collar */}
            <mesh position={[0, 2.3, 0.06]}>
                <cylinderGeometry args={[0.22, 0.3, 0.12, 18]} />
                <meshStandardMaterial color={outfit === 'suit' || outfit === 'labcoat' ? '#f4f2ec' : coat} roughness={0.8} />
            </mesh>
        </group>
    );
}

function Arm({ side, robe, skin, trim, armRef, elbowRef }: {
    side: 1 | -1;
    robe: string;
    skin: string;
    trim: string;
    armRef: RefObject<THREE.Group | null>;
    elbowRef: RefObject<THREE.Group | null>;
}) {
    return (
        <group ref={armRef} position={[side * 0.54, 2.22, 0]}>
            <mesh castShadow position={[0, -0.24, 0]}>
                <capsuleGeometry args={[0.15, 0.33, 6, 14]} />
                <meshStandardMaterial color={robe} roughness={0.78} />
            </mesh>
            <group ref={elbowRef} position={[0, -0.49, 0]}>
                <mesh castShadow scale={[1,.92,1]}><sphereGeometry args={[.138,14,9]}/><meshStandardMaterial color={robe}/></mesh>
                <mesh castShadow position={[0, -0.17, 0]}>
                    <cylinderGeometry args={[0.14, 0.103, 0.4, 14]} />
                    <meshStandardMaterial color={robe} roughness={0.78} />
                </mesh>
                <mesh position={[0, -0.351, 0]}>
                    <cylinderGeometry args={[0.108, 0.113, 0.074, 8]} />
                    <meshStandardMaterial color={trim} roughness={0.57} />
                </mesh>
                <group position={[0, -0.46, 0.015]} rotation={[0.18, -side * 0.25, 0]}>
                    <mesh castShadow scale={[0.76, .86, 0.52]}>
                        <capsuleGeometry args={[0.101, 0.08, 4, 8]} />
                        <meshStandardMaterial color={skin} roughness={0.72} />
                    </mesh>
                    <mesh position={[-side * 0.062, 0.01, 0.044]} rotation={[0.42, 0, side * 0.43]}>
                        <capsuleGeometry args={[0.037, 0.073, 3, 6]} />
                        <meshStandardMaterial color={skin} roughness={0.72} />
                    </mesh>
                    {[-1.5,-.5,.5,1.5].map(i=><mesh key={i} position={[i*.034,-.122+.011*i*i,.027]} rotation={[-.42,0,-.021*i]}>
                        <capsuleGeometry args={[.019,.091-.008*i*i,3,7]}/>
                        <meshStandardMaterial color={skin} roughness={.73}/>
                    </mesh>)}
                </group>
            </group>
        </group>
    );
}

const POSE: Record<CharacterPose, {
    right: [number, number, number];
    left: [number, number, number];
    elbow: [number, number];
}> = {
    idle: { right: [0.02, 0.08, -0.09], left: [0.08, -0.04, 0.12], elbow: [-0.24, -0.19] },
    command: { right: [-1.1, 0.03, -0.2], left: [0.08, 0.07, 0.19], elbow: [-0.49, -0.45] },
    think: { right: [-0.31, 0.13, 0.56], left: [0.05, -0.05, 0.17], elbow: [-1.78, -0.33] },
};

/** Live walking state for a figure the player steers. */
export interface FigureMotion {
    /** Ground speed in world units per second (0 = standing). */
    speed: number;
}

export function HeroCharacter({
    def,
    placement,
    scale = 1,
    motion,
    rootRef,
    nameplate = true,
}: {
    def: CharacterDef;
    placement: CastPlacement;
    scale?: number;
    motion?: RefObject<FigureMotion>;
    /** Lets a controller move the figure every frame without re-rendering it. */
    rootRef?: RefObject<THREE.Group | null>;
    nameplate?: boolean;
}) {
    const ownRoot = useRef<THREE.Group>(null);
    const root = rootRef ?? ownRoot;
    const leftLeg = useRef<THREE.Group>(null);
    const rightLeg = useRef<THREE.Group>(null);
    const legs = useMemo<LegRefs>(() => [leftLeg, rightLeg], []);
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const stride = useRef(0);
    const torso = useRef<THREE.Group>(null);
    const head = useRef<THREE.Group>(null);
    const rightArm = useRef<THREE.Group>(null);
    const leftArm = useRef<THREE.Group>(null);
    const rightElbow = useRef<THREE.Group>(null);
    const leftElbow = useRef<THREE.Group>(null);
    const profile = useMemo(() => getLikeness(def), [def]);
    const focused = useExperience((state) => state.focusId === def.id);
    const stance = focused ? 'command' : placement.pose ?? 'idle';
    const pose = POSE[stance];
    const phase = useMemo(() => [...def.id].reduce((sum, letter) => sum * 7 + letter.charCodeAt(0), 0) % 6.28, [def.id]);
    const direction = useMemo(() => new THREE.Vector3(), []);

    useFrame(({ clock, camera }, delta) => {
        const t = (reduced ? 0 : clock.elapsedTime) + phase;
        const emphasis = stance === 'command' ? Math.sin(t * 1.55) * 0.17 : Math.sin(t * 1.15) * 0.045;
        if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012;
        if (rightArm.current) {
            rightArm.current.rotation.set(pose.right[0] + emphasis, pose.right[1], pose.right[2]);
        }
        if (leftArm.current) {
            leftArm.current.rotation.set(pose.left[0] - Math.sin(t * 1.3) * 0.04, pose.left[1], pose.left[2]);
        }
        if (rightElbow.current) rightElbow.current.rotation.x = pose.elbow[0] - emphasis * 0.55;
        if (leftElbow.current) leftElbow.current.rotation.x = pose.elbow[1] + Math.sin(t) * 0.07;
        // walking: legs and arms swing in opposition, the body bobs once per step
        const speed = motion?.current.speed ?? 0;
        const moving = speed > 0.2;
        if (moving) stride.current += delta * (4.2 + speed * 0.42);
        const swing = moving ? Math.sin(stride.current) * 0.62 : 0;
        const ease = 1 - Math.exp(-delta * 12);
        if (leftLeg.current) leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, swing, ease);
        if (rightLeg.current) rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, -swing, ease);
        if (moving) {
            if (leftArm.current) leftArm.current.rotation.x = pose.left[0] - swing * 0.8;
            if (rightArm.current) rightArm.current.rotation.x = pose.right[0] + swing * 0.8;
        }
        if (torso.current) {
            torso.current.position.y = moving && !reduced ? Math.abs(Math.cos(stride.current)) * .05 : 0;
            torso.current.rotation.y = swing * .11;
            torso.current.rotation.z = moving ? swing * .042 : Math.sin(t * .85) * .009;
        }
        // Preserve the authored eyeline and only turn part way towards the camera.
        if (head.current && root.current) {
            direction.copy(camera.position);
            root.current.worldToLocal(direction);
            const yaw = motion ? 0 : THREE.MathUtils.clamp(Math.atan2(direction.x, direction.z), -0.55, 0.55);
            head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, yaw + Math.sin(t * 0.62) * 0.065, 1 - Math.exp(-delta * 4));
            head.current.rotation.z = Math.sin(t * 0.7) * 0.035;
            head.current.rotation.x = (stance === 'think' ? 0.13 : -0.035) + Math.sin(t * 1.1) * 0.045;
        }
    });

    const tailored=def.id.startsWith('local-')||['linmei','chen','maya','okafor'].includes(def.id);
    const skin = profile.skin;
    const furCollar = def.outfit === 'emir' || def.outfit === 'prince' || def.outfit === 'king';
    const frockStyle = def.outfit === 'stovepipe' || def.outfit === 'frock-coat' || def.outfit === 'civil-war-general' || def.outfit === 'pickelhaube' || def.outfit === 'plumed-helmet' || def.outfit === 'homburg' || def.outfit === 'peaked-cap' || def.outfit === 'beret';
    const coatStyle = def.outfit === 'colonial-general' || def.outfit === 'statesman' || def.outfit === 'napoleonic';
    const modernStyle = MODERN.has(def.outfit);

    return (
        <group
            ref={root}
            name={def.id}
            position={placement.position}
            rotation={[0, placement.facing ?? 0, 0]}
            scale={scale}
        >
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
                <planeGeometry args={[2.7, 2.25]} />
                <meshBasicMaterial map={softSprite()} color="#161521" transparent opacity={0.5} depthWrite={false} />
            </mesh>
            {tailored ? <group ref={torso}><WorkClothes def={def} skin={skin} pose={stance} legs={legs} arms={motion ? [leftArm,rightArm] : undefined}/></group> : modernStyle ? (
                <group ref={torso}>
                    <ModernBody outfit={def.outfit as ModernOutfit} main={def.robe} accent={def.accent} trousers={def.breeches ?? '#2a2f3a'} legs={legs} />
                </group>
            ) : frockStyle ? (
                <group ref={torso}>
                    <FrockBody
                        legs={legs}
                        coat={def.robe}
                        accent={def.accent}
                        trousers={def.breeches ?? '#2a2a2c'}
                        military={def.outfit === 'civil-war-general' || def.outfit === 'pickelhaube' || def.outfit === 'plumed-helmet' || def.outfit === 'peaked-cap' || def.outfit === 'beret'}
                        tunic={def.outfit === 'pickelhaube' || def.outfit === 'plumed-helmet' || def.outfit === 'peaked-cap' || def.outfit === 'beret'}
                        bowTie={def.id === 'churchill'}
                    />
                </group>
            ) : coatStyle ? (
                <group ref={torso}>
                    <CoatBody legs={legs} coat={def.robe} accent={def.accent} breeches={def.breeches ?? '#e7dcc0'} epaulettes={def.outfit === 'colonial-general' || def.outfit === 'napoleonic'} />
                </group>
            ) : (
            <>
            {/* boots */}
            {[-0.22, 0.22].map((x) => (
                <mesh key={x} castShadow position={[x, 0.14, 0.12]}>
                    <capsuleGeometry args={[0.13, 0.22, 4, 10]} />
                    <meshStandardMaterial color="#3b2a1d" roughness={0.8} />
                </mesh>
            ))}
            <group ref={torso}>
                {/* long robe with a gold hem */}
                <mesh castShadow receiveShadow position={[0, 0.98, 0]}>
                    <cylinderGeometry args={[0.46, 0.78, 1.7, 24]} />
                    <meshStandardMaterial color={def.robe} map={feltTexture('#fff9ec', [5, 3])} roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.77, 0.05, 8, 32]} />
                    <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.7} />
                </mesh>
                {/* front opening trim */}
                <mesh position={[0, 1.05, 0.6]} rotation={[-0.19, 0, 0]}>
                    <boxGeometry args={[0.12, 1.6, 0.04]} />
                    <meshStandardMaterial color={def.accent} roughness={0.4} metalness={0.4} />
                </mesh>
                {/* sash */}
                <mesh castShadow position={[0, 1.55, 0]}>
                    <cylinderGeometry args={[0.5, 0.52, 0.18, 24]} />
                    <meshStandardMaterial color={def.accent} roughness={0.5} metalness={0.3} />
                </mesh>
                {/* chest */}
                <mesh castShadow position={[0, 1.98, 0]}>
                    <cylinderGeometry args={[0.52, 0.48, 0.7, 24]} />
                    <meshStandardMaterial color={def.robe} map={feltTexture('#fff9ec', [5, 3])} roughness={0.7} />
                </mesh>
                {furCollar ? (
                    <mesh castShadow position={[0, 2.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[0.42, 0.16, 10, 24]} />
                        <meshStandardMaterial color={def.outfit === 'king' ? '#f4f1ea' : FUR} roughness={1} />
                    </mesh>
                ) : (
                    <mesh position={[0, 2.32, 0]}>
                        <cylinderGeometry args={[0.3, 0.46, 0.12, 20]} />
                        <meshStandardMaterial color={def.accent} roughness={0.5} />
                    </mesh>
                )}
                {[-1, 1].map((s) => (
                    <mesh key={s} castShadow position={[s * 0.56, 2.2, 0]}>
                        <sphereGeometry args={[0.22, 14, 12]} />
                        <meshStandardMaterial color={def.robe} map={feltTexture('#fff9ec', [5, 3])} roughness={0.7} />
                    </mesh>
                ))}
                {def.outfit === 'king' && <ErmineCape color={def.accent} />}
            </group>
            </>
            )}
            {def.id === 'witness' && <group position={[0, 1.7, -.5]} rotation-z={-.08}>
                <mesh position={[0, .13, 0]} rotation-z={.72}>
                    <boxGeometry args={[.092, 1.5, .08]} />
                    <meshStandardMaterial color="#63442f" />
                </mesh>
                <mesh position={[.32, -.38, -.08]} castShadow>
                    <boxGeometry args={[.74, .56, .26]} />
                    <meshStandardMaterial color="#814e31" />
                </mesh>
                <mesh position={[.32, -.27, -.23]}>
                    <boxGeometry args={[.77, .31, .06]} />
                    <meshStandardMaterial color="#b07648" />
                </mesh>
                <mesh position={[.32, -.4, -.27]}>
                    <boxGeometry args={[.11, .13, .04]} />
                    <meshStandardMaterial color={GOLD} metalness={.63} roughness={.31} />
                </mesh>
            </group>}
            {!tailored && <>
            <Arm side={1} robe={def.robe} skin={skin} trim={def.accent} armRef={leftArm} elbowRef={leftElbow} />
            <Arm side={-1} robe={def.robe} skin={skin} trim={def.accent} armRef={rightArm} elbowRef={rightElbow} />
            </>}
            <group ref={head} position={[0, tailored?2.73:2.82, 0]} scale={tailored?.81:1}>
                <mesh position={[0, -0.37, 0]}>
                    <cylinderGeometry args={[0.15, 0.183, 0.28, 9]} />
                    <meshStandardMaterial color={skin} roughness={0.8} />
                </mesh>
                <LikenessHead profile={profile} />
                {profile.headwear ? (
                    <LikenessHeadpiece style={profile.headwear} accent={def.accent} hat={profile.headwearColor ?? def.hat} />
                ) : profile.hat !== 'bare' && (
                    <Headwear outfit={def.outfit} accent={def.accent} hat={def.hat} />
                )}
            </group>
            {nameplate && <Html position={[0, 4.07, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                <div className="mv-character-name" style={{ '--mv-character-accent': def.accent } as CSSProperties}>
                    {def.name}
                </div>
            </Html>}
        </group>
    );
}

/** Renders every cast member of a beat that has a character definition. */
export function Cast({
    cast,
    characters,
    scale,
}: {
    cast: CastPlacement[] | undefined;
    characters: Record<string, CharacterDef> | undefined;
    scale?: number;
}) {
    if (!cast?.length || !characters) return null;
    return (
        <group>
            {cast.map((p) => {
                const def = characters[p.id];
                return def ? <HeroCharacter key={p.id} def={def} placement={p} scale={scale !== undefined ? scale * 0.83 : undefined} /> : null;
            })}
        </group>
    );
}
