/* The King's flight, June 1791: the coach house in the rue de Clichy where the green berline waits, and the post-house street of Sainte-Menehould. In metres, inside a scene 1.6 times as large. */
import { useMemo } from 'react';
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import { join, piece, pipe, type Triple } from '../../battle/machines';
import { Notable } from '../../people/Figures';
import { Crowd, type Member } from '../../people/Crowd';
import { buildBar, buildBerlineBody, buildChaise, buildChaiseFore, buildChaiseHind, buildForeWheel, buildHarness, buildHindWheel, buildRidden } from '../../ride/coachKit';
import { buildLantern } from '../../ride/marneKit';
import { useExperience } from '../../store';
import { planks } from '../floors';
import { Houses } from '../Houses';
import type { House } from '../houseKit';
import { Model } from '../Model';
import { Room, Sash, type Opening, type RoomLook } from '../Rooms';
import { Posthouse } from './Posthouse';
import { Surface } from './scenery';

export const FLIGHT_METRE = 1.6;
const box = (size: Triple, at: Triple, colour: string, turn?: Triple) => piece(new BoxGeometry(...size), colour, at, turn);

/** A coach at rest on its four wheels. */
export function Coach({ light = false, at, turn = 0, jacked = false }: { light?: boolean; at: Triple; turn?: number; /** One hind wheel is off for greasing. */ jacked?: boolean }) {
    const wheels = light ? [[.76, -1.1, .7], [.7, 1.35, .5]] : [[.947, -1.4, .787], [.947, 1.433, .547]];
    return <group position={at} rotation-y={turn}>
        <Model build={light ? buildChaise : buildBerlineBody} roughness={.34} metalness={.12} grain="none" />
        {wheels.flatMap(([x, z, r], w) => [-1, 1].map(s => <group key={`${w}${s}`} position={jacked && !w && s > 0 ? [2.1, r * .97, z - .5] : [s * x, r, z]} rotation={jacked && !w && s > 0 ? [0, .5, .22] : [w + s, 0, 0]}><Model build={light ? w ? buildChaiseFore : buildChaiseHind : w ? buildForeWheel : buildHindWheel} roughness={.5} metalness={.1} grain="none" /></group>))}
    </group>;
}

