/* What the garden feasts of Kan-i Gil add to the tents: the Emir's great chess, painted elephants and guests on carpets. In metres. */
import { useMemo } from 'react';
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { useCurrentBeat } from '../../store';
import { Model } from '../Model';
import { Elephant } from '../samarkand/Elephant';
import { carpet } from '../samarkand/glaze';

const M = 1.32;

/** The great chess: ten rows of eleven squares, with camels, giraffes and siege engines among the pieces. */
function buildChess() {
    const out: BufferGeometry[] = [], s = .082;
    out.push(piece(new BoxGeometry(11 * s + .07, .025, 10 * s + .07), '#8a6236', [0, .44, 0]));
    for (let i = 0; i < 11; i++) for (let j = 0; j < 10; j++) out.push(piece(new BoxGeometry(s * .96, .008, s * .96), (i + j) % 2 ? '#7c4a2c' : '#dcc391', [(i - 5) * s, .455, (j - 4.5) * s]));
    const set = (tone: string, trim: string, side: number, lost: number[]) => {
        const y = .458, at = (i: number, row: number): Triple => [(i - 5) * s, y, side * (4.5 - row) * s];
        const put = (shape: BufferGeometry, [x, , z]: Triple, up: number, colour = tone, turn: Triple = [0, 0, 0], size: Triple = [1, 1, 1]) => out.push(piece(shape, colour, [x, y + up, z], turn, size));
        for (let i = 0; i < 11; i++) {
            if (!lost.includes(i)) { const p = at(i, 2 + (i % 4 === 1 ? 1 : 0)); put(new CylinderGeometry(.014, .022, .036, 10), p, .018); put(new SphereGeometry(.015, 10, 8), p, .044); }
            const p = at(i, 1), kind = i === 5 ? 0 : 1 + Math.abs(i - 5);
            put(new CylinderGeometry(.024, .029, .014, 14), p, .007, trim);
            if (kind === 0) { put(new CylinderGeometry(.02, .026, .07, 14), p, .045); put(new SphereGeometry(.022, 12, 9), p, .088); put(new ConeGeometry(.013, .03, 10), p, .115, trim); }
            else if (kind === 2) { put(new CylinderGeometry(.018, .025, .056, 12), p, .04); put(new SphereGeometry(.019, 12, 9), p, .074); }
            else if (kind === 3) { put(new BoxGeometry(.022, .03, .04), p, .035); put(new CylinderGeometry(.006, .009, .08, 8), [p[0], p[1], p[2] - side * .016], .085, tone, [side * -.22, 0, 0]); put(new SphereGeometry(.01, 8, 6), [p[0], p[1], p[2] - side * .028], .124, tone, [0, 0, 0], [.8, .8, 1.7]); }
            else if (kind === 4) { put(new SphereGeometry(.021, 12, 9), p, .036, tone, [0, 0, 0], [.8, .8, 1.3]); put(new ConeGeometry(.012, .022, 8), p, .058); put(new CylinderGeometry(.006, .008, .045, 8), [p[0], p[1], p[2] - side * .028], .058, tone, [side * -.4, 0, 0]); }
            else if (kind === 5) { put(new SphereGeometry(.027, 12, 9), p, .04, tone, [0, 0, 0], [.85, .95, 1.15]); put(new CylinderGeometry(.004, .008, .04, 7), [p[0], p[1], p[2] - side * .034], .024, tone, [side * .25, 0, 0]); }
            else { put(new BoxGeometry(.036, .05, .036), p, .038); put(new BoxGeometry(.044, .012, .044), p, .068, trim); }
        }
    };
    set('#eee2c6', '#c79a45', 1, [3, 6, 8]); set('#7d231f', '#d9aa4e', -1, [4, 5]);
    return join(out);
}

function buildTrays() {
    const out: BufferGeometry[] = [];
    for (const [x, z] of [[2.7, .8], [-2.7, 1.1], [3, -2.2]]) {
        out.push(piece(new CylinderGeometry(.42, .36, .05, 26), '#b58a42', [x, .1, z])); for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.062, 10, 8), ['#8f1f2a', '#d09a38', '#6f7f36'][i % 3], [x + Math.sin(i * 2.4) * .22 * Math.sqrt(i / 9), .16 + (i < 4 ? .07 : 0), z + Math.cos(i * 2.4) * .22 * Math.sqrt(i / 9)]));
        out.push(piece(new CylinderGeometry(.05, .085, .3, 14), '#2c7f8d', [x + .6, .15, z - .2]), piece(new CylinderGeometry(.03, .045, .12, 12), '#e6dcc4', [x + .6, .35, z - .2]));
    }
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.8, .72, .7), '#7c2e33', [0, .36, s * 1.42]), piece(new BoxGeometry(.84, .07, .74), '#c79a45', [0, .74, s * 1.42]));
    return join(out);
}

