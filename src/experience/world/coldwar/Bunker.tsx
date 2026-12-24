/* Serpukhov-15, the night of 26 September 1983: the hall of the early-warning satellites, laid out in metres. Every missile that
   the machines report turns it a shade redder. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, type CanvasTexture, type Group, type InstancedMesh, type Mesh, type MeshBasicMaterial, Object3D, type PointLight, type Sprite } from 'three';
import { join, piece } from '../../battle/machines';
import { sound } from '../../audio/sound';
import { Crowd, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { useDone } from '../../walk/deeds';
import { buildCarafe, buildFiles, buildPapers, buildShadeLamp, buildTelephone } from '../deskware';
import { Chairs, Table, type Place } from '../Furniture';
import { tarmac } from '../floors';
import type { Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign } from '../helix';
import type { Lit } from '../helix/fit';
import { buildRack } from '../helix/fit';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, InstancedBoxes, useStage } from '../modern/kit';
import { canvasTexture, softSprite } from '../textures';
import { buildBeacon, buildConsole, buildExchange, buildHatch, buildHood, buildIntercom, buildLogBook, buildReel, buildTapeStore, buildTea, buildTray, consoleScreen, KEYS } from './oko';
import { Tubes, WallMap } from './Tubes';

const M = 4.5, WIDE = 10.4, HIGH = 6.2, BACK = -9.5, REAR = 9.4;

// ─── What the machines say ─────────────────────────────────────────────────

const FULL = new Set(['petrov-choice', 'petrov-alarm', 'last-call', 'answer-1983']);

/** One missile at first, then four more: each comes with the time, or sooner when the player has read another sign. */
function useAlarm() {
    const { id, line, ending } = useStage();
    const signs = useExperience(s => s.visitedHotspots.filter(h => SIGNS.has(h)).length);
    const [late, setLate] = useState(0), begun = useRef(-1);
    const walking = id === 'explore-serpukhov' && !ending;
    useFrame(({ clock }) => {
        if (!walking) { begun.current = -1; if (late) setLate(0); return; }
        if (begun.current < 0) begun.current = clock.elapsedTime;
        const now = Math.min(4, Math.floor((clock.elapsedTime - begun.current) / 24));
        if (now !== late) setLate(now);
    });
    const war = id === 'answer-1983' || ending === 'nuclear-war-1983';
    const count = war || ending ? war ? 5 : 0
        : id === 'petrov-intro' ? line > 2 ? 1 : 0
        : walking ? Math.min(5, 1 + Math.max(late, signs))
        : id === 'petrov-quiet' || id === 'petrov-wait' || id === 'petrov-near-miss' ? line < 2 ? 5 : 0
        : FULL.has(id) ? 5 : 0;
    const before = useRef(count);
    useEffect(() => {
        if (count > before.current) sound.klaxon(count === 1 ? 5 : 3);
        before.current = count;
    }, [count]);
    // a pulse in the room that quickens with every launch
    useEffect(() => {
        if (count < 2) return;
        const timer = window.setInterval(() => sound.drum(.12 + count * .05), 2600 - count * 330);
        return () => window.clearInterval(timer);
    }, [count]);
    return { count, war, id, line };
}
const SIGNS = new Set(['oko-machine', 'oko-eyes', 'oko-radar', 'oko-line']);

// ─── Places ────────────────────────────────────────────────────────────────

