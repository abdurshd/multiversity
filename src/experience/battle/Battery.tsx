/* The guns of the player's army and the men who serve them: they recoil, are run up, sponged, loaded and rammed in the order of the drill. */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BattleConfig } from '../types';
import type { ClipName } from '../people/clips';
import { Crowd, type Live, type Member } from '../people/Crowd';
import type { BattleState } from './battleSim';
import { buildBarrel, buildCarriage, buildFieldGun, buildQuickBarrel, paintedMetal } from './machines';
import { TREBUCHET, buildCounterweight, buildLimber, buildMortarBase, buildMortarTube, buildRammer, buildShellStore, buildSling, buildStone, buildTrebuchetBeam, buildTrebuchetFrame } from './ordnance';
import { GUN_METRE, PIECES, SWING, type Gun, type Piece } from './gunnery';
import { DRILL, atDrill, beam, rammer, recoil } from './gunCrew';
import { FIELD_METRE } from './scale';
import { clothOf } from './uniform';

const CLIPS: ClipName[] = ['breathe', 'look', 'crouch', 'thrust', 'run', 'walk', 'carry', 'present', 'urge', 'cheer', 'talk'];

/** Gunners carry no muskets. */
function crewKind(config: BattleConfig, piece: Piece, i: number): { kind: string; tint?: string } {
    if (piece === 'trebuchet') return { kind: 'timurid-man', tint: ['#a35a3c', '#7c6a4c', '#5d6f7d', '#a08a5c', '#8a3a32'][i % 5] };
    if (config.orders === 'future' && config.id === 'mars') return { kind: 'spacesuit', tint: '#dfe7ee' };
    if (config.era === 'musket') return config.id === 'antietam' || config.id === 'gettysburg' ? { kind: 'gunner-union', tint: ['#41527c', '#3b4b74', '#475a86'][i % 3] }
        : config.id === 'bastille' ? { kind: i % 2 ? 'sansculotte-2' : 'colonial-worker', tint: i % 2 ? undefined : '#5b6d92' }
        // the odd man has thrown off his coat
        : i % 4 === 2 ? { kind: 'colonial-worker', tint: '#4b608c' } : { kind: 'gunner-blue', tint: ['#4b608c', '#44547c', '#52658f'][i % 3] };
    return { kind: `gunner-${config.player.helmet ?? (config.era === 'ww2' ? 'm1' : 'brodie')}`, tint: clothOf(config, 'player') };
}

interface Parts { still: THREE.BufferGeometry; moving: THREE.BufferGeometry; store?: THREE.BufferGeometry }
function build(piece: Piece, paint: string): Parts {
    if (piece === 'smoothbore') return { still: buildCarriage(), moving: buildBarrel(), store: buildLimber() };
    if (piece === 'fieldgun') return { still: buildFieldGun(paint), moving: buildQuickBarrel(paint), store: buildShellStore() };
    if (piece === 'mortar') return { still: buildMortarBase(), moving: buildMortarTube() };
    return { still: buildTrebuchetFrame(), moving: buildTrebuchetBeam() };
}

const seat = new THREE.Object3D(), part = new THREE.Object3D(), whole = new THREE.Matrix4(), tip = new THREE.Vector3(), way = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
seat.rotation.order = 'YXZ';
const NOWHERE = new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0, -90, 0);

/** Where the sling hangs from the tip of the beam: the way it points, seen from the machine. */
function slingWay(t: number, turn: number) {
    // on the trough it is stretched forward under the frame, then it whips round after the beam, and hangs when all is over
    if (t < 0 || t > 6.8) return way.set(0, .08, 1);
    const k = Math.min(1, t / .7), a = turn - 1.35 + k * 1.5;
    if (t < .7) return way.set(0, Math.sin(a), -Math.cos(a));
    const s = Math.min(1, (t - .7) / .8);
    return way.set(0, Math.sin(a) * (1 - s) - s, -Math.cos(a) * (1 - s) + Math.sin(t * 3) * .25 * Math.exp(-(t - .7) * .5));
}

