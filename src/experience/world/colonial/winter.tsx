/* The winter camp at Valley Forge: hut streets under snow, men in rags and blankets, blood on the trodden path. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { Crowd, type Live, type Member } from '../../people/Crowd';
import { gaitFor } from '../../people/casting';
import { Model } from '../Model';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { buildHearthlight, buildHut, buildSledge } from './hut';
import { METRE, PLOTS } from './huts';

const RAGS = ['#6d5f50', '#57606b', '#7d6a52', '#4b5560', '#80735f', '#5c4a3c'];
const ROUGH = ['colonial-man-2', 'colonial-worker', 'musketeer', 'colonial-man-2'];

const HUTS = [() => buildHut(true, 11), () => buildHut(false, 24), () => buildHut(true, 38)], GLOWS = [() => buildHearthlight(11), null, () => buildHearthlight(38)];

function Huts() {
    const meshes = useMemo(() => {
        const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
        const fire = new THREE.MeshBasicMaterial({ color: '#a8501a', side: THREE.DoubleSide });
        const spot = new THREE.Object3D();
        spot.scale.setScalar(METRE);
        return HUTS.flatMap((build, kind) => {
            const plots = PLOTS.filter(p => p.kind === kind), light = GLOWS[kind];
            return [[build(), paint] as const, ...(light ? [[light(), fire] as const] : [])].map(([shape, material]) => {
                const mesh = new THREE.InstancedMesh(shape, material, plots.length);
                plots.forEach((p, i) => { spot.position.set(p.x, 0, p.z); spot.rotation.set(0, p.turn, 0); spot.updateMatrix(); mesh.setMatrixAt(i, spot.matrix); });
                mesh.castShadow = mesh.receiveShadow = material === paint;
                mesh.computeBoundingSphere();
                return mesh;
            });
        });
    }, []);
    useEffect(() => () => meshes.forEach(m => { m.geometry.dispose(); m.dispose(); }), [meshes]);
    return <>{meshes.map(m => <primitive key={m.uuid} object={m} />)}</>;
}

/** A blanket worn as a cloak, open in front. In metres. */
function buildCloak() {
    const line = [[.09, 1.53], [.13, 1.5], [.25, 1.44], [.3, 1.34], [.31, 1.1], [.34, .8], [.39, .5]];
    const g = new THREE.LatheGeometry(line.map(([r, h]) => new THREE.Vector2(r, h)), 40, .42, Math.PI * 2 - .84), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + Math.max(0, 1.4 - y) * .13 * Math.sin(a * 9 + y * 2), low = y < .55 ? Math.sin(a * 5) * .06 + Math.sin(a * 13) * .025 : 0;
        p.setXYZ(i, p.getX(i) * k * 1.06, y + low, p.getZ(i) * k * .86);
    }
    g.computeVertexNormals();
    return g;
}

function Cloaks({ spots }: { spots: { at: Vec3; facing: number; colour: string }[] }) {
    const ref = useRef<THREE.InstancedMesh>(null), shape = useMemo(buildCloak, []);
    useLayoutEffect(() => {
        const mesh = ref.current, d = new THREE.Object3D(), c = new THREE.Color();
        if (!mesh) return;
        spots.forEach((s, i) => { d.position.set(...s.at); d.rotation.set(0, s.facing, 0); d.scale.setScalar(METRE); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); mesh.setColorAt(i, c.set(s.colour)); });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [spots]);
    useEffect(() => () => shape.dispose(), [shape]);
    return <instancedMesh ref={ref} args={[shape, undefined, spots.length]} castShadow receiveShadow><meshStandardMaterial roughness={1} side={THREE.DoubleSide} /></instancedMesh>;
}

