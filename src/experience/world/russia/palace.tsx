/* The Winter Palace on the night of 14 December, and an empty cell in the Peter and Paul Fortress. Three units to a metre. */
import { useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';
import { Chairs, Table, type Place } from '../Furniture';
import { flagstones, herringbone, rug } from '../floors';
import { buildDoors, buildFireplace } from '../joinery';
import { Model } from '../Model';
import { Painting } from '../modern/Painting';
import { useStage } from '../modern/kit';
import { candelabrum, flames } from '../revolution/hallKit';
import { Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { Candles } from './candles';

const M = 3, F = .2;
const lathe = (points: [number, number][], n = 20) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), n);

// ─── The Tsar's study ──────────────────────────────────────────────────────
const HALL = (): RoomLook => ({ wall: '#7c2f33', ceiling: '#e6dcc6', trim: '#d9c79a', floor: herringbone('#8a5f38'), polish: .3, panels: 'low', dado: '#ddd3bd' });
const PANES: Opening[] = [{ at: -8.6, y: 1.4, w: 4, h: 9 }, { at: 8.6, y: 1.4, w: 4, h: 9 }];
const DESK: Vec3 = [2.6, F, -.6], TOP = F + .78 * M;
const buildDeskThings = () => join([
    ...Array.from({ length: 7 }, (_, i) => piece(new BoxGeometry(.24, .02, .34), i % 2 ? '#efe6cf' : '#e4d8bb', [-.72 + i % 3 * .02, .01 + i * .02, -.12], [0, (i % 3 - 1) * .08, 0])),
    piece(new BoxGeometry(.25, .005, .35), '#f8f2e2', [.02, .004, .2]),
    piece(new BoxGeometry(.3, .03, .16), '#2f4a3f', [.12, .016, -.18]), piece(lathe([[.03, 0], [.034, .05], [.02, .06], [.014, .02], [0, .02]], 12), '#c79a4a', [.05, .03, -.18]), piece(lathe([[.03, 0], [.034, .05], [.02, .06], [.014, .02], [0, .02]], 12), '#c79a4a', [.19, .03, -.18]),
    piece(pipe(.004, .3, .014, 5), '#f4efe2', [.07, .18, -.18], [.1, 0, -.35]), piece(pipe(.003, .24, .012, 5), '#f4efe2', [.2, .012, .24], [0, .5, Math.PI / 2]),
    piece(lathe([[.05, 0], [.05, .02], [.012, .05], [.02, .12], [.008, .16], [0, .16]], 14), '#c79a4a', [.62, 0, .1]),
    ...[0, 1, 2].map(i => piece(new BoxGeometry(.28, .05, .2), ['#5c2a22', '#2c4135', '#33304a'][i], [.6, .026 + i * .05, -.2], [0, i * .25, 0])),
]);
const LAMPS: Triple[] = [[-.42, 0, .02], [.86, 0, -.06]];
const deskLamps = () => join(LAMPS.flatMap(at => candelabrum(at, 3, '#c79a4a')));
const DESK_FLAMES = LAMPS.flatMap(at => flames(at, 3)).map(([x, y, z]): Vec3 => [DESK[0] + x * M, TOP + y * M, DESK[2] + z * M]);
const marble = () => buildFireplace('#e9e5da'), leaves = () => buildDoors('#e9e0c8', '#d0a648');
const vase = () => join([piece(new BoxGeometry(.62, 1, .62), '#d8d2c4', [0, .5, 0]), piece(new BoxGeometry(.74, .08, .74), '#c9a65a', [0, 1.02, 0]), piece(lathe([[.1, 0], [.12, .04], [.05, .12], [.09, .2], [.24, .5], [.26, .72], [.15, .86], [.21, .98], [.17, .97], [0, .8]], 28), '#2f6b62', [0, 1.06, 0]), piece(lathe([[.245, .5], [.25, .5], [.27, .72], [.262, .72]], 28), '#c9a65a', [0, 1.06, 0])]);
const seats: Place[] = [{ at: [3.4, F, -3.3], turn: -.1 }, { at: [-9.6, F, -4.2], turn: .7 }, { at: [10.2, F, 1.4], turn: -1.7 }];
const GREEN = '#2b4a3a', CHAIR: Place[] = [{ at: [-2.6, F, 2], turn: 2.4 }];