export function Battery({ sim, elevation }: { sim: BattleState; elevation: (x: number, z: number) => number }) {
    const { guns, config } = sim, piece = guns[0]?.piece ?? 'smoothbore', size = piece === 'trebuchet' ? FIELD_METRE : GUN_METRE;
    const shapes = useMemo(() => build(piece, config.player.color), [piece, config]);
    const extra = useMemo(() => piece === 'trebuchet' ? { weight: buildCounterweight(), sling: buildSling(), stone: buildStone() } : piece === 'smoothbore' ? { staff: buildRammer() } : {}, [piece]);
    const metal = useMemo(paintedMetal, []), skin = useMemo(() => piece === 'smoothbore' ? new THREE.MeshStandardMaterial({ color: '#a67c3f', roughness: .32, metalness: .85 }) : metal, [piece, metal]);
    useEffect(() => () => { for (const g of [...Object.values(shapes), ...Object.values(extra)]) g?.dispose(); }, [shapes, extra]);
    useEffect(() => () => { metal.dispose(); skin.dispose(); }, [metal, skin]);
    const still = useRef<THREE.InstancedMesh>(null), moving = useRef<THREE.InstancedMesh>(null), store = useRef<THREE.InstancedMesh>(null), staff = useRef<THREE.InstancedMesh>(null);
    const weight = useRef<THREE.InstancedMesh>(null), sling = useRef<THREE.InstancedMesh>(null), stone = useRef<THREE.InstancedMesh>(null);
    const drill = DRILL[piece];
    const crew = useMemo(() => guns.flatMap((gun, g) => drill.map((_, i): Member => ({ position: [gun.x, -60, gun.z], clip: 'breathe', size: .97 + ((g * 3 + i) % 5) * .015, phase: i * 1.7 + g, ...crewKind(config, piece, g * 3 + i) }))), [guns, drill, config, piece]);

    const sinceShot = useCallback((gun: Gun) => {
        const t = sim.time - gun.fired, { load } = PIECES[gun.piece];
        // before its first shot it stands loaded
        return gun.fired < -50 ? load + 9 : t;
    }, [sim]);

    const drive = useCallback((live: Live[], now: number, delta: number) => {
        guns.forEach((gun, g) => {
            const t = sinceShot(gun), h = gun.heading + gun.turn, sin = Math.sin(h), cos = Math.cos(h);
            drill.forEach((keys, i) => {
                const l = live[g * drill.length + i], { x, z, f, clip, rate } = atDrill(keys, Math.max(0, t));
                l.x = gun.x + cos * x * size + sin * z * size;
                l.z = gun.z - sin * x * size + cos * z * size;
                l.y = elevation(l.x, l.z);
                const turn = Math.atan2(Math.sin(h + f - l.facing), Math.cos(h + f - l.facing));
                l.facing += turn * (1 - Math.exp(-delta * 8));
                if (l.clip !== clip) l.since = now;
                l.clip = clip;
                l.rate = rate;
                l.fixed = true;
            });
        });
    }, [guns, drill, sinceShot, elevation, size]);

    useFrame(() => {
        const a = still.current, b = moving.current;
        if (!a || !b) return;
        guns.forEach((gun, i) => {
            const t = sinceShot(gun), h = gun.heading + gun.turn, back = recoil(piece, t), y = elevation(gun.x, gun.z), rolls = piece === 'smoothbore' ? back : 0;
            seat.position.set(gun.x - Math.sin(h) * rolls * size, y, gun.z - Math.cos(h) * rolls * size);
            seat.rotation.set(piece === 'smoothbore' && t < .3 && t > 0 ? -Math.sin(t / .3 * Math.PI) * .05 : 0, h, 0);
            seat.scale.setScalar(size);
            seat.updateMatrix();
            a.setMatrixAt(i, seat.matrix);
            part.rotation.set(0, 0, 0);
            part.scale.setScalar(1);
            if (piece === 'smoothbore') { part.position.set(0, 1.02, .3); part.rotation.x = -gun.lift; }
            else if (piece === 'fieldgun') { part.position.set(0, 1.02, .1 - back); part.rotation.x = -gun.lift; }
            else if (piece === 'mortar') { part.position.set(0, .13 - back, -.2); part.rotation.x = Math.PI / 2 - gun.lift; }
            else { part.position.set(0, TREBUCHET.axle + .16, 0); part.rotation.x = beam(t); }
            part.updateMatrix();
            b.setMatrixAt(i, whole.multiplyMatrices(seat.matrix, part.matrix));
            if (store.current) {
                // it stays where the horses left it
                const s = piece === 'smoothbore' ? [-.9, -7.4] : [-3, -3.4];
                seat.position.set(gun.x + Math.cos(gun.heading) * s[0] * size + Math.sin(gun.heading) * s[1] * size, 0, gun.z - Math.sin(gun.heading) * s[0] * size + Math.cos(gun.heading) * s[1] * size);
                seat.position.y = elevation(seat.position.x, seat.position.z);
                seat.rotation.set(0, gun.heading + .12, 0);
                seat.updateMatrix();
                store.current.setMatrixAt(i, seat.matrix);
            }
            if (staff.current) {
                const deep = rammer(t);
                // in the bore, or upright in the sponger's hand
                if (deep !== null) { part.position.set(0, 1.03, 1.24 - deep * 1.1 - rolls); part.rotation.set(-.02, 0, 0); }
                else { const man = atDrill(drill[0], Math.max(0, t)); part.position.set(man.x - .3, 2.25, man.z + .15); part.rotation.set(Math.PI / 2 - .06, 0, 0); }
                seat.position.set(gun.x, y, gun.z);
                seat.rotation.set(0, h, 0);
                seat.updateMatrix();
                part.updateMatrix();
                staff.current.setMatrixAt(i, whole.multiplyMatrices(seat.matrix, part.matrix));
            }
            if (weight.current && sling.current && stone.current) {
                const turn = beam(t), { axle, long, short } = TREBUCHET, cos = Math.cos(turn), sin = Math.sin(turn);
                const place = (mesh: THREE.InstancedMesh) => { part.updateMatrix(); mesh.setMatrixAt(i, whole.multiplyMatrices(seat.matrix, part.matrix)); };
                part.position.set(0, axle + .16 - sin * short, cos * short);
                part.rotation.set(Math.sin(t * 3.1) * .22 * Math.exp(-Math.max(0, t) * .55) * (t > 0 ? 1 : 0), 0, 0);
                place(weight.current);
                tip.set(0, axle + .16 + sin * long, -cos * long);
                slingWay(t, turn).normalize();
                part.position.copy(tip);
                part.quaternion.setFromUnitVectors(DOWN, way);
                part.scale.set(1, TREBUCHET.sling, 1);
                place(sling.current);
                part.scale.setScalar(1);
                if (t < SWING || t > 7.2) { part.position.copy(tip).addScaledVector(way, TREBUCHET.sling * .92); part.position.y = Math.max(.72, part.position.y); part.rotation.set(0, 0, 0); place(stone.current); }
                else stone.current.setMatrixAt(i, NOWHERE);
            }
        });
        for (const ref of [still, moving, store, staff, weight, sling, stone]) if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });

    if (!guns.length) return null;
    const n = guns.length;
    return <>
        <instancedMesh ref={still} args={[shapes.still, metal, n]} frustumCulled={false} castShadow receiveShadow />
        <instancedMesh ref={moving} args={[shapes.moving, skin, n]} frustumCulled={false} castShadow />
        {shapes.store && <instancedMesh ref={store} args={[shapes.store, metal, n]} frustumCulled={false} castShadow receiveShadow />}
        {extra.staff && <instancedMesh ref={staff} args={[extra.staff, metal, n]} frustumCulled={false} castShadow />}
        {extra.weight && <instancedMesh ref={weight} args={[extra.weight, metal, n]} frustumCulled={false} castShadow />}
        {extra.sling && <instancedMesh ref={sling} args={[extra.sling, metal, n]} frustumCulled={false} castShadow />}
        {extra.stone && <instancedMesh ref={stone} args={[extra.stone, metal, n]} frustumCulled={false} castShadow />}
        <Crowd members={crew} metre={FIELD_METRE} clips={CLIPS} drive={drive} />
    </>;
}
