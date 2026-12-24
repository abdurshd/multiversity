/* Scenery by the thousand: only the stretch around the rider is sent to the graphics card, in one draw call for each kind. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, DoubleSide, DynamicDrawUsage, FrontSide, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, type BufferGeometry, type Group, type Texture } from 'three';
import { sway } from '../look/foliage';
import { useRun } from './run';

export interface Spot { x: number; y: number; z: number; turn?: number; lean?: number; size?: number; tall?: number; tint?: string }

export function Scatter({ build, spots, ahead = 170, behind = 24, sways = 0, both = false, glow = 0, shadow = true, roughness = .85, metalness = 0, grain = 'none', map, cut = 0 }: {
    build: () => BufferGeometry; spots: Spot[]; ahead?: number; behind?: number;
    /** How far it bends in the wind. */
    sways?: number; both?: boolean; glow?: number; shadow?: boolean; roughness?: number; metalness?: number; grain?: 'none' | 'metal';
    /** A picture for models that carry their place on it, and how clear it may be before it counts as a hole. */
    map?: Texture | null; cut?: number;
}) {
    const run = useRun(), { going } = run;
    const { mesh, all, tints, zs } = useMemo(() => {
        const sorted = [...spots].sort((a, b) => a.z - b.z), all = new Float32Array(sorted.length * 16), tints = new Float32Array(sorted.length * 3), spot = new Object3D(), colour = new Color();
        spot.rotation.order = 'YXZ';
        sorted.forEach((s, i) => {
            spot.position.set(s.x, s.y, s.z);
            spot.rotation.set(s.lean ?? 0, s.turn ?? 0, 0);
            spot.scale.set(s.size ?? 1, (s.size ?? 1) * (s.tall ?? 1), s.size ?? 1);
            spot.updateMatrix();
            spot.matrix.toArray(all, i * 16);
            colour.set(s.tint ?? '#ffffff').toArray(tints, i * 3);
        });
        const zs = Float32Array.from(sorted, s => s.z);
        let most = 1;
        for (let i = 0, j = 0; j < zs.length; j++) { while (zs[j] - zs[i] > ahead + behind + 40) i++; most = Math.max(most, j - i + 1); }
        const material = new MeshStandardMaterial({ vertexColors: true, roughness, metalness, side: both ? DoubleSide : FrontSide, map: map ?? null, alphaTest: cut });
        if (glow) { material.emissive.set('#ffffff'); material.emissiveIntensity = glow; }
        material.userData.grain = grain;
        if (sways || glow) {
            material.onBeforeCompile = shader => {
                if (sways) sway(shader, sways.toFixed(2));
                // things that shine do so in their own colour
                if (glow) shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor;');
            };
            material.customProgramCacheKey = () => `scatter${sways}|${glow > 0}`;
        }
        const mesh = new InstancedMesh(build(), material, most);
        mesh.instanceMatrix.setUsage(DynamicDrawUsage);
        mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(most * 3), 3).setUsage(DynamicDrawUsage);
        mesh.castShadow = shadow;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        mesh.count = 0;
        return { mesh, all, tints, zs };
    }, [build, spots, ahead, behind, sways, both, glow, shadow, roughness, metalness, grain, map, cut]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshStandardMaterial).dispose(); mesh.dispose(); }, [mesh]);
    const last = useRef(NaN);
    useEffect(() => { last.current = NaN; }, [mesh]);
    useFrame(() => {
        // the lens may have gone somewhere else and look back
        const here = run.view ? run.view.eye[2] : going.z, back = run.view ? ahead : behind;
        if (Math.abs(here - last.current) < 10) return;
        last.current = here;
        let a = 0, b = 0;
        while (a < zs.length && zs[a] < here - back - 10) a++;
        b = a;
        while (b < zs.length && zs[b] < here + ahead + 10) b++;
        mesh.count = Math.min(b - a, mesh.instanceMatrix.count);
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.array.set(all.subarray(a * 16, (a + mesh.count) * 16));
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.array.set(tints.subarray(a * 3, (a + mesh.count) * 3));
        mesh.instanceColor!.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}

export interface Pose { x: number; y: number; z: number; turn: number; pitch?: number; roll?: number; size?: number }

/** A few copies of one model that move by themselves. `pose` returns null for those out of sight. */
export function Movers({ build, count, pose, roughness = .6, metalness = .2, glow = false, grain = 'metal' }: {
    build: () => BufferGeometry; count: number; pose: (i: number, out: Pose) => boolean; roughness?: number; metalness?: number; glow?: boolean; grain?: 'none' | 'metal';
}) {
    const mesh = useMemo(() => {
        const material = new MeshStandardMaterial({ vertexColors: true, roughness, metalness });
        if (glow) {
            material.emissive.set('#ffffff');
            material.emissiveIntensity = 2.4;
            material.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor;'); };
            material.customProgramCacheKey = () => 'scatter0|true';
        }
        material.userData.grain = grain;
        const mesh = new InstancedMesh(build(), material, count);
        mesh.instanceMatrix.setUsage(DynamicDrawUsage);
        mesh.castShadow = !glow;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        return mesh;
    }, [build, count, roughness, metalness, glow, grain]);
    useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshStandardMaterial).dispose(); mesh.dispose(); }, [mesh]);
    const tools = useMemo(() => ({ spot: new Object3D(), pose: { x: 0, y: 0, z: 0, turn: 0 } as Pose, matrix: new Matrix4() }), []);
    useFrame(() => {
        const { spot, pose: p } = tools;
        let n = 0;
        for (let i = 0; i < count; i++) {
            p.pitch = p.roll = 0;
            p.size = 1;
            if (!pose(i, p)) continue;
            spot.position.set(p.x, p.y, p.z);
            spot.rotation.set(-(p.pitch ?? 0), p.turn, p.roll ?? 0, 'YXZ');
            spot.scale.setScalar(p.size ?? 1);
            spot.updateMatrix();
            mesh.setMatrixAt(n++, spot.matrix);
        }
        mesh.count = n;
        mesh.visible = n > 0;
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <primitive object={mesh} />;
}

/** A place along the road that is only drawn while the rider is between two points. */
export function Stage({ from = -Infinity, to = Infinity, children }: { from?: number; to?: number; children: ReactNode }) {
    const { going } = useRun(), group = useRef<Group>(null);
    useFrame(() => { if (group.current) group.current.visible = going.z > from && going.z < to; });
    return <group ref={group}>{children}</group>;
}
