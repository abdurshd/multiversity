/* Ford's Theatre on the evening of 14 April 1865, with the house full. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, DoubleSide, MathUtils, MeshBasicMaterial, type PointLight, type Texture } from 'three';
import type { ClipName } from '../../people/clips';
import { Crowd, type Member } from '../../people/Crowd';
import { useExperience } from '../../store';
import { Building } from '../Building';
import { Chairs, type Place } from '../Furniture';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { PeriodFigure } from './figures';
import { buildBoxCurtain, buildFootflames, buildGasolier, buildGlobes, buildHouse, buildScene, buildShades, buildStateBox, flagSwag, HOUSE, HOUSE_METRE, rim, TIERS } from './playhouse';
import { LincolnEndingCamera } from './staging';
import { civilTexture } from './textures';
import { useLincolnScene } from './useLincolnScene';

const M = HOUSE_METRE;
const wood = { roughness: .55, metalness: .1, grain: 'none' } as const, cotton = { roughness: .9, metalness: 0, grain: 'none', both: true } as const;

/** A heavy curtain with gathers, hung on the stage opening. */
function curtain(wide: number, high: number, narrow: number, tone: string) {
    return () => {
        const g = buildBoxCurtain(1, wide, high, tone).rotateY(Math.PI / 2), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * narrow);
        g.computeVertexNormals();
        return g;
    };
}
const leftDrape = curtain(1.9, 6.6, 1, '#7c2329'), rightDrape = curtain(1.9, 6.6, -1, '#7c2329');
const satin = '#d0a23e', lace = '#efe7d6';
const satinA = () => buildBoxCurtain(1, .78, 2.5, satin), satinB = () => buildBoxCurtain(-1, .78, 2.5, satin);
const laceA = () => buildBoxCurtain(1, .5, 2.5, lace), laceB = () => buildBoxCurtain(-1, .5, 2.5, lace);

/** Something that shines by itself and flickers a little, as gas does. */
function Gaslight({ build, power = 1.5 }: { build: () => BufferGeometry; power?: number }) {
    const paint = useRef<MeshBasicMaterial>(null), shape = useMemo(build, [build]);
    useEffect(() => () => shape.dispose(), [shape]);
    useFrame(({ clock }) => { paint.current?.color.setScalar(power * (1 + Math.sin(clock.elapsedTime * 9) * .05 + Math.sin(clock.elapsedTime * 5.3) * .04)); });
    return <mesh geometry={shape}><meshBasicMaterial ref={paint} vertexColors toneMapped={false} /></mesh>;
}

/** The colours looped along the front of the box. */
function Flagging({ map, z, wide }: { map: Texture; z: number; wide: number }) {
    const shape = useMemo(() => flagSwag(wide, .78, .26), [wide]);
    useEffect(() => () => shape.dispose(), [shape]);
    return <mesh geometry={shape} position={[-1.85, .86, z]} castShadow><meshStandardMaterial map={map} side={DoubleSide} roughness={.9} userData-grain="none" /></mesh>;
}

const ROWS = 9;
/** Curved rows of cane chairs in the stalls with an aisle between them. */
const STALLS: Place[] = Array.from({ length: ROWS }, (_, r) => Array.from({ length: 20 }, (_, i) => {
    const a = (i - 9.5) * .074 + Math.sign(i - 9.5) * .055, reach = 8.4 + r * .98;
    return { at: [Math.sin(a) * reach, 0, -10.2 + Math.cos(a) * reach] as [number, number, number], turn: a + Math.PI };
})).flat().filter(({ at }) => Math.abs(at[0]) < 8.3 && !(at[2] < .2 && at[0] > 4.2));

const LADIES = ['victorian-woman-2', 'victorian-woman', 'victorian-woman-3'], DRESS = ['#6d4d5c', '#4f6a78', '#7a6a4a', '#8a5b4f', '#5c6b56', '#a58c74', '#4c4a68'], COATS = ['#33323a', '#4a3f38', '#3b4450', '#51463f'];

