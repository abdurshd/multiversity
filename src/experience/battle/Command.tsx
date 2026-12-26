/* Point at the field and the nearest company answers: an arrow runs from the men to the pointer, a click sends them there. */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sound } from '../audio/sound';
import { inset } from '../director/fieldMoves';
import { captain } from './leadership';
import { commandCompany, companies, companyAtHand, useBattleHud, type BattleState } from './battleSim';

/** The company the pointer speaks to, read by the renderer that lights up its men. */
export const picked = { company: -1 };

const ray = new THREE.Raycaster();
const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const pointer = new THREE.Vector2();
const spot = new THREE.Vector3();

/** Where on the ground a pointer event lands; null when it points at the sky. The vector is reused. */
export function groundAt(event: PointerEvent, canvas: HTMLElement, camera: THREE.Camera, elevation?: (x: number, z: number) => number) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    ray.setFromCamera(pointer, camera);
    floor.constant = -.05;
    if (!ray.ray.intersectPlane(floor, spot)) return null;
    if (elevation) for (let i = 0; i < 3; i++) {
        floor.constant = -elevation(spot.x, spot.z);
        if (!ray.ray.intersectPlane(floor, spot)) return null;
    }
    return spot;
}

/** Playable ground around the two armies. */
const LIMIT = 105;
const DASHES = 44;
const HEAD = new THREE.Shape([[0, 1.25], [-1, -.5], [-.34, -.32], [.34, -.32], [1, -.5]].map(([x, y]) => new THREE.Vector2(x, y)));
const mark = new THREE.Object3D();
const gold = new THREE.Color('#ffe08a'), going = new THREE.Color('#8fe9ff');

