/* Falconet's Bronze Horseman: Peter the Great on a rearing horse, on the wave of rock called the Thunder Stone. The horse
   and the rider are the game's own figures, posed once and cast in bronze. */
import { useMemo } from 'react';
import { AnimationMixer, BoxGeometry, BufferGeometry, MeshStandardMaterial, Quaternion, Vector3, type Bone, type Mesh, type Object3D } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { join, piece, pipe } from '../../battle/machines';
import { boneName, type ClipName } from '../../people/clips';
import { useFigure, type Figure } from '../../people/models';
import { Model } from '../Model';

const bronze = new MeshStandardMaterial({ color: '#4d6355', metalness: .72, roughness: .44 });
bronze.userData.grain = 'metal';

function cast(figure: Figure, clip: ClipName, when: number, bend?: (bones: Map<string, Bone>) => void) {
    const scene = clone(figure.scene) as Object3D, bones = new Map<string, Bone>();
    scene.traverse(node => {
        if ((node as Bone).isBone) bones.set(node.name, node as Bone);
        const mesh = node as Mesh;
        if (!mesh.isMesh) return;
        const name = Array.isArray(mesh.material) ? '' : mesh.material.name;
        if (name.startsWith('opacity')) mesh.visible = false;
        mesh.material = bronze; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    });
    const mixer = new AnimationMixer(scene), motion = figure.motions[clip] ?? figure.motions.idle!;
    mixer.clipAction(motion.clip).play();
    mixer.setTime(when * motion.clip.duration);
    scene.updateMatrixWorld(true);
    bend?.(bones);
    scene.updateMatrixWorld(true);
    return scene;
}

/** Points a limb along a direction, in the figure's own axes. */
function aim(bones: Map<string, Bone>, name: string, to: Vector3) {
    const bone = bones.get(boneName(name));
    if (!bone?.parent) return;
    const inverse = bone.parent.getWorldQuaternion(new Quaternion()).invert();
    bone.quaternion.copy(inverse.multiply(new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), to.normalize())));
    bone.updateMatrixWorld(true);
}

/** The rock: a long back rising to a crest that breaks off at the front, like a wave. */
function buildRock() {
    const long = 6.6, wide = 2.3, g = new BoxGeometry(long, 1, wide, 44, 12, 16), p = g.attributes.position;
    const rise = (t: number) => .5 + 2.1 * Math.pow(t, 1.5);
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), t = x / long + .5, y = p.getY(i) + .5, z = p.getZ(i);
        const crag = Math.sin(x * 3.1 + z * 2.3) * .09 + Math.sin(x * 7.3 - y * 5 + z * 4.1) * .05 + Math.sin(z * 9 + y * 7) * .03;
        const lean = t > .9 ? (y - .3) * .45 : 0;
        p.setXYZ(i, x + lean + crag, y * rise(t) + (y > .9 ? crag * .5 : 0), z * (1 - y * .36) * (.7 + .3 * Math.sin(Math.min(1, t * 1.25) * Math.PI * .62)) + crag);
    }
    g.computeVertexNormals();
    const snow = new BoxGeometry(4.6, .08, .86, 26, 1, 4), q = snow.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i) - .7, t = x / long + .5; q.setXYZ(i, x, rise(t) + q.getY(i) + .03 + Math.sin(x * 3.1 + q.getZ(i) * 2.3) * .05, q.getZ(i) * (1 + Math.sin(x * 2.4) * .18)); }
    snow.computeVertexNormals();
    return join([
        piece(g, '#8b8580'), piece(snow, '#e6edf2'),
        piece(new BoxGeometry(8.6, .22, 4), '#9aa0a2', [0, .1, 0]),
        piece(new BoxGeometry(1.5, .46, .04), '#a98d55', [.1, .86, 1.0], [-.32, 0, .06]),
        ...Array.from({ length: 18 }, (_, i) => { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2); return piece(pipe(.045, 1.05, .03, 7), '#2b2f33', [-4.8 + k * 1.2, .52, s * 2.7]); }),
        ...[-1, 1].flatMap(s => [.4, .92].map(y => piece(new BoxGeometry(9.7, .045, .045), '#2b2f33', [0, y, s * 2.7]))),
        ...[-1, 1].flatMap(s => [.4, .92].map(y => piece(new BoxGeometry(.045, .045, 5.4), '#2b2f33', [s * 4.85, y, 0]))),
    ]);
}

/** The cloak that streams behind the rider. */
function buildCloak() {
    const g = new BoxGeometry(.62, .03, 1.05, 10, 1, 16), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i) - .5, t = -z;
        p.setXYZ(i, x * (.75 + t * .5), p.getY(i) - t * t * .5 + Math.sin(x * 9 + t * 4) * .06 * t - Math.abs(x) * .28, z * .82);
    }
    g.computeVertexNormals();
    return g as BufferGeometry;
}

const PITCH = -.5;
export function Horseman({ at, scale }: { at: [number, number, number]; scale: number }) {
    const horse = useFigure('c-horse'), rider = useFigure('c-colonial-gent');
    const steed = useMemo(() => horse && cast(horse, 'run', .42), [horse]);
    const peter = useMemo(() => rider && cast(rider, 'ride', 0, bones => {
        aim(bones, 'Bip01 R UpperArm', new Vector3(-.5, .1, .86));
        aim(bones, 'Bip01 R Forearm', new Vector3(-.28, .2, .94));
    }), [rider]);
    return <group position={at} scale={scale}>
        <Model build={buildRock} roughness={.86} metalness={0} grain="none" />
        <group position={[1.15, 2.05, 0]} rotation-y={Math.PI / 2} scale={1.42}>
            <group position={[0, 0, -.62]} rotation-x={PITCH}><group position={[0, 0, .62]}>
                {steed && <primitive object={steed} />}
                <group position={[0, .64, 0]} rotation-x={-PITCH * .72}>
                    {peter && <primitive object={peter} />}
                    <group position={[0, 1.42, -.1]}><Model build={buildCloak} both roughness={.44} metalness={.72} paint="#4d6355" /></group>
                </group>
            </group></group>
        </group>
    </group>;
}
