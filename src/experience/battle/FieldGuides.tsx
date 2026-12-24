import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BattleDeployment, BattleSide, FieldPoint } from '../types';
import type { BattleState } from './battleSim';
import { fieldGuides } from './deployment';

const amber = '#ffdb87';
const sides: BattleSide[] = ['player', 'enemy'];

export function FieldGuides({ sim, field, colors }: {
    sim: BattleState;
    field: BattleDeployment;
    colors: Record<BattleSide, string>;
}) {
    const [x, z] = field.objective.at;
    const y = field.elevation?.(x, z) ?? 0;
    const objective = useRef<THREE.Group>(null);
    const ring = useRef<THREE.MeshBasicMaterial>(null);
    const pin = useRef<THREE.MeshBasicMaterial>(null);
    const previousSample = useRef(-1);
    const guides = useMemo(() => fieldGuides(sim.config), [sim]);
    const hues = useMemo(() => ({
        neutral: new THREE.Color(amber),
        player: new THREE.Color(colors.player),
        enemy: new THREE.Color(colors.enemy),
    }), [colors]);
    const approach = useMemo(() => sides.flatMap(side => {
        const { at, route } = field[side];
        let from = at;
        return (route ?? []).flatMap(({ at: to }) => {
            const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
            const angle = Math.atan2(dx, dz);
            const length = Math.hypot(dx, dz);
            const start = from;
            from = to;
            const count = Math.floor(length / 8);
            return Array.from({ length: count }, (_, i) => {
                const step = (i + 0.5) / count;
                const point: FieldPoint = [start[0] + dx * step, start[1] + dz * step];
                return { point, angle, side };
            });
        });
    }), [field]);

    useFrame(({ clock }) => {
        if (objective.current) {
            objective.current.position.y = 4.7 + Math.sin(clock.elapsedTime * 1.5) * 0.35;
            objective.current.rotation.y = clock.elapsedTime * 0.65;
        }
        if (sim.time - previousSample.current < 0.25) return;
        previousSample.current = sim.time;
        const nearby = { player: 0, enemy: 0 };
        for (const unit of sim.units) {
            if (unit.state === 'dead' || unit.state === 'rout') continue;
            if ((unit.x - x) ** 2 + (unit.z - z) ** 2 < 15 ** 2) nearby[unit.side]++;
        }
        const presence = nearby.player >= 3 && nearby.enemy < 3 ? 'player'
            : nearby.enemy >= 3 && nearby.player < 3 ? 'enemy' : 'neutral';
        ring.current?.color.copy(hues[presence]);
        pin.current?.color.copy(hues[presence]);
    });

    return (
        <group>
            <group position={[x, y + 0.35, z]}>
                <group ref={objective} position-y={4.7}>
                    <mesh>
                        <octahedronGeometry args={[1.1, 0]} />
                        <meshBasicMaterial ref={pin} color={amber} toneMapped={false} />
                    </mesh>
                    <mesh scale={[1.55, 1.55, 1.55]}>
                        <octahedronGeometry args={[1.1, 0]} />
                        <meshBasicMaterial color="#443526" wireframe />
                    </mesh>
                </group>
                <mesh position-y={2.5}>
                    <cylinderGeometry args={[0.075, 0.075, 4.5, 6]} />
                    <meshBasicMaterial color={amber} transparent opacity={0.56} depthWrite={false} />
                </mesh>
                <mesh rotation-x={-Math.PI / 2}>
                    <ringGeometry args={[4.2, 5.5, 42]} />
                    <meshBasicMaterial color="#211f1b" transparent opacity={0.66} depthWrite={false} />
                </mesh>
                <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
                    <ringGeometry args={[4.56, 5.12, 42]} />
                    <meshBasicMaterial ref={ring} color={amber} transparent opacity={0.93} depthWrite={false} toneMapped={false} />
                </mesh>
            </group>

            {guides.map(({ at: [gx, gz], kind }) => (
                <group key={`${gx},${gz}`} position={[gx, (field.elevation?.(gx, gz) ?? 0) + 0.65, gz]}>
                    <mesh rotation-x={-Math.PI / 2}>
                        <ringGeometry args={[kind === 'cover' ? 5.7 : 4, kind === 'cover' ? 6.2 : 4.4, 4]} />
                        <meshBasicMaterial color={amber} opacity={0.7} transparent depthWrite={false} toneMapped={false} />
                    </mesh>
                </group>
            ))}

            <instancedMesh args={[undefined, undefined, approach.length]} frustumCulled={false}
                ref={mesh => {
                    if (!mesh) return;
                    const transform = new THREE.Object3D();
                    const color = new THREE.Color();
                    approach.forEach(({ point: [gx, gz], angle, side }, index) => {
                        transform.position.set(gx, (field.elevation?.(gx, gz) ?? 0) + 0.26, gz);
                        transform.rotation.set(-Math.PI / 2, angle, 0, 'YXZ');
                        transform.updateMatrix();
                        mesh.setMatrixAt(index, transform.matrix);
                        mesh.setColorAt(index, color.set(colors[side]));
                    });
                    mesh.instanceMatrix.needsUpdate = true;
                }}>
                <planeGeometry args={[1.35, 2.8]} />
                <meshBasicMaterial transparent opacity={0.55} depthWrite={false} toneMapped={false} />
            </instancedMesh>
        </group>
    );
}