/** Everything that hangs on the walls and lies about in the shop of a coachmaker. */
function buildShop() {
    const out: BufferGeometry[] = [], oak = '#6b4d33', iron = '#3a3835', leather = '#4a2f20';
    // the bench along the left wall with a vice, planes and pots of green and yellow paint
    out.push(box([.9, .1, 5.2], [-7.4, .92, -1.2], '#7d5b3c')); for (const z of [-3.6, -1.2, 1.2]) for (const x of [-7.75, -7.05]) out.push(box([.1, .9, .1], [x, .45, z], oak));
    out.push(box([.3, .26, .3], [-7.1, 1.1, .4], iron), piece(pipe(.02, .5, .02, 7), iron, [-6.86, 1.12, .4], [0, 0, Math.PI / 2]), box([.12, .12, .42], [-7.4, 1.03, -.5], '#8a6a46', [0, .4, 0]), box([.12, .12, .36], [-7.6, 1.03, -1.1], '#8a6a46', [0, -.3, 0]));
    for (const [z, c] of [[-2, '#3f6a4a'], [-2.4, '#c79a3f'], [-2.9, '#8b2f28'], [-3.2, '#3f6a4a']] as const) out.push(piece(new CylinderGeometry(.11, .1, .22, 14), '#8d8a80', [-7.45, 1.08, z]), piece(new CylinderGeometry(.095, .095, .02, 14), c, [-7.45, 1.19, z]));
    // wheels waiting for their tyres
    for (const [x, y, z, r, lean] of [[-3.9, .78, -5.6, .78, .16], [-2.2, .7, -5.62, .7, .2], [-7.75, 2.6, -4.2, .6, 0], [4.9, .6, -5.65, .6, .18]]) { const side = x < -7; out.push(piece(new TorusGeometry(r - .06, .055, 8, 34), '#a88443', [x, y, z], side ? [0, Math.PI / 2, 0] : [-lean, 0, 0]), piece(new CylinderGeometry(.1, .1, .2, 12), '#a88443', [x, y, z], side ? [0, 0, Math.PI / 2] : [Math.PI / 2 - lean, 0, 0])); for (let i = 0; i < 6; i++) out.push(piece(pipe(.026, r * 1.8, .026, 6), '#b58f4c', [x, y, z], side ? [i * Math.PI / 6, 0, 0] : [-lean, 0, i * Math.PI / 6])); }
    // harness on pegs, whips, a saddle
    out.push(box([3.2, .1, .08], [1.2, 2.5, -5.92], oak));
    for (let i = 0; i < 6; i++) { const x = -.1 + i * .52; out.push(piece(new TorusGeometry(.22, .045, 7, 20), leather, [x, 2.16, -5.86], [0, 0, 0], [.75, 1.3, 1]), box([.04, 1.1, .03], [x + .2, 1.9, -5.88], '#2f2119'), piece(new SphereGeometry(.03, 8, 6), '#c39a4e', [x, 2.48, -5.84])); }
    // trestles, a chest, trunks ready to be strapped on, straw
    for (const [x, z, w, h, d, c, t] of [[3.4, 3.4, 1.05, .52, .56, '#5a3a26', .3], [3.5, 3.35, .8, .36, .46, '#7a5236', .1], [-4.6, 3.2, .95, .48, .55, '#4a3424', -.4], [2.2, 4.1, .7, .3, .4, '#6b4630', -.5]] as const) { const y = x === 3.5 ? .7 : h / 2; out.push(box([w, h, d], [x, y, z], c, [0, t, 0])); for (const s of [-.3, .3]) out.push(box([.05, h + .02, d + .02], [x + Math.cos(t) * s * w, y, z - Math.sin(t) * s * w], '#b08a4c', [0, t, 0])); }
    for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt(i) * .34; out.push(box([.3, .012, .02], [5.7 + Math.cos(a) * r * .7, .135, 1.6 + Math.sin(a) * r], i % 2 ? '#c5a65c' : '#a88b48', [0, a * 3, 0])); }
    // posts and braces that carry the loft
    for (const x of [-5.6, 5.6]) for (const z of [-3.6, 1.2]) { out.push(box([.28, 5.4, .28], [x, 2.7, z], '#4b3726')); for (const s of [-1, 1]) out.push(box([.16, 1.7, .16], [x + s * .5, 4.7, z], '#4b3726', [0, 0, s * -.75])); }
    return join(out);
}
const SHOP: RoomLook = { wall: '#8d8069', ceiling: '#4c3a2a', trim: '#4f3b29', floor: planks('#6b5339', 7, 8), boards: planks('#8d7657', 9, 7), polish: .85, cornice: false, beams: '#4b3726' };
const PANES: Opening[] = [{ at: -4.6, y: 3, w: 2.2, h: 3.2 }];
/** Lanterns that hang from the beams or stand on the bench. */
const LAMPS: Triple[] = [[-1.6, 3.15, 1.4], [3.7, 3.1, -1.8], [-7.3, 1.24, -.1]];
const HANDS: Member[] = [
    { kind: 'colonial-worker', position: [1.95, .12, -2.5], facing: -2.2, clip: 'crouch', tint: '#7a684c' }, { kind: 'colonial-man-2', position: [-6.55, .12, -1.5], facing: -1.5, clip: 'desk', tint: '#665844', phase: 2 },
    { kind: 'sansculotte-2', position: [4.4, .12, 1.5], facing: -1.1, clip: 'wait', tint: '#5f5a4c', phase: 4 }, { kind: 'colonial-worker', position: [-3.7, .12, 2.6], facing: 1.6, clip: 'present', tint: '#c79a3c', phase: 1 }, { kind: 'colonial-man', position: [-4.5, .12, 2.3], facing: 1.4, clip: 'listen', tint: '#c79a3c', phase: 3 },
];
const TEAMED: Member[] = [{ kind: 'draught', position: [5.9, .12, 3.4], facing: -2, clip: 'idle' }, { kind: 'horse-dark', position: [7.1, .12, 1.6], facing: -1.7, clip: 'idle', phase: 2 }];