const ROWS = [-5.2, -2.2, .8], ACROSS = [-6.1, -4.2, -2.3, 2.3, 4.2, 6.1];
const POSTS: { x: number; z: number; page: number }[] = ROWS.flatMap((z, r) => ACROSS.map((x, i) => ({ x, z, page: (i + r * 2) % 3 === 0 ? 1 : (i * 3 + r) % 4 === 2 ? 2 : 0 })));
const CONSOLES: Spot[] = POSTS.map(({ x, z }) => ({ at: [x, 0, z], turn: Math.PI }));
const SEATS: Place[] = [...POSTS.map(({ x, z }): Place => ({ at: [x, 0, z + .04], turn: Math.PI })), { at: [8.35, 0, -4.1], turn: Math.PI / 2 }, { at: [8.35, 0, -2.7], turn: Math.PI / 2 }, { at: [-8.35, 0, 1.1], turn: -Math.PI / 2 }, { at: [-8.35, 0, 2.2], turn: -Math.PI / 2 }];
const TUBES: Lit[] = POSTS.map(({ x, z, page }) => { const l = consoleScreen(page); return { ...l, at: [x - l.at[0], l.at[1], z - l.at[2]], turn: 0 }; });
/** The two high tubes at the visual post look into the room, to -x. */
const EYES: Lit[] = [-.68, .68].map((s, i) => ({ at: [8.35 + .652, 1.2, -3.4 + s * (i ? 1 : 1)], turn: -Math.PI / 2, lean: -.106, w: .6, h: .6, page: 3 }));
const LAMPS: Placement[] = POSTS.flatMap(({ x, z }) => KEYS.map(([at, tone]): Placement => b(x - at[0], at[1], z - at[2], .055, .034, .012, tone, [.335, 0, 0])));
const PHONES: Spot[] = [...POSTS.filter((_, i) => i % 2 === 0).map(({ x, z }): Spot => ({ at: [x - .7, .768, z - .52], turn: .2 })), { at: [-.72, .775, 3.72], turn: .25 }, { at: [-1.06, .775, 3.78], turn: .4 }, { at: [6.9, .775, 5.9], turn: -.3 }];
const STORES: Spot[] = [-6.9, -5.8, -4.7, -3.6, -2.5].map(z => ({ at: [-9.9, 0, z], turn: Math.PI / 2 }));
const REELS: [number, number, number][] = STORES.flatMap(({ at }, i) => [[at[2] - .22, 1.62, i % 2 ? 1 : -1.4], [at[2] + .22, 1.36, i % 2 ? 1.6 : -.9]] as [number, number, number][]);
const RACKS: Spot[] = [0, .7, 1.4, 2.1, 2.8, 3.5].map(z => ({ at: [9.8, 0, .4 + z], turn: -Math.PI / 2 }));
const TRAYS: Spot[] = [-6.6, -2.2, 2.2, 6.6].flatMap(x => [-6.6, -3.6, -.6, 2.4, 5.4].map(z => ({ at: [x, HIGH - .32, z] })));
const BEACONS: Spot[] = [[-6.3, 4.4, BACK + .5], [6.3, 4.4, BACK + .5], [-9.9, 4.1, 4.4], [9.9, 4.1, 5.2]].map(at => ({ at: at as Vec3 }));

