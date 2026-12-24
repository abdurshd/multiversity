import { BoxGeometry, CylinderGeometry } from 'three';
import { join, piece, slab, type Triple } from '../../battle/machines';
import { Chairs, Table, type Place } from '../Furniture';
import { planks, rug } from '../floors';
import { MapSheet, type Drawing } from '../MapSheet';
import { Model } from '../Model';
import { Bookcase, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { useMemo } from 'react';
import * as THREE from 'three';
import { DetailMesh, type Detail } from './terrain';
import { brickTexture, groundNoise } from '../textures';
import type { Vec3 } from '../../types';

const PLANNERS: Place[] = [-3, 1.8].flatMap(z => [{ at: [-7.2, .2, z], turn: Math.PI / 2 }, { at: [7.2, .2, z], turn: -Math.PI / 2 }] as Place[]);
const LIBRARY_WINDOWS: Opening[] = [-14.6, 14.6].map(at => ({ at, y: 2.2, w: 5, h: 8 }));

/** The five beaches and the convoys bound for them, on a sheet that shows the whole Channel. */
const LANDINGS: Drawing = {
    routes: [[.355, .3, .45, .62], [.385, .3, .468, .655], [.42, .3, .492, .665], [.45, .29, .51, .67], [.48, .28, .53, .67]].map(([x0, y0, x1, y1]) => ({ colour: '#a5342a', points: [[x0, y0], [x0 + .03, y0 + .14], [x1 - .005, y1 - .1], [x1, y1]] })),
    rings: [{ colour: '#26466e', at: [.41, .3], r: .035 }, { colour: '#a5342a', at: [.63, .56], r: .03 }],
};
const PLOT: Drawing = {
    routes: [{ colour: '#a5342a', points: [[.7, .3], [.66, .24], [.6, .2]] }, { colour: '#a5342a', points: [[.6, .55], [.55, .4], [.52, .3]] }],
    rings: [{ colour: '#26466e', at: [.6, .12], r: .04 }],
};
const FRONTIER: Drawing = {
    routes: [{ colour: '#a5342a', points: [[.2, .75], [.3, .62], [.42, .52]] }, { colour: '#a5342a', points: [[.35, .1], [.42, .25], [.48, .4]] }],
    rings: [{ colour: '#26466e', at: [.5, .46], r: .04 }],
};

/** Lead ships for pushing about a chart. */
const buildFleetTokens = (naval: boolean, count: number) => () => join(Array.from({ length: count }, (_, i) => {
    const x = i * .82 - 2.3, z = Math.sin(i * 1.3) * .42 - .1, paint = i % 3 ? '#6e7a80' : '#8b2f28', turn: Triple = [0, .34 + i * .1, 0];
    if (!naval) return [piece(new CylinderGeometry(.11, .13, .07, 12), paint, [x, .06, z]), piece(new CylinderGeometry(.012, .012, .42, 6), '#2b2b2b', [x, .26, z]), piece(new BoxGeometry(.2, .13, .012), paint, [x + .1, .41, z])];
    return [
        piece(slab([[.34, .1], [.27, 0], [-.27, 0], [-.3, .1]], .13, .02), paint, [x, .03, z], turn), piece(new BoxGeometry(.08, .1, .17), '#8c969a', [x, .17, z], turn),
        piece(new CylinderGeometry(.018, .022, .12, 8), '#3a4043', [x, .26, z]), piece(new CylinderGeometry(.006, .006, .22, 5), '#3a4043', [x + .03, .3, z + .06]),
    ];
}).flat());

/** A country-house library or a bunker turned into a headquarters. */
export function PlanningRoom({ dark = false, naval = false, radar = false, subdued = false, region = 'channel' }: {
    dark?: boolean; naval?: boolean; radar?: boolean; subdued?: boolean; region?: 'channel' | 'bohemia';
}) {
    const look = useMemo<RoomLook>(() => radar
        ? { wall: '#5d6a62', ceiling: '#59605b', trim: '#46514b', floor: planks('#4d4438', 12, 10), polish: .7, panels: 'none', dado: '#3f4b45', cornice: false, beams: '#4d5450' }
        : naval ? { wall: '#7d8a83', ceiling: '#d9d3c4', trim: '#d8d2c2', floor: planks('#6b4a33', 9, 11), polish: .45, panels: 'low', dado: '#67756f' }
            : { wall: '#7a6a52', ceiling: '#d2c8b2', trim: '#6b4d35', floor: planks('#5e4230', 9, 11), polish: .5, panels: 'low', dado: '#5a402d' }, [naval, radar]);
    const plot = useMemo<Detail[]>(() => {
        if (!radar) return [[[0, 5.8, -16.6], [16.8, 9.1, .16], '#4a3424'], [[0, 1.2, -16.4], [16.8, .14, .5], '#4a3424']];
        // the tote: squadrons down the side, states across the top, lamps for each
        const out: Detail[] = [[[0, 6, -16.8], [20.6, 9.4, .3], '#1f2a24']];
        for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
            out.push([[i * 2.2 - 8.8, 9.6 - j * 1.2, -16.6], [2, 1, .06], j ? '#2c3b33' : '#d8d2bd']);
            if (j) out.push([[i * 2.2 - 8.8, 9.6 - j * 1.2, -16.55], [.9, .34, .05], (i * 5 + j * 3) % 4 === 0 ? '#e9a24c' : (i + j) % 3 === 0 ? '#c84f3c' : '#54655b']);
            else out.push([[i * 2.2 - 8.8, 9.6, -16.55], [1.3, .16, .04], '#2a2a26']);
        }
        return out;
    }, [radar]);
    const tokens = useMemo(() => buildFleetTokens(naval, subdued ? 3 : 7), [naval, subdued]);
    const drawing = naval ? LANDINGS : region === 'bohemia' ? FRONTIER : PLOT;
    return (
        <group>
            <Room width={42} depth={34} height={13} look={look} back={radar ? [] : LIBRARY_WINDOWS} />
            {!radar && LIBRARY_WINDOWS.map(({ at, y, w, h }) => <group key={at}>
                <Sash at={[at, y, -17]} w={w} h={h} cols={3} rows={6} frame={naval ? '#e6e1d3' : '#6b4d35'} />
                <Drapes at={[at, y - 1, -16.7]} w={w} h={h + 1} cloth={naval ? '#3d4a42' : '#6d3028'} />
                {dark && <mesh position={[at, y + h / 2, -18.4]}><planeGeometry args={[w + 3, h + 3]} /><meshBasicMaterial color="#141c26" /></mesh>}
            </group>)}
            <DetailMesh parts={plot} shadows />
            {!radar && <MapSheet region={region} at={[0, 5.8, -16.48]} rotation={[Math.PI / 2, 0, 0]} size={[16, 8.4]} drawing={drawing} paper="#eadfc0" />}
            {!radar && <>
                <Rug at={[0, .18, 0]} w={24} d={15} pattern={naval ? rug('#3d4f55', '#6e3a2c', '#c9b88f') : rug('#6b2d26', '#2c3a44', '#c9a968')} />
                <Bookcase at={[-20.1, .2, -7]} turn={Math.PI / 2} w={13} h={10} wood="#4d3424" seed={3} />
                <Bookcase at={[20.1, .2, -7]} turn={-Math.PI / 2} w={13} h={10} wood="#4d3424" seed={8} />
            </>}
            <Table at={[0, .2, 0]} long={11} deep={5.8} high={2.46} scale={2.9} wood="#4e3527" inset="#4b4a3a" />
            <Chairs style="plain" cloth="#5b4a35" frame="#5a3d2b" scale={3} places={PLANNERS} />
            <MapSheet region={region} at={[0, 2.8, 0]} rotation={[0, -.045, 0]} size={[8.7, 4.7]} drawing={drawing} crop={naval ? [.25, .12, .45, .62] : [0, 0, 1, 1]} faded={.35} />
            <Model build={tokens} position={[0, 2.82, 0]} roughness={.45} metalness={.35} grain="none" />
            <DeskLamp position={[-4.55, 2.68, -1.9]} />
            <DeskLamp position={[4.6, 2.68, -1.95]} />
            <pointLight position={[0, 8.4, 2]} intensity={dark ? 95 : 150} color="#ffcf92" decay={2} distance={40} />
            <pointLight position={[0, 9.6, -11.6]} intensity={dark ? 60 : 85} color="#ffe2b4" decay={2} distance={18} />
        </group>
    );
}

