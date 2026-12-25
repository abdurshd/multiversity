/* The poet's flat on the Moika, on the night before and in the talks: a long table, candles, papers, tea, and the
   officers around it. Three scene units make a metre. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { useRussiaStaging } from '../../russia/staging';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Chairs, Table, type Place } from '../Furniture';
import { herringbone, rug } from '../floors';
import { buildDoors, buildFireplace } from '../joinery';
import { Model } from '../Model';
import { Painting } from '../modern/Painting';
import { candelabrum, flames } from '../revolution/hallKit';
import { Bookcase, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { Candles } from './candles';
import { geometryBuilder } from './geometry';
import { Scenery } from './materials';
import { papers } from './props';

const M = 3, TOP = .2 + .78 * M;
const lathe = (points: [number, number][], n = 18) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), n);
const LOOK = (): RoomLook => ({ wall: '#4d6b62', ceiling: '#d9d0bd', trim: '#d8ccb2', floor: herringbone('#7a5334'), polish: .46, panels: 'full', dado: '#3c564e' });
const WINDOWS: Opening[] = [{ at: -5.4, y: 3.1, w: 3.3, h: 6.2 }, { at: 5.4, y: 3.1, w: 3.3, h: 6.2 }];

/** Things on the table, in metres from its middle: tea, bread, bottles, maps, seals. */
function buildSpread() {
    const glass = '#6d8a72', out = [];
    // samovar on its tray
    out.push(piece(lathe([[0, 0], [.12, 0], [.12, .03], [.05, .06], [.06, .1], [.15, .17], [.17, .3], [.14, .42], [.08, .46], [.05, .5], [.07, .53], [0, .56]], 24), '#c0933f', [1.28, 0, -.24]), piece(new CylinderGeometry(.24, .24, .015, 26), '#8a6a34', [1.28, .008, -.24]), piece(pipe(.012, .14, .01, 7), '#c0933f', [1.28, .16, -.06], [1.4, 0, 0]));
    for (const s of [-1, 1]) out.push(piece(new TorusGeometry(.05, .01, 6, 14), '#4a3524', [1.28 + s * .19, .33, -.24], [0, 0, 0]));
    // glasses and cups
    for (const [x, z] of [[-1.35, .42], [-.7, -.5], [.55, .52], [1.02, .3], [-1.3, -.38], [.62, -.44]] as [number, number][]) out.push(piece(lathe([[.028, 0], [.036, .09], [.034, .09], [.027, .012], [0, .012]], 12), '#c9b48a', [x, 0, z]), piece(new CylinderGeometry(.055, .055, .008, 16), '#e6dfcf', [x, .004, z]));
    for (const [x, z] of [[-1.02, .1], [.86, -.08]] as [number, number][]) out.push(piece(lathe([[.045, 0], [.048, .17], [.018, .24], [.018, .31], [.022, .32], [0, .32]], 14), glass, [x, 0, z]));
    // bread on a board, a knife, pipes and spectacles
    out.push(piece(new BoxGeometry(.4, .02, .24), '#8a6238', [-1.2, .01, -.06]), piece(new SphereGeometry(.1, 14, 10), '#9a6432', [-1.24, .05, -.06], [0, 0, 0], [1.35, .62, .9]), piece(new BoxGeometry(.2, .006, .02), '#c8c8c4', [-1.04, .026, .02], [0, .5, 0]));
    out.push(piece(pipe(.006, .18, .006, 6), '#e4dbc6', [.38, .015, .5], [0, .5, Math.PI / 2]), piece(lathe([[0, 0], [.018, .004], [.02, .04], [.014, .04]], 10), '#e4dbc6', [.3, .005, .55]));
    // sheets, folded letters with seals, books, inkstand with quills
    for (const [x, z, turn, w, d, tone] of [[-.42, .34, .3, .24, .33, '#efe6cf'], [-.36, .3, -.2, .24, .33, '#e8dcc0'], [.2, -.46, .1, .3, .22, '#efe6cf'], [-.86, .5, .8, .2, .13, '#e4d5b2'], [1.0, .52, -.5, .2, .13, '#efe6cf'], [.75, .1, 1.2, .24, .33, '#eadfc6'], [-1.5, .16, .4, .2, .13, '#e9ddc2']] as [number, number, number, number, number, string][]) out.push(piece(new BoxGeometry(w, .004, d), tone, [x, .004 + Math.abs(turn) * .003, z], [0, turn, 0]));
    for (const [x, z] of [[-.86, .5], [1.0, .52], [-1.5, .16]] as [number, number][]) out.push(piece(new CylinderGeometry(.02, .022, .006, 12), '#9c2e30', [x, .012, z]));
    for (const [i, tone] of ['#5c2a22', '#2c4135', '#6d5a38'].entries()) out.push(piece(new BoxGeometry(.26, .045, .18), tone, [-.62, .025 + i * .046, -.28], [0, i * .3, 0]));
    out.push(piece(new BoxGeometry(.24, .03, .13), '#4a3222', [.5, .015, .1]), piece(lathe([[.03, 0], [.034, .05], [.02, .06], [.016, .06], [.014, .02], [0, .02]], 12), '#23262a', [.45, .03, .1]), ...[-.2, .25].map(a => piece(pipe(.004, .26, .012, 5), '#efeadc', [.45 + a * .25, .17, .1], [.1, 0, -a])));
    return join(out);
}
/** Cloaks, hats and swords left by the door. */
function buildPegs() {
    const out = [piece(new BoxGeometry(1.9, .1, .04), '#4a3222', [0, 1.75, 0])];
    for (let i = 0; i < 5; i++) {
        const x = -.76 + i * .38;
        out.push(piece(pipe(.012, .1, .012, 6), '#b08a45', [x, 1.75, .06], [1.4, 0, 0]));
        if (i !== 2) out.push(piece(lathe([[.03, 1.12], [.12, 1.02], [.16, .5], [.19, 0], [.17, .02], [.13, .5]], 12), ['#2f3f37', '#3a3a40', '', '#4a3d33', '#26333f'][i], [x, .56, .12], [0, i, 0], [1, 1, .55]));
        else out.push(piece(new TorusGeometry(.12, .05, 8, 20, Math.PI), '#17181a', [x, 1.66, .13], [0, 0, 0], [1.35, 1.1, .7]));
    }
    for (const x of [1.12, 1.2]) out.push(piece(pipe(.014, .95, .01, 8), '#2b2b2e', [x, .5, .1], [.14, 0, x - 1.14]), piece(new TorusGeometry(.05, .01, 6, 12), '#c79a4a', [x, .98, .16]));
    return join(out);
}
const spread = buildSpread, pegs = buildPegs, mantel = () => buildFireplace('#cfc6b4'), door = () => buildDoors('#d8ccb2');
const STICKS: Triple[] = [[-1.0, 0, -.12], [.98, 0, .2]];
const sticks = () => join(STICKS.flatMap(at => candelabrum(at, 3)));
const inRoom = ([x, y, z]: Triple): Vec3 => [x * M, TOP + y * M, z * M];
const TABLE_FLAMES = STICKS.flatMap(at => flames(at, 3)).map(inRoom);
const HEARTH: Vec3 = [-12.8, .2, -1.4];
const SHELF_FLAMES: Vec3[] = [-.7, .7].map(k => [HEARTH[0] + .13 * M, .2 + 1.9 * M, HEARTH[2] - k * M]);

