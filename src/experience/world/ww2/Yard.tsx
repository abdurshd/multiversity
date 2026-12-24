/* The grounds of Southwick House before D-Day: signals tents under nets, lorries drawn up, despatch riders, wet men in capes. */
import { useMemo } from 'react';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { Model } from '../Model';
import { buildDrum, buildHalfTrack, buildLorry, buildMarquee, buildNet, buildStores } from './army';
import { Many, type Placed } from './Many';

const M = 2.6;
const lorry = () => buildLorry('#4f5a3a', '#626a4a'), marquee = () => buildMarquee('#5f6649'), net = () => buildNet(['#4c5a35', '#6a6b44', '#3d4a2f']), track = () => buildHalfTrack('#525c3c'), stores = () => buildStores(14);
const LORRIES: Placed[] = [[34, -14, -.5], [36.4, -4, -.46], [38.4, 6, -.5], [40, 16, -.42], [-39, 13, .6]].map(([x, z, turn]) => ({ at: [x, .08, z], size: 2.3, turn }));
const TENTS: Placed[] = [[-31, 2, .9], [-36, -10, 1.1], [29.5, -30, -.5]].map(([x, z, turn]) => ({ at: [x, .08, z], size: M, turn }));
const STORES: Placed[] = [[-25.4, 5.4, .7], [-28, -5.6, 1.2], [30, -8.5, -.9], [31.4, 11.4, -.4], [25, -26, 0]].map(([x, z, turn]) => ({ at: [x, .08, z], size: M, turn }));
const DRUMS: Placed[] = Array.from({ length: 9 }, (_, i) => ({ at: [29 + i % 3 * 1.7, .08, 18.4 + Math.floor(i / 3) * 1.7], size: M, turn: i }));

export function Yard() {
    const men = useMemo<Member[]>(() => ([
        [-25.8, 1.4, 1.2, 'talk2', 'brodie'], [-23.9, 2.6, -2.2, 'listen', 'm1'], [-27.6, -8.4, 1.1, 'wait', 'm1'], [30.6, -11, -1.4, 'look', 'm1'], [32.4, -.6, -1.5, 'talk', 'm1'], [30.8, .8, 1.9, 'nod', 'brodie'],
        [31.6, 8.4, 2.6, 'present', 'm1'], [34, 13.4, -2.1, 'wait', 'm1'], [-8.6, -27.5, .1, 'wait', 'police'], [8.6, -27.5, -.1, 'wait', 'police'], [-3.4, -21, .9, 'talk', 'suit-hat'], [-1.6, -20.2, -2, 'think', 'coat-man'], [-34, 10.6, .8, 'crouch', 'm1'],
    ] as [number, number, number, ClipName, string][]).map(([x, z, facing, clip, kind], i) => ({ kind, position: [x, .1, z], facing, clip, tint: ['#5f6748', '#6b6f50', '#585f45'][i % 3], phase: i * 1.9, size: .97 + i % 4 * .02 })), []);
    // a wet file of infantry goes down the drive to the harbour
    const file = useMemo<Member[]>(() => Array.from({ length: 22 }, (_, i): Member => ({ kind: 'm1', position: [0, 0, 0], clip: 'march', tint: ['#5f6748', '#6b6f50', '#585f45'][i % 3], phase: i % 2 * .5, size: .97 + i % 5 * .015 })), []);
    const drive = useMemo(() => (live: Live[], time: number) => live.forEach((m, i) => {
        const d = (time * 2.5 + Math.floor(i / 2) * 3.6) % 92;
        Object.assign(m, { x: 46 - d, y: .1, z: 27.4 + (i % 2) * 2.1 + Math.sin(d * .07) * 1.2, facing: -Math.PI / 2, rate: 1 });
    }), []);
    return <>
        <Many build={lorry} items={LORRIES} grain="metal" roughness={.5} metalness={.15} />
        <Many build={marquee} items={TENTS} both roughness={.7} />
        <Many build={stores} items={STORES} roughness={.6} />
        <Many build={buildDrum} items={DRUMS} grain="metal" roughness={.45} metalness={.3} />
        <Model build={net} position={[-34, .6, -4]} rotation={[0, 1, 0]} scale={3.4} both grain="none" roughness={1} metalness={0} />
        <Model build={track} position={[27.6, .08, -19]} rotation={[0, -.7, 0]} scale={2.4} roughness={.5} metalness={.15} />
        <Crowd members={men} metre={2.8} />
        <Crowd members={file} metre={2.8} drive={drive} />
    </>;
}
