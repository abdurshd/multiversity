/* Men back from the front walk past Smolny with their bundles, while the city waits to vote. In metres. */
import { useCallback } from 'react';
import { Crowd, type Live, type Member } from '../../people/Crowd';

const CLOTH = ['#6d6656', '#5f5a4b', '#57503f', '#74694f'];
const COLUMN: Member[] = Array.from({ length: 19 }, (_, i) => {
    const row = Math.floor(i / 3), file = i % 3 - 1, stray = Math.sin(i * 12.9898) * .5;
    return {
        kind: i % 7 === 5 ? 'cap-man' : i % 7 === 3 ? 'coat-man' : 'greatcoat-1917', position: [file * 1.35 + stray * .8 - .6, .12, -10.5 - row * 1.9 - stray], facing: stray * .12,
        size: .97 + (i % 4) * .02, phase: i * .83, clip: i % 5 === 4 ? 'stroll' : 'walk', tint: CLOTH[i % 4],
    };
});

export function Returning() {
    const march = useCallback((live: Live[], _time: number, delta: number) => {
        for (const man of live) { man.x += Math.sin(man.facing) * delta * 1.05; man.z += Math.cos(man.facing) * delta * 1.05; }
    }, []);
    return <Crowd members={COLUMN} metre={1} drive={march} />;
}
