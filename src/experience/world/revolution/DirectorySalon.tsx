/* The Luxembourg palace under the Directory: five men in scarlet, an empty treasury, and a general who listens. */
import { useMemo, type ReactNode } from 'react';
import { SphereGeometry } from 'three';
import { join, piece } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Chairs, Table, type Place } from '../Furniture';
import { herringbone, rug } from '../floors';
import { buildDoors, buildFireplace } from '../joinery';
import { Model } from '../Model';
import { Chandelier, Drapes, Room, Rug, Sash, type Opening, type RoomLook } from '../Rooms';
import { candelabrum } from './hallKit';

/** Units to the metre in this room. */
export const SALON_METRE = 3.3;
const WINDOWS: Opening[] = [-9.6, -2.4, 4.8].map(at => ({ at, y: 1.2, w: 3.6, h: 8.6 }));
const SEATS: Place[] = [-5.6, -2.8, 0, 2.8, 5.6].map((x, i) => ({ at: [x, .2, -7.4 + Math.abs(i - 2) * .25], turn: -(i - 2) * .12 }));
const hearth = () => buildFireplace('#e9e3d8'), doors = () => buildDoors('#e6ddc6');
/** Coin bags, ledgers and unpaid bills on the green baize. */
const papers = () => join([
    ...[[-1.5, .1], [-1.36, -.08], [-1.66, -.1], [1.3, .05]].flatMap(([x, z]) => [piece(new SphereGeometry(.09, 14, 10), '#b39a6a', [x, .85, z], [0, 0, 0], [1, .95, 1]), piece(new SphereGeometry(.035, 8, 6), '#8d7547', [x, .955, z])]),
    ...Array.from({ length: 17 }, (_, i) => piece(new SphereGeometry(.018, 8, 5), '#d9b45a', [-1.25 + (i % 6) * .045, .795, .12 + Math.floor(i / 6) * .05], [0, 0, 0], [1, .25, 1])),
    ...candelabrum([-.7, .78, -.12]), ...candelabrum([.75, .78, -.12]),
]);
const glow = () => join([-.7, .75].flatMap(x => [0, 1, 2].map(i => { const a = i / 3 * Math.PI * 2 + .5; return piece(new SphereGeometry(.018, 8, 8), '#ffd58c', [x + Math.cos(a) * .15, 1.44, -.12 + Math.sin(a) * .15], [0, 0, 0], [1, 2, 1]); })));

export function DirectorySalon({ children }: { children?: ReactNode }) {
    const look = useMemo<RoomLook>(() => ({ wall: '#8fa39a', ceiling: '#efe8d8', trim: '#e9dfc6', floor: herringbone('#8a6242'), polish: .36, panels: 'full', dado: '#b9c2ae' }), []);
    const people = useMemo<Member[]>(() => [
        ...SEATS.map(({ at, turn = 0 }, i): Member => ({ kind: 'colonial-man', position: [at[0], .2, at[2] + (i === 1 ? -1.6 : .15)], facing: turn, clip: (['sit', 'argue', 'sit', 'sit', 'sit'] as const)[i], phase: i * 1.9, tint: ['#a5302b', '#992e2a', '#b0382f', '#9d2f2b', '#a83730'][i] })),
        { kind: 'colonial-man', position: [-6.6, .2, .4], facing: 2.6, clip: 'present', phase: 2, tint: '#57504a' }, { kind: 'colonial-man-2', position: [-8.1, .2, 1.3], facing: 2.4, clip: 'listen', phase: 5, tint: '#3f4a5c' },
        { kind: 'guard-1793', tint: '#2f4274', position: [-3.6, .2, -10.6], facing: .1, clip: 'wait', phase: 1 }, { kind: 'guard-1793', tint: '#2f4274', position: [8.9, .2, -10.4], facing: -.3, clip: 'look', phase: 4 },
    ], []);
    return <>
        <Room width={24} depth={23} height={14.4} look={look} left={WINDOWS} />
        {WINDOWS.map(({ at, y, w, h }) => <group key={at}>
            <Sash at={[-12, y, at]} turn={Math.PI / 2} w={w} h={h} cols={3} rows={6} />
            <Drapes at={[-11.75, y - .6, at]} turn={Math.PI / 2} w={w} h={h + .7} cloth="#8c6a2e" />
        </group>)}
        <Model build={hearth} position={[0, .2, -11.4]} scale={3.6} roughness={.35} metalness={.05} grain="none" />
        {/* a tall glass in a gilt frame over the chimney */}
        <mesh position={[0, 8.6, -11.3]}><boxGeometry args={[4.4, 5.6, .2]} /><meshStandardMaterial color="#c09a4c" metalness={.6} roughness={.35} userData-grain="none" /></mesh>
        <mesh position={[0, 8.6, -11.18]}><planeGeometry args={[3.8, 5]} /><meshStandardMaterial color="#6d7a7c" metalness={.8} roughness={.32} userData-grain="none" /></mesh>
        {[-7.4, 7.4].map(x => <Model key={x} build={doors} position={[x, .2, -11.4]} scale={3.4} roughness={.55} metalness={.05} grain="none" />)}
        <Rug at={[0, .2, -4.6]} w={18} d={10} pattern={rug('#6b2f2d', '#28344c', '#cdb27a')} />
        <Table at={[0, .28, -5.4]} long={14} deep={3.6} high={2.6} scale={SALON_METRE} wood="#6d472d" inset="#3f5d49" />
        <Model build={papers} position={[0, .28, -5.4]} scale={SALON_METRE} roughness={.55} metalness={.2} grain="none" />
        <Model build={glow} position={[0, .28, -5.4]} scale={SALON_METRE} roughness={1} metalness={0} grain="none" />
        <Chairs style="gilt" cloth="#8d2f2d" frame="#b8934a" scale={SALON_METRE} places={SEATS} />
        <Chandelier at={[0, 14.4, -4]} scale={4} />
        <Crowd members={people} metre={SALON_METRE} />
        {children}
        <pointLight position={[0, 9.5, -4]} color="#ffd9a0" intensity={210} distance={30} decay={1.7} />
        <pointLight position={[4, 6, 6]} color="#ffe6c8" intensity={95} distance={24} decay={1.7} />
        <pointLight position={[0, 5, -6.4]} color="#ffc27a" intensity={36} distance={13} decay={1.8} />
    </>;
}