function shell() {
    const out: Placement[] = [], wall = '#a9ada0', low = '#5e6d66', rib = '#8b9086', dark = '#333a3a';
    out.push(b(0, HIGH / 2, BACK - .2, WIDE * 2 + .8, HIGH, .3, '#474f4e'), b(0, HIGH + .12, 0, WIDE * 2 + .8, .24, 19.6, '#6f756e'));
    for (const s of [-1, 1]) {
        out.push(b(s * (WIDE + .15), HIGH / 2, 0, .3, HIGH, 19.4, wall), b(s * (WIDE - .02), .7, 0, .1, 1.4, 19, low), b(s * (WIDE - .05), 1.43, 0, .16, .06, 19, dark));
        for (let i = 0; i < 8; i++) out.push(b(s * (WIDE - .12), HIGH / 2, -8.6 + i * 2.5, .34, HIGH, .42, rib));
        // panels full of small holes that swallow the noise
        for (let i = 0; i < 7; i++) for (let r = 0; r < 3; r++) out.push(b(s * (WIDE - .03), 2.1 + r * 1.3, -7.35 + i * 2.5, .06, 1.2, 1.95, r % 2 ? '#c2c3b3' : '#b7b9aa'));
        // cable trays and an air duct along the ceiling
        out.push(b(s * 8.9, HIGH - .75, 0, .5, .06, 19, dark), b(s * 8.68, HIGH - .68, 0, .03, .14, 19, '#7a837f'), b(s * 9.12, HIGH - .68, 0, .03, .14, 19, '#7a837f'), b(s * 4.4, HIGH - .22, 0, .62, .4, 19, '#8b918a'));
        for (let k = 0; k < 5; k++) out.push(b(s * (8.72 + k * .09), HIGH - .69, 0, .05, .05, 19, ['#1d2322', '#6b2b24', '#1d2322', '#2f4a57', '#39403d'][k]));
        for (let i = 0; i < 9; i++) out.push(b(s * 4.4, HIGH - .22, -8 + i * 2, .68, .46, .05, '#6f756e'));
    }
    for (let i = 0; i < 6; i++) out.push(b(0, HIGH - .06, -8 + i * 3.1, WIDE * 2, .22, .18, '#5d635d'));
    // the frame of the map, its foot and the boards on either side of it
    out.push(b(0, 3.2, BACK + .05, 11.4, 4.4, .24, '#262d2d'), b(0, .5, BACK + .25, 11.4, 1, .6, low), b(0, 1.02, BACK + .28, 11.5, .06, .7, dark));
    for (let i = 0; i < 12; i++) out.push(b(-5.2 + i * .945, .5, BACK + .56, .86, .82, .02, '#6c7b73'));
    for (const s of [-1, 1]) {
        out.push(b(s * 7.9, 3, BACK + .05, 3.5, 3.6, .2, '#2b3332'), b(s * 7.9, .55, BACK + .2, 3.4, 1.1, .5, low));
        for (let r = 0; r < 6; r++) out.push(b(s * 7.9, 1.62 + r * .5, BACK + .17, 3.1, .02, .02, '#5c6a65'));
    }
    // steps and rail before the glass at the back
    for (const s of [-1, 1]) out.push(b(s * 6.9, 1.05, 7.7, 6.4, .05, .05, '#8b9594'), b(s * 6.9, .55, 7.7, 6.4, .04, .04, '#8b9594'), ...[0, 1, 2, 3, 4].map(i => b(s * (3.8 + i * 1.55), .53, 7.7, .05, 1.06, .05, '#8b9594')));
    return out;
}
/** The glazed wall behind the commander. */
function rear() {
    const out: Placement[] = [b(0, .55, REAR, WIDE * 2, 1.1, .2, '#5e6d66'), b(0, 5.1, REAR, WIDE * 2, 2.2, .2, '#a9ada0'), b(0, 4.02, REAR, WIDE * 2, .1, .26, '#333a3a'), b(0, 1.12, REAR, WIDE * 2, .1, .26, '#333a3a')];
    for (let i = 0; i < 14; i++) out.push(b(-WIDE + .1 + i * 1.57, 2.55, REAR, .09, 2.9, .18, '#333a3a'));
    return out;
}

const BOARDS = canvasTexture('oko-duty', 512, (c, s) => {
    c.fillStyle = '#2b3332'; c.fillRect(0, 0, s, s); c.fillStyle = '#d9d6c4'; c.font = 'bold 38px Arial, sans-serif'; c.textAlign = 'center'; c.fillText('ДЕЖУРНАЯ СМЕНА', s / 2, 54);
    c.textAlign = 'left'; c.font = '25px "Courier New", monospace';
    ['26.09.83   00:00–12:00', 'КОСМОС-1382  В РАБОТЕ', 'КОСМОС-1408  РЕЗЕРВ', 'КОСМОС-1317  В РАБОТЕ', 'СВЯЗЬ  ЦКП     НОРМА', 'СВЯЗЬ  ГШ      НОРМА', 'РЛС  ОЛЕНЕГОРСК НОРМА', 'РЛС  РИГА      НОРМА'].forEach((row, i) => { c.fillStyle = i ? '#a9c8b4' : '#e8c987'; c.fillText(row, 34, 116 + i * 48); });
});