function DeskLamp({ position }: { position: Vec3 }) {
    return (
        <group position={position}>
            <mesh position={[0, .79, 0]}><cylinderGeometry args={[.052, .08, 1.6, 8]} /><meshStandardMaterial color="#746543" metalness={.7} /></mesh>
            <mesh position={[0, .08, 0]}><cylinderGeometry args={[.33, .46, .13, 12]} /><meshStandardMaterial color="#655438" metalness={.55} /></mesh>
            <mesh position={[0, 1.6, 0]}><coneGeometry args={[.59, .45, 14, 1, true]} /><meshStandardMaterial color="#414a37" side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, 1.44, 0]}><sphereGeometry args={[.16, 8, 6]} /><meshBasicMaterial color="#ffd184" /></mesh>
            <pointLight position={[0, 1.36, 0]} intensity={28} color="#ffcd8b" distance={9} />
        </group>
    );
}

export function Dispatch({ position, cabinet = false, sealed = false }: { position: Vec3; cabinet?: boolean; sealed?: boolean }) {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [
            [[-.85, 1.72, .2], [2.55, .065, 3.03], '#d6c6a4', -.12],
            [[1.17, 1.72, -.27], [1.48, .048, 2.12], '#b19d78', .29],
            [[.5, 1.78, 1.25], [1.7, .09, .065], '#3f3d36', -.25],
        ];
        for (let i = 0; i < 7; i++) result.push([[-.93 + (i % 2) * .12, 1.77, -.67 + i * .218], [1.52 - (i % 3) * .19, .018, .045], '#887e65', -.12]);
        if (sealed) result.push([[1.6, 1.79, .2], [.35, .08, .33], '#793d30', .26]);
        if (cabinet) result.push([[-.79, 1.79, .85], [1.23, .02, .11], '#594c37', -.12]);
        return result;
    }, [cabinet, sealed]);
    return <group position={position}><Table at={[0, 0, 0]} long={7} deep={4.7} high={1.67} scale={2.2} wood="#533829" inset="#5a4532" legs="drawers" /><DetailMesh parts={parts} shadows /><DeskLamp position={[-2.75, 1.64, -1.7]} /></group>;
}