const chairs: Place[] = [...[-3.6, 0, 3.6].flatMap((x): Place[] => [{ at: [x, .2, -3.05] }]), { at: [-6.7, .2, -.2], turn: Math.PI / 2 }, { at: [6.7, .2, 0], turn: -Math.PI / 2 }, { at: [3.1, .2, 3.9], turn: Math.PI - .35 }, { at: [10.6, .2, 5.6], turn: -2 }];

function CharterPaper({ signing, ending }: { signing: boolean; ending: boolean }) {
    const [inked, setInked] = useState(false), elapsed = useRef(0), signed = ending || inked;
    useFrame((_, delta) => {
        if (!signing || signed) return;
        elapsed.current += Math.min(delta, .25);
        if (elapsed.current > 2.3) setInked(true);
    });
    const build = useMemo(() => () => {
        const b = geometryBuilder();
        papers(b, [.2, TOP + .02, -.9], signed, .56);
        return b.build();
    }, [signed]);
    return <Scenery build={build} />;
}

const GREEN = '#2f4d3d', BLUE = '#31415c';
/** The other bank of the Moika by night: dark fronts, snow on the roofs, a few lamps still burning. */
const acrossTheCanal = () => {
    const out = [piece(new BoxGeometry(70, 34, .2), '#0f1a2e', [0, 8, -20])];
    for (let i = 0; i < 9; i++) {
        const x = -26 + i * 6.5, h = 8 + (i * 5) % 4 * 1.2;
        out.push(piece(new BoxGeometry(6.4, h, 1), ['#26303f', '#2c3444', '#222b3a'][i % 3], [x, h / 2 - 1, -18]), piece(new BoxGeometry(6.6, .5, 1.4), '#8fa3bd', [x, h - .8, -18]));
        for (let k = 0; k < 8; k++) out.push(piece(new BoxGeometry(.8, 1.3, .1), (i * 3 + k * 5) % 7 < 2 ? '#ffbe6a' : '#17202e', [x - 2.2 + k % 4 * 1.45, 2.4 + Math.floor(k / 4) * 2.8, -17.4]));
    }
    return join(out);
};
/** Fire in the grate and its glow on the floor. */
function Hearth() {
    return <group position={HEARTH} rotation-y={Math.PI / 2}>
        <Model build={mantel} scale={M} roughness={.5} metalness={0} grain="none" />
        <Candles at={[[-.5, 1, -.1], [0, 1.2, 0], [.45, .95, -.1]]} light={[0, 1.8, 2.4]} power={64} reach={20} size={2.6} />
    </group>;
}

