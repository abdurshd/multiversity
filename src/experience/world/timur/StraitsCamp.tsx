/* The Emir's carpet on the hill above the straits, where a letter to the Franks is written. In metres, looking over the water to +x. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { useCurrentBeat } from '../../store';
import { Model } from '../Model';
import { carpet } from '../samarkand/glaze';
import { TimurSet } from '../TimurSet';
import { buildAwning } from './camp';

const M = 1.32;

/** A folding table with the letter, its box, the seals and a map weighted with coins. */
function buildDesk() {
    const wood = '#6b4a2e', out: BufferGeometry[] = [piece(new BoxGeometry(1.7, .05, .95), '#8a6440', [0, .76, 0]), piece(new BoxGeometry(1.72, .02, .97), '#7c2e33', [0, .79, 0])];
    for (const s of [-1, 1]) for (const t of [-.42, .42]) out.push(piece(new BoxGeometry(.05, .92, .05), wood, [s * .68, .38, 0], [t, 0, 0]));
    out.push(piece(new BoxGeometry(.34, .008, .62), '#efe4c8', [.1, .806, .02], [0, .12, 0]));
    for (let i = 0; i < 9; i++) out.push(piece(new BoxGeometry(.24 - (i === 8 ? .1 : 0), .003, .008), '#4c3a2c', [.1, .812, -.2 + i * .045], [0, .12, 0]));
    out.push(piece(new CylinderGeometry(.022, .022, .006, 18), '#a3262c', [.14, .814, .24]), piece(new BoxGeometry(.5, .006, .4), '#d9c69a', [-.5, .804, -.05], [0, -.2, 0]), piece(new BoxGeometry(.2, .003, .06), '#5f8f9f', [-.48, .809, -.06], [0, .6, 0]));
    out.push(piece(new BoxGeometry(.3, .16, .2), '#5b3d29', [.62, .88, -.22]), piece(new BoxGeometry(.31, .03, .21), '#c79a45', [.62, .95, -.22]), piece(new CylinderGeometry(.035, .045, .07, 14), '#2c7f8d', [.44, .835, .28]), piece(new CylinderGeometry(.005, .009, .26, 6), '#d8cfb8', [.46, .94, .28], [.3, 0, -.4]));
    for (let i = 0; i < 4; i++) out.push(piece(new SphereGeometry(.016, 8, 6), '#c9a24c', [-.7 + (i % 2) * .4, .815, -.22 + Math.floor(i / 2) * .34], [0, 0, 0], [1, .5, 1]));
    return join(out);
}

const PEOPLE: Member[] = [
    { kind: 'timurid-spear', position: [-2.9, 0, 3.4], facing: 1.5, clip: 'breathe' }, { kind: 'timurid-spear', position: [2.9, 0, 3.4], facing: 1.5, clip: 'breathe', phase: 2 },
    { kind: 'timurid-elder', position: [-2.2, 0, .2], facing: .8, clip: 'think', tint: '#355a66', phase: 1 }, { kind: 'timurid-man', position: [-3, 0, -.6], facing: .7, clip: 'listen', tint: '#7c3a34', phase: 4 },
    { kind: 'timurid-archer', position: [6.4, 0, 6.5], facing: .2, clip: 'look', phase: 3 }, { kind: 'horse-dark', position: [8.4, 0, 3.6], facing: -.4, clip: 'idle' }, { kind: 'horse', position: [9.8, 0, 4], facing: -.2, clip: 'idle', phase: 2 }, { kind: 'timurid-man-b', position: [8.9, 0, 5.4], facing: -2.6, clip: 'wait', tint: '#57604f' },
];

/** Its +z looks over the water. */
export function StraitsCamp() {
    const writing = useCurrentBeat()?.id === 'franks-letter';
    return <group position={[27, .06, 16]} rotation-y={Math.PI / 2}>
        <Crowd members={PEOPLE.map(m => ({ ...m, position: [m.position[0] * M, 0, m.position[2] * M] }))} metre={M} />
        <group scale={M}>
            <group position={[0, 0, 4.4]}><TimurSet build={buildAwning} shadows /></group>
            <mesh position={[0, .03, .6]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[7, 4.8]} /><meshStandardMaterial map={carpet()} roughness={.95} color="#e8d8cc" /></mesh>
            <group position={[.2, 0, 1.2]}><Model build={buildDesk} roughness={.7} metalness={0} grain="none" /></group>
        </group>
        <Notable model="timur" at={[-.6 * M, .05, -.5 * M]} facing={.35} metre={M} clip={writing ? 'think' : 'listen'} />
        <Notable model="c-bishop" at={[1.7 * M, .05, .2 * M]} facing={-1.1} metre={M} clip={writing ? 'listen' : 'talk'} />
    </group>;
}