export function WinterPalace() {
    const { id, line } = useStage();
    const mine = id === 'sheet-choice' || id === 'promise-choice' || id === 'drawer' || (id === 'january' && line >= 1) || (id === 'promise' && line >= 1);
    // who stands or kneels before the desk: Trubetskoy on the first night, Muravyov-Apostol in January, nobody when there has been an agreement
    const prince = id === 'prince', prisoner = id === 'january' && line === 0;
    // the guard on the right steps back when the lens looks past him into the Tsar's face
    const aside = id === 'promise' && line === 1 || id === 'drawer' && line === 0;
    const look = useMemo(HALL, []), carpet = useMemo(() => rug('#2f4a4c', '#3a2226', '#c9a65a'), []);
    const people = useMemo((): Member[] => [
        // a prince on his knees, then a clerk on his feet
        ...(mine ? [{ kind: 'victorian-gent', position: [-1.5, F, 2.2], facing: 2.5, clip: 'wait', tint: '#406a5b', phase: 3 } as Member] : [{ kind: 'officer-1825-bare', position: [-2.4, F, 2.2], facing: 2.4, clip: prince && line >= 2 ? 'kneel' : 'listen', tint: id === 'promise' ? '#5a2f33' : '#31415c', phase: line >= 2 ? 0 : 4 } as Member].slice(prisoner ? 1 : 0)),
        { kind: 'guard-1825', position: [-4.8, F, 3.6], facing: 2.1, clip: 'breathe', tint: '#4a5f50', phase: 1 }, { kind: 'guard-1825', position: aside ? [-6.4, F, 5.2] : [.2, F, 4.6], facing: aside ? 2.2 : 2.8, clip: 'breathe', tint: '#4a5f50', phase: 3 },
        { kind: 'guard-1825', position: [-4.6, F, -5], facing: .3, clip: 'breathe', tint: '#4a5f50', phase: 5 }, { kind: 'guard-1825', position: [4.9, F, -5.3], facing: -.2, clip: 'breathe', tint: '#4a5f50', phase: 7 },
        { kind: 'officer-1825-bare', position: [6.9, F, -1.2], facing: -1.4, clip: 'desk', tint: '#31415c', phase: 2 }, { kind: 'officer-1825-bare', position: [8.8, F, -4.2], facing: -.9, clip: 'listen', tint: '#5a2f33', phase: 6 },
        ...(mine ? [{ kind: 'officer-1825-bare', position: [-8.8, F, -3.4], facing: .9, clip: 'think', tint: '#31415c', phase: 4 } as Member] : [{ kind: 'victorian-gent', position: [-8.4, F, 1.6], facing: 1.4, clip: 'wait', tint: '#406a5b', phase: 3 }, { kind: 'officer-1825-bare', position: [-9.8, F, -.4], facing: 1.1, clip: 'listen', tint: GREEN, phase: 8 }] as Member[]),
    ], [mine, line, id, prince, prisoner, aside]);
    return <>
        <Room width={30} depth={14} height={14.4} look={look} back={PANES} />
        {PANES.map(({ at, y, w, h }) => <group key={at}><Sash at={[at, y, -7]} w={w} h={h} cols={3} rows={6} frame="#e9e0c8" /><Drapes at={[at, y - .6, -6.8]} w={w} h={h + .7} cloth="#8a6a2c" /></group>)}
        <Rug at={[0, F, 0]} w={19} d={10.4} pattern={carpet} />
        <group position={[0, F, -6.85]}><Model build={marble} scale={M * 1.12} roughness={.36} metalness={0} grain="none" /><Candles at={[[-.5, 1.1, -.1], [.05, 1.3, 0], [.5, 1, -.1]]} light={[0, 2, 2]} power={46} reach={16} size={2.8} /></group>
        <Painting at={[0, 9.7, -6.8]} size={[6.6, 5]} seed={3} />
        {([[-13.7, 9.6, 3.2, 5.8, 4.4, 1], [-13.7, 9.4, -4.4, 3.6, 4.6, 5], [13.7, 9.6, 3.2, 5.8, 4.4, 7], [13.7, 9.4, -4.4, 3.6, 4.6, 8]] as const).map(([x, y, z, w, h, seed]) => <Painting key={`${x}${z}`} at={[x * 1.075, y, z]} size={[w, h]} turn={x < 0 ? Math.PI / 2 : -Math.PI / 2} seed={seed} />)}
        <Model build={leaves} position={[-14.85, F, -.4]} rotation={[0, Math.PI / 2, 0]} scale={M * 1.1} roughness={.5} metalness={.05} grain="none" />
        {[-4.5, 4.5].map(x => <Model key={x} build={vase} position={[x, F, -6.1]} scale={M * .92} roughness={.3} metalness={.15} grain="none" />)}
        <Table at={DESK} long={7.2} deep={3.3} high={.78 * M} legs="drawers" wood="#4c2a1c" inset="#31493d" scale={M} />
        <Chairs style="gilt" cloth="#7c2f33" frame="#b08a3e" scale={M} places={seats} />
        <group position={[DESK[0], TOP + .02, DESK[2]]} scale={M}><Model build={buildDeskThings} roughness={.5} metalness={.15} grain="none" /><Model build={deskLamps} roughness={.3} metalness={.65} grain="none" /></group>
        <Candles at={DESK_FLAMES} light={[DESK[0], TOP + 3, DESK[2] + 1]} power={96} reach={24} />
        <Chandelier at={[-3.4, 14.2, 3]} scale={M * 1.25} />
        <pointLight position={[-3.4, 9.6, 3.4]} color="#ffd29a" intensity={58} distance={30} decay={1.8} />
        <pointLight position={[-6, 6, 11]} color="#ffcf9c" intensity={36} distance={28} decay={1.8} />
        <hemisphereLight args={['#c79a78', '#33221e', .24]} />
        {/* the Tsar, twenty-nine years old, behind his desk */}
        <Notable model="nicholas" at={[2.9, F, -2.75]} facing={-.42} metre={M * 1.07} clip={mine ? 'present' : 'talk'} />
        {/* the man from Vasilkov, wounded, in chains, on the chair that they had to bring him */}
        {prisoner && <><Notable model="muravyov" at={[-2.6, F, 2]} facing={2.4} metre={M} clip="sit" /><Chairs style="plain" cloth="#5a4030" frame="#4b2f1f" scale={M} places={CHAIR} /></>}
        <Crowd key={mine ? 'mine' : id} metre={M} members={people} />
    </>;
}