export function MediationRoom({ signing, ending, eve, late }: { signing: boolean; ending: boolean; eve: boolean; /** The night after the square: who is left in the flat, and in which mood. */ late?: 'lost' | 'kept' }) {
    const round = useRussiaStaging(s => s.round), selection = useRussiaStaging(s => s.selection);
    const agree = signing || round > 2, speaks = useExperience(s => s.beatId === 'last-evening' && s.narrationIndex === 1);
    const night = useMemo(acrossTheCanal, []);
    useEffect(() => () => night.dispose(), [night]);
    const look = useMemo(LOOK, []), carpet = useMemo(() => rug('#6e2f33', '#33272b', '#c49a62'), []);
    const people = useMemo((): Member[] => {
        const seat = .2 + .02;
        const eveCast: Member[] = [
            // Ryleyev on his feet at the table, his throat wrapped; Trubetskoy seated beside him
            { kind: 'victorian-gent', position: [-1.2, .2, -2.95], facing: .12, clip: 'urge', tint: '#4a3f3a' },
            { kind: 'officer-1825-bare', position: [3.6, seat, -3.0], facing: -.3, clip: 'sit', tint: GREEN, phase: 2 },
            { kind: 'officer-1825-bare', position: [-3.6, seat, -3.0], facing: .3, clip: 'listen', tint: BLUE, phase: 5 },
            { kind: 'officer-1825-bare', position: [6.7, seat, 0], facing: -Math.PI / 2, clip: 'desk', tint: BLUE, phase: 3 },
            { kind: 'victorian-gent', position: [-6.7, seat, -.2], facing: Math.PI / 2, clip: 'sit', tint: '#3e4a55', phase: 7 },
            { kind: 'officer-1825-bare', position: [9.4, .2, -4.6], facing: -.9, clip: 'talk2', tint: GREEN, phase: 1 },
            { kind: 'officer-1825-bare', position: [11.2, .2, -3.4], facing: -1.7, clip: 'listen', tint: '#5a2f33', phase: 6 },
            { kind: 'victorian-gent', position: [-10.4, .2, -5.4], facing: .8, clip: 'think', tint: '#54463c', phase: 4 },
            { kind: 'officer-1825-bare', position: [1.3, .2, -4.9], facing: 0, clip: 'wait', tint: GREEN, phase: 8 },
        ];
        const talks: Member[] = [
            { kind: 'officer-1825-bare', position: [-3.6, seat, -3.0], facing: .3, clip: agree ? 'nod' : round === 1 || selection === 1 ? 'talk' : 'sit', tint: GREEN, phase: 2 },
            { kind: 'victorian-gent', position: [.1, seat, -3.0], facing: 0, clip: signing ? 'desk' : round === 2 ? 'talk' : 'sit', tint: '#4a4a52', phase: 1 },
            { kind: 'officer-1825-bare', position: [3.6, seat, -3.0], facing: -.3, clip: agree ? 'nod' : round === 0 || selection === 0 ? 'talk2' : 'sit', tint: BLUE, phase: 4 },
            { kind: 'muzhik', position: [-6.7, seat, -.2], facing: Math.PI / 2, clip: 'sit', tint: '#6b5846', phase: 7 },
            { kind: 'officer-1825-bare', position: [9.2, .2, -4.9], facing: -.8, clip: 'wait', tint: BLUE, phase: 3 },
            { kind: 'guard-1825', position: [11.4, .2, -5.4], facing: -.5, clip: 'breathe', tint: '#465a75', phase: 2 },
            { kind: 'guard-1825', position: [-10.6, .2, -5.4], facing: .5, clip: 'breathe', tint: '#4f7563', phase: 5 },
            { kind: 'victorian-gent', position: [-8.6, .2, -5], facing: .6, clip: 'listen', tint: '#54463c', phase: 6 },
        ];
        const lateCast: Member[] = [
            // Ryleyev at the fire with his letters, and those who have come back
            { kind: 'victorian-gent', position: [-10.2, .2, -1.4], facing: late === 'kept' || speaks ? 1.1 : -1.5, clip: late === 'kept' ? 'present' : speaks ? 'talk' : 'crouch', tint: '#4a3f3a' },
            { kind: 'officer-1825-bare', position: [3.6, seat, -3.0], facing: -.3, clip: late === 'kept' ? 'sit' : 'sit', tint: GREEN, phase: 2 },
            { kind: 'officer-1825-bare', position: [-6.7, seat, -.2], facing: late === 'kept' ? -Math.PI / 2 : Math.PI / 2, clip: 'sit', tint: BLUE, phase: 5 },
            { kind: 'victorian-gent', position: [9.8, .2, -4.4], facing: -.9, clip: late === 'kept' ? 'talk' : 'look', tint: '#54463c', phase: 1 },
            ...(late === 'kept' ? [
                { kind: 'officer-1825-bare', position: [-3.6, seat, -3.0], facing: .3, clip: 'talk2', tint: BLUE, phase: 7 }, { kind: 'officer-1825-bare', position: [6.7, seat, 0], facing: -Math.PI / 2, clip: 'sit', tint: '#5a2f33', phase: 3 },
                { kind: 'officer-1825-bare', position: [-7.6, .2, -4.2], facing: -.8, clip: 'listen', tint: GREEN, phase: 6 }, { kind: 'guard-1825', position: [1.3, .2, -4.9], facing: 0, clip: 'nod', tint: '#4f7563', phase: 8 },
            ] as Member[] : [{ kind: 'victorian-gent', position: [11.4, .2, -1.6], facing: -1.6, clip: 'wait', tint: '#3e4a55', phase: 4 } as Member]),
        ];
        return late ? lateCast : eve ? eveCast : talks;
    }, [eve, late, speaks, agree, round, selection, signing]);
    return <>
        <Room width={26} depth={13} height={11.4} look={look} back={WINDOWS} />
        {WINDOWS.map(({ at, y, w, h }) => <group key={at}>
            <Sash at={[at, y, -6.5]} w={w} h={h} cols={2} rows={5} frame="#e6dec9" open={eve && at < 0} />
            <Drapes at={[at, y - .9, -6.3]} w={w} h={h + .8} cloth="#6d2f34" />
        </group>)}
        <Rug at={[0, .2, 0]} w={17} d={9.6} pattern={carpet} />
        <Table at={[0, .22, 0]} long={11.4} deep={4.3} high={.78 * M} scale={M} wood="#5b3b28" />
        <Chairs style="georgian" cloth="#7c3b35" frame="#4b2f1f" scale={M} places={chairs} />
        <Model build={spread} position={[0, TOP + .02, 0]} scale={M} roughness={.42} metalness={.18} grain="none" />
        <Model build={sticks} position={[0, TOP + .02, 0]} scale={M} roughness={.34} metalness={.6} grain="none" />
        <Candles at={TABLE_FLAMES} light={[0, TOP + 3.2, .6]} power={eve ? 92 : 84} reach={26} />
        <Hearth />
        {eve && <mesh geometry={night}><meshBasicMaterial vertexColors toneMapped={false} fog={false} /></mesh>}
        <Candles at={SHELF_FLAMES} />
        <Bookcase at={[0, .2, -5.7]} w={5.4} h={8.2} seed={5} />
        <Model build={door} position={[12.9, .2, -.4]} rotation={[0, -Math.PI / 2, 0]} scale={M * .98} roughness={.6} metalness={0} grain="none" />
        <Model build={pegs} position={[12.7, .2, -4]} rotation={[0, -Math.PI / 2, 0]} scale={M} roughness={.8} metalness={0} grain="none" />
        <Painting at={[-10.4, 7, -6.35]} size={[3.4, 2.5]} seed={4} /><Painting at={[10.4, 7, -6.35]} size={[3.2, 2.4]} seed={9} />
        <Painting at={[-12.85, 8.2, -1.4]} size={[3.6, 2.7]} turn={Math.PI / 2} seed={12} />
        <hemisphereLight args={['#d8b48c', '#3a2c26', eve ? .2 : .42]} />
        {/* the moon, or a winter noon, through the two windows */}
        <pointLight position={[-5.4, 7, -4.6]} color={eve ? '#6f8fc4' : '#cfe0f0'} intensity={eve ? 22 : 60} distance={16} decay={1.8} />
        <pointLight position={[5.4, 7, -4.6]} color={eve ? '#6f8fc4' : '#cfe0f0'} intensity={eve ? 16 : 60} distance={16} decay={1.8} />
        <pointLight position={[1, 7.2, 8.6]} color="#ffd9ac" intensity={eve ? 34 : 60} distance={26} decay={1.8} />
        {!eve && <CharterPaper signing={signing} ending={ending} key={signing ? 'sign' : 'draft'} />}
        <Crowd metre={M} members={people} />
    </>;
}
