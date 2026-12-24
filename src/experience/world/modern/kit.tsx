/* Shared scenery helpers for the 20th-century and future worlds (Weimar, Cold War, Future Earth). */
/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import type { Placement } from '../greatwar/scenery';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import { join, piece, pipe } from '../../battle/machines';
import { armed, gaitFor, resting, soldiery, townsfolk, usePeriod } from '../../people/casting';
import { Crowd as People, type Live, type Member } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';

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

/** Cast-iron street lamps with a glazed lantern. */
export function Lamps({ points, height = 7, lit = false, color = '#2c2d2b', pools }: {
    points: Vec3[]; height?: number; lit?: boolean; color?: string;
    /** Height of the ground above each foot, where a warm pool of light falls at night. */
    pools?: number;
}) {
    const lamp = useMemo(() => {
        const lantern = height + .2, corner = Math.PI / 4;
        const post = new THREE.LatheGeometry([
            [.34, 0], [.34, .18], [.25, .26], [.25, .8], [.17, .95], [.2, 1.02], [.13, 1.16], [.095, height * .62], [.15, height * .64], [.09, height * .67], [.075, height - .35], [.16, height - .22], [.2, height], [0, height],
        ].map(([r, y]) => new THREE.Vector2(r, y)), 14);
        return {
            iron: join([
                piece(post, color),
                piece(pipe(.035, 1.3), color, [0, height - .75, 0], [0, 0, Math.PI / 2]),
                piece(pipe(.24, .08, .26, 4), color, [0, lantern - .16, 0], [0, corner, 0]),
                ...[0, 1, 2, 3].map(k => piece(new THREE.BoxGeometry(.035, .86, .035), color, [Math.cos(k * Math.PI / 2) * .32, lantern + .28, Math.sin(k * Math.PI / 2) * .32], [Math.sin(k * Math.PI / 2) * .16, 0, Math.cos(k * Math.PI / 2) * -.16])),
                piece(pipe(.12, .34, .48, 4), color, [0, lantern + .87, 0], [0, 0, 0]), piece(new THREE.SphereGeometry(.09, 10, 8), color, [0, lantern + 1.1, 0]),
            ]),
            glass: new THREE.CylinderGeometry(.37, .24, .8, 4).translate(0, lantern + .28, 0),
            pool: new THREE.PlaneGeometry(height * 1.9, height * 1.9).rotateX(-Math.PI / 2).translate(0, pools ?? 0, 0),
        };
    }, [height, color, pools]);
    useEffect(() => () => { lamp.iron.dispose(); lamp.glass.dispose(); lamp.pool.dispose(); }, [lamp]);
    const place = useCallback((mesh: THREE.InstancedMesh | null) => {
        if (!mesh) return;
        const at = new THREE.Matrix4();
        points.forEach((p, i) => mesh.setMatrixAt(i, at.makeTranslation(...p)));
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
    }, [points]);
    return (
        <group>
            <instancedMesh key={`iron-${points.length}`} ref={place} args={[lamp.iron, undefined, points.length]} castShadow>
                <meshStandardMaterial vertexColors roughness={.55} metalness={.5} />
            </instancedMesh>
            <instancedMesh key={`glass-${points.length}`} ref={place} args={[lamp.glass, undefined, points.length]}>
                <meshStandardMaterial color={lit ? '#ffe3a6' : '#d9dcd2'} roughness={.25} emissive="#ffc979" emissiveIntensity={lit ? 1.6 : .1} userData={{ grain: 'none' }} />
            </instancedMesh>
            {pools !== undefined && <instancedMesh key={`pool-${points.length}`} ref={place} args={[lamp.pool, undefined, points.length]} renderOrder={2}>
                <meshBasicMaterial map={softSprite()} color="#ff9f45" transparent opacity={.34} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
            </instancedMesh>}
        </group>
    );
}

/** Instanced boxes with optional warm glow (lit windows, lamp globes). */
export function InstancedBoxes({ items, glow = 0, shadow = false, metal = 0, clean = false }: {
    items: Placement[]; glow?: number; shadow?: boolean; metal?: number;
    /** Leaves out the weathering, for things kept indoors. */
    clean?: boolean;
}) {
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
            <meshStandardMaterial roughness={metal ? 0.35 : 0.85} metalness={metal} emissive={glow ? '#ffc979' : '#000000'} emissiveIntensity={glow} userData={clean ? { grain: 'none' } : undefined} />
        </instancedMesh>
    );
}

export interface CrowdSpot {
    at: Vec3;
    count?: number;
    spread?: number;
    /** Depth of the group as a share of its width. */
    deep?: number;
    facing?: number;
}

