/* Three cabinets at Northgate that stand dark for want of one part, and the trolley with the part on it. */
import { useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';
import { Thing } from '../../walk/DeedScene';
import { sinceDone, useDone } from '../../walk/deeds';
import { GlowBoxes } from '../helix';
import type { Placement } from '../greatwar/scenery';
import { Model } from '../Model';
import { b } from '../modern/kit';
import { buildRack } from './fit';
import { RackLamps } from './Glow';
import { Many, type Spot } from './Many';

const Z = -1.75;
const SPOTS: Spot[] = [-4.6, -3.94, -3.28].map(x => ({ at: [x, .02, Z], turn: 0 }));
const LIT = SPOTS.map(s => [s]);
const TONES: [string, string] = ['#4fe0c0', '#58b8ff'];
/** The empty bay asks for its module in amber, and answers in blue. */
const ASKING: Placement[] = [b(-3.94, 1.02, Z + .53, .5, .012, .01, '#ffb45c'), b(-3.94, 1.2, Z + .53, .5, .012, .01, '#ffb45c'), ...SPOTS.map(({ at }) => b(at[0], 2.13, Z + .5, .3, .02, .02, '#ff8a3c'))];
const ANSWER: Placement[] = [...SPOTS.map(({ at }) => b(at[0], 2.13, Z + .5, .3, .02, .02, '#6fe0ff')), b(-3.94, .014, Z + 1.35, .05, .01, 1.6, '#6fe0ff'), b(-2.28, .014, Z + 2.13, 3.3, .01, .05, '#6fe0ff')];

function buildBay() {
    const out: BufferGeometry[] = [piece(new BoxGeometry(.54, .17, .02), '#050709', [0, 1.11, .505])];
    for (const s of [-1, 1]) out.push(piece(new BoxGeometry(.02, .17, .06), '#5f6b76', [s * .275, 1.11, .52]));
    // cables hang ready out of the bay
    for (let i = 0; i < 4; i++) out.push(piece(new TorusGeometry(.1 + i * .012, .009, 6, 16, Math.PI), ['#c86a2d', '#2f8fae', '#d9dee2', '#3f9f7c'][i], [-.12 + i * .08, 1.05, .53], [Math.PI, .3 * i, 0]));
    return join(out);
}
function buildTrolley() {
    const steel = '#8d99a5', out: BufferGeometry[] = [];
    for (const y of [.24, .84]) out.push(piece(new BoxGeometry(.72, .03, .5), '#39434e', [0, y, 0]), piece(new BoxGeometry(.74, .05, .02), steel, [0, y, .25]), piece(new BoxGeometry(.74, .05, .02), steel, [0, y, -.25]));
    for (const x of [-.35, .35]) for (const z of [-.23, .23]) out.push(piece(pipe(.014, .82, .014, 8), steel, [x, .5, z]), piece(new TorusGeometry(.04, .02, 8, 16), '#15191d', [x, .06, z], [0, Math.PI / 2, 0]));
    out.push(piece(pipe(.013, .5, .013, 8), '#e8842f', [.44, 1, 0], [Math.PI / 2, 0, 0]));
    for (const z of [-.23, .23]) out.push(piece(pipe(.013, .2, .013, 8), steel, [.395, .92, z], [0, 0, -.5]));
    out.push(piece(new BoxGeometry(.4, .16, .32), '#c9a56a', [-.08, .34, 0], [0, .1, 0]), piece(new BoxGeometry(.06, .162, .322), '#e6dcc4', [-.08, .34, 0], [0, .1, 0]));
    return join(out);
}

/** Drawn in metres, inside the hall's own scale. */
export function SpareRack({ dark }: { dark: boolean }) {
    const done = useDone('hand-carried');
    const [lit, setLit] = useState(done ? 3 : 0);
    useEffect(() => { if (!done) setLit(0); }, [done]);
    useFrame(({ clock }) => {
        if (!done || lit === 3) return;
        const n = Math.min(3, Math.floor(sinceDone('module', clock.elapsedTime) / .55));
        if (n !== lit) setLit(n);
    });
    return <>
        <Many build={buildRack} spots={SPOTS} roughness={.45} metalness={.5} />
        {!done && <Model build={buildBay} position={[-3.94, .02, Z]} roughness={.5} metalness={.3} grain="none" />}
        {done && <group position={[-3.94, 1.06, Z + .37]}><Thing id="module" /></group>}
        {!dark && LIT.slice(0, lit).map((spots, i) => <RackLamps key={i} spots={spots} tones={TONES} rate={1.6} power={1.7} />)}
        {!dark && <GlowBoxes items={lit ? ANSWER : ASKING} boost={lit ? 1.5 : 1.2} />}
        {lit > 0 && !dark && <pointLight position={[-3.94, 1.5, Z + 1.3]} color="#7fd8ff" intensity={60} distance={18} decay={1.7} />}
        <Model build={buildTrolley} position={[1.5, 0, 3.1]} rotation={[0, .35, 0]} roughness={.45} metalness={.4} grain="none" />
    </>;
}