/** The tall red headdress with its plume that the ladies of the house of Chinggis wore. */
function buildHeaddress() {
    const red = '#a3262c', out = [piece(new CylinderGeometry(.105, .115, .1, 20), red, [0, .02, 0]), piece(new CylinderGeometry(.15, .1, .3, 20), red, [0, .2, 0]), piece(new CylinderGeometry(.16, .16, .03, 20), '#d9aa4e', [0, .35, 0])];
    for (let i = 0; i < 12; i++) out.push(piece(new SphereGeometry(.013, 8, 6), '#f2ead8', [Math.sin(i * .5236) * .118, .06, Math.cos(i * .5236) * .118]));
    for (let i = 0; i < 9; i++) out.push(piece(new ConeGeometry(.02, .3, 6), '#f0ede4', [Math.sin(i * .7) * .05, .5, Math.cos(i * .7) * .05], [Math.cos(i * .7) * .3, 0, -Math.sin(i * .7) * .3]));
    return join(out);
}

const guests = (): Member[] => ([[-4.7, 2.2, 1.9, 'heels', 'timurid-elder'], [-4.8, .9, 1.6, 'heels', 'timurid-man'], [-4.9, 3.5, 2.1, 'heels', 'timurid-man-b'], [4.7, 2.5, -2, 'heels', 'timurid-elder'], [4.9, 1.2, -1.6, 'heels', 'timurid-man-b'], [4.8, 3.8, -2.2, 'heels', 'timurid-man'], [-6.7, 1.7, 1.7, 'talk', 'timurid-man'], [-6.8, 2.9, 1.2, 'listen', 'timurid-elder'], [6.9, 2.1, -1.8, 'think', 'timurid-man'],
    [-9.6, -6, .8, 'talk', 'timurid-woman'], [-8.6, -5.6, -.9, 'listen', 'timurid-woman-b'], [8.4, -6.6, -.6, 'clap', 'timurid-man'], [9.4, -6, -1.1, 'look', 'timurid-woman']] as const)
    .map(([x, z, facing, clip, kind], i) => ({ kind, position: [x * M, 0, z * M], facing, clip, phase: i * 1.7, tint: ['#7c3a34', '#355a66', '#8d7446', '#46506e', '#5e4a60'][i % 5] }));

/** Stands in the middle of the Meadow. */
export function Feast() {
    const id = useCurrentBeat()?.id, judged = id === 'prince-choice', members = useMemo(guests, []);
    return <group position={[0, .09, 47]}>
        <Crowd members={members} metre={M} />
        <group scale={M}>
            <mesh position={[0, .02, .4]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[7.4, 5.6]} /><meshStandardMaterial map={carpet()} roughness={.95} /></mesh>
            {[-4.9, 4.9].map(x => <mesh key={x} position={[x, .012, 2.3]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow><planeGeometry args={[4.6, 1.9]} /><meshStandardMaterial map={carpet()} roughness={.95} color="#dfd2e4" /></mesh>)}
            {/* it lies on the council table, over the maps */}
            <group position={[-.1, .412, 0]} scale={1.3}><Model build={buildChess} roughness={.5} metalness={0} grain="none" /></group>
            <Model build={buildTrays} roughness={.55} metalness={.08} grain="none" />
            <Elephant at={[-13.5, 0, -11]} facing={.7} cloth="#9b2f2c" />
            <Elephant at={[13.8, 0, -13]} facing={-.8} cloth="#1f6f7c" size={.94} />
            <pointLight position={[0, 3.2, 2.4]} color="#ffd9a8" intensity={16} distance={11} decay={2} />
        </group>
        <Notable model="timur" at={[0, .48, -1.4 * M]} facing={0} metre={M} clip="sit" talking={judged} />
        <Notable model="c-timurid-elder" tint="#3f6a5c" at={[0, .48, 1.4 * M]} facing={Math.PI} metre={M} clip="sit" watch={false} />
        <Notable model="c-timurid-man" tint="#2f5f8f" at={[2.1 * M, 0, -.7 * M]} facing={judged ? -1.2 : -1.8} metre={M} clip={judged ? 'wait' : 'look'} />
        <Notable model="c-timurid-woman" tint="#a3262c" at={[-2.1 * M, 0, -1 * M]} facing={judged ? 1.1 : .6} metre={M} clip="listen"><group position={[0, 1.64 * M, 0]} scale={M}><Model build={buildHeaddress} roughness={.7} metalness={0} grain="none" /></group></Notable>
    </group>;
}