const SAYS: ClipName[] = ['talk', 'talk2', 'argue', 'talk'], HEARS: ClipName[] = ['listen', 'nod', 'listen', 'think', 'idle'];

/** Draws neighbours of a standing crowd together into twos, threes and fours. In an open crowd they face one another; before a speaker they only turn their shoulders. */
function gather(members: Member[], first: number, metre: number, open: boolean, seed: number) {
    const left = new Set(members.slice(first).map((_, i) => first + i)), chance = mulberry32(seed + first * 7 + 3);
    const spot = (i: number) => members[i].position, far = (a: number, b: number) => Math.hypot(spot(a)[0] - spot(b)[0], spot(a)[2] - spot(b)[2]);
    while (left.size) {
        const lead = left.values().next().value as number;
        left.delete(lead);
        const size = chance() < (open ? .16 : .34) ? 1 : open ? 2 + Math.floor(chance() ** 1.4 * 3) : 2;
        const near = [...left].sort((a, b) => far(lead, a) - far(lead, b)).filter(i => far(lead, i) < metre * 5).slice(0, size - 1);
        if (!near.length) continue;
        const group = [lead, ...near], [x, y, z] = spot(lead), front = members[lead].facing ?? 0;
        // the first keeps his place; the circle lies on the side where the others came from
        const mx = near.reduce((s, i) => s + spot(i)[0], 0) / near.length - x, mz = near.reduce((s, i) => s + spot(i)[2], 0) / near.length - z;
        const reach = metre * (group.length === 2 ? .46 : group.length === 3 ? .56 : .68), to = open ? Math.atan2(mx, mz) : front + Math.PI / 2 * (Math.sin(Math.atan2(mx, mz) - front) < 0 ? -1 : 1);
        const cx = x + Math.sin(to) * reach, cz = z + Math.cos(to) * reach, speaker = Math.floor(chance() * group.length);
        group.forEach((i, k) => {
            const angle = to + Math.PI + k / group.length * Math.PI * 2 + (k ? (chance() - .5) * .3 : 0), px = cx + Math.sin(angle) * reach, pz = cz + Math.cos(angle) * reach;
            const crowded = members.some((m, j) => !group.includes(j) && Math.hypot(m.position[0] - px, m.position[2] - pz) < metre * .55);
            left.delete(i);
            if (k && crowded) return;
            const inward = Math.atan2(cx - px, cz - pz), swing = Math.atan2(Math.sin(inward - front), Math.cos(inward - front));
            members[i] = { ...members[i], position: [px, y, pz], facing: open ? inward + (chance() - .5) * .5 : front + swing * .42, clip: k === speaker ? SAYS[Math.floor(chance() * SAYS.length)] : HEARS[Math.floor(chance() * HEARS.length)] };
        });
    }
}

const FESTIVE: ClipName[] = ['cheer', 'clap', 'talk', 'cheer', 'talk2', 'look', 'clap', 'argue'];

