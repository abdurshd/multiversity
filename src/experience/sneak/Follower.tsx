/* Eino Rahja, two steps behind, wherever the walker goes; and the bandage that keeps a well-known face out of the light. */
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Quaternion, Vector3, type Group, type Object3D } from 'three';
import { Person, type Gait } from '../people/Person';
import { boneName } from '../people/clips';
import { Bend } from './Bend';
import { barred } from './night';
import { useStage } from './stage';

const BEHIND = 1.5;

export function Follower({ model, tint }: { model: string; tint: string }) {
    const stage = useStage(), root = useRef<Group>(null), gait = useRef<Gait>({ speed: 0 }), low = useRef(0), clip = 'breathe';
    const way = useMemo(() => { const { x, z, face } = stage.night.me; return { trail: [[x, z]] as [number, number][], x: x - Math.sin(face) * BEHIND, z: z - Math.cos(face) * BEHIND, face, out: .9 }; }, [stage]);
    useFrame((_, delta) => {
        const { me } = stage.night, dt = Math.min(delta, .1), last = way.trail[way.trail.length - 1];
        // put back at a corner: he is there already
        if (Math.hypot(me.x - last[0], me.z - last[1]) > 3) { way.trail = [[me.x, me.z]]; way.x = me.x + .9; way.z = me.z + .5; }
        else if (Math.hypot(me.x - last[0], me.z - last[1]) > .25) way.trail.push([me.x, me.z]);
        const gap = Math.hypot(me.x - way.x, me.z - way.z);
        while (way.trail.length > 1 && Math.hypot(way.trail[0][0] - way.x, way.trail[0][1] - way.z) < .3) way.trail.shift();
        const [tx, tz] = way.trail[0], dx = tx - way.x, dz = tz - way.z, d = Math.hypot(dx, dz), want = gap > BEHIND && d > .05 ? Math.min(2.7, (gap - BEHIND) * 2.4 + me.speed * .9) : 0;
        gait.current.speed += MathUtils.clamp(want - gait.current.speed, -8 * dt, 6 * dt);
        const by = Math.min(d, gait.current.speed * dt);
        if (by > 0) { way.x += dx / d * by; way.z += dz / d * by; }
        const to = by > .002 ? Math.atan2(dx, dz) : stage.night.caught ? Math.atan2(stage.night.caught.x - way.x, stage.night.caught.z - way.z) : way.face;
        way.face += Math.atan2(Math.sin(to - way.face), Math.cos(to - way.face)) * (1 - Math.exp(-dt * 8));
        low.current += ((me.low ? 1 : 0) - low.current) * (1 - Math.exp(-dt * 7));
        // beside him where there is room, so that he does not stand in the picture
        const out = [.95, .5, 0].find(d => !barred(stage.night, way.x - Math.cos(way.face) * d, way.z + Math.sin(way.face) * d)) ?? 0;
        way.out += (out - way.out) * (1 - Math.exp(-dt * 3));
        root.current?.position.set(way.x - Math.cos(way.face) * way.out, 0, way.z + Math.sin(way.face) * way.out); root.current?.rotation.set(0, way.face, 0);
    }, -4);
    return <><Person model={model} tint={tint} gait={gait} rootRef={root} clip={clip} phase={3} /><Bend root={root} metre={stage.night.course.metre} pose={() => [low.current, 0]} /></>;
}

const at = new Vector3(), turn = new Quaternion(), above = new Quaternion();
/** A handkerchief tied under the chin and over the head, as if for a toothache. */
export function Bandage({ root }: { root: RefObject<Group | null> }) {
    const cloth = useRef<Group>(null), head = useRef<Object3D | undefined>(undefined);
    useFrame(() => {
        head.current ??= root.current?.getObjectByName(boneName('Bip01 Head'));
        const band = cloth.current;
        if (!band) return;
        band.visible = !!head.current;
        if (!head.current || !band.parent || !root.current) return;
        head.current.updateWorldMatrix(true, false);
        band.position.copy(band.parent.worldToLocal(at.setFromMatrixPosition(head.current.matrixWorld)));
        head.current.getWorldQuaternion(turn);
        band.quaternion.copy(band.parent.getWorldQuaternion(above).invert().multiply(turn));
    });
    return <group ref={cloth}><group position={[.07, 0, 0]} rotation-x={Math.PI / 2} scale={[1.32, .9, 1.5]}><mesh castShadow><torusGeometry args={[.1, .016, 8, 40]} /><meshStandardMaterial color="#d9d3c4" roughness={.95} /></mesh></group></group>;
}