/** Warm breath in the frost: short puffs in front of each face. */
export function Breath({ from }: { from: { at: Vec3; facing: number }[] }) {
    // in close ranks the puffs lie over one another, so each is fainter
    const ref = useRef<THREE.Points>(null), each = 5, faint = .15 * Math.min(1, 26 / from.length) ** .7;
    const { positions, colours } = useMemo(() => ({ positions: new Float32Array(from.length * each * 3), colours: new Float32Array(from.length * each * 4).fill(1) }), [from.length]);
    useFrame(({ clock }) => {
        const mesh = ref.current;
        if (!mesh) return;
        from.forEach(({ at, facing }, i) => {
            const breath = (clock.elapsedTime * .33 + i * .37) % 1;
            for (let k = 0; k < each; k++) {
                const t = Math.max(0, breath * 1.5 - k * .1), n = i * each + k, out = t * 1.5;
                positions[n * 3] = at[0] + Math.sin(facing) * (.32 + out) + t * .5;
                positions[n * 3 + 1] = at[1] + t * .55 - .05;
                positions[n * 3 + 2] = at[2] + Math.cos(facing) * (.32 + out);
                colours[n * 4 + 3] = t <= 0 || t > 1 ? 0 : Math.sin(Math.min(1, t * 3) * Math.PI / 2) * (1 - t) * faint;
            }
        });
        mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.color.needsUpdate = true;
    });
    return <points ref={ref} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /><bufferAttribute attach="attributes-color" args={[colours, 4]} /></bufferGeometry>
        <pointsMaterial map={softSprite()} color="#eef4f8" vertexColors transparent size={.62} depthWrite={false} />
    </points>;
}

/** Snow that the wind drags along the ground. */
export function Spindrift({ centre = [0, 0, 0], area = 90, count = 90, pace = 8 }: { centre?: Vec3; area?: number; count?: number; pace?: number }) {
    const ref = useRef<THREE.Points>(null);
    const { seeds, positions } = useMemo(() => { const rand = mulberry32(909); return { seeds: Array.from({ length: count }, () => [rand(), rand(), rand(), rand()]), positions: new Float32Array(count * 3) }; }, [count]);
    useFrame(({ clock }) => {
        seeds.forEach(([a, b, c, d], i) => {
            const t = (a + clock.elapsedTime * pace * (.7 + d * .6) / area) % 1;
            positions[i * 3] = centre[0] + (t - .5) * area; positions[i * 3 + 1] = centre[1] + .2 + c * 1.1 + Math.sin(t * 25 + a * 9) * .25; positions[i * 3 + 2] = centre[2] + (b - .5) * area + Math.sin(t * 9 + b * 20) * 1.8;
        });
        if (ref.current) ref.current.geometry.attributes.position.needsUpdate = true;
    });
    return <points ref={ref} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
        <pointsMaterial map={softSprite()} color="#eaf1f6" transparent opacity={.13} size={4.6} depthWrite={false} />
    </points>;
}

/** Trodden snow with the prints of bare and bandaged feet, some of them bleeding. */
function Trail() {
    const shape = useMemo(() => {
        const rand = mulberry32(61), size = 1024, canvas = document.createElement('canvas');
        canvas.width = 256; canvas.height = size;
        const c = canvas.getContext('2d')!;
        for (let i = 0; i < 230; i++) {
            const x = 128 + (rand() + rand() - 1) * 92, y = rand() * size, turn = (rand() - .5) * .5, bleeds = rand() > .72;
            c.save(); c.translate(x, y); c.rotate(turn);
            c.fillStyle = `rgba(92,108,128,${.25 + rand() * .25})`; c.beginPath(); c.ellipse(0, 0, 4.4, 9.5, 0, 0, 7); c.ellipse(0, 11, 3.4, 4, 0, 0, 7); c.fill();
            if (bleeds) { c.fillStyle = `rgba(116,22,20,${.45 + rand() * .35})`; c.beginPath(); c.ellipse(1, -3, 2.8, 4.6, .3, 0, 7); c.fill(); for (let k = 0; k < 4; k++) c.fillRect((rand() - .5) * 18, (rand() - .5) * 24, 1.6, 1.8); }
            c.restore();
        }
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace; map.wrapT = THREE.RepeatWrapping; map.repeat.set(1, 3); map.anisotropy = 8;
        return map;
    }, []);
    useEffect(() => () => shape.dispose(), [shape]);
    return <mesh rotation-x={-Math.PI / 2} position={[1.4, .06, -18]}><planeGeometry args={[9, 90]} /><meshStandardMaterial map={shape} transparent depthWrite={false} roughness={.9} userData-grain="none" /></mesh>;
}

