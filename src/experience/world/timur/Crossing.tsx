/* The frozen Syr Darya in January 1405: poles over the safe ice, dark places beside it, and an army crossing in single file. In metres. */
import { useEffect, useMemo } from 'react';
import { CanvasTexture, CircleGeometry, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace, BoxGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece } from '../../battle/machines';
import { Wood, type Planted } from '../../look/Wood';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';
import { Thing } from '../../walk/DeedScene';
import { useDone, useSettled } from '../../walk/deeds';
import { Model } from '../Model';
import { Fire, mulberry32, Particles } from '../parts';
import { buildYurt } from './camp';
import { Many } from '../helix/Many';

const M = 1.8;
/** The near bank ends at z = 9 and the far one begins at z = -25. */
const NEAR = 9, FAR = -25;
/** Where the current keeps the ice thin: x, z, radius. */
const THIN: [number, number, number][] = [[-6.4, .4, 2.2], [7.2, -4.6, 2.4], [-7.4, -11, 2.7], [6.8, -15.4, 2.1], [-6, -20.6, 1.7]];

function ice() {
    const size = 1024, canvas = document.createElement('canvas'), g = canvas.getContext('2d')!, rand = mulberry32(1405);
    canvas.width = canvas.height = size;
    g.fillStyle = '#a9c2cd'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 70; i++) { const x = rand() * size, y = rand() * size, r = 40 + rand() * 170, fog = g.createRadialGradient(x, y, 0, x, y, r); fog.addColorStop(0, i % 3 ? 'rgba(226,238,243,.36)' : 'rgba(96,134,152,.32)'); fog.addColorStop(1, 'rgba(200,220,230,0)'); g.fillStyle = fog; g.fillRect(0, 0, size, size); }
    const crack = (x: number, y: number, a: number, long: number, w: number) => {
        g.beginPath(); g.moveTo(x, y);
        for (let i = 0; i < long; i++) { a += (rand() - .5) * .7; x += Math.cos(a) * 15; y += Math.sin(a) * 15; g.lineTo(x, y); if (w > 1.1 && rand() < .16) { g.stroke(); crack(x, y, a + (rand() - .5) * 2, long * .4, w * .6); g.beginPath(); g.moveTo(x, y); } }
        g.lineWidth = w; g.stroke();
    };
    for (let i = 0; i < 22; i++) { g.strokeStyle = i % 4 ? 'rgba(240,248,250,.8)' : 'rgba(58,92,110,.55)'; g.lineWidth = 2; crack(rand() * size, rand() * size, rand() * 6.3, 12 + rand() * 34, 1 + rand() * 2.2); }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace; map.wrapS = map.wrapT = RepeatWrapping; map.repeat.set(9, 3); map.anisotropy = 8;
    return map;
}

/** Two snowed-up banks that rise gently from the river. */
function buildBanks() {
    const out: BufferGeometry[] = [];
    for (const [edge, way] of [[NEAR, 1], [FAR, -1]] as const) {
        const g = new PlaneGeometry(190, 46, 95, 26).rotateX(-Math.PI / 2), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), u = p.getZ(i) + 23, wave = Math.sin(x * .16 + edge) * 1.3 * Math.min(1, Math.abs(x) / 14) + Math.sin(x * .43) * .4, inland = Math.max(0, u - 1.2);
            const flat = Math.abs(x) < 10 && way > 0 ? .05 : 1;
            p.setXYZ(i, x, -.25 + Math.min(1, u / 1.8) * .29 + (1 - Math.exp(-inland * .09)) * 1.7 * flat + Math.sin(x * .7 + u * .5) * .05 * Math.min(1, inland), edge + way * (u + wave));
        }
        if (way < 0) { const index = g.getIndex()!; for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); index.setX(i, index.getX(i + 1)); index.setX(i + 1, a); } }
        g.computeVertexNormals();
        out.push(piece(g, '#e6edf3'));
    }
    return join(out);
}

