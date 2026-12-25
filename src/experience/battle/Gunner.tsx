/* The player at the gun: the mouse heaves it round and raises it, a click fires. One quiet mark shows where the shot will touch the ground;
   it lights up when the crew has loaded. */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sound } from '../audio/sound';
import { finishLesson } from '../tutorial';
import { useBattleHud, type BattleState } from './battleSim';
import { fireGun, foresee, GUN_METRE, gunOf, layGun, loaded, PIECES, type Piece } from './gunnery';
import { recoil } from './gunCrew';
import { captain } from './leadership';
import { FIELD_METRE } from './scale';

/** Where the eye of whoever lays the gun is, in metres from its axle, and the angle of the lens. */
const EYE: Record<Piece, { at: [number, number, number]; nod: number; fov: number }> = {
    smoothbore: { at: [.06, 2.06, -3.5], nod: -.135, fov: 48 },
    fieldgun: { at: [.42, 2.42, -4], nod: -.125, fov: 48 },
    mortar: { at: [.5, 2.05, -3.6], nod: -.12, fov: 50 },
    trebuchet: { at: [3.6, 3.7, -9.2], nod: -.02, fov: 54 },
};
const seat = { position: new THREE.Vector3(), target: new THREE.Vector3(), fov: 48 };

/** Over the barrel; null while nobody serves a gun. The result is reused. */
export function overBarrel(sim: BattleState): typeof seat | null {
    const gun = gunOf(sim);
    if (!gun) return null;
    const { at: [x, y, z], nod, fov } = EYE[gun.piece], size = gun.piece === 'trebuchet' ? FIELD_METRE : GUN_METRE, way = gun.heading + gun.turn, sin = Math.sin(way), cos = Math.cos(way);
    const height = (u: number, v: number) => sim.deployment?.elevation?.(u, v) ?? 0;
    // he is pushed a little by the shot
    const back = recoil(gun.piece, sim.time - gun.fired) * .3, px = gun.x + cos * x * size + sin * (z - back) * size, pz = gun.z - sin * x * size + cos * (z - back) * size;
    seat.position.set(px, Math.max(height(gun.x, gun.z), height(px, pz)) + y * size, pz);
    const { low, high } = PIECES[gun.piece], raised = gun.piece === 'mortar' || gun.piece === 'trebuchet' ? 0 : (gun.lift - (low + high) / 2) * .55, pitch = nod + raised;
    // nearer than the controls' longest arm, which would else push the eye forward past the gun
    seat.target.set(px + sin * 14, seat.position.y + Math.tan(pitch) * 14, pz + cos * 14);
    seat.fov = fov;
    return seat;
}

/** A small open arrowhead whose tip touches the place. */
function notch() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const g = canvas.getContext('2d')!;
    g.lineCap = g.lineJoin = 'round';
    for (const [wide, ink] of [[17, '#0b1114b0'], [8, '#ffffff']] as const) {
        g.strokeStyle = ink; g.lineWidth = wide;
        g.beginPath(); g.moveTo(17, 46); g.lineTo(48, 82); g.lineTo(79, 46); g.stroke();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
}
const READY = new THREE.Color('#ffe2a0'), MASKED = new THREE.Color('#e08a62');

