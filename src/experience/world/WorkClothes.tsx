import { Vector2, type Group } from 'three';
import type { RefObject } from 'react';
type JointPair = [RefObject<Group | null>, RefObject<Group | null>];
import { feltTexture } from './textures';
import type { CharacterDef } from '../types';
import { Sleeve } from './TimurFigure';
import { SetPieces, TimurSet } from './TimurSet';
function loaf() {
    const s = new SetPieces();
    s.orb('#ad5927', [0.352, 0.126, 0.19], [0, 1.825, 0.62]);
    for (let i = -2; i <= 2; i++)
        s.orb('#e1ac68', [0.023, 0.014, 0.101], [i * 0.092, 1.946 - i * i * 0.006, 0.62], [0, 0.44, 0]);
    return s.finish();
}
function meter() {
    const s = new SetPieces();
    s.box('#1d2b37', [0.634, 0.41, 0.054], [0, 1.946, 0.68]);
    s.box('#345568', [0.581, 0.36, 0.027], [0, 1.946, 0.71]);
    for (let i = 0; i < 16; i++)
        s.box(
            '#82efe7',
            [0.019, 0.051 + 0.133 * Math.abs(Math.sin(i * 0.65)), 0.008],
            [-0.244 + i * 0.032, 1.946, 0.726],
        );
    return s.finish();
}
function canteen() {
    const s = new SetPieces();
    s.cylinder('#407477', 0.182, 0.177, 0.48, [0, 1.956, 0.62]);
    s.cylinder('#80d9e8', 0.188, 0.182, 0.21, [0, 1.913, 0.62]);
    s.cylinder('#c49655', 0.114, 0.114, 0.068, [0, 2.214, 0.62]);
    for (const side of [-1, 1]) s.rod('#485367', [side * 0.19, 2.126, 0.62], [side * 0.272, 1.812, 0.62], 0.027);
    return s.finish();
}
function proof() {
    const s = new SetPieces();
    s.box('#efe2b9', [0.634, 0.41, 0.019], [0, 1.946, 0.68]);
    s.box('#493628', [0.511, 0.046, 0.006], [0, 2.079, 0.693]);
    for (let i = 0; i < 8; i++)
        for (const x of [-0.135, 0.135])
            s.box('#664c3d', [i === 7 ? 0.13 : 0.226, 0.01, 0.006], [x, 2.012 - i * 0.029, 0.693]);
    return s.finish();
}