export function CoachHouse() {
    const M = FLIGHT_METRE, late = useExperience(s => s.beatId.startsWith('fugitives'));
    return <group>
        <Room width={17 * M} depth={12.4 * M} height={5.6 * M} look={SHOP} back={PANES} front={9} />
        <Sash at={[-4.6, 3, -6.2 * M]} w={2.2} h={3.2} cols={4} rows={4} frame="#5a4633" />
        <group scale={M}>
            <Coach at={[-.6, .12, -1.5]} turn={.62} jacked={!late} />
            <Coach light at={[4.1, .12, -3.1]} turn={-.55} /><Coach light at={[6.4, .12, -.6]} turn={-.5} />
            <Model build={buildShop} roughness={.82} metalness={.02} grain="none" />
            <Crowd members={HANDS} /><Crowd members={TEAMED} />
            {late ? <><Notable model="danton" at={[-2.5, .12, 2.7]} facing={.5} clip="argue" /><Notable model="robespierre" at={[1, .12, 3]} facing={-.5} clip="think" /></>
                : <Crowd members={[{ kind: 'courtier', position: [-1.9, .12, 2.9], facing: .95, clip: 'argue', tint: '#4d5f7c' }, { kind: 'court-lady', position: [.75, .12, 2.75], facing: -.6, clip: 'listen', tint: '#6b5570' }]} />}
            {LAMPS.map(([x, y, z], i) => <group key={i} position={[x, y, z]}>
                {i < 2 && <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[.012, .012, 2.1, 5]} /><meshStandardMaterial color="#2b241d" /></mesh>}
                <group position={[0, -1.69, -.12]}><Model build={LAMP} roughness={.6} metalness={.3} grain="none" /></group>
                <mesh><sphereGeometry args={[.07, 10, 8]} /><meshBasicMaterial color="#ffd796" toneMapped={false} /></mesh>
                <pointLight color="#ffb566" intensity={i === 2 ? 30 : 88} distance={26} decay={1.5} castShadow={i === 0} shadow-mapSize={[1024, 1024]} shadow-bias={-.002} />
            </group>)}
            <spotLight position={[-3, 5.4, 7]} color="#ffd5a0" intensity={90} angle={.8} penumbra={1} distance={26} decay={1.5} />
        </group>
    </group>;
}
/** The lantern of the landings without its stand. */
const LAMP = () => join([box([.2, .03, .2], [0, 1.55, .12], '#3a3631'), box([.2, .03, .2], [0, 1.83, .12], '#3a3631'), ...[[-.09, .03], [.09, .03], [-.09, .21], [.09, .21]].map(([x, z]) => box([.015, .28, .015], [x, 1.69, z], '#3a3631')), piece(new TorusGeometry(.06, .01, 5, 12), '#3a3631', [0, 1.9, .12])]);

// ─── Sainte-Menehould ──────────────────────────────────────────────────────
const FRONTS = ['#c9bd9e', '#bdae8e', '#d2c7aa', '#b5a585'], TILES = ['#7a4a36', '#6b4233', '#54504c', '#84523c'], GREENS = ['#5b6b52', '#6a5a4a', '#4f6470', '#7a4a3c'];
const facade = (x: number, z: number, turn: number, i: number, wide = 8.4): House => ({ at: [x, 0, z], turn, wide, deep: 8, floors: i % 3 === 0 ? 1 : i % 3 === 1 ? 1 : 0, wall: FRONTS[(i * 3) % 4], plinth: '#7d7260', trim: '#a69578', roof: TILES[(i * 5) % 4], shutters: GREENS[i % 4], pitched: true, seed: i * 7 + 3 });
const TOWN: House[] = [
    ...[-28.6, -19.6].map((x, i) => facade(x, -9.5, 0, i)), ...[13.8, 22.8, 31.8].map((x, i) => facade(x, -9.6, 0, i + 2)),
    ...[-30, -21, 21, 30].map((x, i) => facade(x, 13.6, Math.PI, i + 5)),
    // the street bends at both ends
    ...[-3, 5.6].map((z, i) => facade(-41, z, Math.PI / 2 - .2, i + 10)), ...[-4, 5].map((z, i) => facade(43, z, -Math.PI / 2 + .25, i + 12)),
];
const HITCHED = 6, SPAN = 2.85;
/** The coach stands along the street, its fresh horses half harnessed. */
const HORSES: Member[] = Array.from({ length: HITCHED }, (_, i) => ({ kind: ['draught', 'horse-dark', 'horse', 'draught', 'horse-grey', 'horse'][i], position: [3.4 + Math.floor(i / 2) * SPAN, 0, -.4 + (i % 2 ? .54 : -.54)], facing: Math.PI / 2 + (i % 3 - 1) * .03, clip: 'idle', phase: i * 1.7, size: 1.03 }));
const STREET: Member[] = [
    { kind: 'colonial-man', position: [8.9, 0, -2.4], facing: .1, clip: 'crouch', tint: '#47679a' }, { kind: 'colonial-man', position: [5.9, 0, 1.6], facing: 2.8, clip: 'urge', tint: '#3c5a86', phase: 2 }, { kind: 'colonial-worker', position: [11.4, 0, .5], facing: -1.4, clip: 'present', tint: '#8a7a5c', phase: 1 },
    { kind: 'colonial-worker', position: [-3.5, 0, 1.5], facing: 1.9, clip: 'wait', tint: '#c79a3c', phase: 3 }, { kind: 'colonial-worker', position: [1.05, 1.32, -.72], facing: Math.PI / 2, clip: 'sit', tint: '#c79a3c', phase: 5 },
    // dragoons who were told to expect a treasure and have been drinking since noon
    ...[[-12.5, -4.6, .9, 'talk'], [-11.4, -4.2, -1.2, 'listen'], [-13.2, -3.6, 1.5, 'look'], [-10.6, -5.1, -.6, 'wait']].map(([x, z, facing, clip], i): Member => ({ kind: 'hussar', position: [x as number, 0, z as number], facing: facing as number, clip: clip as Member['clip'], tint: '#3f6b4c', phase: i * 1.4 })),
    ...[[-7.6, 5.8, 2.6, 'look', 'colonial-woman'], [-6.7, 6.2, 2.9, 'talk2', 'colonial-woman-3'], [8.4, 5.6, -2.7, 'look', 'sansculotte'], [9.5, 5.9, -2.9, 'argue', 'colonial-man-2'], [14.5, 4.6, -2, 'wait', 'sansculotte-2'], [-16, 5, 1.9, 'wait', 'colonial-woman-2'], [2, 6.4, 3.1, 'look', 'paris-boy']].map(([x, z, facing, clip, kind], i): Member => ({ kind: kind as string, position: [x as number, 0, z as number], facing: facing as number, clip: clip as Member['clip'], tint: ['#8f8672', '#a99478', '#5f5a4c', '#6d5f4c', '#54524a', '#7d6a58', '#6b5c48'][i], phase: i * 1.9 })),
];
const POSTS: Triple[] = [[-5.6, 0, -4], [6.6, 0, -4.2], [15, 0, 5.8], [-15.5, 0, -4]];
const posts = () => join(POSTS.map(([x, , z]) => buildLantern().translate(x, 0, z)));

