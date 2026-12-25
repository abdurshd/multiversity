/* The rooms in which the war was decided: London, Berlin and Spa. */
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { Flag } from '../civilwar';
import { herringbone, planks, rug } from '../floors';
import { Chairs, Table, type Place } from '../Furniture';
import { buildDoors, buildFireplace, buildUrn } from '../joinery';
import { MapSheet, type Drawing } from '../MapSheet';
import { Model } from '../Model';
import { Bookcase, Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { buildCodeTable, buildCoffers, buildConferencePapers, buildGlassFrame, buildGlobe, buildHalfColumn, buildHeadquartersTable, buildImperialDesk, buildPainting, buildSaddleStool, buildStove, buildTrunks } from './roomKit';

/** Scene units to the metre indoors, and the size of every one of these rooms. */
const M = 2.9, W = 36, D = 30, H = 16.4, BACK = -D / 2, SIDE = W / 2;
const WINDOWS: Opening[] = [-8.6, .4, 9.4].map(at => ({ at, y: 1.9, w: 4.7, h: 10.6 }));

function Shell({ look, cloth, frame, winter = false }: { look: RoomLook; cloth: string; frame?: string; winter?: boolean }) {
    return <>
        <Room width={W} depth={D} height={H} look={look} left={WINDOWS} front={12} />
        {WINDOWS.map(({ at, y, w, h }) => <group key={at}>
            <Sash at={[-SIDE, y, at]} turn={Math.PI / 2} w={w} h={h} cols={3} rows={6} frame={frame} />
            <Drapes at={[-SIDE + .3, y - 1.4, at]} turn={Math.PI / 2} w={w} h={h + 1.6} cloth={cloth} />
            <pointLight position={[-SIDE + 3.4, 8, at]} color={winter ? '#cfdcea' : '#fff1d6'} intensity={winter ? 62 : 74} distance={26} decay={2} />
        </group>)}
    </>;
}

const plaster = () => buildCoffers(W / M, (D + 12) / M, 6, 6, ['#a9453c', '#33507a']);
const pilaster = () => buildHalfColumn((H - 2.3) / M);
const chimney = () => buildFireplace();
const glass = () => buildGlassFrame(1.75, 2.35);
const landscape = () => buildPainting(1.55, 2, 3), wide = () => buildPainting(2.3, 1.45, 8), tall = () => buildPainting(1.2, 1.7, 15);
const papers = () => buildConferencePapers(6.1, 1.75, 6);
const white = () => buildDoors('#efe6cf'), oak = () => buildDoors('#6d4a30');
const blue = () => buildUrn('#2f4d78'), green = () => buildUrn('#3f6b52');

const DAMASK: RoomLook = { wall: '#8c3730', ceiling: '#e5d9bd', trim: '#e9dcb9', floor: herringbone('#855c38'), polish: .38, panels: 'low', dado: '#efe5cd' };
const PALACE: RoomLook = { wall: '#c5cfbf', ceiling: '#f0ebdd', trim: '#f0e6cb', floor: herringbone('#7d5636'), polish: .36, panels: 'full', dado: '#dfe3d3' };
const MINISTRY: RoomLook = { wall: '#7f8f86', ceiling: '#e6e0d0', trim: '#6b4a32', floor: planks('#6b4a33', 9, 11), polish: .5, panels: 'low', dado: '#5d402b' };
const HOTEL: RoomLook = { wall: '#a39c86', ceiling: '#dcd6c6', trim: '#5b4030', floor: planks('#5f4431', 9, 11), polish: .55, panels: 'low', dado: '#4e3728' };
const CARPET = rug('#6e2a2b', '#2a3a4e', '#cdb27a'), GREEN = rug('#39503f', '#6b2f28', '#c9b27c'), PLAIN = rug('#5b4a3a', '#3c3128', '#a08a66');

const SEATS: Place[] = [-1, 1].flatMap(s => [-1, 0, 1].map((i): Place => ({ at: [i * 5.2, .2, 1.6 + s * 4.1], turn: s > 0 ? Math.PI : 0 })));
const ENVOYS: Member[] = SEATS.map(({ at, turn }, i) => ({ kind: ['suit-elder', 'victorian-gent', 'suit-elder', 'suit-man', 'suit-elder', 'victorian-gent'][i], position: at, facing: turn, clip: 'sit', phase: i * 1.7, tint: ['#4b4a50', '#53463c', '#3d4650', '#554f49', '#3f3f45', '#5a4a44'][i] }));
const STAFF: Member[] = [
    { kind: 'victorian-gent', position: [0, .2, -5.6], facing: 0, clip: 'present', tint: '#3a3d46' },
    { kind: 'suit-man', position: [-5.4, .2, -7.6], facing: .3, clip: 'wait', phase: 2, tint: '#45454d' }, { kind: 'suit-elder', position: [6.2, .2, -8.6], facing: -.5, clip: 'talk', phase: 1, tint: '#4c423b' },
    { kind: 'suit-man', position: [8.4, .2, -8], facing: -1.9, clip: 'wait', phase: 3.4, tint: '#56504a' }, { kind: 'officer-1914', position: [-11.6, .2, -6.6], facing: .9, clip: 'wait', phase: 1.2, tint: '#4c5a68' },
    { kind: 'suit-elder', position: [13.6, .2, 2.4], facing: -1.4, clip: 'wait', phase: 5, tint: '#403d42' }, { kind: 'suit-man', position: [14.2, .2, -5.4], facing: -1.2, clip: 'think', phase: 2.2, tint: '#4d4640' },
];
const FLANKS = [-13.9, -5.3, 5.3, 13.9];

/** The Foreign Secretary's conference: six ambassadors at a green table under a gilded ceiling. */
export function ForeignOffice() {
    return <group>
        <Shell look={DAMASK} cloth="#7c2a2c" />
        <Model build={plaster} position={[0, H + .02, 6]} scale={M} roughness={.55} metalness={.12} grain="none" />
        {FLANKS.map(x => <Model key={x} build={pilaster} position={[x, .2, BACK]} scale={M} roughness={.35} metalness={.05} grain="none" />)}
        <Model build={chimney} position={[0, .2, BACK + .05]} scale={M} roughness={.4} metalness={0} grain="none" />
        <Model build={glass} position={[0, 5.9, BACK + .2]} scale={M} roughness={.16} metalness={.35} grain="none" />
        {[-9.6, 9.6].map(x => <Model key={x} build={landscape} position={[x, 9.2, BACK + .2]} scale={M} roughness={.5} metalness={.08} grain="none" />)}
        {[-8.4, 8.4].map(x => <Model key={x} build={blue} position={[x, .2, BACK + 1.6]} scale={M} roughness={.25} metalness={.05} grain="none" />)}
        <Model build={white} position={[SIDE, .2, 6.4]} rotation={[0, -Math.PI / 2, 0]} scale={M * 1.15} roughness={.5} metalness={0} grain="none" />
        <MapSheet region="prussia" at={[SIDE - .12, 8.6, -5.6]} rotation={[Math.PI / 2, 0, Math.PI / 2]} size={[11, 6.6]} drawing={EUROPE} paper="#e9dcb8" />
        <Bookcase at={[SIDE - .9, .2, -5.6]} turn={-Math.PI / 2} w={11} h={4.4} wood="#5a3a28" seed={5} />
        <Rug at={[0, .19, 1.6]} w={25} d={14.5} pattern={CARPET} />
        <Table at={[0, .2, 1.6]} long={18.4} deep={5.6} high={2.24} scale={M} wood="#5c3926" inset="#2f5a47" />
        <Model build={papers} position={[0, 2.45, 1.6]} scale={M} roughness={.5} metalness={.1} grain="none" />
        <Chairs style="gilt" cloth="#7a2f35" scale={M} places={SEATS} />
        <Crowd metre={M} members={ENVOYS} />
        <Crowd metre={M} members={STAFF} />
        <Chandelier at={[-7, H - .5, 1.6]} scale={M * 1.25} /><Chandelier at={[7, H - .5, 1.6]} scale={M * 1.25} />
        <Flag position={[-3.9, .2, BACK + 1.4]} kind="uk" height={6.4} size={.5} />
        <pointLight position={[0, 9.4, 5]} color="#ffdca4" intensity={190} distance={34} decay={2} />
        <pointLight position={[0, 8, -9]} color="#ffd9a0" intensity={95} distance={20} decay={2} />
    </group>;
}
const EUROPE: Drawing = { rings: [{ colour: '#a5342a', at: [.62, .6], r: .04 }], routes: [] };

const COURT: Member[] = [
    { kind: 'victorian-gent', position: [4.6, .2, .4], facing: -1.9, clip: 'present', tint: '#4a4238' },
    { kind: 'suit-elder', position: [7.2, .2, -2.6], facing: -1.2, clip: 'think', phase: 2, tint: '#3f424c' },
    { kind: 'staff-1914', position: [-7.4, .2, -5], facing: 1, clip: 'wait', phase: 1, tint: '#6f7565' }, { kind: 'staff-1914', position: [-9.8, .2, -2.4], facing: 1.3, clip: 'talk', phase: 3, tint: '#5f6c78' },
    { kind: 'staff-1914', position: [10.6, .2, -10.6], facing: -.5, clip: 'wait', phase: 4, tint: '#6c7262' },
    { kind: 'suit-man', position: [15, .2, 2.4], facing: -1.6, clip: 'wait', phase: 2.5, tint: '#3b3a3f' },
];
const ARMCHAIRS: Place[] = [{ at: [-11.6, .2, 5.6], turn: 1.2 }, { at: [-10.6, .2, 9.6], turn: 2 }, { at: [11.6, .2, 5.8], turn: -1.1 }];

/** Wilhelm's study in the City Palace, with the writing table made from the timbers of HMS Victory. */
export function KaiserStudy({ alone = false }: { alone?: boolean }) {
    return <group>
        <Shell look={PALACE} cloth="#6d2733" />
        <Model build={chimney} position={[0, .2, BACK + .05]} scale={M} roughness={.4} metalness={0} grain="none" />
        <Model build={wide} position={[0, 8.9, BACK + .2]} scale={M} roughness={.5} metalness={.08} grain="none" />
        {[-10.4, 10.4].map((x, i) => <Bookcase key={x} at={[x, .2, BACK + .9]} w={8.4} h={8.6} wood="#4d3022" seed={i + 11} />)}
        {[-5, 5].map(x => <Model key={x} build={green} position={[x, .2, BACK + 1.4]} scale={M} roughness={.25} metalness={.05} grain="none" />)}
        <Model build={white} position={[SIDE, .2, 3.4]} rotation={[0, -Math.PI / 2, 0]} scale={M * 1.15} roughness={.5} metalness={0} grain="none" />
        <Model build={tall} position={[SIDE - .2, 8.6, -6.6]} rotation={[0, -Math.PI / 2, 0]} scale={M} roughness={.5} metalness={.08} grain="none" />
        <Rug at={[0, .19, 1]} w={23} d={15} pattern={GREEN} />
        <Table at={[0, .2, -1.4]} long={8.4} deep={3.6} high={2.28} legs="drawers" scale={M} wood="#4a2f20" inset="#6a2c28" />
        <Model build={buildImperialDesk} position={[0, 2.49, -1.4]} scale={M} roughness={.5} metalness={.12} grain="none" />
        <Model build={buildSaddleStool} position={[-1.6, .2, -5.2]} rotation={[0, .3, 0]} scale={M} roughness={.5} metalness={0} grain="none" />
        <Model build={buildGlobe} position={[-13.4, .2, -9]} scale={M * 1.25} roughness={.4} metalness={.1} grain="none" />
        <Chairs style="leather" cloth="#5e3324" scale={M} places={ARMCHAIRS} />
        <Notable model="kaiser" at={alone ? [.4, .2, 2.4] : [-.2, .2, -4.4]} facing={alone ? .2 : .55} metre={M} clip={alone ? 'talk' : 'think'} talking={alone} />
        <Crowd metre={M} members={COURT} />
        <Chandelier at={[0, H - .2, 1]} scale={M * 1.4} />
        <pointLight position={[1, 9.6, 6]} color="#ffe6bd" intensity={190} distance={34} decay={2} />
        <pointLight position={[0, 8, -10]} color="#ffdfae" intensity={75} distance={18} decay={2} />
    </group>;
}

const CLERKS: Place[] = [{ at: [10.4, .2, -7.4], turn: 2.6 }, { at: [13.8, .2, -3], turn: -2.2 }, { at: [-1.6, .2, -5.2], turn: 0 }];
const OFFICE: Member[] = [
    { kind: 'victorian-gent', position: [3.8, .2, -3.8], facing: -.5, clip: 'present', tint: '#474448' }, { kind: 'suit-man', position: [10.4, .2, -7.4], facing: 2.6, clip: 'sit', tint: '#5a5148' },
    { kind: 'suit-elder', position: [-6.6, .2, -4.4], facing: .8, clip: 'think', phase: 2, tint: '#3e434c' }, { kind: 'staff-1914', position: [-9.4, .2, -6.4], facing: .9, clip: 'wait', phase: 1.4, tint: '#6c7262' },
    { kind: 'suit-man', position: [14.8, .2, 3.4], facing: -1.7, clip: 'wait', phase: 3.4, tint: '#45413f' },
];
const MEXICO: Drawing = { rings: [{ colour: '#a5342a', at: [.22, .62], r: .06 }], routes: [{ colour: '#a5342a', points: [[.9, .12], [.7, .3], [.45, .48], [.26, .6]] }] };

/** Zimmermann's office in the Wilhelmstrasse, with the telegram on the desk and a cipher clerk at the key. */
export function Wilhelmstrasse() {
    return <group>
        <Shell look={MINISTRY} cloth="#3f5144" winter />
        <MapSheet region="florida" at={[0, 9, BACK + .12]} rotation={[Math.PI / 2, 0, 0]} size={[11.6, 7]} drawing={MEXICO} paper="#e7dab6" />
        {[-11.2, 11.2].map((x, i) => <Bookcase key={x} at={[x, .2, BACK + .9]} w={9} h={11} wood="#5b3c28" seed={i + 21} />)}
        <Model build={oak} position={[SIDE, .2, 2]} rotation={[0, -Math.PI / 2, 0]} scale={M * 1.1} roughness={.5} metalness={0} grain="none" />
        <Bookcase at={[SIDE - .9, .2, -9]} turn={-Math.PI / 2} w={8} h={9} wood="#5b3c28" seed={29} />
        <Rug at={[0, .19, 0]} w={21} d={14} pattern={PLAIN} />
        <Table at={[0, .2, -1.6]} long={7.6} deep={3.6} high={2.28} legs="drawers" scale={M} wood="#5a3a28" inset="#3b5a48" />
        <Model build={buildCodeTable} position={[0, 2.49, -1.5]} scale={M} roughness={.5} metalness={.1} grain="none" />
        <Table at={[11.8, .2, -5.4]} turn={-.55} long={6} deep={2.8} high={2.2} scale={M} wood="#6a4a32" inset="#4b4a3c" />
        <Model build={buildCodeTable} position={[11.8, 2.41, -5.4]} rotation={[0, -.55, 0]} scale={M * .95} roughness={.5} metalness={.1} grain="none" />
        <Chairs style="leather" cloth="#4a2c20" scale={M} places={CLERKS} />
        <Notable model="kaiser" at={[-1.2, .2, -5]} facing={.25} metre={M} clip="think" />
        <Crowd metre={M} members={OFFICE} />
        <Chandelier at={[0, H - .2, 0]} scale={M * 1.2} />
        <pointLight position={[0, 9, 5]} color="#ffdfb2" intensity={260} distance={36} decay={2} />
        <pointLight position={[8, 7, -8]} color="#ffd79a" intensity={70} distance={18} decay={2} />
    </group>;
}

const FRONT: Drawing = {
    routes: [{ colour: '#26466e', points: [[.1, .2], [.28, .42], [.5, .52], [.76, .6], [.95, .8]] }, { colour: '#a5342a', points: [[.2, .12], [.36, .34], [.56, .42], [.8, .5]] }],
    rings: [{ colour: '#a5342a', at: [.5, .48], r: .05 }],
};
const GENERALS: Member[] = [
    { kind: 'staff-1914', position: [4.6, .2, -4.8], facing: -.7, clip: 'present', tint: '#6c7262' }, { kind: 'staff-1914', position: [8.6, .2, -1.4], facing: -1.4, clip: 'think', phase: 2, tint: '#656c60' },
    { kind: 'officer-1914', position: [-9.8, .2, -6.6], facing: .9, clip: 'wait', phase: 3, tint: '#6a705f' }, { kind: 'staff-1914', position: [-12, .2, -3.6], facing: 1.4, clip: 'talk', phase: 1, tint: '#737a68' },
    { kind: 'stahlhelm', position: [15.4, .2, -.6], facing: -1.5, clip: 'wait', tint: '#6b7060' }, { kind: 'stahlhelm', position: [15.4, .2, 6.6], facing: -1.5, clip: 'wait', phase: 1.5, tint: '#6b7060' },
];
const HOTEL_CHAIRS: Place[] = [{ at: [7.2, .2, 3.4], turn: -2.2 }, { at: [-7.4, .2, 3.2], turn: 2.1 }, { at: [-1.2, .2, -6.6], turn: .1 }];
const kitTable = () => buildHeadquartersTable(4.3);

/** Supreme Headquarters in the hotel at Spa, November 1918: the generals bring the bad news. */
export function Spa() {
    return <group>
        <Shell look={HOTEL} cloth="#4b4438" frame="#d8d0bd" winter />
        <Model build={buildStove} position={[-12.6, .2, BACK + 1.3]} scale={M} roughness={.3} metalness={0} grain="none" />
        <MapSheet region="champagne" at={[.6, 8.7, BACK + .12]} rotation={[Math.PI / 2, 0, 0]} size={[15.4, 8.2]} drawing={FRONT} paper="#e2d5b2" />
        <Model build={buildTrunks} position={[12, .2, BACK + 2.4]} rotation={[0, -.3, 0]} scale={M} roughness={.6} metalness={.05} grain="none" />
        <Model build={oak} position={[SIDE, .2, 3]} rotation={[0, -Math.PI / 2, 0]} scale={M * 1.1} roughness={.5} metalness={0} grain="none" />
        <Rug at={[0, .19, -1]} w={22} d={14} pattern={PLAIN} />
        <Table at={[0, .2, -1.6]} long={12.6} deep={4.8} high={2.28} scale={M} wood="#5a3a28" inset="#53513f" />
        <MapSheet region="champagne" at={[0, 2.52, -1.5]} rotation={[0, .05, 0]} size={[7, 3.9]} drawing={FRONT} faded={.35} />
        <Model build={kitTable} position={[0, 2.5, -1.6]} scale={M} roughness={.5} metalness={.1} grain="none" />
        <Chairs style="plain" cloth="#4b4636" frame="#4b3022" scale={M} places={HOTEL_CHAIRS} />
        <Notable model="kaiser" at={[-3.6, .2, -5.4]} facing={.5} metre={M} clip="think" />
        <Notable model="hindenburg" at={[1.6, .2, -5.8]} facing={-.3} metre={M} clip="wait" />
        <Crowd metre={M} members={GENERALS} />
        <Flag position={[8.9, .2, BACK + 1.4]} kind="german-empire" height={6.6} size={.5} />
        <Chandelier at={[0, H - .2, -1]} scale={M * 1.1} />
        <pointLight position={[0, 9.2, 5]} color="#ffe0b6" intensity={250} distance={36} decay={2} />
        <pointLight position={[1, 9, -10]} color="#ffe6c4" intensity={70} distance={18} decay={2} />
    </group>;
}