export function StreetDetail() {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [];
        for (const z of [-12, 11]) {
            result.push([[0, .11, z], [172, .24, 2.2], '#a59d87']);
            result.push([[0, .13, z + .98], [172, .18, .16], '#68675d']);
            for (let x = -80; x < 85; x += 3) result.push([[x, .24, z], [.04, .03, 1.8], '#858073']);
        }
        for (let x = -80; x < 83; x += 8) result.push([[x, .082, 0], [3.3, .025, .13], '#a89e85']);
        for (const x of [-58, -30, 2, 38, 70]) {
            result.push([[x, 3.1, -11], [.17, 6.2, .18], '#333b39']);
            result.push([[x, 6.11, -11], [.57, .69, .53], '#837b62']);
            result.push([[x, 6.46, -11], [.75, .14, .72], '#363b37']);
        }
        return result;
    }, []);
    return <DetailMesh parts={parts} shadows />;
}

export function StoneFrontage() {
    const surface = useMemo(() => brickTexture('#817766', '#686052', [3, 2], 35), []);
    const dress = useMemo<Detail[]>(() => {
        const result: Detail[] = [];
        for (const z of [-15, -7, 1, 9, 17]) {
            for (const y of [4.3, 8.8, 13.25, 17.7]) {
                result.push([[64.13, y, z], [.14, 2.85, 1.62], '#665f52']);
                result.push([[63.99, y, z], [.17, 2.2, 1.23], '#263a3e']);
                result.push([[63.86, y - 1.27, z], [.55, .18, 1.94], '#afa18a']);
                result.push([[63.85, y, z], [.15, 2.22, .11], '#8e8676']);
            }
            result.push([[63.85, 10, z + 3.5], [.42, 20, .7], '#a99f87']);
        }
        for (const y of [1, 6.3, 11, 15.5, 20.1]) result.push([[63.75, y, 1], [.72, .32, 40], '#a09680']);
        return result;
    }, []);
    return <>
        <mesh position={[69.2, 10, 1]} castShadow receiveShadow><boxGeometry args={[10, 20, 40]} /><meshStandardMaterial map={surface} roughness={.87} /></mesh>
        <DetailMesh parts={dress} shadows />
    </>;
}

export function NightSquare() {
    const pavement = useMemo(() => groundNoise('#322f32', [32, 22], 143), []);
    return (
        <group>
            <mesh position={[0, .27, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[260, 92]} />
                <meshStandardMaterial map={pavement} roughness={.68} color="#54464b" />
            </mesh>
            <group position={[-12, 0, 18]}>
                <mesh position={[0, 1.08, 0]} castShadow>
                    <boxGeometry args={[6.6, 2.16, 4.8]} />
                    <meshStandardMaterial color="#303630" />
                </mesh>
                <mesh position={[0, 2.31, .1]}><boxGeometry args={[7.5, .24, 5.5]} /><meshStandardMaterial color="#41453c" /></mesh>
                <mesh position={[0, .87, 2.43]}><boxGeometry args={[2.25, 1.8, .14]} /><meshBasicMaterial color="#221b19" /></mesh>
                <mesh position={[0, 1.96, 2.59]}><boxGeometry args={[2.76, .15, .15]} /><meshBasicMaterial color="#edaa62" /></mesh>
                <pointLight position={[0, 2.3, 3.4]} color="#ff9b4d" intensity={50} distance={16} />
            </group>
            <pointLight position={[-35, 6, -6]} color="#e9754d" intensity={350} distance={39} />
        </group>
    );
}
