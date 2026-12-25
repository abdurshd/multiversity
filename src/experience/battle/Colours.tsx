/* The flags the armies carry: a pole with a ribbon in the colour of its side, and the cloth of its time. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { BattleSide } from '../types';
import { flagTexture, type FlagKind } from '../world/civilwar';
import type { BattleState, Unit } from './battleSim';

type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void;
const disc = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const plain = (a: string, b: string): Paint => (g, w, h) => {
    // a company's signal pennant: two colours, split corner to corner
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.fillStyle = b; g.beginPath(); g.moveTo(0, h); g.lineTo(w, h); g.lineTo(w, 0); g.closePath(); g.fill();
};
const edged = (ground: string, edge: string, wide = 16): Paint => (g, w, h) => {
    g.fillStyle = edge; g.fillRect(0, 0, w, h);
    g.fillStyle = ground; g.fillRect(wide, wide, w - wide * 2, h - wide * 2);
};
const painted: Record<string, Paint> = {
    // Timur's mark: three rings
    timurid: (g, w, h) => { edged('#a3221f', '#d9a441')(g, w, h); g.fillStyle = '#f2dfb4'; for (const [x, y] of [[.38, .36], [.62, .36], [.5, .66]]) disc(g, w * x, h * y, 23); g.fillStyle = '#a3221f'; for (const [x, y] of [[.38, .36], [.62, .36], [.5, .66]]) disc(g, w * x, h * y, 12); },
    ming: (g, w, h) => { edged('#22406f', '#d8b04a')(g, w, h); g.fillStyle = '#c92f27'; disc(g, w / 2, h / 2, 62); g.fillStyle = '#f6e3a4'; g.font = '900 84px "Noto Serif CJK SC","Songti SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('明', w / 2, h / 2 + 4); },
    khans: (g, w, h) => { edged('#54447a', '#cbb8e6', 12)(g, w, h); g.strokeStyle = '#e9dcf5'; g.lineWidth = 14; g.beginPath(); g.moveTo(w * .36, h * .3); g.lineTo(w * .64, h * .3); g.moveTo(w * .5, h * .3); g.lineTo(w * .5, h * .74); g.moveTo(w * .4, h * .74); g.lineTo(w * .4, h * .5); g.stroke(); },
    crescent: (g, w, h) => { edged('#1f5a3f', '#d6b45c', 12)(g, w, h); g.fillStyle = '#f0e4bd'; disc(g, w * .47, h / 2, 58); g.fillStyle = '#1f5a3f'; disc(g, w * .53, h / 2, 47); },
    thirteen: (g, w, h) => {
        for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#efe6d2' : '#a5282d'; g.fillRect(0, i * h / 13, w, h / 13 + 1); }
        g.fillStyle = '#22335f'; g.fillRect(0, 0, w * .42, h * 7 / 13); g.fillStyle = '#f4ecd8';
        for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; disc(g, w * .21 + Math.sin(a) * 38, h * .27 - Math.cos(a) * 38, 6.5); }
    },
    bourbon: (g, w, h) => { edged('#f2eee1', '#d8c28a', 8)(g, w, h); g.fillStyle = '#c79b35'; for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) { const px = 46 + x * 60 + (y % 2) * 18, py = 46 + y * 54; g.beginPath(); g.ellipse(px, py - 6, 5, 14, 0, 0, 7); g.ellipse(px - 9, py - 1, 4, 10, -.6, 0, 7); g.ellipse(px + 9, py - 1, 4, 10, .6, 0, 7); g.fill(); g.fillRect(px - 11, py + 5, 22, 4); } },
    austria: (g, w, h) => {
        g.fillStyle = '#f0e6c8'; g.fillRect(0, 0, w, h);
        const flame = (x: number, y: number, along: boolean, i: number) => { g.fillStyle = ['#b9282c', '#e3b53c', '#24211f'][i % 3]; g.beginPath(); if (along) { g.moveTo(x, y); g.lineTo(x + 24, y); g.lineTo(x + 12, y ? y - 26 : 26); } else { g.moveTo(x, y); g.lineTo(x, y + 24); g.lineTo(x ? x - 26 : 26, y + 12); } g.fill(); };
        for (let i = 0; i < 16; i++) { flame(i * 24, 0, true, i); flame(i * 24, h, true, i + 1); }
        for (let i = 0; i < 9; i++) { flame(0, i * 24, false, i); flame(w, i * 24, false, i + 2); }
        eagle(g, w / 2, h / 2, '#24211f');
    },
    prussia: (g, w, h) => { g.fillStyle = '#23242b'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe9dc'; for (const s of [0, 1]) { g.beginPath(); g.moveTo(0, s * h); g.lineTo(54, s * h); g.lineTo(w / 2, h / 2); g.lineTo(0, s ? h - 42 : 42); g.fill(); g.beginPath(); g.moveTo(w, s * h); g.lineTo(w - 54, s * h); g.lineTo(w / 2, h / 2); g.lineTo(w, s ? h - 42 : 42); g.fill(); } disc(g, w / 2, h / 2, 56); eagle(g, w / 2, h / 2, '#23242b'); },
    signal: plain('#5e6a62', '#c9c3ac'),
    putsch: plain('#6d6650', '#8a2f27'),
    brown: plain('#7a5a36', '#c9b48a'),
    guard: plain('#30353a', '#9aa3a6'),
    army: plain('#666b55', '#d8cf9d'),
    red: edged('#b52a24', '#d9b34c', 9),
    iron: plain('#23282e', '#f06a34'),
};
function eagle(g: CanvasRenderingContext2D, x: number, y: number, ink: string) {
    g.fillStyle = ink;
    g.beginPath(); g.ellipse(x, y + 4, 11, 26, 0, 0, 7); g.fill();
    disc(g, x, y - 26, 8);
    g.fillRect(x - 17, y - 29, 14, 5);
    // wings spread feather by feather, tail and claws below
    for (const s of [-1, 1]) {
        for (let i = 0; i < 6; i++) { const a = -.95 + i * .4; g.beginPath(); g.ellipse(x + s * (18 + Math.cos(a) * 22), y - 8 + Math.sin(a) * 24, 25 - i * 1.6, 4.4, s * a, 0, 7); g.fill(); }
        g.beginPath(); g.ellipse(x + s * 8, y + 36, 4, 15, -s * .35, 0, 7); g.fill();
        g.beginPath(); g.ellipse(x + s * 19, y + 24, 3.4, 12, -s * .95, 0, 7); g.fill();
    }
    g.beginPath(); g.ellipse(x, y + 38, 4.5, 16, 0, 0, 7); g.fill();
}

const CARRIED: Record<string, [FlagKind | keyof typeof painted, FlagKind | keyof typeof painted]> = {
    'china-campaign': ['timurid', 'ming'], 'steppe-revolt': ['timurid', 'khans'], 'gates-of-europe': ['timurid', 'crescent'],
    bastille: ['france', 'bourbon'], valmy: ['france', 'prussia'], marengo: ['france', 'austria'],
    'philadelphia-raid': ['thirteen', 'uk'], yorktown: ['thirteen', 'uk'], antietam: ['us', 'csa-battle'], gettysburg: ['us', 'csa-battle'],
    marne: ['german-empire', 'france'], kaiserschlacht: ['german-empire', 'uk'], sudeten: ['czechoslovakia', 'signal'], alamein: ['uk', 'signal'], omaha: ['us-1917', 'signal'],
    pusan: ['korea', 'red'], chosin: ['us-1917', 'red'], odeon: ['bavaria', 'putsch'], sa: ['weimar', 'brown'], bendler: ['army', 'guard'],
    convoy: ['us-1917', 'ussr'], cuba: ['us-1960', 'cuba'], coup: ['earth', 'iron'], mars: ['earth', 'mars'],
};
const cloths = new Map<string, THREE.Texture>();
function clothFor(id: string, side: BattleSide, color: string) {
    const kind = CARRIED[id]?.[side === 'player' ? 0 : 1];
    if (kind && !(kind in painted)) return flagTexture(kind as FlagKind);
    const key = kind ?? color;
    let map = cloths.get(key);
    if (!map) {
        const canvas = document.createElement('canvas');
        canvas.width = 380; canvas.height = 200;
        const g = canvas.getContext('2d')!;
        (kind ? painted[kind] : edged(color, '#e8dcc0'))(g, 380, 200);
        map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        cloths.set(key, map);
    }
    return map;
}

const HIGH = 6.3, WIDE = 3.5, DEEP = 2.1;

/** Where a standard is that keeps beside someone. */
export interface Stand { x: number; y: number; z: number; heading: number; lean: number; hidden: boolean }

