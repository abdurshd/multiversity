/* The player's own figure in a walkable scene: click the ground, tap a place label,
   or steer with W A S D / arrow keys. Opens a hotspot on arrival. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../store';
import { groundOf, sound } from '../audio/sound';
import { finishLesson } from '../tutorial';
import { walkRoute } from './route';
import { closeness, streets } from './streets';
import type { CharacterDef, ExploreBeat, FieldPoint } from '../types';
import { HeroCharacter, type FigureMotion } from '../world/HeroCharacter';
import { useWalkHud, walker, walkTo } from './walkState';

/** Scene units a second at an easy jog, and with Shift held or after a double click. */
const SPEED = 11.4;
const SPRINT = 17.5;
/** Stop this far from a hotspot instead of standing on top of it. */
const REACH = 6.5;
const NEAR = 10;
const KEYS: Record<string, [number, number]> = {
    w: [0, 1], arrowup: [0, 1], s: [0, -1], arrowdown: [0, -1],
    a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0],
};

export function PlayerWalker({ beat, def }: { beat: ExploreBeat; def: CharacterDef }) {
    const zone = beat.walk!;
    const root = useRef<THREE.Group>(null);
    const trail = useRef<THREE.InstancedMesh>(null);
    const ring = useRef<THREE.Mesh>(null);
    const motion = useRef<FigureMotion>({ speed: 0 });
    const held = useRef(new Set<string>());
    const sprint = useRef(false);
    /** The direction the keys ask for. */
    const wanted = useRef(0);
    /** Speed now, how far the body leans into a turn, and ground covered since the last footfall. */
    const gait = useRef({ speed: 0, lean: 0, tilt: 0, stride: 0 });
    const heading = useRef(zone.facing ?? 0);
    const planned = useRef<THREE.Vector3 | null>(null);
    const route = useRef<FieldPoint[]>([]);
    const scratch = useMemo(() => ({ matrix: new THREE.Matrix4(), forward: new THREE.Vector3(), step: new THREE.Vector3() }), []);
    const placement = useMemo(() => ({ id: def.id, position: zone.start, facing: zone.facing ?? 0 }), [def.id, zone]);

    useEffect(() => {
        walker.position.set(zone.start[0], zone.start[1], zone.start[2]);
        walker.goal = null;
        walker.goalHotspot = null;
        walker.active = true;
        walker.heading = heading.current;
        walker.pace = 0;
        gait.current = { speed: 0, lean: 0, tilt: 0, stride: 0 };
        useWalkHud.setState({ ready: true, nearId: null, moved: false });
        const keys = held.current;
        const down = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key.toLowerCase();
            if (key === 'shift') sprint.current = true;
            if (KEYS[key]) {
                keys.add(key);
                event.preventDefault();
            }
        };
        const up = (event: KeyboardEvent) => {
            if (event.key === 'Shift') sprint.current = false;
            keys.delete(event.key.toLowerCase());
        };
        const clear = () => { keys.clear(); sprint.current = false; };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        window.addEventListener('blur', clear);
        return () => {
            useWalkHud.setState({ ready: false, nearId: null });
            walker.active = false;
            walker.goal = null;
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
            window.removeEventListener('blur', clear);
        };
    }, [zone]);

    useFrame(({ camera }, delta) => {
        const dt = Math.min(delta, 0.1);
        const state = useExperience.getState();
        const open = state.activeHotspotId;
        const position = walker.position;
        const { forward, step } = scratch;
        step.set(0, 0, 0);

        const g = gait.current, near = Math.max(.72, closeness(beat.environment));
        const top = (sprint.current || walker.goal && walker.hurry ? SPRINT : SPEED) * near;
        // weight: he gathers speed, and brakes harder than he starts
        const pick = 30 * near * dt, brake = 44 * near * dt;
        let stride = 0, steering = false;
        if (!open) {
            let kx = 0;
            let kz = 0;
            for (const key of held.current) {
                kx += KEYS[key][0];
                kz += KEYS[key][1];
            }
            if (kx || kz) {
                // keys steer relative to the camera and cancel any click destination
                walker.goal = null;
                walker.goalHotspot = null;
                camera.getWorldDirection(forward);
                forward.y = 0;
                forward.normalize();
                step.set(forward.x * kz - forward.z * kx, 0, forward.z * kz + forward.x * kx).normalize();
                wanted.current = Math.atan2(step.x, step.z);
                steering = true;
            } else if (walker.goal) {
                const goal = walker.goal;
                if (planned.current !== goal) {
                    planned.current = goal;
                    route.current = walkRoute(zone, [position.x, position.z], [goal.x, goal.z],
                        walker.goalHotspot ? REACH - .4 : .4);
                }
                const path = route.current;
                while (path.length && Math.hypot(path[0][0] - position.x, path[0][1] - position.z) < .1) path.shift();
                if (path.length) {
                    step.set(path[0][0] - position.x, 0, path[0][1] - position.z);
                    let left = step.length();
                    for (let i = 1; i < path.length; i++) left += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
                    // slow down over the last steps instead of stopping dead
                    g.speed = Math.min(g.speed + pick, top, Math.sqrt(2 * 26 * near * left) + 1.5);
                    stride = Math.min(g.speed * dt, step.length());
                    step.normalize();
                } else {
                    const id = walker.goalHotspot;
                    walker.goal = null;
                    walker.goalHotspot = null;
                    if (id && Math.hypot(position.x - goal.x, position.z - goal.z) <= REACH) {
                        state.visitHotspot(id);
                        state.openHotspot(id);
                    }
                }
            }
        }

        const wish = step.lengthSq() > 0;
        if (steering || !wish) {
            if (wish) {
                // a sharp turn costs speed, and the first steps follow the way he faces
                let off = Math.atan2(step.x, step.z) - heading.current;
                off = Math.atan2(Math.sin(off), Math.cos(off));
                const aim = top * Math.max(.2, Math.cos(Math.min(Math.abs(off), 1.45)));
                g.speed = g.speed > aim ? Math.max(aim, g.speed - brake) : Math.min(aim, g.speed + pick);
                forward.set(Math.sin(heading.current), 0, Math.cos(heading.current));
                step.lerp(forward, Math.min(.75, Math.abs(off) * .5)).normalize();
            } else {
                g.speed = Math.max(0, g.speed - brake);
                if (g.speed > .05) step.set(Math.sin(heading.current), 0, Math.cos(heading.current));
            }
            stride = g.speed * dt;
        }
        if (open && g.speed < 1) {
            // face the person or the thing you stopped for
            const spot = beat.hotspots.find(h => h.id === open);
            if (spot) {
                const off = Math.atan2(spot.position[0] - position.x, spot.position[2] - position.z) - heading.current;
                heading.current += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 4));
            }
        }
        const moving = step.lengthSq() > 0 && stride > 0;
        if (moving) {
            const fromX = position.x, fromZ = position.z;
            position.addScaledVector(step, stride);
            const [minX, maxX, minZ, maxZ] = zone.bounds;
            position.x = THREE.MathUtils.clamp(position.x, minX, maxX);
            position.z = THREE.MathUtils.clamp(position.z, minZ, maxZ);
            for (const [bx, bz, radius] of zone.blocks ?? []) {
                const dx = position.x - bx;
                const dz = position.z - bz;
                const gap = Math.hypot(dx, dz);
                if (gap < radius && gap > 0.001) {
                    position.x = bx + (dx / gap) * radius;
                    position.z = bz + (dz / gap) * radius;
                }
            }
            // nobody runs on the spot against a wall
            const went = Math.hypot(position.x - fromX, position.z - fromZ);
            if (went < stride * .5) g.speed = Math.max(went / Math.max(dt, .001), g.speed - brake * 2, 0);
            const aim = steering ? wanted.current : Math.atan2(step.x, step.z);
            let turn = aim - heading.current;
            turn = wish ? Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 9)) : 0;
            heading.current += turn;
            g.lean += (THREE.MathUtils.clamp(-turn / Math.max(dt, .001) * g.speed / SPRINT * .055, -.16, .16) - g.lean) * (1 - Math.exp(-dt * 7));
            g.stride += stride;
            const metre = 2.84 * near, jog = g.speed > 7 * near;
            if (g.stride > (jog ? 1.3 : .8) * metre) {
                g.stride = 0;
                sound.step(groundOf(beat.environment), g.speed / (SPRINT * near));
            }
            if (wish && !useWalkHud.getState().moved) {
                finishLesson('walk');
                useWalkHud.getState().setMoved(true);
            }
        }
        if (!moving) { g.speed = 0; g.lean *= Math.exp(-dt * 7); g.stride = 0; }
        g.tilt += (((wish ? Math.max(0, 1 - g.speed / top) : -Math.min(1, g.speed / 8)) * .09) * (moving ? 1 : 0) - g.tilt) * (1 - Math.exp(-dt * 9));
        motion.current.speed = g.speed;
        walker.heading = heading.current;
        walker.pace = g.speed / (SPEED * near);

        if (root.current) {
            root.current.position.copy(position);
            root.current.rotation.set(g.tilt, heading.current, g.lean, 'YXZ');
        }
        if (ring.current) {
            ring.current.visible = !!walker.goal;
            if (walker.goal) ring.current.position.set(walker.goal.x, zone.start[1] + .16, walker.goal.z);
        }
        if (trail.current) {
            const path = trail.current;
            path.count = 0;
            if (walker.goal) {
                let x = position.x, z = position.z, offset = 1.8;
                const spacing = Math.max(2.2, position.distanceTo(walker.goal) / 24);
                for (const [tx, tz] of route.current) {
                    const length = Math.hypot(tx - x, tz - z);
                    while (offset < length && path.count < 28) {
                        const { matrix } = scratch;
                        matrix.makeTranslation(x + (tx - x) * offset / length, zone.start[1] + .16, z + (tz - z) * offset / length);
                        path.setMatrixAt(path.count++, matrix);
                        offset += spacing;
                    }
                    x = tx;
                    z = tz;
                    offset -= length;
                }
                path.instanceMatrix.needsUpdate = true;
            }
        }

        let nearId: string | null = null;
        let best = NEAR;
        for (const hotspot of beat.hotspots) {
            const gap = Math.hypot(hotspot.position[0] - position.x, hotspot.position[2] - position.z);
            if (gap < best) {
                best = gap;
                nearId = hotspot.id;
            }
        }
        useWalkHud.getState().setNear(open ? null : nearId);
    });

    return (
        <>
            <HeroCharacter def={def} model={def.id === 'witness' && beat.environment !== 'samarkand-day' ? streets[beat.environment]?.model ?? `witness-${beat.environment}` : def.id} placement={placement} scale={def.id === 'witness' && streets[beat.environment]?.scale || (beat.environment === 'mars-2150' ? 1.46 : beat.environment === 'samarkand-day' ? .74 : beat.environment === 'earth-2100' ? 1.66 : def.id === 'witness' ? 1.55 : 2.49)} motion={motion} rootRef={root} nameplate={false} />
            {/* invisible floor that takes clicks and taps: go there */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[(zone.bounds[0] + zone.bounds[1]) / 2, zone.start[1] - .1, (zone.bounds[2] + zone.bounds[3]) / 2]}
                visible={false}
                onClick={(event) => {
                    if (event.delta > 6 || useExperience.getState().activeHotspotId) return;
                    event.stopPropagation();
                    walkTo(event.point.x, event.point.z);
                }}
                onDoubleClick={(event) => {
                    if (useExperience.getState().activeHotspotId) return;
                    event.stopPropagation();
                    walkTo(event.point.x, event.point.z, undefined, true);
                }}
            >
                <planeGeometry args={[zone.bounds[1] - zone.bounds[0] + 8, zone.bounds[3] - zone.bounds[2] + 8]} />
                <meshBasicMaterial />
            </mesh>
            <instancedMesh ref={trail} args={[undefined, undefined, 28]} frustumCulled={false}>
                <octahedronGeometry args={[.29, 0]} />
                <meshBasicMaterial color="#ffdc8a" toneMapped={false} />
            </instancedMesh>
            <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                <ringGeometry args={[0.9, 1.3, 28]} />
                <meshBasicMaterial color="#ffe2a3" transparent opacity={0.85} depthWrite={false} />
            </mesh>
        </>
    );
}
