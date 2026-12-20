/* Shared scenery helpers for the 20th-century and future worlds (Weimar, Cold War, Future Earth). */
/* eslint-disable react-refresh/only-export-components */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import type { Placement } from '../greatwar/scenery';
import { mulberry32 } from '../parts';

/** Shorthand for an instanced box placement. */
export const b = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, rotation?: Vec3): Placement =>
    ({ at: [x, y, z], size: [w, h, d], color, rotation });

/**
 * Window openings on a flat facade at `plane` along `axis`; `facing` is the side of the
 * plane the facade looks towards (+1 or -1).
 */
export function windowGrid({ axis, plane, facing, from, to, cols, rows, y0, rowGap, w, h, glass, frame, sill = true }: {
    axis: 'x' | 'z'; plane: number; facing: 1 | -1; from: number; to: number; cols: number; rows: number;
    y0: number; rowGap: number; w: number; h: number; glass: string; frame: string; sill?: boolean;
}): Placement[] {
    const items: Placement[] = [];
    const out = facing;
    for (let c = 0; c < cols; c++) {
        const t = cols === 1 ? 0.5 : c / (cols - 1);
        const u = from + (to - from) * t;
        for (let r = 0; r < rows; r++) {
            const y = y0 + r * rowGap;
            const place = (offset: number, sw: number, sh: number, depth: number, color: string, dy = 0): Placement =>
                axis === 'z'
                    ? b(u, y + dy, plane + out * offset, sw, sh, depth, color)
                    : b(plane + out * offset, y + dy, u, depth, sh, sw, color);
            items.push(place(0.05, w + 0.5, h + 0.5, 0.2, frame));
            items.push(place(0.16, w, h, 0.08, glass));
            items.push(place(0.22, 0.12, h, 0.05, frame));
            if (sill) items.push(place(0.3, w + 0.9, 0.3, 0.6, frame, -h / 2 - 0.2));
        }
    }
    return items;
}

/** Text painted onto a plate (inscriptions, signs, map labels). */
export function TextPlate({ text, at, width, height, color = '#2b2a27', background = 'transparent', rotation = [0, 0, 0], font = 'bold 64px Georgia, serif' }: {
    text: string; at: Vec3; width: number; height: number; color?: string; background?: string; rotation?: Vec3; font?: string;
}) {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = Math.max(64, Math.round(1024 * height / width));
        const ctx = canvas.getContext('2d')!;
        if (background !== 'transparent') {
            ctx.fillStyle = background;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width * 0.94);
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        return map;
    }, [text, width, height, color, background, font]);
    useLayoutEffect(() => () => texture.dispose(), [texture]);
    return (
        <mesh position={at} rotation={rotation}>
            <planeGeometry args={[width, height]} />
            <meshStandardMaterial map={texture} transparent={background === 'transparent'} roughness={0.8} />
        </mesh>
    );
}

/** Classical column with base and capital. */
export function Column({ at, height, radius, color }: { at: Vec3; height: number; radius: number; color: string }) {
    return (
        <group position={at}>
            <mesh castShadow receiveShadow position={[0, height / 2, 0]}>
                <cylinderGeometry args={[radius * 0.88, radius, height, 14]} />
                <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
            <mesh castShadow position={[0, 0.35, 0]}>
                <boxGeometry args={[radius * 2.6, 0.7, radius * 2.6]} />
                <meshStandardMaterial color={color} roughness={0.8} />
            </mesh>
            <mesh castShadow position={[0, height - 0.3, 0]}>
                <boxGeometry args={[radius * 2.5, 0.6, radius * 2.5]} />
                <meshStandardMaterial color={color} roughness={0.8} />
            </mesh>
        </group>
    );
}

/** Cast-iron street lamps along a line. */
export function Lamps({ points, height = 7, lit = false, color = '#2c2d2b' }: { points: Vec3[]; height?: number; lit?: boolean; color?: string }) {
    const items = useMemo(() => points.flatMap(([x, y, z]) => [
        b(x, y + height / 2, z, 0.28, height, 0.28, color),
        b(x, y + 0.4, z, 0.7, 0.8, 0.7, color),
        b(x, y + height + 0.1, z, 0.9, 0.2, 0.9, color),
    ]), [points, height, color]);
    const globes = useMemo(() => points.map(([x, y, z]) => b(x, y + height + 0.75, z, 0.8, 1.1, 0.8, lit ? '#ffe3a6' : '#e7e0cf')), [points, height, lit]);
    return (
        <group>
            <InstancedBoxes items={items} />
            <InstancedBoxes items={globes} glow={lit ? 1.4 : 0.15} />
        </group>
    );
}