// ─── The cell ──────────────────────────────────────────────────────────────
const STONE = (): RoomLook => ({ wall: '#8d8779', ceiling: '#7d7769', trim: '#726c60', floor: flagstones('#7c7669', '#5f594e'), polish: .8, cornice: false });
const SLIT: Opening[] = [{ at: .9, y: 6.6, w: 2.1, h: 2.4 }];
/** An iron bed, a table, a stool, a jug: everything a prisoner of the fortress had. */
const buildCell = () => {
    const wood = '#5d4430', iron = '#33312e', linen = '#b9b09a', out = [];
    // the bed, its blanket thrown back
    for (const x of [-.4, .4]) for (const z of [-.95, .95]) out.push(piece(pipe(.022, z < 0 ? .95 : .6, .022, 8), iron, [-1.42 + x, (z < 0 ? .95 : .6) / 2, -.9 + z]));
    out.push(piece(new BoxGeometry(.84, .05, 1.94), wood, [-1.42, .4, -.9]), piece(new BoxGeometry(.8, .12, 1.88), '#8f866f', [-1.42, .48, -.9]), piece(new BoxGeometry(.56, .1, .32), linen, [-1.42, .59, -1.64], [.12, .06, 0]));
    for (let i = 0; i < 9; i++) out.push(piece(pipe(.05 + (i % 3) * .014, .82 - (i % 2) * .08, .045, 8), i % 2 ? '#5d5a50' : '#66624f', [-1.42 + (i % 2) * .05, .57 + (i % 4) * .025, -.5 + i * .062], [0, (i % 3 - 1) * .07, Math.PI / 2]));
    out.push(piece(new BoxGeometry(.82, .03, .74), '#625e50', [-1.42, .555, -.36], [0, .03, 0]));
    // table and stool, with the letter
    out.push(piece(new BoxGeometry(.92, .045, .6), wood, [1.2, .74, -1.2]), ...[-.4, .4].flatMap(x => [-.24, .24].map(z => piece(new BoxGeometry(.055, .73, .055), wood, [1.2 + x, .365, -1.2 + z]))));
    out.push(piece(new CylinderGeometry(.17, .17, .04, 16), wood, [1.02, .45, -.62]), ...[0, 1, 2].map(i => piece(pipe(.018, .45, .016, 7), wood, [1.02 + Math.cos(i * 2.1) * .12, .22, -.62 + Math.sin(i * 2.1) * .12], [Math.sin(i * 2.1) * .14, 0, -Math.cos(i * 2.1) * .14])));
    out.push(piece(new BoxGeometry(.2, .004, .28), '#f1e8d2', [1.16, .766, -1.1], [0, .2, 0]), ...Array.from({ length: 11 }, (_, i) => piece(new BoxGeometry(.15 - (i * 7 % 5) * .012, .001, .003), '#4a3a30', [1.155 - (i * 7 % 5) * .004, .7695, -1.205 + i * .02], [0, .2, 0])));
    out.push(piece(pipe(.003, .2, .01, 5), '#efe9da', [1.36, .775, -1.06], [0, .7, Math.PI / 2]), piece(lathe([[.024, 0], [.028, .04], [.016, .05], [.012, .02], [0, .02]], 12), '#26262a', [1.42, .762, -1.24]));
    out.push(piece(lathe([[.05, 0], [.075, .04], [.08, .12], [.045, .2], [.055, .26], [.048, .25], [0, .1]], 18), '#7a5a42', [.9, .762, -1.34]), piece(lathe([[.045, 0], [.045, .015], [.014, .03], [.014, .07], [.03, .08], [0, .08]], 14), '#8a7a4a', [1.5, .762, -1.02]), piece(pipe(.012, .07, .011, 8), '#e8dec6', [1.5, .87, -1.02]));
    // a coat on its nail, a bowl on the floor
    out.push(piece(lathe([[.03, 1.12], [.13, 1], [.17, .5], [.2, 0], [.18, .02], [.13, .5]], 14), '#3a3f3a', [-.3, .72, -2.05], [0, 0, 0], [1, 1, .5]), piece(lathe([[.05, 0], [.1, .05], [.092, .05], [.04, .012], [0, .012]], 16), '#8a7a62', [-.72, 0, -.1]));
    // the vault's ribs
    for (const x of [-2.25, 2.25]) out.push(piece(new BoxGeometry(.3, 3.2, .3), '#827c6e', [x, 1.6, -2.1]));
    for (let i = 0; i < 15; i++) { const a = Math.PI * (i + .5) / 15; out.push(piece(new BoxGeometry(.49, .26, .32), i % 2 ? '#8a8476' : '#7f796b', [Math.cos(a) * 2.25, 2.95 + Math.sin(a) * .74, -2.1], [0, 0, a + Math.PI / 2])); }
    for (let i = 0; i < 4; i++) out.push(piece(pipe(.022, .9, .022, 7), iron, [.05 + i * .17, 2.52, -2.3]));
    out.push(piece(new SphereGeometry(.02, 8, 6), iron, [-.3, 1.86, -2.12]));
    return join(out);
};
/** The open door of the cell, on the right, with its iron and its small hatch. */
const cellDoor = () => join([
    piece(new BoxGeometry(1.05, 2.1, .09), '#4a3626', [0, 1.05, 0]), ...[-.3, 0, .3].map(x => piece(new BoxGeometry(.012, 2.05, .1), '#2f2219', [x, 1.05, .002])), ...[.3, 1.05, 1.8].map(y => piece(new BoxGeometry(1.06, .09, .11), '#2e2c2a', [0, y, 0])),
    piece(new BoxGeometry(.26, .2, .12), '#2e2c2a', [0, 1.5, 0]), piece(pipe(.018, .3, .018, 8), '#55524c', [.4, 1.1, .08], [0, 0, Math.PI / 2]),
]);

