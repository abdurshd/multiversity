/* The player's own figure in a walkable scene: click the ground, tap a place label,
   or steer with W A S D / arrow keys. Opens a hotspot on arrival. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperience } from '../store';
import type { CharacterDef, ExploreBeat } from '../types';
import { HeroCharacter, type FigureMotion } from '../world/HeroCharacter';
import { useWalkHud, walker, walkTo } from './walkState';

const SPEED = 17;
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
    const ring = useRef<THREE.Mesh>(null);
    const motion = useRef<FigureMotion>({ speed: 0 });
    const held = useRef(new Set<string>());
    const heading = useRef(zone.facing ?? 0);
    const stuck = useRef(0);
    const scratch = useMemo(() => ({ forward: new THREE.Vector3(), step: new THREE.Vector3() }), []);
    const placement = useMemo(() => ({ id: def.id, position: zone.start, facing: zone.facing ?? 0 }), [def.id, zone]);

    useEffect(() => {
        walker.position.set(zone.start[0], zone.start[1], zone.start[2]);
        walker.goal = null;
        walker.goalHotspot = null;
        walker.active = true;
        useWalkHud.setState({ nearId: null, moved: false });
        const keys = held.current;
        const down = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key.toLowerCase();
            if (KEYS[key]) {
                keys.add(key);
                event.preventDefault();
            }
        };
        const up = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
        const clear = () => keys.clear();
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        window.addEventListener('blur', clear);
        return () => {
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
            } else if (walker.goal) {
                step.copy(walker.goal).sub(position).setY(0);
                const left = step.length();
                const stopAt = walker.goalHotspot ? REACH : 0.6;
                if (left <= stopAt) {
                    const id = walker.goalHotspot;
                    walker.goal = null;
                    walker.goalHotspot = null;
                    step.set(0, 0, 0);
                    if (id) {
                        state.visitHotspot(id);
                        state.openHotspot(id);
                    }
                } else step.divideScalar(left);
            }
        }

        const moving = step.lengthSq() > 0;
        if (moving) {
            const fromX = position.x;
            const fromZ = position.z;
            position.addScaledVector(step, SPEED * dt);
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
            // a wall or a prop is in the way of a clicked destination: count that as arriving
            const made = Math.hypot(position.x - fromX, position.z - fromZ);
            stuck.current = walker.goal && made < SPEED * dt * 0.3 ? stuck.current + dt : 0;
            if (walker.goal && stuck.current > 0.35) {
                const id = walker.goalHotspot;
                walker.goal = null;
                walker.goalHotspot = null;
                stuck.current = 0;
                if (id) {
                    state.visitHotspot(id);
                    state.openHotspot(id);
                }
            }
            let turn = Math.atan2(step.x, step.z) - heading.current;
            turn = Math.atan2(Math.sin(turn), Math.cos(turn));
            heading.current += turn * (1 - Math.exp(-dt * 12));
            useWalkHud.getState().setMoved(true);
        }
        motion.current.speed = moving ? SPEED : 0;

        if (root.current) {
            root.current.position.copy(position);
            root.current.rotation.y = heading.current;
        }
        if (ring.current) {
            ring.current.visible = !!walker.goal;
            if (walker.goal) ring.current.position.set(walker.goal.x, 0.25, walker.goal.z);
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
            <HeroCharacter def={def} placement={placement} scale={2.49} motion={motion} rootRef={root} nameplate={false} />
            {/* invisible floor that takes clicks and taps: go there */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[(zone.bounds[0] + zone.bounds[1]) / 2, 0.06, (zone.bounds[2] + zone.bounds[3]) / 2]}
                visible={false}
                onClick={(event) => {
                    if (event.delta > 6 || useExperience.getState().activeHotspotId) return;
                    event.stopPropagation();
                    walkTo(event.point.x, event.point.z);
                }}
            >
                <planeGeometry args={[zone.bounds[1] - zone.bounds[0] + 8, zone.bounds[3] - zone.bounds[2] + 8]} />
                <meshBasicMaterial />
            </mesh>
            <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
                <ringGeometry args={[0.9, 1.3, 28]} />
                <meshBasicMaterial color="#ffe2a3" transparent opacity={0.85} depthWrite={false} />
            </mesh>
        </>
    );
}