/** When the bearer falls the colours go down with him, lie a moment, and the next man takes them up. With `stand` they stay beside the commander instead. */
export function Colours({ sim, side, color, lane, stand: post }: { sim: BattleState; side: BattleSide; color: string; lane: number; stand?: Stand }) {
    const stand = useRef<THREE.Group>(null), cloth = useRef<THREE.Mesh>(null);
    const carried = useRef({ bearer: null as Unit | null, fell: -Infinity, lie: 0, lean: 0, set: false });
    const map = useMemo(() => clothFor(sim.config.id, side, color), [sim, side, color]);
    const sheet = useMemo(() => new THREE.PlaneGeometry(WIDE, DEEP, 10, 3).translate(WIDE / 2 + .06, 0, 0), []);
    const pole = useMemo(() => {
        const tint = (g: THREE.BufferGeometry, hex: string) => {
            const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) c.toArray(a, i * 3);
            return g.setAttribute('color', new THREE.BufferAttribute(a, 3));
        };
        return mergeGeometries([
            tint(new THREE.CylinderGeometry(.05, .065, HIGH, 7).translate(0, HIGH / 2, 0), '#5b4128'),
            tint(new THREE.ConeGeometry(.12, .42, 7).translate(0, HIGH + .2, 0), '#d9b45c'),
            tint(new THREE.BoxGeometry(.03, 1.5, .24).rotateZ(.1).translate(-.12, HIGH - .85, .05), color),
            tint(new THREE.BoxGeometry(.03, 1.2, .24).rotateZ(-.16).translate(-.18, HIGH - .72, -.1), color),
            tint(new THREE.SphereGeometry(.2, 8, 6).translate(0, HIGH - .06, 0), color),
        ])!;
    }, [color]);
    useEffect(() => () => { sheet.dispose(); }, [sheet]);
    useEffect(() => () => { pole.dispose(); }, [pole]);
    const bearers = useMemo(() => sim.units.filter(unit => unit.side === side && unit.type === 'infantry')
        .slice(0, 27).sort((a, b) => Math.abs((a.lane ?? 0) - lane) - Math.abs((b.lane ?? 0) - lane)),
    [sim, side, lane]);
    const flat = useMemo(() => Float32Array.from(sheet.attributes.position.array), [sheet]);

    useFrame(({ clock, camera }, delta) => {
        const group = stand.current, c = carried.current;
        if (!group) return;
        const dt = Math.min(delta, .1), t = clock.elapsedTime + lane * 7;
        const at = sheet.attributes.position;
        for (let i = 0; i < at.count; i++) {
            const x = flat[i * 3], y = flat[i * 3 + 1], free = x / WIDE;
            at.setXYZ(i, x * (1 - free * .06), y - free * free * .35 + Math.sin(t * 2.1 + x) * .06 * free, (Math.sin(x * 2.1 - t * 4.4) * .26 + Math.sin(y * 2 + t * 2.7) * .08) * free);
        }
        at.needsUpdate = true;
        if (post) {
            group.visible = !post.hidden;
            group.position.set(post.x, post.y, post.z);
            group.rotation.set(post.lean, post.heading, 0, 'YXZ');
            group.scale.setScalar(1.14);
            if (cloth.current) cloth.current.rotation.y = -post.heading + .5 + Math.sin(t * .6) * .16;
            return;
        }
        if (!c.bearer) c.bearer = bearers[0] ?? null;
        group.visible = !!c.bearer;
        if (!c.bearer) return;
        if (c.bearer.state === 'dead' || c.bearer.state === 'rout') {
            if (c.fell === -Infinity) c.fell = sim.time;
            const gap = (u: Unit) => Math.hypot(u.x - group.position.x, u.z - group.position.z);
            const next = sim.time - c.fell > 1.3 && bearers.filter(u => u.state !== 'dead' && u.state !== 'rout').sort((a, b) => gap(a) - gap(b))[0];
            if (next) { c.bearer = next; c.fell = -Infinity; }
        }
        const down = c.fell > -Infinity, u = c.bearer;
        c.lie += ((down ? 1 : 0) - c.lie) * (1 - Math.exp(-dt * (down ? 5 : 3.2)));
        // it dips forward as the line goes in
        c.lean += ((u.state === 'advance' ? .13 : u.state === 'fight' ? .05 + Math.sin(t * 1.3) * .05 : 0) - c.lean) * (1 - Math.exp(-dt * 3));
        group.rotation.set(c.lean + c.lie * 1.44, u.heading, 0, 'YXZ');
        // the wind crosses the field, whichever way the bearer looks
        if (cloth.current) cloth.current.rotation.y = -u.heading * (1 - c.lie) + .5 + Math.sin(t * .6) * .16;
        // on the ground neither cloth nor pole stands before the lens
        const near = sim.leader ? Math.hypot(camera.position.x - group.position.x, camera.position.z - group.position.z) : 99;
        if (cloth.current) cloth.current.visible = near > 11;
        group.visible = near > 7;
        if (down) return;
        const x = u.x - Math.sin(u.heading) * .5, z = u.z - Math.cos(u.heading) * .5, ease = c.set ? 1 - Math.exp(-dt * 6) : 1;
        c.set = true;
        group.position.x += (x - group.position.x) * ease;
        group.position.z += (z - group.position.z) * ease;
        group.position.y = sim.deployment?.elevation?.(group.position.x, group.position.z) ?? 0;
    });
    return <group ref={stand} visible={false}>
        <mesh geometry={pole}><meshStandardMaterial vertexColors roughness={.7} /></mesh>
        <mesh ref={cloth} geometry={sheet} position-y={HIGH - DEEP / 2 - .2}>
            <meshStandardMaterial map={map} roughness={.85} side={THREE.DoubleSide} />
        </mesh>
    </group>;
}