/** Townspeople or troops of the scene's own age. The palette colours their clothes. */
export function Crowd({ spots, palette, scale = 4.2, seed = 9, march = 0, stroll = 0, suited = false, troops = false, festive = false, kinds }: {
    spots: CrowdSpot[]; palette: string[];
    /** Height of an adult in scene units. */
    scale?: number;
    seed?: number;
    /** Units per second the whole crowd walks along its facing; 0 = stand. */
    march?: number;
    /** Local back-and-forth path length, kept inside a pedestrian lane. */
    stroll?: number;
    suited?: boolean;
    troops?: boolean;
    /** They cheer and clap instead of standing quietly. */
    festive?: boolean;
    /** Who they are, when it is not the usual people of the period. */
    kinds?: string[];
}) {
    const period = usePeriod();
    const metre = scale / 1.78;
    const crowd = useMemo(() => {
        const rand = mulberry32(seed);
        const cast = kinds ?? (suited ? ['suited'] : (troops ? soldiery : townsfolk)[period]);
        const members: Member[] = [];
        const paths: { x: number; z: number; facing: number; phase: number; pace: number }[] = [];
        // they stand about in twos and threes, unless they march, walk, cheer or are drawn up
        const loose = !march && !stroll && !troops && !festive && !suited;
        for (const { at, count = 12, spread = 8, deep = .6, facing: given } of spots) {
            const facing = given ?? 0, first = members.length;
            for (let i = 0; i < count; i++) {
                const n = members.length;
                let kind = cast[Math.floor(rand() * cast.length)];
                // of a few places keep the roomiest, so that nobody stands inside a neighbour
                let x = 0, z = 0, room = -1;
                for (let k = 0; k < 5 && room < metre * .8; k++) {
                    const px = at[0] + (rand() - 0.5) * spread, pz = at[2] + (rand() - 0.5) * spread * deep;
                    const free = paths.reduce((d, p) => Math.min(d, Math.hypot(p.x - px, p.z - pz)), 99);
                    if (free > room) { x = px; z = pz; room = free; }
                }
                // nobody looks like the people beside him, as far as there are others to choose from
                const beside = paths.map((p, k) => [Math.hypot(p.x - x, p.z - z), members[k].kind] as const).filter(p => p[0] < metre * 3).sort((a, b) => a[0] - b[0]).slice(0, 3).map(p => p[1]);
                for (let k = 0; k < cast.length && beside.includes(kind); k++) kind = cast[(cast.indexOf(kind) + 1) % cast.length];
                const turn = facing + (rand() - 0.5) * (troops ? .25 : .7);
                members.push({
                    kind, position: [x, at[1], z], facing: turn, size: .95 + rand() * .1, tint: palette[Math.floor(rand() * palette.length)],
                    phase: rand() * 9, clip: march ? gaitFor(march / metre, armed(kind)).clip : stroll ? 'walk' : festive ? FESTIVE[(n * 5 + (n >> 3)) % FESTIVE.length] : resting(n + seed, armed(kind)),
                });
                paths.push({ x, z, facing: turn, phase: rand(), pace: .82 + ((n * 7) % 11) * .034 });
            }
            if (loose && count > 1 && spread > metre) gather(members, first, metre, given === undefined, seed);
        }
        return { members, paths };
    }, [spots, palette, metre, seed, period, suited, troops, festive, kinds, march, stroll]);
    const drive = useCallback((live: Live[], time: number) => {
        live.forEach((p, i) => {
            const { x, z, facing, phase, pace: own } = crowd.paths[i], pace = march || metre * own;
            let along: number, turn = 0;
            if (march) along = (time * march + phase * 40) % 40 - 20;
            else {
                // up and down the same stretch, turning on the spot at either end
                const lap = 2 * stroll, d = (time * pace + phase * lap) % lap, corner = Math.min(stroll * .12, metre * .5);
                along = (d < stroll ? d : lap - d) - stroll / 2;
                const back = (at: number) => { const k = Math.min(Math.max((d - at) / corner + .5, 0), 1); return k * k * (3 - 2 * k); };
                turn = Math.PI * (back(stroll) + (d > stroll ? back(lap) : back(0) - 1));
            }
            p.x = x + Math.sin(facing) * along;
            p.z = z + Math.cos(facing) * along;
            p.facing = facing + turn;
            p.rate = gaitFor(pace / metre, p.clip === 'march').rate;
        });
    }, [crowd, march, stroll, metre]);
    return <People members={crowd.members} metre={metre} drive={march || stroll ? drive : undefined} />;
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
                <meshStandardMaterial color={floor} map={floorMap} roughness={0.8} userData={{ grain: 'mapped' }} />
            </mesh>
            <mesh receiveShadow position={[0, height / 2, back - 0.4]}>
                <boxGeometry args={[width, height, 0.8]} />
                <meshStandardMaterial color={wall} map={wallMap} roughness={0.9} userData={{ grain: 'none' }} />
            </mesh>
            {[-1, 1].map((side) => (
                <mesh key={side} receiveShadow position={[side * (width / 2 + 0.4), height / 2, back + (depth + 30) / 2]}>
                    <boxGeometry args={[0.8, height, depth + 30]} />
                    <meshStandardMaterial color={wall} map={wallMap} roughness={0.9} userData={{ grain: 'none' }} />
                </mesh>
            ))}
            <mesh position={[0, height + 0.4, back + (depth + 30) / 2]}>
                <boxGeometry args={[width + 1.6, 0.8, depth + 30]} />
                <meshStandardMaterial color={ceiling} roughness={0.9} userData={{ grain: 'none' }} />
            </mesh>
            <InstancedBoxes clean items={[
                b(0, 0.6, back + 0.1, width, 1.2, 0.3, trim),
                b(-width / 2 + 0.1, 0.6, back + (depth + 30) / 2, 0.3, 1.2, depth + 30, trim),
                b(width / 2 - 0.1, 0.6, back + (depth + 30) / 2, 0.3, 1.2, depth + 30, trim),
                b(0, height - 0.4, back + 0.15, width, 0.8, 0.4, trim),
            ]} />
        </group>
    );
}

/** Rising smoke (fires, chimneys, launch sites). */
export { SmokeColumn } from '../Flames';
