/* The emergency ward of Wuhan Central Hospital, 30 December 2019: six beds behind glass, and an afternoon of coughing in front of it. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace, type Group } from 'three';
import { Extra } from '../../people/Figures';
import { mulberry32 } from '../parts';
import type { Placement } from '../greatwar/scenery';
import { GlowBoxes, Sign } from '../helix';
import { Many, type Spot } from '../helix/Many';
import { Model } from '../Model';
import { b, InstancedBoxes, RoomShell } from '../modern/kit';
import { buildChair, buildCurtain, buildDoctorDesk, buildOxygen, buildStation, buildStreetWall, buildWardDoors, PANE } from './clinic';
import { Screen } from './IntensiveCare';
import { buildBed, buildBlanket, buildDrip, buildGownTrolley, buildHeadwall, buildMask, buildPillow, buildSeats } from './ward';

/** Scene units in a metre: the size of the cast on this ward. */
const M = 3.72;
const BAYS = [-23, -17, -11, -5, 1, 7].map(x => x / M), DEEP = -4.5, GLASS = -5 / M, HEAD = DEEP + 1.2, HIGH = 4.72;
/** The wall towards the street, behind whoever looks at the beds. */
const FRONT = 8.5, WIDE = 56 / M, front = () => buildStreetWall(WIDE + .1, 4.9);
const cotton = { roughness: .92, metalness: 0, grain: 'none' } as const, smooth = { roughness: .4, metalness: .1, grain: 'none' } as const;
const SICK = ['modern-man-8', 'modern-woman-4', 'modern-man-5', 'seoul-mother', 'seoul-elder', 'seoul-man'];
/** The blanket lies a little high, clear of sleeves and pockets. */
const COVER: [number, number, number] = [1.05, 1.045, 1];
const beds: Spot[] = BAYS.map(x => ({ at: [x, 0, HEAD] })), pillows: Spot[] = BAYS.map(x => ({ at: [x, .92, HEAD - .84] })), drips: Spot[] = BAYS.map((x, i) => ({ at: [x + .68, 0, HEAD - .55], turn: i })), masks: Spot[] = BAYS.map(x => ({ at: [x, 1.07, HEAD - .74] }));
const rails: Spot[] = BAYS.slice(0, 5).map((x, i) => ({ at: [(x + BAYS[i + 1]) / 2 + .1, 0, HEAD - .2] }));
const covers: Spot[] = BAYS.map(x => ({ at: [x, 0, HEAD], size: COVER }));
const heads: Spot[] = [-20, -5.5, 4].map(x => ({ at: [x / M, 0, DEEP + .06] }));
const pillow = () => buildPillow(), curtain = () => buildCurtain(1.7, 1.86, 1.1), drawn = () => buildCurtain(.9, 1.86, 2), seats = () => buildSeats(4), seat = () => buildChair();
const SEATS: [number, number, number][] = [[-6.9, 3.5, Math.PI / 2], [6.95, 3.9, -Math.PI / 2]];