/** Snow blown over the ice, thin dark places, the poles with their rags, and floes frozen on edge. */
function buildRiver() {
    const out: BufferGeometry[] = [], rand = mulberry32(6), rags = ['#a3362e', '#c78a35', '#2f6c78'];
    for (const [x, z, r] of THIN) {
        out.push(piece(new CircleGeometry(r, 34), '#2d4a5a', [x, .012, z], [-Math.PI / 2, 0, 0], [1.15, .9, 1]), piece(new CircleGeometry(r * .62, 28), '#182f3e', [x + .1, .017, z], [-Math.PI / 2, 0, .4], [1.2, .85, 1]));
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rand() * .3; out.push(piece(new BoxGeometry(.5 + rand() * .7, .07, .34 + rand() * .3), i % 2 ? '#c9dbe4' : '#b2cbd6', [x + Math.sin(a) * r * 1.2, .05, z + Math.cos(a) * r * .95], [(rand() - .5) * .5, a, (rand() - .5) * .4])); }
    }
    for (let i = 0; i < 26; i++) { const x = (rand() - .5) * 90, z = NEAR - 1 - rand() * 32; if (Math.abs(x) < 3) continue; out.push(piece(new CircleGeometry(1, 22), '#eef3f7', [x, .022 + i * .0004, z], [-Math.PI / 2, 0, rand() * 3], [1.4 + rand() * 4, .5 + rand() * .9, 1])); }
    for (let i = 0; i < 11; i++) for (const s of [-1, 1]) {
        const x = s * (3.3 + Math.sin(i * 1.4) * .25), z = NEAR - 1.4 - i * 3.1, h = 1.7 + rand() * .4;
        out.push(piece(new CylinderGeometry(.03, .038, h, 7), '#6b4f35', [x, h / 2, z], [(rand() - .5) * .16, 0, (rand() - .5) * .16]), piece(new BoxGeometry(.4, .17, .012), rags[(i + (s > 0 ? 1 : 0)) % 3], [x + .2, h - .14, z], [0, (rand() - .5) * .9, -.12]), piece(new SphereGeometry(.17, 10, 6), '#eef3f7', [x, .03, z], [0, 0, 0], [1, .5, 1]));
    }
    for (let i = 0; i < 16; i++) { const x = (rand() < .5 ? -1 : 1) * (11 + rand() * 40), z = NEAR - 2 - rand() * 30; out.push(piece(new BoxGeometry(1 + rand() * 2.2, .16, .8 + rand()), i % 2 ? '#bcd3dd' : '#d3e3ea', [x, .2, z], [(rand() - .5) * .9, rand() * 3, (rand() - .5) * .8])); }
    return join(out);
}

/** The cairn: one stone from every man who goes over. */
function buildCairn() {
    const out: BufferGeometry[] = [], rand = mulberry32(77), tones = ['#8d8982', '#77726b', '#a29b90', '#6d6a66', '#958a7a'];
    for (let i = 0; i < 230; i++) {
        const h = rand() ** 1.6, a = rand() * 6.283, r = (1 - h) * 1.75 * Math.sqrt(rand()) + .06, s = .11 + rand() * .12;
        out.push(piece(new IcosahedronGeometry(s, 1), tones[i % 5], [Math.sin(a) * r, h * 1.75 * (1 - r * .28) + s * .5, Math.cos(a) * r], [rand() * 3, rand() * 3, rand() * 3], [1.25, .75, 1]));
    }
    // stones still lying on the bank
    for (let i = 0; i < 26; i++) { const x = 1.7 + rand() * 1.4, z = 1.9 + rand() * 1.2, s = .1 + rand() * .1; out.push(piece(new IcosahedronGeometry(s, 1), tones[i % 5], [x, s * .5, z], [rand() * 3, rand() * 3, 0], [1.25, .75, 1])); }
    return join(out);
}

function buildCart() {
    const wood = '#6b4a2e', out: BufferGeometry[] = [piece(new BoxGeometry(1.5, .1, 2.5), wood, [0, .92, 0])];
    for (const s of [-1, 1]) {
        out.push(piece(new BoxGeometry(.07, .42, 2.5), '#7d5a39', [s * .74, 1.14, 0]), piece(new CylinderGeometry(.04, .05, 2.6, 8), wood, [s * .45, .84, 2.3], [Math.PI / 2 + .1, 0, 0]));
        out.push(piece(new CylinderGeometry(.8, .8, .07, 28, 1, true), '#4a3524', [s * .92, .8, -.1], [0, 0, Math.PI / 2]), piece(new CylinderGeometry(.12, .12, .2, 12), wood, [s * .92, .8, -.1], [0, 0, Math.PI / 2]));
        for (let i = 0; i < 6; i++) out.push(piece(new BoxGeometry(.05, 1.54, .07), wood, [s * .92, .8, -.1], [i * Math.PI / 6, 0, 0]));
    }
    for (let i = 0; i < 9; i++) out.push(piece(new SphereGeometry(.36, 14, 10), i % 2 ? '#c5b38c' : '#b3a079', [-.42 + (i % 3) * .42, 1.2 + Math.floor(i / 6) * .34, -.8 + (Math.floor(i / 3) % 2) * .82], [0, i, 0], [.8, .62, 1.2]));
    return join(out);
}