export function SainteMenehould() {
    const light = useExperience(s => s.flags.includes('light-carriages')), helped = useExperience(s => s.beatId.startsWith('post-friend')), horses = useMemo(() => light ? HORSES.slice(0, 4) : HORSES, [light]);
    return <group>
        <Surface at={[0, .05, 1.2]} size={[150, 18]} color="#9b8f79" style="cobbles" repeat={[16, 2]} />
        <group scale={FLIGHT_METRE}>
            <Houses list={TOWN} lit={.3} day={.2} />
            <group position={[0, 0, -9.4]}><Posthouse lit={.6} /></group>
            <Coach light={light} at={[-.4, .03, -.4]} turn={Math.PI / 2} />
            <Crowd members={horses} />
            {horses.map((h, i) => <group key={i} position={h.position} rotation-y={Math.PI / 2}><Model build={i === horses.length - 1 || i === 1 ? buildRidden : buildHarness} roughness={.6} metalness={.05} grain="none" />{i % 2 === 1 && <group position={[.54, 0, -1.55]}><Model build={buildBar} roughness={.8} metalness={0} grain="none" /></group>}</group>)}
            <Crowd members={STREET} />
            {/* Drouet, once a dragoon himself, with the note in his hand; the father at the window of his coach */}
            <Crowd members={[{ kind: 'colonial-gent', position: [-1.2, 0, 2.5], facing: 2.9, clip: 'think', tint: '#7a4f3a' }]} />
            {helped ? <Notable model="danton" at={[.35, 0, 2.2]} facing={-1.3} clip="talk" /> : <Notable model="louis" at={[.3, 0, 1.55]} facing={-.5} clip="listen" tint="#8a6a4c" />}
            <Model build={posts} roughness={.7} metalness={.1} grain="none" />
            {POSTS.map(([x, , z], i) => <mesh key={`f${i}`} position={[x, 1.69, z + .12]}><sphereGeometry args={[.08, 10, 8]} /><meshBasicMaterial color="#ffd796" toneMapped={false} /></mesh>)}
            {POSTS.slice(0, 2).map(([x, , z], i) => <pointLight key={i} position={[x, 2.4, z + 1]} color="#ffb464" intensity={24} distance={20} decay={1.5} />)}
            <pointLight position={[4.6, 1.6, -7.4]} color="#ff9f50" intensity={30} distance={12} decay={1.5} />
            <pointLight position={[4.4, 3.4, 5.4]} color="#ffc890" intensity={60} distance={22} decay={1.4} />
        </group>
    </group>;
}