/** The wall behind the commander as it looks from the hall: a gallery with a few lamps still on behind the glass. */
const GALLERY = canvasTexture('oko-gallery', 1024, (c, s) => {
    const box = (x: number, y: number, w: number, h: number, colour: string) => { c.fillStyle = colour; c.fillRect(x, y, w, h); }, high = s / HIGH, at = (metres: number) => s - metres * high;
    box(0, 0, s, s, '#a9ada0');
    for (let i = 0; i < 9; i++) box(i * s / 8 - 1.5, 0, 3, at(4.1), '#7d8278');
    box(0, at(5.1), s, 5, '#8b9086');
    // the rooms behind the glass
    box(0, at(4), s, 2.9 * high, '#16211f');
    [[.03, .26, '#4d5a43'], [.31, .2, '#20302d'], [.53, .22, '#5c5236'], [.77, .2, '#22312e']].forEach(([x, w, wall], i) => {
        const l = Number(x) * s, wide = Number(w) * s, lit = i % 2 === 0;
        box(l, at(4), wide, 2.9 * high, String(wall));
        if (lit) { const g = c.createRadialGradient(l + wide * .6, at(2.35), 4, l + wide * .6, at(2.35), wide * .8); g.addColorStop(0, 'rgba(255,226,160,.75)'); g.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g; c.fillRect(l, at(4), wide, 2.9 * high); }
        // shelves of files, a desk and its lamp
        for (let r = 0; r < 4; r++) { box(l + 6, at(1.7 + r * .5), wide * .34, 5, '#1b2422'); for (let k = 0; k < 9; k++) box(l + 8 + k * wide * .036, at(2.08 + r * .5) + k % 3 * 5, wide * .026, .36 * high - k % 3 * 5, ['#5a4632', '#3d4a45', '#6a5a3c'][(k + r + i) % 3]); }
        box(l + wide * .45, at(1.72), wide * .5, 9, '#3a2a1e');
        if (lit) { box(l + wide * .72, at(2.1), 5, .38 * high, '#6d5a34'); box(l + wide * .72 - 13, at(2.24), 31, 24, '#ffe9b4'); box(l + wide * .5, at(1.79), 34, 8, '#d9d2bd'); }
    });
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(190,220,206,.05)'; c.beginPath(); c.moveTo(i * 190 - 60, at(1.1)); c.lineTo(i * 190 + 50, at(4)); c.lineTo(i * 190 + 96, at(4)); c.lineTo(i * 190 - 10, at(1.1)); c.fill(); }
    for (let i = 0; i <= 14; i++) box(i * s / 14 - 2.5, at(4.02), 5, 2.92 * high, '#333a3a');
    box(0, at(4.08), s, 12, '#333a3a'); box(0, at(1.16), s, 12, '#333a3a');
    box(0, at(1.1), s, 1.1 * high, '#5e6d66');
    for (let i = 0; i < 15; i++) box(i * s / 14 - 1, at(1), 2, .9 * high, '#46544e');
    box(0, at(.12), s, .12 * high, '#2b3231');
});

// ─── The red board and the clock ───────────────────────────────────────────

function useCanvas(wide: number, high: number) {
    return useMemo(() => {
        const canvas = document.createElement('canvas'); canvas.width = wide; canvas.height = high;
        return { canvas, c: canvas.getContext('2d')! };
    }, [wide, high]);
}

