/* Viskuli, 7 and 8 December 1991: a hunting lodge in the forest of Belovezha, black cars, snow, and somewhere behind the trees the bison. */
import { useMemo } from 'react';
import { AdditiveBlending } from 'three';
import { SNOWED } from '../../look/foliage';
import { Mood } from '../../look/Mood';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { Building } from '../Building';
import { ChimneySmoke, Snowfall } from '../colonial/field';
import { Breath } from '../colonial/winter';
import { gather } from '../gather';
import { GlowBoxes } from '../helix';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, useStage } from '../modern/kit';
import { mulberry32 } from '../parts';
import { groundNoise, softSprite } from '../textures';
import { buildCar } from '../traffic/carts';
import { buildBank, buildBison, buildGardenLamp, buildVilla } from './kit';

const M = 1.75, SIZE = .97, HALF = Math.PI / 2;
/** Spruce and old oaks round a clearing, with the drive cut through them. */
const TREES: Planted[] = (() => {
    const r = mulberry32(1957), out: Planted[] = [];
    for (let i = 0; i < 560; i++) { const a = r() * 6.28, far = 25 + r() ** .8 * 74, x = Math.cos(a) * far * 1.12, z = Math.sin(a) * far + 4; if (Math.abs(x - Math.sin(z / 17) * 1.6) < 9.5 && z > 0) continue; if (Math.abs(x) < 26 && z > -14 && z < 22) continue; out.push({ at: [x, -.1, z], tall: 12 + r() * 10, species: r() < .72 ? 'spruce' : r() < .5 ? 'pine' : 'bare', leaf: SNOWED[i % 3], girth: .9 }); }
    return out;
})();
const FIRS: Planted[] = [[-11, 14, 5.4], [11.4, 14.6, 4.8], [-23, 9, 8], [23.6, 8, 7.6]].map(([x, z, tall], i) => ({ at: [x, 0, z] as Vec3, tall, species: 'spruce' as const, leaf: SNOWED[i % 3] }));
const CARS: Spot[] = [[-9.6, 17.6, .5], [-6, 19.4, .42], [6.4, 18.6, -.5], [9.8, 16.6, -.55], [13.4, 14.8, -.6]].map(([x, z, turn]) => ({ at: [x, 0, z], turn }));
const LAMPS: Spot[] = [[-6.6, 12.8], [6.6, 12.8], [-5, 27], [6.6, 34], [-4.4, 43]].map(([x, z]) => ({ at: [x, 0, z] }));
const BANKS: Spot[] = Array.from({ length: 34 }, (_, i) => { const z = 23 + Math.floor(i / 2) * 2.7, s = i % 2 ? 1 : -1; return { at: [Math.sin(z / 17) * 1.6 + s * 4, 0, z], turn: HALF + (i % 5 - 2) * .1, size: .8 + i % 3 * .16 }; });
const BISON: Spot[] = [[22.6, 27, -2.2], [25.2, 29.4, -1.5]].map(([x, z, turn], i) => ({ at: [x, 0, z], turn, size: i ? .86 : 1 }));
const WINTER = ['winter-man', 'winter-man-2', 'cap-man', 'winter-man'], COATS = ['#3d4654', '#4a4038', '#3f4a44', '#454552'];
const GUARDS: Member[] = [[-2.6, 11.4, .2, 'wait'], [2.6, 11.4, -.2, 'look'], [-13.4, 12, .7, 'stroll'], [15, 11.6, -.5, 'wait'], [-3.4, 30, 0, 'wait'], [3.8, 41, .1, 'look']].map(([x, z, facing, clip], i) => ({ kind: i % 3 === 2 ? 'police' : 'winter-man-2', position: [x as number, .02, z as number], facing: facing as number, clip: clip === 'stroll' ? 'wait' : clip as Member['clip'], tint: '#3a434c', phase: i * 1.4 }));
const DRIVERS = gather([{ at: [-8.4, 21.6], count: 4, wide: 2.6, deep: 2, facing: 0, mood: 'round', clip: 'smoke', kinds: WINTER }, { at: [8.8, 20.6], count: 3, wide: 2, deep: 2, facing: 0, mood: 'round', kinds: WINTER }], 8, WINTER, COATS);
/** Those who listen by the light of a car's lamp. */
const READING: [number, number] = [0, 16.8];
const LISTENERS = gather([{ at: [READING[0] - 3.3, READING[1] + 1.2], count: 9, wide: 3.4, deep: 5, facing: HALF, clip: 'listen' }, { at: [READING[0] + 3.4, READING[1] + 1.4], count: 9, wide: 3.4, deep: 5, facing: -HALF, clip: 'listen' }], 77, WINTER, COATS, [[READING[0], READING[1], 1.6]]);
const READER: Member[] = [{ kind: 'modern-man-7', position: [READING[0], .02, READING[1] - 1.4], facing: 0, clip: 'read', tint: '#4f6b7c' }];
/** The typist, who has been fetched from the village, on her way to the door. */
const TYPIST: Member[] = [{ kind: 'winter-woman', position: [1.1, .02, 14.4], facing: Math.PI, clip: 'walk', tint: '#6a4450' }, { kind: 'winter-man', position: [2, .02, 15.2], facing: Math.PI, clip: 'walk', phase: .4, tint: '#3d4654' }];
const SMOKES: Vec3[] = [[-6, 11.8, -1], [5, 11.6, -1.4]].map(([x, y, z]) => [x * M, y * M, z * M]);
const HEADS = LAMPS.map(({ at: [x, , z] }) => b(x, 2.88, z, .24, .3, .24, '#ffe3ac'));
const car = buildCar('#1b1e22', true), courier = buildCar('#d8d5c8', true);
const ARRIVING: Vec3 = [2.6, 0, 19.4];