/** Instanced boxes with optional warm glow (lit windows, lamp globes). */
export function InstancedBoxes({ items, glow = 0, shadow = false, metal = 0 }: { items: Placement[]; glow?: number; shadow?: boolean; metal?: number }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const t = new THREE.Object3D();
        const c = new THREE.Color();
        items.forEach(({ at, size, color, rotation }, i) => {
            t.position.set(...at);
            t.scale.set(...size);
            t.rotation.set(...(rotation ?? [0, 0, 0]));
            t.updateMatrix();
            mesh.setMatrixAt(i, t.matrix);
            mesh.setColorAt(i, c.set(color));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [items]);
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={shadow} receiveShadow>
            <boxGeometry />
            <meshStandardMaterial roughness={metal ? 0.35 : 0.85} metalness={metal} emissive={glow ? '#ffc979' : '#000000'} emissiveIntensity={glow} />
        </instancedMesh>
    );
}

export interface CrowdSpot { at: Vec3; count?: number; spread?: number; facing?: number }

/** A single faceted instance batch per crowd, with articulated legs and coat sleeves. */
export function Crowd({ spots, palette, scale = 4.2, seed = 9, march = 0, stroll = 0, suited = false }: {
    spots: CrowdSpot[]; palette: string[]; scale?: number; seed?: number;
    /** Units per second the whole crowd walks along its facing; 0 = stand. */
    march?: number;
    /** Local back-and-forth path length, kept inside a pedestrian lane. */
    stroll?: number;
    suited?: boolean;
}) {
    const mesh = useRef<THREE.InstancedMesh>(null);
    const people = useMemo(() => {
        const rand = mulberry32(seed);
        return spots.flatMap(({ at, count = 12, spread = 8, facing = 0 }) => Array.from({ length: count }, () => ({
            x: at[0] + (rand() - 0.5) * spread, y: at[1], z: at[2] + (rand() - 0.5) * spread * 0.6,
            facing: facing + (rand() - 0.5) * 0.7, height: (0.88 + rand() * 0.22) * scale,
            coat: palette[Math.floor(rand() * palette.length)], hat: rand() < 0.28, phase: rand() * 6.28,
        })));
    }, [spots, palette, scale, seed]);
    const parts = 11;
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const last = useRef(-1);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useLayoutEffect(() => {
        const m = mesh.current;
        if (!m) return;
        last.current = -1;
        const tint = new THREE.Color();
        people.forEach((p, i) => {
            const skin = suited ? '#223c4c' : ['#d29a72','#bc8360','#e3b58a','#a46c49'][i%4];
            const trim = suited ? '#c1d9e8' : ['#cdc0a0','#793c34','#2e4a58'][i%3];
            const cap = suited ? '#d9dedd' : p.hat ? '#26282c' : '#433025';
            [p.coat, skin, '#32323b', '#32323b', cap, cap, p.coat, p.coat, trim, '#342f2b', suited ? '#3d636e' : p.coat]
                .forEach((c,j) => m.setColorAt(i * parts + j, tint.set(c)));
        });
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }, [people, suited, march, stroll]);
    useFrame(({ clock }) => {
        const m = mesh.current;
        if (!m) return;
        const t = still ? 0 : clock.elapsedTime;
        if (last.current >= 0 && t - last.current < 1 / 30) return;
        last.current = t;
        // Dimensions and offsets are fractions of a person's height. A single
        // transform is reused for every limb, including on the walking paths.
        let x=0, y=0, z=0, h=1, sin=0, cos=0, yaw=0, index=0;
        function part(dx:number, dy:number, dz:number, w:number, height:number, depth:number, pitch=0, turn=0) {
            dummy.position.set(x+h*(dx*cos+dz*sin),y+h*dy,z+h*(dz*cos-dx*sin));
            dummy.scale.set(h*w,h*height,h*depth);
            dummy.rotation.set(pitch,yaw+turn,0,'YXZ');
            dummy.updateMatrix();
            m?.setMatrixAt(index++, dummy.matrix);
        }
        for (const p of people) {
            const cycle = t * .48 + p.phase;
            const walk = march ? ((t * march + p.phase * 3) % 40) - 20 : Math.sin(cycle)*stroll*.5;
            const speed = march ? 1 : stroll ? Math.abs(Math.cos(cycle)) : 0;
            const sway = Math.sin(t*5.6+p.phase)*speed;
            const breath = Math.sin(t*1.6+p.phase)*.008;
            yaw = p.facing + (stroll ? Math.PI/2 - Math.atan(12*Math.cos(cycle)) : 0);
            sin=Math.sin(yaw);
            cos=Math.cos(yaw);
            h=p.height;
            x=p.x+Math.sin(p.facing)*walk;
            z=p.z+Math.cos(p.facing)*walk;
            y=p.y;
            part(0,.61+breath,0,.24,.42,.159);
            part(0,.895+breath,.01,suited ? .21 : .128,.164,suited ? .22 : .14,0,.27*Math.sin(.82*t+p.phase));
            for (const side of [-1,1]) part(side*.063,.213,side*sway*.078,.095,.426,.108,-side*sway*.39);
            part(0,.974+breath,0,suited ? .225 : .152,p.hat ? .091 : .06,.166);
            part(0,.948+breath,p.hat && !suited ? .065 : .014,.146,.021,p.hat ? .157 : .15);
            for (const side of [-1,1]) part(side*.141,.641+breath,.034-side*sway*.048,.077,.332,.087,side*sway*.33-.19);
            part(0,.807+breath,0,.188,.052,.167);
            part(0,.506,0,.256,.039,.174);
            if (suited) part(0,.62,-.116,.19,.305,.107);
            else part(0,.427,0,.276,.15,.197);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, people.length * parts]} frustumCulled={false} castShadow receiveShadow>
            <cylinderGeometry args={[.46,.5,1,7]} />
            <meshStandardMaterial roughness={.84} flatShading />
        </instancedMesh>
    );
}