function letter() {
    const s = new SetPieces();
    s.box('#e7c89b', [0.64, 0.32, 0.04], [0, 1.9, 0.68]);
    for (const side of [-1, 1]) s.rod('#a97746', [side * 0.31, 2.046, 0.706], [0, 1.86, 0.706], 0.008);
    s.orb('#8d2d23', [0.053, 0.052, 0.016], [0, 1.86, 0.719]);
    return s.finish();
}
function freightBook() {
    const s = new SetPieces();
    s.box('#253b3a', [0.64, 0.446, 0.113], [0, 1.925, 0.66]);
    s.box('#ceb486', [0.508, 0.138, 0.016], [0, 1.982, 0.721]);
    s.box('#573a2b', [0.063, 0.448, 0.124], [-0.278, 1.925, 0.661]);
    for (const x of [-0.11, 0, 0.11]) s.box('#785937', [0.059, 0.034, 0.019], [x, 1.986, 0.728]);
    return s.finish();
}
function ticketRoll() {
    const s = new SetPieces();
    s.box('#683d29', [0.668, 0.28, 0.234], [0, 1.87, 0.61]);
    for (let i = 0; i < 5; i++) {
        const x = i * 0.116 - 0.232;
        s.box(i % 2 ? '#eecc8f' : '#a0c6b5', [0.108, 0.225, 0.143], [x, 2.041, 0.59]);
        s.box('#6a5331', [0.073, 0.022, 0.021], [x, 2.089, 0.665]);
    }
    s.box('#d0a855', [0.1, 0.139, 0.027], [0, 1.901, 0.736]);
    return s.finish();
}
const objects: Partial<Record<string, typeof loaf>> = {
    'local-philadelphia': proof,
    'local-munich-1923': proof,
    'local-union-square-1991': freightBook,
    'local-petrograd-1917': freightBook,
    'local-sarajevo-1914': ticketRoll,
    'local-seoul-1945': letter,
    'local-springfield': letter,
    'local-senate-1825': letter,
    'local-ai-campus': meter,
    'local-covid-hospital': meter,
    'local-berlin-1948': loaf,
    'local-paris-1789': loaf,
    'local-earth-2100': canteen,
};
const shirt = [
    [0.46, 1.14],
    [0.47, 1.25],
    [0.414, 1.55],
    [0.441, 1.61],
    [0.421, 1.64],
    [0.47, 1.91],
    [0.52, 2.1],
    [0.546, 2.204],
    [0.478, 2.292],
    [0.244, 2.39],
    [0.175, 2.4],
].map(([r, y]) => new Vector2(r, y));
const tail = [
    [0.64, 0.72],
    [0.58, 0.88],
    [0.46, 1.36],
    [0.43, 1.59],
].map(([r, y]) => new Vector2(r, y));
const collar = [
    [0.17, 2.31],
    [0.221, 2.36],
    [0.213, 2.408],
    [0.235, 2.42],
    [0.214, 2.465],
    [0.152, 2.47],
].map(([r, y]) => new Vector2(r, y));
export function WorkClothes({
    def,
    skin,
    pose,
    legs,
    arms,
}: {
    def: CharacterDef;
    skin: string;
    pose: string;
    legs: JointPair;
    arms?: JointPair;
}) {
    const medic = def.outfit === 'scrubs' || def.outfit === 'labcoat';
    const main = def.outfit === 'labcoat' ? '#d9e2de' : def.robe;
    const apron = ['local-paris-1789', 'local-berlin-1948'].includes(def.id);
    const printer = def.id === 'local-philadelphia';
    const held = objects[def.id];
    const coat = ['labcoat', 'statesman', 'homburg', 'frock-coat'].includes(def.outfit);
    const detail = apron ? '#ddc69f' : def.outfit === 'scrubs' ? '#afdad0' : '#bcb7aa';
    const textile = feltTexture('#f1ece2', [3, 2]);
    return (
        <>
            <group scale={1.66}>
                {[-1, 1].map((side, i) => (
                    <group key={side} ref={arms?.[i]} position={[side * 0.285, 1.34, 0]}>
                        <group position={[-side * 0.285, -1.34, 0]}>
                            <Sleeve
                                side={side}
                                work={printer ? '#cfbd94' : main}
                                skin={skin}
                                gesture={
                                    held
                                        ? 'read'
                                        : pose === 'command'
                                          ? 'command'
                                          : pose === 'think' || (!arms && side === -1 && def.id.length % 2 === 0)
                                            ? 'listen'
                                            : 'rest'
                                }
                            />
                        </group>
                    </group>
                ))}
            </group>
            {held && <TimurSet build={held} />}
            <group scale={[1, 1, 0.65]}>
                <mesh castShadow>
                    <latheGeometry args={[shirt, 32]} />
                    <meshStandardMaterial color={main} map={textile} />
                </mesh>
                {coat && (
                    <mesh castShadow>
                        <latheGeometry args={[tail, 32, 0.21, 5.86]} />
                        <meshStandardMaterial color={main} map={textile} side={2} />
                    </mesh>
                )}
                <mesh>
                    <latheGeometry args={[collar, 24]} />
                    <meshStandardMaterial color={detail} />
                </mesh>
                {apron && (
                    <mesh scale={[1.044, 1, 1.06]}>
                        <latheGeometry args={[tail, 32, -1.19, 2.38]} />
                        <meshStandardMaterial color={detail} map={textile} />
                    </mesh>
                )}
                <mesh position={[0, 1.55, 0.026]}>
                    <cylinderGeometry args={[0.45, 0.46, 0.101, 24]} />
                    <meshStandardMaterial color={apron ? detail : medic ? main : '#372d28'} />
                </mesh>
            </group>
            {def.outfit === 'labcoat' && (
                <mesh position={[0, 1.94, 0.322]}>
                    <boxGeometry args={[0.241, 0.8, 0.046]} />
                    <meshStandardMaterial color={def.robe} />
                </mesh>
            )}
            {medic && (
                <mesh position={[0.269, 1.94, 0.31]} rotation-y={0.29}>
                    <boxGeometry args={[0.22, 0.034, 0.038]} />
                    <meshStandardMaterial color="#357c8c" />
                </mesh>
            )}
            {[-1, 1].map((side, i) => (
                <group key={side}>
                    <group ref={legs[i]} position={[side * 0.21, 1.24, 0]}>
                        <mesh position={[0, -0.529, 0]} castShadow>
                            <capsuleGeometry args={[0.168, 0.998, 5, 12]} />
                            <meshStandardMaterial color="#383539" map={textile} />
                        </mesh>
                        <mesh position={[0, -1.106, 0.078]} scale={[0.17, 0.133, 0.282]} castShadow>
                            <sphereGeometry args={[1, 14, 9]} />
                            <meshStandardMaterial color="#30221b" />
                        </mesh>
                    </group>
                    <mesh position={[side * 0.164, 2.096, 0.311]} rotation={[-0.088, side * 0.33, side * 0.413]}>
                        <boxGeometry args={[apron ? 0.061 : 0.105, 0.605, 0.028]} />
                        <meshStandardMaterial color={apron ? detail : main} map={textile} />
                    </mesh>
                </group>
            ))}
            {apron && (
                <mesh position={[0, 1.797, 0.35]} rotation-x={0.105}>
                    <boxGeometry args={[0.412, 0.5, 0.036]} />
                    <meshStandardMaterial color={detail} map={textile} />
                </mesh>
            )}
            {(apron ? [2.26, 2.16] : [2.26, 2.12, 1.98, 1.84, 1.7]).map((y) => (
                <mesh key={y} position={[0, y, y < 1.78 ? 0.317 : 0.348]}>
                    <sphereGeometry args={[0.021, 10, 8]} />
                    <meshStandardMaterial color={def.accent} metalness={0.5} />
                </mesh>
            ))}
            {medic && (
                <mesh position={[0.269, 1.935, 0.298]} rotation-y={0.29}>
                    <boxGeometry args={[0.196, 0.13, 0.021]} />
                    <meshStandardMaterial color="#ecf1ea" />
                </mesh>
            )}
        </>
    );
}