/** Barefoot and bandaged, the army files in between the huts. */
function Column() {
    const ranks = 16, gap = 3.1;
    const members = useMemo(() => Array.from({ length: ranks * 2 }, (_, i): Member => ({ kind: ROUGH[(i * 3 + (i >> 2)) % 4], position: [i % 2 ? 2.7 : .2, 0, 0], size: .95 + (i * 7 % 5) * .02, clip: 'walk', phase: i * .43 % 2, tint: RAGS[i * 5 % 6] })), []);
    const drive = useCallback((live: Live[], time: number) => {
        const speed = 1.55, gone = time * speed % gap;
        live.forEach((p, i) => {
            const rank = Math.floor(i / 2);
            p.z = 5.4 - rank * gap - (i * 37 % 11) * .09 + gone; p.x = (i % 2 ? 2.7 : .2) + Math.sin(p.z * .31 + i * 1.7) * .3 + 1.6; p.facing = Math.sin(p.z * .3 + i) * .08;
            p.rate = gaitFor(speed / METRE, false).rate;
        });
    }, []);
    return <Crowd members={members} metre={METRE} drive={drive} />;
}

/** Five men on the ropes of a wood sledge. */
function Haulers() {
    const group = useRef<THREE.Group>(null);
    const members = useMemo(() => [[-1, 5.4], [1, 5.6], [-.9, 8], [1, 8.3], [0, -4.6]].map(([x, z], i): Member => ({ kind: i % 2 ? 'colonial-worker' : 'colonial-man-2', position: [x, 0, z], size: .97 + i * .01, clip: 'walk', phase: i * .5, tint: RAGS[i] })), []);
    useFrame(({ clock }) => { const t = (clock.elapsedTime * 1.05 + 19) % 62; group.current?.position.set(-36 + t, 0, 19.5 - Math.sin(t * .05) * 2); });
    return <group ref={group} rotation-y={Math.PI / 2}><Model build={buildSledge} scale={METRE} roughness={.95} metalness={0} grain="none" /><Crowd members={members} metre={METRE} /></group>;
}

const HEARTHS: Vec3[] = [[-2.5, 0, 12], [-23, 0, 13], [21, 0, 15]];

export function WinterCamp() {
    const huddle = useMemo(() => HEARTHS.flatMap(([x, , z], h) => Array.from({ length: h ? 6 : 4 }, (_, i) => {
        // round the first fire they leave the side open where the general stands
        const a = h ? i * 1.04 + h : Math.PI * (.86 + i * .27), r = 3.5 + (i % 2) * .5, at: Vec3 = [x + Math.sin(a) * r, 0, z + Math.cos(a) * r];
        return { at, facing: a + Math.PI, colour: ['#8a8070', '#6a5646', '#6e3530', '#59636c', '#a09681'][(i + h * 2) % 5], kind: ROUGH[(i + h) % 2 ? 0 : 1] };
    })), []);
    const men = useMemo(() => huddle.map((p, i): Member => ({ kind: p.kind, position: p.at, facing: p.facing, clip: i % 3 ? 'breathe' : 'listen', phase: i * 1.3 % 5, tint: RAGS[i % 6] })), [huddle]);
    const faces = useMemo(() => [...huddle.map(p => ({ at: [p.at[0], 1.63 * METRE, p.at[2]] as Vec3, facing: p.facing })), { at: [.45, 1.7 * METRE, 10.15] as Vec3, facing: .05 }], [huddle]);
    return <>
        <Huts />
        <Trail />
        <Crowd members={men} metre={METRE} />
        <Cloaks spots={huddle} />
        <Breath from={faces} />
        <Column />
        <Haulers />
        <Spindrift centre={[0, 0, 2]} />
    </>;
}