export function Viskuli() {
    const { id } = useStage(), night = id === 'viskuli-road' || id === 'yard-reading', reading = id === 'yard-reading', drive = useMemo(() => groundNoise('#a5abb0', [6, 22], 23, 'snow'), []);
    return <>
        {night && <Mood top={reading ? '#1b2942' : '#33475f'} horizon={reading ? '#4c5c74' : '#a99b94'} sun="#d8c0a4" cover={.7} night={reading} />}
        <group scale={M}>
            <hemisphereLight args={reading ? NIGHT_LIGHT : DUSK_LIGHT} />
            <mesh position={[0, .03, 39]} rotation-x={-HALF} receiveShadow><planeGeometry args={[6.4, 44]} /><meshStandardMaterial map={drive} roughness={.9} /></mesh>
            <mesh position={[0, .03, 15.6]} rotation-x={-HALF} receiveShadow><circleGeometry args={[14, 40]} /><meshStandardMaterial map={drive} roughness={.9} /></mesh>
            <Building clean build={buildVilla} lit={reading ? .75 : .6} />
            <Wood trees={TREES} shadow={false} /><Wood trees={FIRS} />
            <Many build={car} spots={CARS} roughness={.25} metalness={.35} /><Many build={buildGardenLamp} spots={LAMPS} roughness={.6} grain="none" /><Many build={buildBank} spots={BANKS} roughness={.9} grain="none" /><Many build={buildBison} spots={BISON} roughness={.95} grain="none" />
            <GlowBoxes items={HEADS} boost={2} />{LAMPS.map(({ at: [x, , z] }) => <sprite key={z + x} position={[x, 2.9, z]} scale={[1.7, 1.7, 1]}><spriteMaterial map={softSprite()} color="#ffcf8a" transparent opacity={.45} depthWrite={false} blending={AdditiveBlending} /></sprite>)}
            {[-6.6, 6.6].map(x => <pointLight key={x} position={[x, 2.9, 13.1]} color="#ffc47c" intensity={60} distance={24} decay={2} />)}
            <pointLight position={[0, 3.6, 9.6]} color="#ffcf92" intensity={70} distance={22} decay={2} />
            <Model build={courier} position={ARRIVING} rotation={[0, reading ? Math.PI + .1 : Math.PI - .35, 0]} roughness={.3} metalness={.3} />
            {reading && <pointLight position={[READING[0] + .8, 1.1, READING[1] + .6]} color="#ffe0a8" intensity={46} distance={16} decay={1.8} />}
            <Crowd metre={SIZE} members={GUARDS} />
            {reading ? <><Crowd metre={SIZE} members={LISTENERS} /><Crowd metre={SIZE} members={READER} /></> : <><Crowd metre={SIZE} members={DRIVERS} /><Crowd metre={SIZE} members={TYPIST} /></>}
            <group scale={1 / M}><Snowfall /><ChimneySmoke sources={SMOKES} /><Breath from={BREATHS} /></group>
        </group>
    </>;
}
const NIGHT_LIGHT: [string, string, number] = ['#5f78a6', '#3b3f4a', .8], DUSK_LIGHT: [string, string, number] = ['#a9b6cc', '#7f8790', .55];
const BREATHS = GUARDS.slice(0, 2).map(m => ({ at: [m.position[0] * M, 1.55 * M, m.position[2] * M] as Vec3, facing: m.facing ?? 0 }));