const CLOTH = ['#5d4a3a', '#6e5a3e', '#4b4f56', '#7a4536', '#57604f'];
const TRAIN = ['timurid-spear', 'timurid-archer', 'horse-dark', 'timurid-man', 'camel', 'timurid-spear', 'timurid-man-b', 'horse', 'timurid-archer', 'camel', 'timurid-spear', 'timurid-man', 'horse-light', 'timurid-spear'];
const LINE: Member[] = TRAIN.map((kind, i) => ({ kind, position: [1.9, 0, 0], facing: Math.PI, clip: 'walk', phase: i * .7, ...(kind.startsWith('timurid') && { tint: CLOTH[i % 5] }) }));
const pass = (live: Live[], now: number) => live.forEach((l, i) => { const u = (now * .72 + i * 3.15) % (TRAIN.length * 3.15); l.x = 1.95 + Math.sin(i * 2.3) * .3; l.z = NEAR + 6 - u; l.y = l.z > NEAR - 2 || l.z < FAR + 1 ? .06 : .02; l.facing = Math.PI; l.clip = 'walk'; l.hidden = false; });

const FOLK: Member[] = [
    { kind: 'timurid-spear', position: [-2.2, 0, -7.4], facing: 2.6, clip: 'look', tint: CLOTH[0] },
    { kind: 'timurid-man', position: [-4.9, .06, 9.6], facing: 1.9, clip: 'crouch', tint: CLOTH[3] }, { kind: 'timurid-archer', position: [-6.4, .06, 10], facing: .8, clip: 'talk', tint: CLOTH[2], phase: 2 }, { kind: 'timurid-man-b', position: [-7.1, .06, 11.2], facing: 1.3, clip: 'listen', tint: CLOTH[1], phase: 4 },
    { kind: 'timurid-spear', position: [8.3, .06, 9.3], facing: -.9, clip: 'crouch', tint: CLOTH[4], phase: 1 }, { kind: 'timurid-man', position: [2.9, .06, 12.3], facing: 1.9, clip: 'wait', tint: CLOTH[2], phase: 3 },
    { kind: 'timurid-elder', position: [-2.4, .08, -27.4], facing: .4, clip: 'wait', tint: CLOTH[1] }, { kind: 'timurid-spear', position: [-4.2, .1, -28], facing: .7, clip: 'talk2', tint: CLOTH[0], phase: 2 }, { kind: 'horse', position: [-7, .1, -28.6], facing: 1.2, clip: 'idle' }, { kind: 'horse-dark', position: [-8.4, .1, -29.4], facing: 1.4, clip: 'idle', phase: 3 },
];
const TENTS = ([[-22, 26, .4], [-14, 33, .1], [17, 30, -.3], [27, 24, -.5], [-30, 36, .5], [-16, -44, 2.8], [13, -47, 3.4], [25, -42, 3.6]] as const).map(([x, z, turn], i) => ({ at: [x, 1, z] as Vec3, turn, size: 1 + i % 3 * .1, tint: ['#e6dccd', '#d1c4b1', '#c7b8a6'][i % 3] }));
const reeds: Planted[] = (() => { const r = mulberry32(3); return Array.from({ length: 34 }, (_, i): Planted => { const far = i % 2, x = (r() < .5 ? -1 : 1) * (12 + r() * 74); return { at: [x * M, .6, (far ? FAR - 4 - r() * 20 : NEAR + 6 + r() * 16) * M], tall: 6 + r() * 6, species: 'bare' }; }); })();

export function Crossing() {
    const done = useDone('stone-laid'), laid = useSettled('stone', 'stone-laid');
    const paint = useMemo(() => { const m = new MeshStandardMaterial({ map: ice(), roughness: .2, metalness: .08 }); m.userData.grain = 'none'; return m; }, []);
    useEffect(() => () => { paint.map?.dispose(); paint.dispose(); }, [paint]);
    return <>
        <Wood trees={reeds} />
        <group scale={M}>
            <mesh material={paint} position={[0, .005, (NEAR + FAR) / 2]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[190, NEAR - FAR + 5]} /></mesh>
            <Model build={buildBanks} roughness={.96} metalness={0} grain="none" />
            <Model build={buildRiver} roughness={.6} metalness={0} grain="none" both />
            <group position={[6.2, .04, 11]}><Model build={buildCairn} roughness={.93} metalness={0} grain="none" />{done && laid && <group position={[-1.1, .52, -.95]}><Thing id="stone" /></group>}</group>
            <group position={[-3.7, .02, -14]} rotation-y={Math.PI - .5}><Model build={buildCart} roughness={.86} metalness={0} grain="none" /></group>
            <Many build={buildYurt} spots={TENTS} roughness={.93} metalness={0} grain="none" />
            <Crowd members={FOLK} metre={1} />
            <Crowd members={LINE} metre={1} clips={['walk']} drive={pass} />
            <Fire position={[-5.6, .06, 10.9]} scale={.5} />
        </group>
        <Particles count={420} snow color="#eef3fa" size={.2} speed={1.2} />
    </>;
}
