/* Paris, October 1914: a German column crosses the Place de la Concorde under the Eiffel Tower. */
import { useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Vector2, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { Column } from '../../people/Column';
import { Crowd } from '../../people/Crowd';
import { useWater } from '../../look/Sea';
import { resting } from '../../people/casting';
import { Flag } from '../civilwar';
import { FountainJets } from '../colonial/architecture';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { pavingTexture } from '../textures';
import { buildTower } from './tower';

const METRE = 1.55;

/** The Luxor obelisk on its granite block, in metres. */
function buildObelisk() {
    const stone = '#c8a691', granite = '#b8aa9d', gold = '#d9b04a', parts: BufferGeometry[] = [
        piece(new BoxGeometry(9.4, .5, 9.4), granite, [0, .25, 0]), piece(new BoxGeometry(8, .5, 8), granite, [0, .75, 0]),
        piece(new BoxGeometry(5.6, .9, 5.6), '#a5948a', [0, 1.45, 0]), piece(new BoxGeometry(4.3, 5, 4.3), granite, [0, 4.4, 0]), piece(new BoxGeometry(5, .6, 5), '#a5948a', [0, 7.2, 0]),
        piece(new CylinderGeometry(1.09, 1.72, 21.4, 4), stone, [0, 18.2, 0], [0, Math.PI / 4, 0]),
        piece(new CylinderGeometry(.02, 1.1, 2, 4), gold, [0, 29.9, 0], [0, Math.PI / 4, 0]),
    ];
    // carved signs in three columns down each face
    const random = mulberry32(3300);
    for (let side = 0; side < 4; side++) for (let column = -1; column <= 1; column++) for (let row = 0; row < 24; row++) {
        const y = 9 + row * .82, half = 1.216 - (y - 7.5) / 21.4 * .445, turn = side * Math.PI / 2, x = column * half * .56;
        const at: Triple = [Math.sin(turn) * half + Math.cos(turn) * x, y, Math.cos(turn) * half - Math.sin(turn) * x];
        parts.push(piece(new BoxGeometry(.12 + random() * .26, .12 + random() * .4, .05), random() > .5 ? '#ab8772' : '#b7937d', at, [0, turn, 0]));
    }
    for (let i = 0; i < 28; i++) {
        const side = i % 4, k = Math.floor(i / 4) - 3, turn = side * Math.PI / 2;
        parts.push(piece(pipe(.05, 1.1, .05, 6), '#2f3430', [Math.sin(turn) * 5.4 + Math.cos(turn) * k * 1.6, .55, Math.cos(turn) * 5.4 - Math.sin(turn) * k * 1.6]));
    }
    return join(parts);
}

const bowl = (points: [number, number][]) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), 48);

function buildFountain() {
    const stone = '#c9bda6', bronze = '#3f5a4c', gold = '#c7a24a', parts: BufferGeometry[] = [
        piece(bowl([[0, .1], [8.2, .1], [8.2, .95], [8.45, 1.05], [8.9, 1.05], [9, .85], [8.8, 0]]), stone),
        piece(bowl([[0, 0], [2.3, 0], [2, 1.6], [.8, 2.2], [.9, 3], [3.4, 3.7], [3.6, 3.95], [3.2, 3.9], [0, 3.6]]), bronze),
        piece(bowl([[0, 3.7], [.7, 3.8], [.5, 5.2], [.6, 5.6], [2.1, 6.1], [2.2, 6.35], [0, 6.1]]), bronze),
        piece(bowl([[2.12, 6.34], [2.24, 6.34], [2.24, 6.44], [2.12, 6.44], [2.12, 6.34]]), gold), piece(bowl([[3.48, 3.92], [3.64, 3.92], [3.64, 4.04], [3.48, 4.04], [3.48, 3.92]]), gold),
        piece(new SphereGeometry(.4, 14, 10), gold, [0, 6.7, 0]),
    ];
    // seated figures round the foot
    for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), put = (r: number, y: number): Triple => [x * r, y, z * r];
        parts.push(piece(new BoxGeometry(.9, .9, .8), bronze, put(2.5, .75), [0, a, 0]), piece(new CylinderGeometry(.24, .38, 1.1, 10), bronze, put(2.5, 1.75), [.1, a, 0]),
            piece(new SphereGeometry(.2, 12, 9), bronze, put(2.56, 2.5)), piece(new BoxGeometry(.6, .26, .9), bronze, put(2.95, 1.3), [.25, a, 0]));
    }
    return join(parts);
}

