/* The people of the Munich crisis on the grass opposite Parliament: families fetching gas masks, a newspaper stand,
   and the crowd that cheered "peace for our time". */
import { useMemo } from 'react';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { townsfolk } from '../../people/casting';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { buildLimousine } from '../vehicles';
import { buildMaskPost, buildNewsreel, buildNewsStand, buildPlatform, buildUmbrella } from './crisisKit';

/** Scene units in a metre: the size of the walkers on Whitehall. */
const M = 2.8;
const FOLK = townsfolk.wartime;
const COATS = ['#5b5348', '#3f4a58', '#6d5a48', '#4d5a4c', '#73675a', '#54434a'];

function GasMasks() {
    const people = useMemo<Member[]>(() => {
        const random = mulberry32(9), out: Member[] = [
            { kind: 'brodie', position: [-15.6, 0, 26.6], facing: .3, clip: 'present', tint: '#5d6470', phase: 1 }, { kind: 'brodie', position: [-9, 0, 26.4], facing: -.3, clip: 'talk', tint: '#5d6470', phase: 4 },
            { kind: 'tailored-woman', position: [-14.8, 0, 32.6], facing: 3.2, clip: 'listen', phase: 2 }, { kind: 'girl', position: [-12.9, 0, 33], facing: 2.9, clip: 'look', phase: 1 },
            { kind: 'coat-woman', position: [-8.6, 0, 32.4], facing: 3.5, clip: 'talk2', phase: 5 }, { kind: 'boy', position: [-10.4, 0, 33.1], facing: 3, clip: 'idle', phase: 6 },
        ];
        // the queue bends back across the grass
        for (let i = 0; i < 13; i++) {
            const t = i / 13, x = -5 + i * 2.05 + random() * .5, z = 33.5 + Math.sin(t * 3) * 3.4 + random() * .5, child = i % 4 === 2;
            out.push({ kind: child ? i % 8 === 2 ? 'boy' : 'girl' : FOLK[(i * 5 + 1) % FOLK.length], position: [x, 0, z], facing: -1.5 + (random() - .5) * .7, clip: (['wait', 'talk', 'idle', 'listen', 'look'] as ClipName[])[i % 5], phase: random() * 9, tint: child ? undefined : COATS[i % 6], size: child ? 1 : .95 + random() * .08 });
        }
        return out;
    }, []);
    return <group>
        <Model build={buildMaskPost} position={[-12.2, .06, 29]} scale={M} roughness={.88} metalness={0} grain="none" both />
        <Crowd members={people} metre={M} />
    </group>;
}

function NewsStand() {
    const people = useMemo<Member[]>(() => [
        { kind: 'cap-worker', position: [35.4, 0, 27.2], facing: -.2, clip: 'urge', phase: 2 },
        { kind: 'suit-hat', position: [30.6, 0, 33], facing: 2.4, clip: 'think', tint: '#4d4a46', phase: 1 }, { kind: 'coat-man', position: [33.4, 0, 34.4], facing: 3.1, clip: 'listen', tint: '#5b5348', phase: 4 },
        { kind: 'cloche-woman', position: [36.2, 0, 33.8], facing: -2.6, clip: 'argue', phase: 3 }, { kind: 'cap-man', position: [38.6, 0, 32], facing: -2, clip: 'nod', tint: '#4d5a4c', phase: 6 },
        { kind: 'skirt-woman', position: [28, 0, 35.4], facing: 1.9, clip: 'talk', phase: 7 },
    ], []);
    return <group>
        <Model build={buildNewsStand} position={[33, .06, 29]} rotation={[0, .1, 0]} scale={M} roughness={.82} metalness={0} grain="none" />
        <Crowd members={people} metre={M} />
    </group>;
}

function PeaceCrowd() {
    const { crowd, speaker } = useMemo(() => {
        const random = mulberry32(30), crowd: Member[] = [];
        for (let row = 0; row < 6; row++) for (let i = 0; i < 13; i++) {
            const a = (i - 6) * .15 + (row % 2) * .07 + (random() - .5) * .05, r = 11.5 + row * 2.9 + random() * .9, x = 4 + Math.sin(a) * r, z = 21 + Math.cos(a) * r;
            if (Math.abs(a - .24) < .09 && row > 1 || random() < .06) continue;
            crowd.push({ kind: FOLK[Math.floor(random() * FOLK.length)], position: [x, 0, z], facing: Math.PI + a + (random() - .5) * .3, clip: (['cheer', 'clap', 'cheer', 'clap', 'urge', 'look'] as ClipName[])[Math.floor(random() * 6)], phase: random() * 9, tint: COATS[Math.floor(random() * 6)], size: .94 + random() * .1 });
        }
        const speaker: Member[] = [
            { kind: 'suit-hat', position: [4, 1.7, 20.8], facing: .1, clip: 'present', tint: '#2f3034', phase: 1, size: 1.03 },
            { kind: 'elder-coat', position: [-1.8, 0, 17.4], facing: .5, clip: 'clap', tint: '#33353a', phase: 3 }, { kind: 'coat-man', position: [9.4, 0, 17], facing: -.4, clip: 'clap', tint: '#3d3a38', phase: 5 },
            { kind: 'police', position: [-7.4, 0, 22.4], facing: .7, clip: 'look', phase: 2 }, { kind: 'police', position: [15.6, 0, 22], facing: -.6, clip: 'wait', phase: 6 },
        ];
        return { crowd, speaker };
    }, []);
    return <group>
        <Model build={buildPlatform} position={[4, .05, 21.2]} scale={M} roughness={.85} metalness={0} grain="none" />
        <Model build={buildNewsreel} position={[10.6, .05, 28.6]} rotation={[0, -2.5, 0]} scale={M} roughness={.55} metalness={.2} grain="none" />
        <Model build={buildUmbrella} position={[-4, .05, 27.4]} rotation={[0, .5, 0]} scale={M} roughness={.7} metalness={0} grain="none" />
        <Model build={buildLimousine} position={[-13, .05, 9]} rotation={[0, Math.PI / 2, 0]} scale={2.7} roughness={.3} metalness={.35} />
        <Crowd members={crowd} metre={M} />
        <Crowd members={speaker} metre={M} />
    </group>;
}

export function MunichCrisis({ peace }: { peace: boolean }) {
    return peace ? <><PeaceCrowd /><NewsStand /></> : <><GasMasks /><NewsStand /></>;
}
