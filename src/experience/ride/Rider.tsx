/* The courier on his horse, seen from behind for a minute and more: a gallop that follows the speed, a cloak in the wind, the case with the letter. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, Color, DoubleSide, type Group, MeshStandardMaterial, PlaneGeometry } from 'three';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { SADDLE } from '../people/casting';
import type { ClipName } from '../people/clips';
import { Model } from '../world/Model';
import { buildSatchel } from './steppeKit';
import { useRun } from './run';
import { refold } from '../look/refold';

const PAIR: Member[] = [{ kind: 'horse', position: [0, 0, 0], clip: 'run', size: 1.06 }, { kind: 'timurid-archer', position: [0, SADDLE.horse * 1.06, -.06], clip: 'ride', tint: '#3f6f8c' }];
const GAITS: ClipName[] = ['idle', 'walk', 'run'];
const ACROSS = 10, DOWN = 12;

function Cloak() {
    const run = useRun();
    const { shape, paint, rest } = useMemo(() => {
        const shape = new PlaneGeometry(1, 1, ACROSS, DOWN), paint = new MeshStandardMaterial({ color: '#8f2b26', side: DoubleSide, roughness: .92 });
        const colours = new Float32Array(shape.attributes.position.count * 3), c = new Color();
        for (let i = 0; i < shape.attributes.position.count; i++) c.set(shape.attributes.uv.getY(i) < .1 ? '#caa15a' : '#ffffff').toArray(colours, i * 3);
        shape.setAttribute('color', new BufferAttribute(colours, 3));
        paint.vertexColors = true;
        return { shape, paint, rest: Array.from({ length: shape.attributes.uv.count }, (_, i) => [shape.attributes.uv.getX(i) - .5, 1 - shape.attributes.uv.getY(i)]) };
    }, []);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame(() => {
        const { going } = run, p = shape.attributes.position, blow = Math.min(1, going.speed / 11), t = run.still ? 0 : run.clock * (5 + blow * 5);
        rest.forEach(([u, v], i) => {
            // it hangs when he stands and streams out behind at a gallop
            const wide = (.44 + v * .42) * (1 - Math.abs(u) * .1), out = v * (.16 + blow * .82), fall = v * (1.02 - blow * .58), wave = v * v * (.05 + blow * .13);
            p.setXYZ(i, u * wide + Math.sin(t * .7 + v * 3) * wave * .5, .02 - fall + Math.sin(t - v * 5 + u * 2.4) * wave - u * u * .12 * (1 - v), -.05 - out - (.25 - u * u) * .22 * (1 - blow * .6) + Math.sin(t * 1.3 - v * 6 + u * 4) * wave * .35);
        });
        p.needsUpdate = true;
        refold(shape);
    });
    return <mesh geometry={shape} material={paint} castShadow receiveShadow />;
}

export function Rider() {
    const run = useRun(), body = useRef<Group>(null), gear = useRef<Group>(null), cloak = useRef<Group>(null);
    const phase = useRef({ gait: 'run' as ClipName, at: 0 });
    const drive = useMemo(() => (live: Live[], time: number, dt: number) => {
        const { going } = run, p = phase.current, gait: ClipName = going.speed < .25 ? 'idle' : going.speed < 3.4 ? 'walk' : 'run';
        if (gait !== p.gait) { p.gait = gait; p.at = 0; }
        // the stride grows longer with speed, not only faster
        p.at += dt * (gait === 'idle' ? 1 : gait === 'walk' ? going.speed / .96 * .55 : (.62 + going.speed / 13 * .95) * (going.air ? .35 : 1));
        live[0].clip = gait;
        live[0].since = time - p.at;
        const beat = gait === 'run' ? Math.sin(p.at * 9.6) : 0, lift = beat * .045 * Math.min(1, going.speed / 9);
        live[1].y = PAIR[1].position[1] + lift;
        live[1].pitch = going.speed / 13 * .2 + beat * .03;
        gear.current?.position.setY(lift * .7);
        cloak.current?.position.set(0, 2.02 + lift, .02 + going.speed / 13 * .28);
    }, [run]);
    useFrame(() => {
        const { going } = run, g = body.current;
        if (!g) return;
        g.position.set(going.x, going.y, going.z);
        g.rotation.set(-going.pitch, going.head + going.steer * .06, -going.lean, 'YXZ');
        // clods of snow from the hind feet
        if (going.speed > 5 && !going.air && !going.over && run.random() < going.speed * .1) {
            const deep = 1 + going.wild * 1.4, side = run.random() < .5 ? .16 : -.16, sin = Math.sin(going.head), cos = Math.cos(going.head);
            run.puff({ x: going.x - sin * .7 + cos * side, y: going.y + .06, z: going.z - cos * .7 - sin * side, vx: sin * going.speed * .35 + (run.random() - .5) * 1.6, vy: .9 + run.random() * 1.2 * deep, vz: cos * going.speed * .35 + (run.random() - .5) * 1.6, size: .3 * deep, grow: 1.1 * deep, life: .5 + run.random() * .4, dense: .26 });
        }
        // both horse and man are short of breath in this cold
        if (run.random() < .1) run.puff({ x: going.x + Math.sin(going.head) * 1.5, y: going.y + 1.55, z: going.z + Math.cos(going.head) * 1.5, vx: Math.sin(going.way) * going.speed * .8, vy: .35, vz: Math.cos(going.way) * going.speed * .8, size: .08, grow: .75, life: .8, dense: .2 });
    });
    return <group ref={body}>
        <Crowd members={PAIR} clips={GAITS} drive={drive} />
        <group ref={gear}><Model build={buildSatchel} metalness={.05} grain="none" /></group>
        <group ref={cloak}><Cloak /></group>
    </group>;
}