export function FortressCell() {
    const look = useMemo(STONE, []);
    return <>
        <Room width={13.8} depth={13.4} height={10.6} look={look} back={SLIT} />
        <mesh position={[.9, 7.8, -7.4]}><planeGeometry args={[2.4, 2.6]} /><meshBasicMaterial color="#c4d8f2" toneMapped={false} /></mesh>
        <Model build={buildCell} position={[0, F, 0]} scale={M} roughness={.86} metalness={.04} grain="none" />
        <Model build={cellDoor} position={[6.1, F, 3.4]} rotation={[0, -1.05, 0]} scale={M} roughness={.8} metalness={.08} grain="none" />
        {/* the first light of a July morning, falling across the floor */}
        <spotLight position={[2.4, 13.4, -16]} target-position={[0, 0, 0]} color="#ffcf9c" intensity={1500} angle={.36} penumbra={.7} distance={46} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-.0006} />
        <mesh rotation-x={-Math.PI / 2 + .02} position={[-.5, F + .03, .4]} rotation-z={.12}><planeGeometry args={[1.9, 4]} /><meshBasicMaterial color="#ffce96" transparent opacity={.2} depthWrite={false} /></mesh>
        <Candles at={[[1.5 * M, F + .93 * M, -1.02 * M]]} light={[1.5 * M, F + 1.2 * M, -.8 * M]} power={20} reach={11} />
        <pointLight position={[.9, 7, -5]} color="#f4c79c" intensity={26} distance={13} decay={1.7} />
        <pointLight position={[-1, 7, 9]} color="#8fa3bd" intensity={34} distance={22} decay={1.8} />
        <hemisphereLight args={['#a9b3c0', '#4a4238', .3]} />
    </>;
}