export function Gunner({ sim, elevation }: { sim: BattleState; elevation: (x: number, z: number) => number }) {
    const canvas = useThree(s => s.gl.domElement);
    const serving = useBattleHud(s => s.serving);
    const mark = useRef<THREE.Sprite>(null), balls = useRef<THREE.InstancedMesh>(null);
    const map = useMemo(notch, []);
    useEffect(() => () => map.dispose(), [map]);
    const spot = useRef({ x: 0, y: 0, z: 0, wait: 0, masked: false, ready: false, far: 60 });
    const helper = useMemo(() => new THREE.Object3D(), []);

    useEffect(() => {
        if (!serving) return;
        const lay = (event: PointerEvent) => {
            const box = canvas.getBoundingClientRect(), u = (event.clientX - box.left) / box.width * 2 - 1, v = 1 - (event.clientY - box.top) / box.height * 2;
            // the whole traverse lies within the middle of the picture
            layGun(sim, u * 1.25, v * 1.5);
        };
        const fire = () => {
            const hud = useBattleHud.getState();
            if (hud.paused || hud.intro || !fireGun(sim)) return;
            finishLesson('gun');
            const piece = gunOf(sim)?.piece;
            if (piece === 'trebuchet') sound.thud(); else sound.cannon(piece === 'mortar');
        };
        let down: { id: number; x: number; y: number } | null = null;
        const start = (event: PointerEvent) => { if (event.isPrimary && event.button === 0) { down = { id: event.pointerId, x: event.clientX, y: event.clientY }; lay(event); } };
        const end = (event: PointerEvent) => {
            if (!down || down.id !== event.pointerId) return;
            const dragged = event.pointerType === 'touch' && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 9;
            down = null;
            if (!dragged) fire();
        };
        const key = (event: KeyboardEvent) => {
            if (event.code !== 'Space' || event.repeat) return;
            event.preventDefault();
            event.stopPropagation();
            fire();
        };
        canvas.addEventListener('pointermove', lay);
        canvas.addEventListener('pointerdown', start);
        canvas.addEventListener('pointerup', end);
        window.addEventListener('keydown', key, true);
        canvas.style.cursor = 'none';
        return () => {
            canvas.removeEventListener('pointermove', lay);
            canvas.removeEventListener('pointerdown', start);
            canvas.removeEventListener('pointerup', end);
            window.removeEventListener('keydown', key, true);
            canvas.style.cursor = '';
        };
    }, [serving, canvas, sim]);

    useFrame(({ camera }, delta) => {
        // ── what is in the air ──
        const mesh = balls.current;
        if (mesh) {
            let n = 0;
            for (const s of sim.shots) {
                if (s.age < 0 || n >= 12) continue;
                helper.position.set(s.x, s.y + .2, s.z);
                helper.rotation.set(s.age * 9, 0, s.age * 4);
                helper.scale.setScalar(s.piece === 'trebuchet' ? .52 : s.piece === 'smoothbore' ? .2 : .17);
                helper.updateMatrix();
                mesh.setMatrixAt(n++, helper.matrix);
            }
            mesh.count = n;
            mesh.instanceMatrix.needsUpdate = true;
        }
        // ── the mark ──
        const gun = gunOf(sim), sprite = mark.current, m = spot.current;
        if (useBattleHud.getState().serving !== !!gun) useBattleHud.setState({ serving: !!gun });
        if (!sprite) return;
        sprite.visible = !!gun && !sim.outcome;
        if (!gun) { m.wait = 0; m.ready = true; return; }
        const ready = loaded(sim, gun);
        if (ready && !m.ready) sound.cue('tap');
        m.ready = ready;
        m.wait -= delta;
        if (m.wait <= 0) {
            m.wait = .05;
            const at = foresee(sim, gun);
            m.x = at.x; m.z = at.z; m.masked = at.masked; m.y = elevation(at.x, at.z); m.far = at.far;
        }
        sprite.position.set(m.x, m.y + .1, m.z);
        const far = camera.position.distanceTo(sprite.position);
        sprite.scale.setScalar(far * .034);
        const { material } = sprite;
        material.color.copy(m.masked ? MASKED : READY);
        material.opacity += ((ready ? m.masked ? .7 : .95 : .22) - material.opacity) * (1 - Math.exp(-delta * 7));
        // he himself stands behind it all
        const way = gun.heading + gun.turn, back = gun.piece === 'trebuchet' ? 24 : 9;
        captain.x = gun.x - Math.sin(way) * back; captain.z = gun.z - Math.cos(way) * back;
        captain.heading = way;
    });

    const iron = !sim.guns.length || sim.guns[0].piece !== 'trebuchet';
    return <>
        <sprite ref={mark} visible={false} center={[.5, .12]} renderOrder={9}>
            <spriteMaterial map={map} transparent opacity={0} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
        </sprite>
        <instancedMesh ref={balls} args={[undefined, undefined, 12]} count={0} frustumCulled={false} castShadow>
            <icosahedronGeometry args={[1, 2]} />
            <meshStandardMaterial color={iron ? '#1c1d20' : '#8b8479'} roughness={iron ? .5 : 1} metalness={iron ? .6 : 0} />
        </instancedMesh>
    </>;
}