function audience(laughing: boolean, seed: number): Member[] {
    const random = mulberry32(seed), out: Member[] = [];
    const sit = (at: [number, number, number], facing: number) => {
        const lady = random() < .42, soldier = !lady && random() < .14;
        const clip: ClipName = laughing && random() < .3 ? 'clap' : 'sit';
        out.push({
            kind: lady ? LADIES[Math.floor(random() * 3)] : soldier ? 'civilwar' : random() < .75 ? 'victorian-gent' : 'victorian-man-2',
            position: at, facing: facing + (random() - .5) * .3, clip: soldier ? 'sit' : clip, phase: random() * 9, size: lady ? .94 : 1,
            tint: lady ? DRESS[Math.floor(random() * 7)] : soldier ? '#3d5070' : COATS[Math.floor(random() * 4)],
        });
    };
    for (const { at, turn = 0 } of STALLS) if (random() < .74) sit(at, turn);
    for (const y of TIERS) for (let i = 0; i < 26; i++) if (random() < .85) { const p = rim(.03 + i / 25 * .94, .72); sit([p.x, y, p.z], Math.atan2(-p.x * .7, -9 - p.z)); }
    return out;
}

export function PeriodTheatre({ drape }: { drape: Texture }) {
    const id = useLincolnScene();
    const narration = useExperience(s => s.narrationIndex);
    const light = useRef<PointLight>(null);
    const booth = id === 'booth' || id === 'union-restored' || id === 'union-delayed';
    const escort = id === 'grant-comes' || id === 'lincoln-survives-grant';
    const ending = id === 'union-restored' || id === 'union-delayed' || id === 'lincoln-survives-grant';
    const meeting = id === 'fords-intro' || id === 'fords-choice';
    useFrame(({ clock }, delta) => {
        if (light.current) {
            const base = booth && (narration > 0 || ending) ? 9 : 40;
            light.current.intensity = MathUtils.lerp(light.current.intensity, base + Math.sin(clock.elapsedTime * 5) * 1.65, 1 - Math.exp(-delta * 3.5));
        }
    });
    const house = useMemo(() => audience(id === 'booth' && narration === 0, 1865), [id, narration]);
    const cast = useMemo<Member[]>(() => [
        // the play: a laugh is coming
        { kind: 'victorian-gent', position: [-1.9, .99, -9.2], facing: .7, clip: 'present', phase: 1, tint: '#7a6142' },
        { kind: 'victorian-woman-2', position: [.5, .99, -9.6], facing: -.5, clip: 'argue', phase: 3, tint: '#8a4f62' },
        { kind: 'victorian-woman', position: [2.4, .99, -9], facing: -.9, clip: 'talk', phase: 5, tint: '#5d7488' },
        // the band below the stage
        ...[-3, -2, -1, 0, 1, 2, 3].map((x, i): Member => ({ kind: 'victorian-gent', position: [x, 0, -4 + (i % 2) * .4], facing: Math.PI, clip: 'sit', phase: i * 1.4, tint: '#26262c' })),
    ], []);
    return <group>
        <group scale={M}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .012, (HOUSE.front + HOUSE.back) / 2]} receiveShadow>
                <planeGeometry args={[18, HOUSE.back - HOUSE.front]} /><meshStandardMaterial color="#6b4c38" roughness={.6} />
            </mesh>
            <mesh rotation-x={-Math.PI / 2} position={[0, .03, 4.2]} receiveShadow><planeGeometry args={[1.05, 18]} /><meshStandardMaterial color="#7a2c31" roughness={.98} userData-grain="none" /></mesh>
            <Building build={buildHouse} clean />
            <Model build={buildGasolier} roughness={.35} metalness={.65} grain="none" />
            <Gaslight build={buildGlobes} power={1.35} />
            <Model build={buildShades} roughness={.4} metalness={.6} both grain="none" />
            <Gaslight build={buildFootflames} power={2} />
            <Model build={buildScene} position={[0, 1, HOUSE.front - 1]} {...wood} both />
            {/* the wings, and darkness above the scene */}
            <mesh position={[0, 4.6, HOUSE.front - 8.4]}><planeGeometry args={[18, 9.4]} /><meshStandardMaterial color="#1d181b" roughness={1} /></mesh>
            <mesh position={[0, 6.6, HOUSE.front - 4.6]} rotation-x={Math.PI / 2}><planeGeometry args={[18, 8.2]} /><meshStandardMaterial color="#1d181b" roughness={1} side={DoubleSide} /></mesh>
            <Model build={leftDrape} position={[-3.76, .95, HOUSE.front - .16]} {...cotton} />
            <Model build={rightDrape} position={[3.76, .95, HOUSE.front - .16]} {...cotton} />
            <Chairs style="georgian" cloth="#8c3a38" frame="#54331f" scale={1} places={STALLS} />
            <Crowd members={house} detail={14} />
            <Crowd members={cast} />
        </group>
        <group position={[13.6, 4.55, -7.65]}>
            <group scale={M}>
                <Model build={buildStateBox} {...wood} both />
                {[-1, 1].map(s => <group key={s}>
                    <Model build={satinA} position={[-1.68, .12, s * 1.01 + .98]} {...cotton} /><Model build={satinB} position={[-1.68, .12, s * 1.01 - .98]} {...cotton} />
                    <Model build={laceA} position={[-1.6, .12, s * 1.01 + .98]} {...cotton} /><Model build={laceB} position={[-1.6, .12, s * 1.01 - .98]} {...cotton} />
                    <Flagging map={drape} z={s * 1.04} wide={2} />
                </group>)}
                <mesh position={[-1.95, .3, 0]} rotation-y={-Math.PI / 2} scale={[.82, 1.04, 1]}><circleGeometry args={[.31, 32]} /><meshStandardMaterial map={civilTexture('portrait')} roughness={.8} userData-grain="none" /></mesh>
            </group>
            <pointLight ref={light} position={[-1.6, 5, 0.8]} color="#ffca93" intensity={45} distance={11} decay={1.6} />
            {(booth || escort) && <>
                <PeriodFigure person="lincoln-indoors" position={[-1.64, 0, 0.26]} scale={0.67} facing={-1.2} gesture={booth && narration > 0 ? 'rest' : 'listen'} />
                {booth && (narration === 1 || ending) && <PeriodFigure person="visitor" position={[0.47, 0, -2.44]} scale={0.67} facing={-0.4} />}
            </>}
            {escort && <>
                <PeriodFigure person="escort" position={[-1.8, 0, 3.22]} scale={0.66} facing={-0.66} />
                <PeriodFigure person="escort" position={[0.35, 0, 3.29]} scale={0.66} facing={-0.79} />
                <PeriodFigure person="escort" position={[1.85, 0, 2.92]} scale={0.66} facing={-0.91} />
                <PeriodFigure person="escort" position={[2.75, 0, 1.4]} scale={0.66} facing={-0.7} />
                <PeriodFigure person="grant" position={[0.35, 0, -1.2]} scale={0.67} facing={-0.38} gesture={narration > 0 ? 'speak' : 'listen'} />
            </>}
        </group>
        {meeting && <>
            <PeriodFigure person="lincoln-indoors" position={[4.3, 0, -3.1]} facing={0.38} scale={0.7} />
            <PeriodFigure person="grant" position={[6.6, 0, -3.6]} facing={-0.7} scale={0.68} gesture="speak" />
        </>}
        {/* the glow of the footlights on the players, the gasolier over the house, and the lamps of the galleries */}
        <pointLight position={[0, 1.6 * M, -7.2 * M]} color="#ffc884" intensity={95} distance={26} decay={1.6} />
        <pointLight position={[0, 5.4 * M, -9.4 * M]} color="#ffdcae" intensity={85} distance={24} decay={1.6} />
        <pointLight position={[0, 7.6 * M, 1.6 * M]} color="#ffcf92" intensity={230} distance={44} decay={1.55} />
        <pointLight position={[2.2 * M, 2.9 * M, 1.4 * M]} color="#ffd9ac" intensity={36} distance={16} decay={1.7} />
        <pointLight position={[-4.4 * M, 3.8 * M, 4 * M]} color="#ffb97a" intensity={44} distance={24} decay={1.6} />
        {ending && <LincolnEndingCamera
            position={escort ? [2, 7.1, 4.9] : [0, 6.7, 9.4]}
            target={escort ? [12.1, 6.95, -5.75] : [10.4, 6.7, -8.3]} />}
    </group>;
}