/** The tall bronze-green lamp columns with a ship's prow on each side. */
function buildLampColumn() {
    const iron = '#4a5f53', gold = '#c2a05a', parts: BufferGeometry[] = [
        piece(bowl([[0, 0], [.85, 0], [.85, .5], [.62, .7], [.6, 1.7], [.75, 1.9], [.42, 2.2], [.34, 7.4], [.5, 7.7], [.6, 8.2], [0, 8.3]]), iron),
        piece(bowl([[.36, 2.9], [.47, 2.9], [.47, 3.05], [.36, 3.05], [.36, 2.9]]), gold), piece(bowl([[.35, 6.6], [.45, 6.6], [.45, 6.75], [.35, 6.75], [.35, 6.6]]), gold),
    ];
    for (const s of [-1, 1]) parts.push(piece(new BoxGeometry(.9, .3, .34), iron, [s * .7, 4.9, 0], [0, 0, s * .25]), piece(new BoxGeometry(.4, .5, .28), gold, [s * 1.15, 5.15, 0], [0, 0, s * .5]),
        piece(pipe(.05, 1.1, .05, 6), iron, [s * .5, 7.8, 0], [0, 0, s * 1.2]), piece(new SphereGeometry(.26, 12, 10), '#efe6cf', [s * 1.05, 8.2, 0]));
    parts.push(piece(new SphereGeometry(.34, 12, 10), '#efe6cf', [0, 8.75, 0]));
    return join(parts);
}

const CLOTH = ['#4a4f58', '#6b4a3e', '#59614e', '#7a6a58', '#3f4756', '#8a7f72', '#55424d'];
const LAMPS: Triple[] = [[-34, 0, -26], [-34, 0, 30], [34, 0, -30], [52, 0, 46], [-74, 0, -30], [-76, 0, 34], [74, 0, -34], [6, 0, 58], [-8, 0, -62]];
const FOUNTAINS: Triple[] = [[14, 0, -54], [-14, 0, 72]];

export function Concorde1914() {
    const paving = useMemo(() => pavingTexture([26, 26]), []);
    const water = useWater({ color: '#4d6a66', calm: true });
    const onlookers = useMemo(() => {
        const random = mulberry32(1870), kinds = ['coat-man', 'victorian-woman', 'worker', 'victorian-man', 'victorian-woman'];
        return [[-38, -34, 9], [26, 38, 8], [44, 30, 7], [-66, 52, 10], [22, -34, 7]].flatMap(([x, z, n], g) => Array.from({ length: n }, (_, i) => {
            const px = x + (random() - .5) * 13, pz = z + (random() - .5) * 5;
            return { kind: kinds[(i * 3 + g) % kinds.length], position: [px, 0, pz] as const, facing: pz < 4 ? .3 + random() * .5 : Math.PI + random() * .5 - .2, clip: resting(i + g), phase: random() * 9, size: .94 + random() * .1, tint: CLOTH[(i * 5 + g) % CLOTH.length] };
        }));
    }, []);
    const guards = useMemo(() => [[13, -9], [13, 9], [-13, 11], [-13, -9]].map(([x, z], i) => ({ kind: 'pickelhaube', position: [x, 0, z] as const, facing: Math.atan2(x, z), clip: 'breathe' as const, phase: i, tint: '#7d8170' })), []);
    return <group>
        <mesh rotation-x={-Math.PI / 2} position-y={.05} receiveShadow>
            <circleGeometry args={[172, 72]} />
            <meshStandardMaterial map={paving} color="#b9b1a3" roughness={.82} />
        </mesh>
        <Model build={buildObelisk} position={[0, .05, 0]} scale={METRE} roughness={.68} metalness={.04} grain="none" />
        {FOUNTAINS.map(at => <group key={at[2]} position={at}>
            <Model build={buildFountain} scale={METRE} roughness={.5} metalness={.3} grain="none" />
            <mesh rotation-x={-Math.PI / 2} position-y={1.15} material={water}><circleGeometry args={[12.7, 48]} /></mesh>
            <FountainJets at={[0, 4.6, 0]} />
        </group>)}
        {LAMPS.map(at => <Model key={at.join()} build={buildLampColumn} position={at} rotation={[0, .4, 0]} scale={METRE} metalness={.3} />)}
        <Model build={buildTower} position={[-1180, -6, 470]} rotation={[0, .6, 0]} scale={METRE} roughness={.9} metalness={0} grain="none" />
        <Column kind="pickelhaube" from={[-150, 44]} to={[96, -4]} files={6} ranks={34} metre={METRE} pace={1.25} tint="#7d8170" />
        <Column kind="hussar" mount="horse-dark" from={[-120, 14]} to={[126, -34]} files={3} ranks={9} gap={3.2} abreast={1.7} metre={METRE} pace={1.3} tint="#757b70" />
        <Crowd members={onlookers} metre={METRE} />
        <Crowd members={guards} metre={METRE} />
        <Flag position={[17, 0, 15]} kind="german-empire" height={15} size={1.5} />
        <Flag position={[-19, 0, -14]} kind="german-empire" height={15} size={1.5} />
        <hemisphereLight args={['#d8dde2', '#8a7c66', .35]} />
    </group>;
}
