/* The night over El Alamein, 23 October 1942: hundreds of guns flicker along the horizon, searchlights stand in the sky,
   and light guns fire tracer along the lanes to show the companies their way. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from '../world/parts';
import type { BattleState } from './battleSim';
import { Pool } from './particles';

/** Where the lamps stand, how far they lean and how fast they swing. */
const LAMPS: [x: number, z: number, lean: number, turn: number, pace: number][] = [[-74, 128, .42, 2.5, .05], [66, 134, .5, 3.6, -.042], [12, 170, .3, 3.1, .034], [-120, -150, .55, .4, .046]];
const LANES = [-46, -12, 23, 58];
const RED = new THREE.Color('#ff5a2c').multiplyScalar(2.6), GUN = new THREE.Color('#ffb264').multiplyScalar(1.5), WHITE = new THREE.Color('#ffe9c4').multiplyScalar(1.6);

function beam() {
    const g = new THREE.CylinderGeometry(11, .8, 260, 20, 1, true);
    return g.translate(0, 130, 0);
}
const light = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: /* glsl */ `varying float along; varying vec3 n, eye; void main() { along = position.y / 260.; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); n = normalize((modelViewMatrix * instanceMatrix * vec4(normal, 0.)).xyz); eye = p.xyz; gl_Position = projectionMatrix * p; }`,
    fragmentShader: /* glsl */ `varying float along; varying vec3 n, eye; void main() {
        float body = pow(abs(dot(normalize(n), normalize(eye))), 1.8);
        gl_FragColor = vec4(vec3(.62, .74, 1.) * body * (.2 * pow(1. - along, 1.7) + .02 * (1. - along)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }`,
});

export function NightSky({ sim, elevation }: { sim: BattleState; elevation: (x: number, z: number) => number }) {
    const beams = useRef<THREE.InstancedMesh>(null), spot = useMemo(() => new THREE.Object3D(), []);
    const [shape, glow] = useMemo(() => [beam(), light()] as const, []);
    const pool = useMemo(() => new Pool(240, 'glow'), []);
    const own = useRef({ now: 0, guns: 0, lanes: 0, random: mulberry32(1942) });
    useEffect(() => () => { shape.dispose(); glow.dispose(); }, [shape, glow]);
    useEffect(() => () => pool.dispose(), [pool]);
    useFrame(({ clock }, delta) => {
        const t = clock.elapsedTime, o = own.current, { random } = o, dt = Math.min(delta, .1);
        LAMPS.forEach(([x, z, lean, turn, pace], i) => {
            spot.position.set(x, 1, z);
            spot.rotation.set(lean + Math.sin(t * pace * 3 + i) * .12, turn + Math.sin(t * pace * 2 + i * 2) * .5, 0, 'YXZ');
            spot.updateMatrix();
            beams.current?.setMatrixAt(i, spot.matrix);
        });
        if (beams.current) beams.current.instanceMatrix.needsUpdate = true;
        o.now += dt;
        pool.tick(o.now);
        o.guns -= dt; o.lanes -= dt;
        if (o.guns < 0) {
            // the line of guns behind the British, and a few answers from the other side
            o.guns = .05 + random() * .16;
            const back = random() < .85, x = (random() - .5) * 520, z = back ? 230 + random() * 60 : -260 - random() * 60;
            pool.add({ x, y: 3 + random() * 5, z, life: .2 + random() * .16, from: 16, to: 34 + random() * 40, opacity: .5 + random() * .4, color: GUN });
            pool.add({ x, y: 3, z, life: .1, from: 7, to: 13, opacity: 1, color: WHITE });
        }
        if (o.lanes < 0 && !sim.outcome) {
            // five rounds, one behind the other, high over the heads of the infantry
            o.lanes = 1.1 + random() * 1.5;
            const x = LANES[Math.floor(random() * LANES.length)], lift = 9 + random() * 4;
            for (let i = 0; i < 5; i++) pool.add({ x, y: elevation(x, 96) + lift, z: 112, vx: -x * .02, vy: 2.4, vz: -96, life: 2.7, from: .34, to: .3, opacity: 1, color: RED, drag: .02, fall: 1.6, streak: 9 }, i * .17);
        }
    });
    return <>
        <instancedMesh ref={beams} args={[shape, glow, LAMPS.length]} frustumCulled={false} renderOrder={2} userData={AIRY} />
        <primitive object={pool.mesh} dispose={null} />
    </>;
}
const AIRY = { airy: true };
