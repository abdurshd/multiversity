/* Cornwallis's camp at Yorktown on a night in September 1781: tents, a watch fire, the marquee with a candle left burning, and the creek behind it. In metres. */
import { useMemo } from 'react';
import { CylinderGeometry, DoubleSide, Shape, ShapeGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../battle/machines';
import { Land } from '../look/Land';
import { Turf } from '../look/Turf';
import { Wood, type Planted } from '../look/Wood';
import { Crowd, type Member } from '../people/Crowd';
import { Camp } from '../world/Camp';
import { GroundPatch, Grove, River } from '../world/colonial/field';
import { buildBank, buildCampStool, buildForage, buildKettles, buildMarquee, buildStaffTable } from '../world/colonial/jamesKit';
import { buildWagon } from '../world/colonial/market';
import { Many } from '../world/helix/Many';
import { Model } from '../world/Model';
import { Fire } from '../world/parts';
import { buildStack, buildWedge } from '../world/shelters';
import { buildCrate } from '../world/bivouac';
import { BANK, BUSHES, CART, EMBERS, FORAGE, HAY, KEGS, MARQUEE, PICKET, TENTS, WATCHFIRE } from './courses';
import { LampLight, type Lamp } from './lights';
import { useSneakView } from './stage';

const M = 2.28, RED = '#a62a33', rough = { roughness: .92, metalness: 0, grain: 'none' } as const;
const marquee = () => buildMarquee('#a8463f'), bank = () => buildBank(9);

/** A cock of hay, as high as a man, thatched with its own stalks. */
function buildHay() {
    const out: BufferGeometry[] = [piece(new SphereGeometry(1, 22, 12), '#b39a5c', [0, .55, 0], [0, 0, 0], [1.7, 1.5, 1.3])];
    for (let i = 0; i < 150; i++) {
        const a = i * 2.399, up = (i % 25) / 25, r = 1.02 * Math.cos(up * 1.35);
        out.push(piece(pipe(.022, .5 + i % 4 * .09, .008, 5), ['#c9b374', '#a98f52', '#d3bf84', '#98804a'][i % 4], [Math.sin(a) * r * 1.68, .28 + up * 1.62, Math.cos(a) * r * 1.28], [.5 + Math.cos(a) * .5, a, -Math.sin(a) * .6]));
    }
    return join(out);
}
/** Kegs of powder and rum, standing and lying. */
function buildKegs() {
    const out: BufferGeometry[] = [], keg = (x: number, y: number, z: number, lies = false) => {
        const turn: [number, number, number] = lies ? [0, 0, Math.PI / 2] : [0, 0, 0];
        out.push(piece(new CylinderGeometry(.3, .3, .8, 18), '#7d5d3c', [x, y, z], turn), ...[-.28, 0, .28].map(d => piece(new CylinderGeometry(.325 - Math.abs(d) * .06, .325 - Math.abs(d) * .06, .06, 18), '#3c3a36', lies ? [x + d, y, z] : [x, y + d, z], turn)));
    };
    for (const [x, z] of [[-.8, .3], [-.1, .32], [.62, .28], [-.45, -.35], [.3, -.38]]) keg(x, .4, z);
    keg(-.1, 1.08, 0, true); keg(1.05, .3, -.3, true);
    return join(out);
}
const bush: Planted[] = BUSHES.flatMap(([x, z, r]) => [0, 1, 2, 3].map(i => ({ at: [x + Math.sin(i * 1.9) * r * .42, 0, z + Math.cos(i * 1.9) * r * .42] as const, tall: 1.25 + i % 3 * .18, species: 'bush' as const, girth: 1.25 })));
const EDGE: Planted[] = Array.from({ length: 26 }, (_, i) => ({ at: [-24 + i * 1.9 + Math.sin(i * 7) * .7, 0, -31.6 + Math.sin(i * 3.3) * 1.2] as const, tall: i % 5 === 2 ? 6 + i % 3 : 1.4 + i % 4 * .3, species: i % 5 === 2 ? 'oak' as const : 'bush' as const }));

/** The rest of the guard is asleep by the fires. */
const ASLEEP: Member[] = [
    { kind: 'musketeer', position: [4.4, 0, 2.4], facing: 1.1, clip: 'lie', tint: RED, phase: 1 }, { kind: 'musketeer', position: [3.4, 0, .1], facing: 2.4, clip: 'lie', tint: RED, phase: 3 }, { kind: 'musketeer', position: [-14.9, 0, 12.2], facing: -.6, clip: 'lie', tint: '#7a6a50', phase: 2 },
];
const HORSES: Member[] = [{ kind: 'horse-dark', position: [15, 0, 6.4], facing: 2.2, clip: 'idle', phase: 2 }, { kind: 'horse', position: [16.6, 0, 5.8], facing: 2.4, clip: 'idle' }];
/** The loose sheet of the back wall, thrown aside: light through it on one side, night on the other. */
const slit = new ShapeGeometry(new Shape().moveTo(-.62, .05).lineTo(.5, .05).quadraticCurveTo(.22, 1.1, .1, 1.95).quadraticCurveTo(-.3, 1.2, -.62, .05));
const flap = new ShapeGeometry(new Shape().moveTo(.1, 1.95).quadraticCurveTo(.5, 1.2, .95, .2).lineTo(.5, .05).quadraticCurveTo(.22, 1.1, .1, 1.95));
function Opening() {
    const lifted = useSneakView(s => s.goal > 1);
    return <group position={[0, 0, -2.2]} visible={lifted}>
        <mesh geometry={slit} rotation-y={Math.PI} position-z={-.09}><meshBasicMaterial color="#d79a55" /></mesh><mesh geometry={slit} position-z={.03} scale={[-1, 1, 1]}><meshBasicMaterial color="#16202f" /></mesh>
        <mesh geometry={flap} rotation-y={Math.PI} position-z={-.13} castShadow><meshStandardMaterial color="#d9cfb8" side={DoubleSide} roughness={.95} /></mesh>
    </group>;
}

const LAMPS: Lamp[] = [
    { at: [WATCHFIRE[0], 1.1, WATCHFIRE[1]], colour: '#ff9a48', power: 40, pool: 4.2, flicker: true }, { at: [PICKET[0], 1.1, PICKET[1]], colour: '#ff9a48', power: 30, pool: 3.3, flicker: true },
    { at: [.35, 1.5, MARQUEE.z - .1], colour: '#ffbe72', power: 7.5 }, { at: [EMBERS[0], .4, EMBERS[1]], colour: '#ff7a3a', power: 5, flicker: true },
];

export function YorkCamp({ fine }: { fine: boolean }) {
    const tents = useMemo(() => TENTS.map(([x, z], i) => ({ at: [x, 0, z] as [number, number, number], turn: (i % 3 - 1) * .06 + (x < 0 ? .5 : -.5) * Math.PI })), []);
    return <>
        <Land environment="yorktown" base="#5d6c40" variant="#6c6240" night fine={fine} />
        <Turf environment="yorktown" fine={fine} />
        <GroundPatch at={[0, .03, 2]} size={[96, 84]} color="#6f6547" seed={71} /><GroundPatch at={[-8, .05, -4]} size={[22, 96]} color="#7d6f4d" seed={23} />
        <River at={[0, .4, -119]} width={540} depth={52} />
        <Grove at={[-88, 0, -30]} count={18} span={[36, 90]} seed={19} /><Grove at={[90, 0, -34]} count={18} span={[36, 90]} seed={41} />
        <Camp at={[-78, 0, 18]} turn={.6} long={5} rows={2} scale={2.1} bells={false} /><Camp at={[74, 0, 12]} turn={-1.5} long={4} rows={2} scale={2.1} bells={false} seed={9} />
        <group scale={M}>
            <group position={[0, 0, MARQUEE.z]}><Model build={marquee} {...rough} both />
                <Model build={buildStaffTable} position={[0, .05, 0]} {...rough} />{[[-1.7, -.5, 1.4], [1.75, -.2, -1.5], [.5, 1.2, 3.1]].map(([x, z, t]) => <Model key={x} build={buildCampStool} position={[x, .05, z]} rotation={[0, t, 0]} {...rough} />)}
                <Opening />
                {/* the candle on the table */}
                <mesh position={[.35, .92, -.1]}><cylinderGeometry args={[.018, .02, .16, 10]} /><meshStandardMaterial color="#efe6cf" roughness={.6} /></mesh><mesh position={[.35, 1.035, -.1]} scale={[1, 2, 1]}><sphereGeometry args={[.018, 10, 8]} /><meshBasicMaterial color="#ffe2a0" toneMapped={false} /></mesh>
            </group>
            <Many build={buildWedge} spots={tents} {...rough} both />
            <Many build={buildStack} spots={[{ at: [-11.6, 0, -4.4] }, { at: [-11.8, 0, -10.4] }, { at: [11, 0, -3.4] }]} roughness={.6} metalness={.2} />
            <Model build={buildWagon} position={[CART[0], 0, CART[1]]} rotation={[0, CART[2], 0]} {...rough} both />
            <Model build={buildForage} position={[FORAGE[0], 0, FORAGE[1]]} rotation={[0, FORAGE[2], 0]} {...rough} /><Model build={buildHay} position={[HAY[0], 0, HAY[1]]} {...rough} /><Model build={buildKegs} position={[KEGS[0], 0, KEGS[1]]} {...rough} />
            <Model build={buildCrate} position={[7, 0, 5.4]} rotation={[0, .4, 0]} {...rough} /><Model build={buildKettles} position={[WATCHFIRE[0], 0, WATCHFIRE[1]]} rotation={[0, .7, 0]} {...rough} />
            <Model build={bank} position={[BANK[0], 0, BANK[1]]} rotation={[0, Math.PI, 0]} {...rough} />
            <Wood trees={bush} /><Wood trees={EDGE} shadow={false} />
            <Crowd members={ASLEEP} /><Crowd members={HORSES} />
            <LampLight lamps={LAMPS} />
            <Fire position={[WATCHFIRE[0], 0, WATCHFIRE[1]]} scale={.42} /><Fire position={[PICKET[0], 0, PICKET[1]]} scale={.4} /><Fire position={[EMBERS[0], 0, EMBERS[1]]} scale={.2} />
        </group>
        <Fire position={[-70, 0, 30]} scale={1.1} /><Fire position={[66, 0, 24]} scale={1.1} />
    </>;
}