/** The scene id to stage: the current beat, or the beat before the ending screen. */
export function useStage(): { id: string; line: number; ending: string | null } {
    const id = useExperience((s) => (s.beatId === 'ending' ? s.previousBeatId : s.beatId));
    const line = useExperience((s) => s.narrationIndex);
    const ending = useExperience((s) => (s.phase === 'ending' ? s.ending?.id ?? null : null));
    return { id, line, ending };
}

/** Interior shell: floor, three walls and a ceiling, open towards +z where the camera stands. */
export function RoomShell({ width, depth, height, floor, wall, ceiling = '#d9d2c2', trim = '#5a4636', floorMap, wallMap }: {
    width: number; depth: number; height: number; floor: string; wall: string; ceiling?: string; trim?: string;
    floorMap?: THREE.Texture; wallMap?: THREE.Texture;
}) {
    const back = -depth / 2;
    return (
        <group>
            <mesh receiveShadow position={[0, 0.1, 0]}>
                <boxGeometry args={[width, 0.2, depth + 30]} />
                <meshStandardMaterial color={floor} map={floorMap} roughness={0.8} />
            </mesh>
            <mesh receiveShadow position={[0, height / 2, back - 0.4]}>
                <boxGeometry args={[width, height, 0.8]} />
                <meshStandardMaterial color={wall} map={wallMap} roughness={0.9} />
            </mesh>
            {[-1, 1].map((side) => (
                <mesh key={side} receiveShadow position={[side * (width / 2 + 0.4), height / 2, back + (depth + 30) / 2]}>
                    <boxGeometry args={[0.8, height, depth + 30]} />
                    <meshStandardMaterial color={wall} map={wallMap} roughness={0.9} />
                </mesh>
            ))}
            <mesh position={[0, height + 0.4, back + (depth + 30) / 2]}>
                <boxGeometry args={[width + 1.6, 0.8, depth + 30]} />
                <meshStandardMaterial color={ceiling} roughness={0.9} />
            </mesh>
            <InstancedBoxes items={[
                b(0, 0.6, back + 0.1, width, 1.2, 0.3, trim),
                b(-width / 2 + 0.1, 0.6, back + (depth + 30) / 2, 0.3, 1.2, depth + 30, trim),
                b(width / 2 - 0.1, 0.6, back + (depth + 30) / 2, 0.3, 1.2, depth + 30, trim),
                b(0, height - 0.4, back + 0.15, width, 0.8, 0.4, trim),
            ]} />
        </group>
    );
}

/** Rising smoke column built from soft sprites (fires, chimneys, launch sites). */
export function SmokeColumn({ at, height = 30, color = '#4a4644', spread = 1, count = 14 }: { at: Vec3; height?: number; color?: string; spread?: number; count?: number }) {
    const group = useRef<THREE.Group>(null);
    const seeds = useMemo(() => {
        const rand = mulberry32(Math.round(at[0] * 13 + at[2] * 7));
        return Array.from({ length: count }, (_, i) => ({ phase: i / count, drift: rand() - 0.5, spin: rand() * 6 }));
    }, [at, count]);
    const material = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d')!;
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        const map = new THREE.CanvasTexture(canvas);
        return new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: 0.55 });
    }, [color]);
    useLayoutEffect(() => () => { material.map?.dispose(); material.dispose(); }, [material]);
    useFrame(({ clock }) => {
        const g = group.current;
        if (!g) return;
        const t = clock.elapsedTime * 0.12;
        g.children.forEach((child, i) => {
            const s = seeds[i];
            const life = (s.phase + t) % 1;
            const size = (3 + life * height * 0.45) * spread;
            child.position.set(s.drift * life * height * 0.5 + life * life * height * 0.25, life * height, s.drift * 4);
            child.scale.set(size, size, 1);
        });
    });
    return <group ref={group} position={at}>{seeds.map((s) => <sprite key={s.phase} material={material} />)}</group>;
}