/** The word that lit up in red over the hall: ПУСК, launch. One lamp more for each missile. */
function LaunchBoard({ count }: { count: number }) {
    const { canvas, c } = useCanvas(1024, 256), map = useRef<CanvasTexture>(null), face = useRef<MeshBasicMaterial>(null);
    useEffect(() => {
        c.fillStyle = count ? '#1c0503' : '#141615'; c.fillRect(0, 0, 1024, 256);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 176px "Arial Black", Arial, sans-serif';
        c.shadowColor = '#ff2a12'; c.shadowBlur = count ? 34 : 0; c.fillStyle = count ? '#ff4326' : '#2a201d';
        for (let i = 0; i < (count ? 2 : 1); i++) c.fillText('П У С К', 512, 116);
        for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(362 + i * 75, 224, 15, 0, 7); c.shadowBlur = i < count ? 26 : 0; c.fillStyle = i < count ? '#ffb08c' : '#2f211d'; c.fill(); }
        c.shadowBlur = 0;
        if (map.current) map.current.needsUpdate = true;
    }, [c, count]);
    useFrame(({ clock }) => { face.current?.color.setScalar(count ? 1.25 + .55 * Math.sin(clock.elapsedTime * 7) * (count > 1 ? 1 : .5) : 1); });
    return <group position={[0, 5.42, BACK + .62]} rotation-x={.12}>
        <mesh castShadow><boxGeometry args={[4.6, 1.16, .3]} /><meshStandardMaterial color="#23282a" roughness={.6} userData-grain="none" /></mesh>
        <mesh position-z={.155}><planeGeometry args={[4.4, 1.02]} /><meshBasicMaterial ref={face} toneMapped={false}><canvasTexture ref={map} attach="map" args={[canvas]} /></meshBasicMaterial></mesh>
        {[-1.9, 1.9].map(x => <mesh key={x} position={[x, .78, 0]}><boxGeometry args={[.04, .5, .04]} /><meshStandardMaterial color="#333a3a" /></mesh>)}
    </group>;
}