export function Command({ sim, elevation }: { sim: BattleState; elevation: (x: number, z: number) => number }) {
    const canvas = useThree(s => s.gl.domElement), camera = useThree(s => s.camera);
    const open = useBattleHud(s => !s.serving && !s.intro && !s.paused && !s.targeting && !s.outcome);
    const hover = useRef<{ x: number; z: number } | null>(null);
    /** Clicked on by the player: it takes the next order wherever that is. */
    const chosen = useRef(-1);
    const dashes = useRef<THREE.InstancedMesh>(null), heads = useRef<THREE.InstancedMesh>(null);
    const groups = useMemo(() => companies(sim, []), [sim]);

    useEffect(() => {
        if (!open) return;
        const nearest = (x: number, z: number) => {
            // among his men he speaks to those beside him
            if (sim.leader) return { best: companyAtHand(sim), gap: Infinity };
            let best = -1, gap = Infinity;
            companies(sim, groups).forEach((c, i) => {
                const d = c.count ? Math.hypot(c.x - x, c.z - z) : Infinity;
                if (d < gap) { gap = d; best = i; }
            });
            return { best, gap };
        };
        const find = (event: PointerEvent) => {
            const at = groundAt(event, canvas, camera, sim.deployment?.elevation);
            return at && Math.abs(at.x) < LIMIT && Math.abs(at.z) < LIMIT ? { x: at.x, z: at.z } : null;
        };
        let down: { id: number; x: number; y: number } | null = null;
        const start = (event: PointerEvent) => {
            // the first click during a cut brings the field back; it is no order
            if (inset.on) { inset.skip(); return; }
            if (event.isPrimary && event.button === 0) down = { id: event.pointerId, x: event.clientX, y: event.clientY };
        };
        const move = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;
            hover.current = event.buttons ? null : find(event);
            canvas.style.cursor = hover.current ? 'crosshair' : '';
            picked.company = !hover.current ? -1 : chosen.current >= 0 ? chosen.current : nearest(hover.current.x, hover.current.z).best;
        };
        const end = (event: PointerEvent) => {
            if (!down || down.id !== event.pointerId) return;
            const dragged = Math.hypot(event.clientX - down.x, event.clientY - down.y) > 7;
            down = null;
            const at = dragged ? null : find(event);
            if (!at) return;
            if (sim.leader && event.pointerType === 'touch') {
                // without keys a tap leads the commander himself, and his men come when he calls
                captain.goal = at;
                sound.cue('tap');
                return;
            }
            const { best, gap } = nearest(at.x, at.z);
            if (gap < 5.5 && chosen.current !== best) {
                chosen.current = picked.company = best;
                sound.cue('tap');
                return;
            }
            if (commandCompany(sim, chosen.current >= 0 ? chosen.current : best, at.x, at.z)) sound.cue('order');
            chosen.current = -1;
        };
        const leave = () => { hover.current = null; if (chosen.current < 0) picked.company = -1; };
        canvas.addEventListener('pointerdown', start);
        canvas.addEventListener('pointermove', move);
        canvas.addEventListener('pointerup', end);
        canvas.addEventListener('pointerleave', leave);
        return () => {
            canvas.removeEventListener('pointerdown', start);
            canvas.removeEventListener('pointermove', move);
            canvas.removeEventListener('pointerup', end);
            canvas.removeEventListener('pointerleave', leave);
            canvas.style.cursor = '';
            hover.current = null;
            chosen.current = picked.company = -1;
        };
    }, [open, sim, groups, canvas, camera]);

    useFrame(() => {
        const line = dashes.current, tips = heads.current;
        if (!line || !tips) return;
        let n = 0, m = 0;
        const draw = (from: { x: number; z: number }, x: number, z: number, color: THREE.Color, flow: number) => {
            const length = Math.hypot(x - from.x, z - from.z);
            if (length < 6) return;
            const dx = (x - from.x) / length, dz = (z - from.z) / length, turn = Math.atan2(dx, dz), gap = Math.max(2.6, length / 20);
            for (let d = 4 + flow % 1 * gap; d < length - 2.6 && n < DASHES; d += gap) {
                const px = from.x + dx * d, pz = from.z + dz * d;
                mark.position.set(px, elevation(px, pz) + .3, pz);
                mark.rotation.set(-Math.PI / 2, turn, 0, 'YXZ');
                mark.scale.set(.75, gap * .55, 1);
                mark.updateMatrix();
                line.setMatrixAt(n, mark.matrix);
                line.setColorAt(n++, color);
            }
            if (m >= 6) return;
            mark.position.set(x, elevation(x, z) + .32, z);
            mark.rotation.set(-Math.PI / 2, turn + Math.PI, 0, 'YXZ');
            mark.scale.setScalar(2.5);
            mark.updateMatrix();
            tips.setMatrixAt(m, mark.matrix);
            tips.setColorAt(m++, color);
        };
        companies(sim, groups);
        sim.marches.forEach((march, i) => { if (march && groups[i].count) draw(groups[i], march.x, march.z, going, sim.time * 1.6); });
        const company = groups[picked.company];
        if (open && hover.current && company?.count) draw(company, hover.current.x, hover.current.z, gold, 0);
        line.count = n;
        tips.count = m;
        line.instanceMatrix.needsUpdate = tips.instanceMatrix.needsUpdate = true;
        if (line.instanceColor) line.instanceColor.needsUpdate = true;
        if (tips.instanceColor) tips.instanceColor.needsUpdate = true;
    });

    return <>
        <instancedMesh ref={dashes} args={[undefined, undefined, DASHES]} count={0} frustumCulled={false} renderOrder={2}>
            <planeGeometry />
            <meshBasicMaterial transparent opacity={.8} depthWrite={false} toneMapped={false} />
        </instancedMesh>
        <instancedMesh ref={heads} args={[undefined, undefined, 6]} count={0} frustumCulled={false} renderOrder={2}>
            <shapeGeometry args={[HEAD]} />
            <meshBasicMaterial transparent opacity={.92} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
        </instancedMesh>
    </>;
}
