/* A rounded hill as it stands south of Gettysburg: grass and bare ledges, broken rock on one side, woods on the rest. */
import { useEffect, useMemo } from 'react';
import { BufferAttribute, Color, InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry } from 'three';
import { Wood, type Planted } from '../../look/Wood';
import { buildBrokenRock } from '../../ride/rockKit';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { groundNoise } from '../textures';

interface Props {
    position: Vec3;
    radius: number;
    height: number;
    color?: string;
    /** Boulders on the open side. */
    rocks?: number;
    /** Trees on the others. */
    woods?: number;
    /** Where the open side looks to; 0 is +z. */
    open?: number;
    /** Scene units in a metre. */
    metre?: number;
}

/** Height of the ground, 0 to 1, over the unit circle. */
function rise(x: number, z: number, seed: number) {
    const r = Math.hypot(x, z), a = Math.atan2(x, z);
    // no hill is round: spurs run out and hollows cut in
    const edge = 1 + .1 * Math.sin(a * 3 + seed) + .06 * Math.sin(a * 5 + seed * 2.3), k = Math.max(0, 1 - (r / edge) ** 2);
    const ledge = Math.sin(x * 9 + seed) * Math.cos(z * 11 + seed * 1.7) * .05 + Math.sin(x * 23 + z * 17 + seed) * .018;
    return k ** 1.7 * (1 + ledge * 1.6);
}

const SHAPES = [1, 2, 3].map(seed => buildBrokenRock(seed, false));

export function Knoll({ position, radius, height, color = '#6f8a4c', rocks = 0, woods = 0, open = 0, metre = 2 }: Props) {
    const seed = Math.abs(position[0] * .13 + position[2] * .37) % 6.28;
    const ground = useMemo(() => {
        const n = radius > 60 ? 88 : 64, g = new PlaneGeometry(2.3, 2.3, n, n).rotateX(-Math.PI / 2), p = g.attributes.position;
        const paint = new Float32Array(p.count * 3), grass = new Color(color).multiplyScalar(1.35), dry = new Color('#a79a68').multiplyScalar(1.2), stone = new Color('#8b867a'), c = new Color();
        for (let i = 0; i < p.count; i++) p.setY(i, rise(p.getX(i), p.getZ(i), seed) - .018);
        g.computeVertexNormals();
        const { normal } = g.attributes;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), z = p.getZ(i), patch = .5 + .5 * Math.sin(x * 7.3 + seed * 3) * Math.cos(z * 6.1 - seed), fine = Math.abs(Math.sin(x * 91.7 + z * 47.3) * 43.7) % 1;
            // the unit hill is flatter than the real one
            const steep = Math.hypot(normal.getX(i), normal.getZ(i)) / Math.max(.05, normal.getY(i)) * height / radius;
            c.copy(grass).lerp(dry, patch * .55).lerp(stone, Math.min(.7, Math.max(0, steep - .62) * 1.6 + (rocks && fine > .86 ? .3 : 0))).multiplyScalar(.86 + fine * .2).toArray(paint, i * 3);
        }
        g.setAttribute('color', new BufferAttribute(paint, 3));
        return g;
    }, [color, height, radius, rocks, seed]);
    const map = useMemo(() => groundNoise('#e8eadc', [radius / 3.6, radius / 3.6], 1863, 'grass'), [radius]);
    const { boulders, trees } = useMemo(() => {
        const random = mulberry32(Math.round(seed * 1000) + 5), out: InstancedMesh[] = [], spot = new Object3D(), tone = new Color();
        /** A place on the slope, `side` 1 in the middle of the open side, -1 behind the hill. */
        const place = () => {
            const a = random() * Math.PI * 2, r = Math.sqrt(random()) * .94, x = Math.sin(a) * r, z = Math.cos(a) * r;
            return { x, z, r, y: (rise(x, z, seed) - .018) * height, side: Math.cos(a - open) };
        };
        if (rocks) {
            const skin = new MeshStandardMaterial({ vertexColors: true, roughness: .95 });
            SHAPES.forEach((build, k) => {
                const mesh = new InstancedMesh(build(), skin, Math.ceil(rocks / SHAPES.length));
                for (let i = 0; i < mesh.count; i++) {
                    let at = place();
                    for (let tries = 0; tries < 30 && (at.side < .05 || at.r < .12); tries++) at = place();
                    const size = (.32 + random() ** 2.4 * 1.5) * metre;
                    spot.position.set(at.x * radius, at.y - size * .2, at.z * radius);
                    spot.rotation.set((random() - .5) * .5, random() * 6.28, (random() - .5) * .5);
                    spot.scale.set(size * (1 + random() * .5), size * (.7 + random() * .4), size);
                    spot.updateMatrix();
                    mesh.setMatrixAt(i, spot.matrix);
                    mesh.setColorAt(i, tone.set(['#86a7b4', '#a0bcc2', '#7893a0', '#98b4ac'][(i + k) % 4]));
                }
                mesh.castShadow = mesh.receiveShadow = true;
                mesh.computeBoundingSphere();
                out.push(mesh);
            });
        }
        const planted: Planted[] = [];
        for (let guard = 0; planted.length < woods && guard < woods * 30; guard++) {
            const { x, y, z, side, r } = place();
            // the slope before the guns was cut bare the autumn before; a few trees were left
            if (rocks && side > -.1 && random() < .93 || r < .1) continue;
            if (planted.some(t => Math.hypot(t.at[0] - x * radius, t.at[2] - z * radius) < 2.2 * metre)) continue;
            planted.push({ at: [x * radius, y - .2, z * radius], tall: (5.5 + random() * 5) * metre, species: random() < .7 ? 'oak' : 'linden', girth: 1.05, leaf: ['#5d6c39', '#66743f', '#70793f', '#586a3c'][Math.floor(random() * 4)] });
        }
        return { boulders: out, trees: planted };
    }, [height, metre, open, radius, rocks, seed, woods]);
    useEffect(() => () => boulders.forEach(mesh => { mesh.geometry.dispose(); mesh.dispose(); }), [boulders]);
    return <group position={position}>
        <mesh scale={[radius, height, radius]} geometry={ground} receiveShadow>
            <meshStandardMaterial vertexColors map={map} roughness={1} />
        </mesh>
        {boulders.map(mesh => <primitive key={mesh.uuid} object={mesh} />)}
        {trees.length > 0 && <Wood trees={trees} far={trees.length > 40} />}
    </group>;
}