/** Minutes left until the first warhead would arrive. It runs fast at first and never quite reaches the end. */
function FlightClock({ count }: { count: number }) {
    const { canvas, c } = useCanvas(512, 224), map = useRef<CanvasTexture>(null), from = useRef(-1), shown = useRef('');
    useFrame(({ clock }) => {
        if (!count) from.current = -1; else if (from.current < 0) from.current = clock.elapsedTime;
        const left = 11.5 * 60 + 15.9 * 60 * Math.exp(-(clock.elapsedTime - from.current) / 110);
        const text = count ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}` : '--:--';
        if (text === shown.current) return;
        shown.current = text;
        c.fillStyle = '#0d1110'; c.fillRect(0, 0, 512, 224); c.textAlign = 'center';
        c.fillStyle = '#d9d6c4'; c.font = 'bold 38px Arial, sans-serif'; c.fillText('ПОДЛЁТНОЕ ВРЕМЯ', 256, 48);
        c.font = 'bold 142px "Courier New", monospace'; c.fillStyle = count ? '#ff5a34' : '#4c2a20'; c.shadowColor = '#ff3a14'; c.shadowBlur = count ? 22 : 0; c.fillText(text, 256, 178); c.shadowBlur = 0;
        if (map.current) map.current.needsUpdate = true;
    });
    return <mesh position={[7.9, 3.75, BACK + .2]}><planeGeometry args={[2.9, 1.27]} /><meshBasicMaterial toneMapped={false}><canvasTexture ref={map} attach="map" args={[canvas]} /></meshBasicMaterial></mesh>;
}

// ─── Light and air ─────────────────────────────────────────────────────────

const buildTubesOfLight = () => join([-.19, 0, .19].map(z => piece(new BoxGeometry(1.2, .03, .045), '#eef6f0', [0, -.03, z])));

function Beacons({ count }: { count: number }) {
    const lights = useRef<(PointLight | null)[]>([]), beams = useRef<(Mesh | null)[]>([]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime * 3.6;
        lights.current.forEach((l, i) => { if (l) l.intensity = count ? (90 + count * 62) * (.32 + .68 * Math.max(0, Math.sin(t + i * 1.7)) ** 2) : 0; });
        beams.current.forEach((m, i) => { if (m) { m.visible = count > 0; m.rotation.y = t + i * 1.7; } });
    });
    return <>
        <Many build={buildBeacon} spots={BEACONS} roughness={.4} metalness={.3} />
        {BEACONS.map(({ at }, i) => <group key={i} position={at}>
            <pointLight ref={l => { lights.current[i] = l; }} position={[at[0] > 0 ? -.9 : .9, 0, at[2] < 0 ? 1 : 0]} color="#ff2f14" distance={52} decay={1.5} intensity={0} />
            <mesh ref={m => { beams.current[i] = m; }} position-y={.15}><boxGeometry args={[.5, .09, .03]} /><meshBasicMaterial color="#ff7a55" toneMapped={false} /></mesh>
        </group>)}
    </>;
}

/** Cigarette smoke that hangs under the lamps. */
function Smoke() {
    const wisps = useRef<Group>(null);
    useFrame(({ clock }) => wisps.current?.children.forEach((s, i) => {
        const t = clock.elapsedTime * .05 + i * 1.9;
        s.position.set(Math.sin(t) * 2 + (i % 4 - 1.5) * 5, 3.1 + Math.sin(t * 1.4 + i) * .5 + i % 3 * .55, Math.cos(t * .8 + i) * 1.6 + (Math.floor(i / 4) - 1) * 5);
        (s as Sprite).material.opacity = .05 + .025 * Math.sin(t * 2.3);
    }));
    return <group ref={wisps}>{Array.from({ length: 12 }, (_, i) => <sprite key={i} scale={[7.5, 1.9, 1]}><spriteMaterial map={softSprite()} color="#cfd3cc" transparent depthWrite={false} opacity={.05} /></sprite>)}</group>;
}

function Reels() {
    const mesh = useRef<InstancedMesh>(null), [shape] = useState(buildReel), o = useMemo(() => new Object3D(), []);
    useFrame(({ clock }) => {
        REELS.forEach(([z, y, pace], i) => {
            // the tape runs in fits and starts
            const t = clock.elapsedTime + i * .7, turn = pace * (t + .8 * Math.sin(t * 1.3) + .4 * Math.sin(t * 3.1));
            o.position.set(-9.5, y, z); o.rotation.set(0, Math.PI / 2, turn, 'YXZ'); o.updateMatrix(); mesh.current?.setMatrixAt(i, o.matrix);
        });
        if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
    });
    return <instancedMesh ref={mesh} args={[shape, undefined, REELS.length]} frustumCulled={false}><meshStandardMaterial vertexColors roughness={.35} metalness={.5} userData-grain="none" /></instancedMesh>;
}

// ─── People ────────────────────────────────────────────────────────────────

const KINDS = ['soviet-officer', 'soviet-officer-2', 'soviet-signals', 'soviet-officer-2', 'soviet-officer', 'soviet-officer-2'];
/** As the launches come in, one after another leaves his chair and turns to the man who must decide. */
const RISE = [99, 5, 99, 4, 99, 3, 4, 99, 3, 99, 5, 99, 99, 4, 3, 5, 99, 99];

function crew(count: number, war: boolean): Member[] {
    const out = POSTS.map(({ x, z }, i): Member => {
        const up = !war && count >= RISE[i], phase = i * 1.37 % 9;
        return up ? { kind: KINDS[i % 6], position: [x + (x > 0 ? -.25 : .25), 0, z + .62], facing: Math.atan2(-x, 4 - z), clip: (['wait', 'look', 'listen'] as ClipName[])[i % 3], phase }
            : { kind: KINDS[i % 6], position: [x, 0, z], facing: Math.PI, clip: 'desk', phase };
    });
    out.push(
        { kind: 'soviet-officer-2', position: [8.35, 0, -4.1], facing: Math.PI / 2, clip: 'desk', phase: 2 }, { kind: 'soviet-officer', position: [8.35, 0, -2.7], facing: Math.PI / 2, clip: 'desk', phase: 5 },
        { kind: 'soviet-signals', position: [-8.35, 0, 1.1], facing: -Math.PI / 2, clip: 'desk', phase: 3 }, { kind: 'soviet-signals', position: [-8.35, 0, 2.2], facing: -Math.PI / 2, clip: 'desk', phase: 7 },
        // the four who bring the signs
        { kind: 'soviet-officer-2', position: [1.3, 0, -.75], facing: -.35, clip: 'talk', phase: 1 }, { kind: 'soviet-officer', position: [7.35, 0, -1.55], facing: -1.1, clip: 'listen', phase: 4 },
        { kind: 'soviet-officer', position: [-4.4, 0, -7.75], facing: .5, clip: 'talk2', phase: 6 }, { kind: 'soviet-officer-2', position: [-7.2, 0, 3.3], facing: 1.5, clip: count > 2 ? 'argue' : 'talk', phase: 2.5 },
    );
    return out;
}

export function Bunker() {
    const { count, war, id } = useAlarm();
    const items = useMemo(shell, []), glass = useMemo(rear, []);
    const people = useMemo(() => crew(count, war), [count, war]);
    const logged = useDone('log-kept');
    const floor = useMemo(() => { const { map, bump, span } = tarmac('#5f6a63'), m = map.clone(), n = bump.clone(); for (const t of [m, n]) t.repeat.set(21 * M / span, 19 * M / span); return { m, n }; }, []);
    useEffect(() => () => { floor.m.dispose(); floor.n.dispose(); }, [floor]);
    const tubes = useMemo(() => [...TUBES, ...EYES], []);
    const day = 1 - count * .165;
    const outside = id === 'petrov-intro';
    return <group>
        <group scale={M}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .004, 0]} receiveShadow><planeGeometry args={[WIDE * 2, 19]} /><meshStandardMaterial map={floor.m} color="#aebbb0" roughness={.34} metalness={.08} userData-grain="none" /></mesh>
            <InstancedBoxes items={items} shadow clean />
            {/* seen from inside only, so that the camera may stand behind it */}
            <mesh position={[0, HIGH / 2, REAR + .3]} rotation-y={Math.PI}><planeGeometry args={[WIDE * 2, HIGH]} /><meshStandardMaterial map={GALLERY} emissiveMap={GALLERY} emissive={count ? '#ffc2b0' : '#ffffff'} emissiveIntensity={count ? .26 : .34} roughness={.5} metalness={.05} userData-grain="none" /></mesh>
            {outside && <InstancedBoxes items={glass} shadow clean />}
            <WallMap at={[0, 3.18, BACK + .19]} wide={10.9} high={3.95} count={count} war={war} />
            <mesh position={[-7.9, 3, BACK + .2]}><planeGeometry args={[3.2, 3.2]} /><meshStandardMaterial map={BOARDS} emissiveMap={BOARDS} emissive="#ffffff" emissiveIntensity={.35} roughness={.8} userData-grain="none" /></mesh>
            <LaunchBoard count={count} /><FlightClock count={count} />
            <Many build={buildConsole} spots={CONSOLES} roughness={.55} metalness={.15} grain="none" />
            <Tubes list={tubes} alarm={count} />
            <GlowBoxes items={LAMPS} boost={count ? .95 : .8} />
            <Many build={buildTelephone} spots={PHONES} roughness={.35} metalness={.05} grain="none" />
            <Chairs style="leather" cloth="#3c3a34" frame="#4a4136" scale={1} places={SEATS} />
            <Many build={buildTapeStore} spots={STORES} roughness={.5} metalness={.25} grain="none" /><Reels />
            <Many build={buildRack} spots={RACKS} roughness={.5} metalness={.4} />
            <Model build={buildHood} position={[8.35, 0, -3.4]} rotation={[0, Math.PI / 2, 0]} roughness={.6} metalness={.15} grain="none" />
            <Model build={buildExchange} position={[-8.35, 0, 1.65]} rotation={[0, -Math.PI / 2, 0]} roughness={.6} metalness={.05} grain="none" />
            <Model build={buildHatch} position={[-10.2, 0, 6.3]} rotation={[0, Math.PI / 2, 0]} roughness={.5} metalness={.3} />
            <Many build={buildTray} spots={TRAYS} roughness={.6} metalness={.1} grain="none" />
            <Many build={buildTubesOfLight} spots={TRAYS} glow={count ? Math.max(.12, day * .9) : 1.15} shadow={false} />
            <Beacons count={count} /><Smoke />
            {/* the commander's post, looking down the hall */}
            <Table at={[0, 0, 3.7]} long={3} deep={1} high={.76} legs="drawers" wood="#6a4a33" inset="#35503f" scale={1} />
            <Model build={buildIntercom} position={[-.12, .775, 3.6]} rotation={[0, 0, 0]} roughness={.5} metalness={.1} grain="none" />
            <Model build={buildPapers} position={[.52, .775, 3.82]} roughness={.9} metalness={0} grain="none" />
            <Model build={buildTea} position={[1.05, .775, 3.66]} roughness={.3} metalness={.3} grain="none" />
            <Model build={buildLogBook} position={[-3.1, 0, 4.7]} rotation={[0, -.5, 0]} roughness={.7} metalness={0} grain="none" />
            {logged && <mesh position={[-3.02, 1.035, 4.73]} rotation={[-1.33, -.5, 0, 'YXZ']}><planeGeometry args={[.17, .1]} /><meshBasicMaterial map={softSprite()} color="#30405c" transparent opacity={.5} /></mesh>}
            {/* the chief's desk: his chair is empty at night */}
            <Table at={[6.3, 0, 5.8]} long={2.2} deep={1} high={.76} legs="drawers" wood="#5a3a28" inset="#33493c" scale={1} turn={Math.PI} />
            <Chairs style="leather" cloth="#4a2b20" frame="#2c1d15" scale={1.08} places={CHIEF} />
            <Model build={buildShadeLamp} position={[7.05, .775, 5.6]} roughness={.7} metalness={0} grain="none" />
            <Model build={buildFiles} position={[5.65, .775, 5.7]} rotation={[0, .3, 0]} roughness={.9} metalness={0} grain="none" />
            <Model build={buildCarafe} position={[6.2, .775, 5.5]} roughness={.2} metalness={.1} grain="none" />
            <Crowd members={people} />
        </group>
        <Sign text="СЕРПУХОВ-15" at={[-7.9 * M, 1.22 * M, (BACK + .47) * M]} width={2.6 * M} height={.34 * M} color="#e8dfc4" lit={false} />
        <pointLight position={[0, 24, 14]} intensity={620 * day} distance={78} decay={1.5} color="#e9f4ea" />
        {[-1, 1].map(s => <pointLight key={s} position={[s * 25, 21, -8]} intensity={430 * day} distance={60} decay={1.6} color="#dcefe4" />)}
        <pointLight position={[0, 15, -33]} intensity={count ? 210 : 130} distance={38} decay={1.6} color={count ? '#ff6a48' : '#58d8b4'} />
        <pointLight position={[2.4, 11, 12]} intensity={70} distance={22} decay={1.7} color="#ffe2b4" />
        <pointLight position={[31.6, 5, 24.6]} intensity={46} distance={17} decay={1.7} color="#ffcf8e" />
        <hemisphereLight args={count ? ['#9fb3a8', '#4a2f2a', .62 - count * .045] : ['#d3e2d8', '#4b534d', .75]} />
    </group>;
}
const CHIEF: Place[] = [{ at: [6.3, 0, 6.75], turn: Math.PI }];
