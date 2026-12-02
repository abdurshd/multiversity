import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../../types';

type Pose = 'listen' | 'talk' | 'queue' | 'serve' | 'read' | 'write';
export type Citizen = { position: Vec3; facing: number; variant: number; pose: Pose; seated?: boolean };
type Body = { matrix: THREE.Matrix4; skin: string; hair: string; coat: string; shirt: string; pose: Pose; seated: boolean };
const coats = ['#364858', '#7d5040', '#3c5e54', '#786548', '#424657', '#63534e', '#7a685d', '#474e45'];
const skin = ['#d3a27f', '#ba8566', '#c39575', '#a9775b', '#d1aa94'];
const hair = ['#332a27', '#47352b', '#807e73', '#513730', '#a5977e'];
const shirts = ['#e7d7ba', '#b6aa8c', '#acc4bc', '#bf9674'];

export function Citizens({ people }: { people: Citizen[] }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const colored = useRef<THREE.InstancedMesh | null>(null);
    const papers = useRef<THREE.InstancedMesh>(null);
    const bodies = useMemo<Body[]>(() => people.map(person => {
        const transform = new THREE.Object3D();
        const height = .94 + person.variant % 6 * .022;
        transform.position.set(...person.position);
        transform.rotation.y = person.facing;
        transform.scale.set(.91 + person.variant % 4 * .075, height, 1);
        transform.updateMatrix();
        return {
            matrix: transform.matrix,
            coat: coats[person.variant % coats.length],
            skin: skin[person.variant % skin.length],
            hair: hair[Math.floor(person.variant / 2) % hair.length],
            shirt: shirts[person.variant % shirts.length],
            pose: person.pose, seated: !!person.seated,
        };
    }), [people]);
    const scratch = useMemo(() => ({
        item: new THREE.Object3D(), color: new THREE.Color(), a: new THREE.Vector3(), b: new THREE.Vector3(),
        axis: new THREE.Vector3(0, 1, 0), matrix: new THREE.Matrix4(),
    }), []);
    const reduceMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        const mesh = ref.current;
        if (!mesh || (reduceMotion && colored.current === mesh)) return;
        const time = reduceMotion ? 0 : clock.elapsedTime;
        const paint = colored.current !== mesh;
        let slot = 0;
        let paperSlot = 0;
        for (let index = 0; index < bodies.length; index++) {
            const body = bodies[index];
            const { item, color, a, b, axis, matrix } = scratch;
            const t = time + index * 1.83;
            const lean = Math.sin(t * .85) * .026;
            const headX = Math.sin(t * .66) * (body.pose === 'talk' ? .048 : .022);
            const hip = body.seated ? .58 : .91;
            const neck = hip + .53;
            const face = neck + .19;
            const busy = body.pose === 'write' || body.pose === 'serve' || body.pose === 'read';
            const reach = busy ? .24 : body.pose === 'talk' ? .16 : 0;
            const put = (tone: string) => {
                item.updateMatrix();
                mesh.setMatrixAt(slot, matrix.multiplyMatrices(body.matrix, item.matrix));
                if (paint) mesh.setColorAt(slot, color.set(tone));
                slot++;
            };
            const sculpt = (tone: string, p: Vec3, size: Vec3, twist = 0) => {
                item.position.set(...p);
                item.scale.set(...size);
                item.rotation.set(0, twist, 0);
                put(tone);
            };
            const limb = (tone: string, start: Vec3, end: Vec3, width: number, depth: number) => {
                a.set(...start);
                b.set(...end).sub(a);
                item.position.copy(a).addScaledVector(b, .5);
                item.scale.set(width, b.length() + width * .82, depth);
                item.quaternion.setFromUnitVectors(axis, b.normalize());
                put(tone);
            };
            sculpt(body.coat, [lean, hip + .295, 0], [.53, .62, .34]);
            sculpt(body.coat, [lean, hip + .104, .013], [.465, .44, .32]);
            sculpt(body.shirt, [lean, neck - .16, .147], [.19, .32, .061]);
            sculpt('#514238', [lean, neck - .20, .18], [.052, .25, .021]);
            sculpt(body.skin, [lean, neck + .022, .013], [.136, .16, .128]);
            sculpt(body.skin, [headX, face, .028], [.255, .32, .247]);
            sculpt(body.hair, [headX, face + .093, -.015], [.266, .177, .238], headX * 7);
            sculpt(body.hair, [headX, face + .012, -.064], [.235, .25, .09]);
            sculpt(body.skin, [headX - .114, face - .015, .004], [.041, .079, .052]);
            sculpt(body.skin, [headX + .114, face - .015, .004], [.041, .079, .052]);
            sculpt(body.skin, [headX * 1.45, face - .022, .151], [.06, .077, .053]);
            sculpt('#784f46', [headX * 1.5, face - .077, .134], [.074, .017, .026]);
            sculpt(body.pose === 'read' || index % 4 === 2 ? '#433c3a' : '#67524a',
                [headX - .056, face + .016 - reach * .02, .135], [.044, .021, .016]);
            sculpt(body.pose === 'read' || index % 4 === 2 ? '#433c3a' : '#67524a',
                [headX + .056, face + .016 - reach * .02, .135], [.044, .021, .016]);
            for (const side of [-1, 1]) {
                const x = side * .124;
                const knee: Vec3 = [x, body.seated ? .45 : .47, body.seated ? .33 : .018];
                const ankle: Vec3 = [x + side * .018, .095, body.seated ? .37 : -.014];
                limb('#394044', [x, hip, 0], knee, .173, .174);
                limb('#34393d', knee, ankle, .129, .14);
                sculpt('#292d2c', [ankle[0], .067, ankle[2] + .063], [.136, .13, .265], side * .1);
                const shoulder: Vec3 = [side * .193 + lean, neck - .099, .002];
                const elbow: Vec3 = [side * .293, neck - .31 + reach * .54, .046 + reach * .56];
                const gesture = side === 1 && reach > 0 ? Math.sin(t * 1.5) * .075 : 0;
                const hand: Vec3 = [side * (.29 - reach * .44), neck - .51 + reach * 1.62 + gesture, .073 + reach * 1.48];
                limb(body.coat, shoulder, elbow, .176, .185);
                limb(body.coat, elbow, hand, .126, .147);
                sculpt(body.skin, hand, [.087, .14, .08]);
            }
            if (body.pose === 'read' && papers.current) {
                item.position.set(lean, neck - .075, .47);
                item.scale.set(.38, .24, .009);
                item.rotation.set(-.72, 0, Math.sin(t * 1.5) * .025);
                item.updateMatrix();
                papers.current.setMatrixAt(paperSlot++, matrix.multiplyMatrices(body.matrix, item.matrix));
            }
        }
        if (papers.current) papers.current.instanceMatrix.needsUpdate = true;
        mesh.instanceMatrix.needsUpdate = true;
        if (paint) {
            if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
            colored.current = mesh;
        }
    });
    return <>
        <instancedMesh ref={ref} args={[undefined, undefined, bodies.length * 26]} frustumCulled={false} castShadow>
            <sphereGeometry args={[.5, 12, 8]} />
            <meshStandardMaterial roughness={.76} />
        </instancedMesh>
        <instancedMesh ref={papers} args={[undefined, undefined, bodies.filter(body => body.pose === 'read').length]}
            frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#cdbc94" roughness={.95} />
        </instancedMesh>
    </>;
}