/** One film: ribs, spine, heart, and the white cloud that should not be there. */
function film(seed: number) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 640;
    const c = canvas.getContext('2d')!, random = mulberry32(seed);
    const blob = (x: number, y: number, rx: number, ry: number, tone: string, a: number) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${tone},${a})`); g.addColorStop(.6, `rgba(${tone},${a * .6})`); g.addColorStop(1, `rgba(${tone},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
    c.fillStyle = '#0a1218'; c.fillRect(0, 0, 512, 640);
    blob(256, 360, 300, 400, '176,206,220', .8); blob(256, 90, 80, 180, '190,216,228', .6);
    for (const s of [-1, 1]) {
        c.save(); c.translate(256 + s * 104, 330); c.fillStyle = 'rgba(8,16,24,.86)'; c.filter = 'blur(9px)'; c.beginPath();
        c.moveTo(-s * 44, -186); c.bezierCurveTo(s * 40, -230, s * 96, -80, s * 96, 90); c.bezierCurveTo(s * 98, 190, s * 40, 160, -s * 46, 176); c.bezierCurveTo(-s * 60, 60, -s * 58, -80, -s * 44, -186); c.fill(); c.restore();
        c.lineWidth = 11; for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(200,224,234,${.2 + i % 2 * .05})`; c.beginPath(); c.moveTo(256 + s * 22, 150 + i * 40); c.bezierCurveTo(256 + s * 110, 110 + i * 40, 256 + s * 200, 150 + i * 42, 256 + s * 206, 226 + i * 42); c.stroke(); }
        c.strokeStyle = 'rgba(214,232,240,.55)'; c.lineWidth = 15; c.beginPath(); c.moveTo(256 + s * 16, 142); c.quadraticCurveTo(256 + s * 110, 96, 256 + s * 200, 120); c.stroke();
    }
    for (let i = 0; i < 15; i++) { c.fillStyle = 'rgba(214,232,240,.3)'; c.fillRect(238, 70 + i * 36, 36, 26); }
    blob(286, 400, 104, 130, '214,232,240', .85);
    for (let i = 0; i < 26; i++) { const s = random() > .5 ? 1 : -1; blob(256 + s * (90 + random() * 80), 300 + random() * 190, 26 + random() * 46, 22 + random() * 40, '222,236,242', .3 + random() * .2); }
    c.fillStyle = '#dbe9f0'; c.font = '600 26px sans-serif'; c.fillText(seed % 2 ? 'L' : 'R', 452, 52); c.font = '17px monospace'; c.fillText(`2019-12-${27 + seed % 3}`, 24, 610);
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; return map;
}
/** The laboratory's page, with one line ringed in red. */
function page() {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 720;
    const c = canvas.getContext('2d')!, random = mulberry32(8);
    c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, 512, 720); c.fillStyle = '#2a3238'; c.font = '700 30px sans-serif'; c.fillText('检验报告', 40, 62); c.font = '17px sans-serif'; c.fillText('2019-12-30', 372, 60); c.fillRect(40, 82, 432, 3);
    for (let i = 0; i < 15; i++) { const y = 122 + i * 34; if (i === 7) continue; c.fillStyle = '#7a8388'; c.fillRect(40, y, 110 + random() * 60, 9); c.fillStyle = '#a4abae'; c.fillRect(250, y, 40 + random() * 60, 9); c.fillRect(380, y, 40 + random() * 50, 9); }
    c.fillStyle = '#16191b'; c.font = '700 27px sans-serif'; c.fillText('SARS coronavirus', 48, 372); c.fillText('+++', 396, 372);
    c.strokeStyle = '#d02a1e'; c.lineWidth = 7; c.beginPath(); c.ellipse(170, 362, 152, 36, -.03, .3, 6.9); c.stroke();
    c.strokeStyle = '#33507a'; c.lineWidth = 3; c.beginPath(); c.moveTo(330, 668); c.bezierCurveTo(350, 620, 370, 700, 392, 650); c.bezierCurveTo(410, 630, 420, 690, 456, 654); c.stroke();
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; return map;
}
/** The class of old friends, talking on the screen of the nurses' station. */
function chat() {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 312;
    const c = canvas.getContext('2d')!; c.fillStyle = '#e9ecec'; c.fillRect(0, 0, 512, 312); c.fillStyle = '#2e6f6c'; c.fillRect(0, 0, 512, 40); c.fillStyle = '#d2d9d8'; c.fillRect(0, 40, 128, 272);
    for (let i = 0; i < 5; i++) { c.fillStyle = ['#c98a5a', '#4f86a8', '#8a6ab0', '#5a9a6a', '#b85a5a'][i]; c.beginPath(); c.arc(26, 68 + i * 50, 15, 0, 7); c.fill(); c.fillStyle = '#8b9695'; c.fillRect(50, 60 + i * 50, 62, 6); c.fillRect(50, 72 + i * 50, 42, 5); }
    ([[146, 56, 210, 40, 0], [146, 106, 260, 60, 0], [290, 178, 206, 34, 1], [146, 224, 178, 34, 0], [250, 268, 246, 32, 1]] as const).forEach(([x, y, w, h, own]) => { c.fillStyle = own ? '#9fd88a' : '#ffffff'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill(); c.fillStyle = '#5b6766'; for (let k = 0; k * 14 + 12 < h; k++) c.fillRect(x + 12, y + 12 + k * 14, (w - 24) * (k % 2 ? .62 : .92), 5); });
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; return map;
}

/** Hankou on a December afternoon: low sun in the haze, and towers fading away in it. */
function hankou() {
    const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 256;
    const c = canvas.getContext('2d')!, random = mulberry32(31), sky = c.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, '#c3ccd6'); sky.addColorStop(.55, '#e2dccf'); sky.addColorStop(1, '#ecd2a9'); c.fillStyle = sky; c.fillRect(0, 0, 1024, 256);
    for (const [near, tone, glass] of [[0, '#c2c2c0', .1], [1, '#a5a7a8', .2], [2, '#858a8e', .34]] as const) for (let x = -20; x < 1024;) {
        const w = 34 + random() * 46 + near * 14, h = 70 + random() * 90 - near * 12;
        c.fillStyle = tone; c.fillRect(x, 256 - h, w, h);
        for (let u = x + 5; u < x + w - 6; u += 8 + near * 2) for (let v = 262 - h; v < 250; v += 9 + near * 2) { c.fillStyle = random() < .12 ? `rgba(255,240,206,${glass * 1.8})` : `rgba(58,68,80,${glass * (.5 + random() * .5)})`; c.fillRect(u, v, 3 + near, 4 + near); }
        c.fillStyle = `rgba(255,232,196,${glass})`; c.fillRect(x, 256 - h, 4 + near, h);
        x += w + random() * 22 - near * 4;
    }
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 4; return map;
}

function Print({ map, at, turn = [0, 0, 0], size, glow = 1 }: { map: CanvasTexture; at: [number, number, number]; turn?: [number, number, number]; size: [number, number]; glow?: number }) {
    return <mesh position={at} rotation={turn}><planeGeometry args={size} /><meshBasicMaterial map={map} color={[glow, glow, glow]} toneMapped={false} /></mesh>;
}

/** Six patients under thin blankets, all breathing too fast. */
function Patients() {
    const all = useRef<Group>(null);
    useFrame(({ clock }) => { if (all.current) all.current.scale.y = 1 + Math.sin(clock.elapsedTime * 2.3) * .014; });
    return <>
        <Many build={buildBed} spots={beds} {...smooth} />
        <Many build={pillow} spots={pillows} {...cotton} />
        <Many build={buildDrip} spots={drips} {...smooth} />
        <Many build={buildMask} spots={masks} {...smooth} />
        <Many build={curtain} spots={rails} {...cotton} both />
        <Many build={buildHeadwall} spots={heads} {...smooth} />
        <group ref={all}><Many build={buildBlanket} spots={covers} both {...cotton} /></group>
        {BAYS.map((x, i) => <group key={x} position={[x, .73, HEAD + .84]} rotation-x={-1.42}><Extra kind={SICK[i]} at={[0, 0, 0]} facing={0} clip="breathe" tint="#a9c9cf" /></group>)}
        {BAYS.map(x => <Screen key={x} at={[x - .1, 2.05, DEEP + .2]} turn={[.12, 0, 0]} w={.62} h={.38} />)}
    </>;
}

/** The posts, panels and lights that make the glass wall. */
function wall() {
    const out: Placement[] = [], frame = '#7f9296', white = '#e6ecea', from = -26.6 / M, to = 2.6, long = to - from, mid = (from + to) / 2;
    out.push(b(mid, .36, GLASS, long, .72, .12, white), b(mid, .74, GLASS, long, .05, .2, '#4a8f8c'), b(mid, 3.62, GLASS, long, 1.5, .14, white), b(mid, 2.86, GLASS, long, .06, .18, '#4a8f8c'), b(mid, .06, GLASS + .07, long, .12, .02, '#59676b'));
    for (let i = 0; i <= 12; i++) out.push(b(from + i / 12 * long, 1.8, GLASS, .055, 2.14, .1, frame));
    out.push(b(5.93, HIGH / 2, GLASS, 3.16, HIGH, .16, white), b(3.48, 3.58, GLASS, 1.76, 2.3, .16, white));
    // hand rail and bumper along the solid wall
    out.push(b(5.95, .98, GLASS + .11, 3.0, .12, .04, OAK_RAIL), b(5.95, .3, GLASS + .095, 3.1, .2, .03, '#cbd6d4'));
    return out;
}
const OAK_RAIL = '#b9966a';

export function WuhanHospital({ visiting = false }: { visiting?: boolean }) {
    const structure = useMemo(wall, []);
    const [films, report, words, town] = useMemo(() => [[film(3), film(4)], page(), chat(), hankou()] as const, []);
    useEffect(() => () => { films.forEach(f => f.dispose()); report.dispose(); words.dispose(); town.dispose(); }, [films, report, words, town]);
    const ceiling = useMemo(() => {
        const grid: Placement[] = []; for (let x = -7; x <= 7; x += 1.2) grid.push(b(x, HIGH - .02, 2, .025, .03, 13, '#aab6b5')); for (let z = -4; z <= 8.2; z += 1.2) grid.push(b(0, HIGH - .02, z, 15, .03, .025, '#aab6b5'));
        for (const x of [-5.2, -1.6, 2, 5.6]) grid.push(b(x + 1.2, HIGH - .05, 3.8, .7, .05, .7, '#c3cdcb'));
        return grid;
    }, []);
    const lamps = useMemo(() => [
        ...[-5.8, -2.2, 1.4, 5].flatMap(x => [b(x, HIGH - .04, .8, 1.1, .03, 1.1, '#f6fbff'), b(x, HIGH - .04, 4.4, 1.1, .03, 1.1, '#f6fbff'), b(x, HIGH - .04, 7.4, 1.1, .03, .5, '#f6fbff')]), ...[-5, -1.4, 2.2].map(x => b(x, HIGH - .04, -2.8, 1.1, .03, .5, '#eaf6ff')),
        b(3.48, 3.02, GLASS + .12, .5, .1, .06, '#ff5a4a'),
        // the light box behind the films
        b(5.35, 2.05, GLASS + .1, 1.9, 1.3, .03, '#e8f6ff'),
    ], []);
    const props = useMemo(() => [
        b(5.35, 2.05, GLASS + .075, 2.02, 1.42, .05, '#3b464b'), b(5.35, 1.36, GLASS + .14, 2.02, .05, .08, '#8d999e'), b(6.72, 2.03, GLASS + .1, .62, .84, .03, '#8a6a45'),
        // guide lines let into the floor
        b(.55, .003, 2.8, .1, .006, 8, '#c8554a'), b(-3, .003, .35, 7.1, .006, .1, '#4f9a8f'), b(4.1, .003, .35, 7.1, .006, .1, '#4f9a8f'),
    ], []);
    return <group>
        <RoomShell width={56} depth={34} height={18} floor="#8ea3a5" wall="#c3d0ce" ceiling="#dfe6e4" trim="#5f8f8c" />
        <group scale={M} position-y={.2}>
            <mesh rotation-x={-Math.PI / 2} position={[0, .004, 2]} receiveShadow><planeGeometry args={[15, 13.2]} /><meshStandardMaterial color="#93aaab" roughness={.22} metalness={.05} userData-grain="none" /></mesh>
            <InstancedBoxes items={structure} shadow clean />
            <InstancedBoxes items={ceiling} clean />
            <InstancedBoxes items={props} clean />
            <GlowBoxes items={lamps} boost={1.05} />
            <mesh position={[-2.27, 1.8, GLASS]}><planeGeometry args={[9.74, 2.06]} /><meshStandardMaterial color="#d3ebf0" transparent opacity={.13} roughness={.04} metalness={.3} depthWrite={false} userData-grain="none" /></mesh>
            <Patients />
            <Model build={buildWardDoors} position={[3.98 - .5, .01, GLASS + .02]} {...smooth} />
            {/* windows and the way out to the street */}
            <Model build={front} position={[0, 0, FRONT]} roughness={.8} metalness={0} grain="none" />
            <Model build={buildWardDoors} position={[.55, .01, FRONT + .02]} rotation={[0, Math.PI, 0]} {...smooth} />
            <mesh position={[0, PANE[2] + PANE[1] / 2, FRONT + .15]} rotation-y={Math.PI}><planeGeometry args={[WIDE, PANE[1] + .2]} /><meshBasicMaterial map={town} color="#e4e4e2" /></mesh>
            {/* the nurses' station */}
            <Model build={buildStation} position={[-5.1, 0, 1.5]} {...smooth} />
            {[-.78, .12].map((x, i) => i ? <Screen key={x} at={[-5.1 + x, 1.05, 1.42]} turn={[-.08, 0, 0]} w={.5} h={.29} /> : <Print key={x} map={words} at={[-5.1 + x, 1.05, 1.42]} turn={[-.08, 0, 0]} size={[.5, .29]} />)}
            <Model build={seat} position={[-5.6, 0, .8]} rotation={[0, .3, 0]} {...smooth} />
            <Extra kind="wuhan-nurse" at={[-4.7, 0, .72]} facing={.3} clip="think" />
            {/* Dr Lin's desk */}
            <Model build={buildDoctorDesk} position={[5.8, 0, 1.35]} {...smooth} />
            <Screen at={[5.8 + .218, 1.05, 1.35 - .36]} turn={[0, -Math.PI / 2, 0]} w={.54} h={.31} />
            <Model build={seat} position={[4.85, 0, 1.2]} rotation={[0, 1.75, 0]} {...smooth} />
            {/* scans and the report */}
            <Print map={films[0]} at={[4.9, 2.06, GLASS + .125]} size={[.88, 1.14]} glow={1.25} />
            <Print map={films[1]} at={[5.82, 2.06, GLASS + .125]} size={[.88, 1.14]} glow={1.25} />
            <Print map={report} at={[6.72, 2.03, GLASS + .125]} size={[.5, .72]} glow={.92} />
            {/* the seventh patient lies in the corridor, for want of a bay */}
            {!visiting && <group position={[-1.7, 0, 2.2]} rotation-y={1.2}>
                <Model build={buildBed} {...smooth} /><Model build={pillow} position={[0, .92, -.84]} {...cotton} /><Model build={buildBlanket} scale={COVER} both {...cotton} /><Model build={buildMask} position={[0, 1.07, -.74]} {...smooth} />
                <group position={[0, .73, .84]} rotation-x={-1.42}><Extra kind="seoul-woman" at={[0, 0, 0]} facing={0} clip="breathe" tint="#c9b6a8" /></group>
                <Model build={buildDrip} position={[-.7, 0, -.6]} {...smooth} />
            </group>}
            <Model build={buildOxygen} position={[-3.1, 0, .5]} rotation={[0, .5, 0]} {...smooth} />
            <Model build={buildOxygen} position={[2.2, 0, -.9]} rotation={[0, -.4, 0]} {...smooth} />
            <Model build={buildGownTrolley} position={[.2, 0, -.95]} {...smooth} />
            <Model build={drawn} position={[BAYS[5] + .95, 0, HEAD + .5]} both {...cotton} />
            {SEATS.map(([x, z, turn]) => <Model key={x} build={seats} position={[x, 0, z]} rotation={[0, turn, 0]} {...smooth} />)}
            {/* staff behind the glass and people waiting along the walls */}
            <Extra kind="wuhan-doctor" at={[BAYS[1] + .78, 0, HEAD + .55]} facing={-2.6} clip="listen" />
            <Extra kind="wuhan-nurse" at={[BAYS[3] + .8, 0, HEAD + .2]} facing={-1.9} clip="think" tint="#8fc7c2" />
            <Extra kind="wuhan-doctor" at={[BAYS[4] + .85, 0, HEAD + 1.0]} facing={2.9} clip="idle" tint="#7fb0d0" />
            {!visiting && <>
                <Extra kind="wuhan-doctor-woman" at={[-.6, 0, 1.5]} facing={-1.5} clip="listen" />
                <Extra kind="wuhan-doctor" at={[-2.9, 0, 3.1]} facing={1.5} clip="think" tint="#7fb0ad" />
                <Extra kind="wuhan-man" at={[-6.86, 0, 2.66]} facing={Math.PI / 2} clip="sit" tint="#4a5262" />
                <Extra kind="wuhan-woman" at={[-6.86, 0, 3.22]} facing={Math.PI / 2 - .3} clip="sit" tint="#7a4a44" />
                <Extra kind="modern-man-5" at={[-6.86, 0, 4.34]} facing={Math.PI / 2} clip="sit" tint="#5a6a5a" />
                <Extra kind="wuhan-woman-2" at={[6.9, 0, 3.62]} facing={-Math.PI / 2} clip="sit" tint="#6a5a7a" />
                <Extra kind="modern-man-8" at={[6.9, 0, 4.74]} facing={-Math.PI / 2} clip="sit" tint="#4a5a5a" />
            </>}
        </group>
        {BAYS.map((x, i) => <Sign key={x} lit={false} text={`A · 0${i + 1}`} at={[x * M, 2.86 * M + .2, (GLASS + .12) * M]} width={2.3} height={.62} color="#e4f6e8" background="#244c58" />)}
        <Sign lit={false} text="EMERGENCY · 急诊" at={[-7, 13.9, -4.62]} width={13} height={1.7} color="#b5332a" />
        <Sign text="安全出口 EXIT" at={[.55 * M, 2.78 * M, (FRONT - .06) * M]} rotation={[0, Math.PI, 0]} width={4.2} height={1} color="#e9fff0" background="#1f8a4c" />
        <Sign lit={false} text="ISOLATION" at={[3.48 * M, 2.7 * M + .2, -4.52]} width={4.4} height={.86} color="#b5332a" />
        <pointLight position={[0, 15, 6]} intensity={48} distance={70} decay={1.4} color="#fff3e2" />
        <pointLight position={[-8, 12.6, -10.6]} intensity={74} distance={36} decay={1.4} color="#dff1ff" />
        <pointLight position={[21, 8, -1.6]} intensity={22} distance={14} decay={1.6} color="#dff1ff" />
        <hemisphereLight args={['#f4f8f8', '#8a9698', .34]} />
    </group>;
}
