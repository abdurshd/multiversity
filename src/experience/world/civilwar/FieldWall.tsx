/* A low farm wall of stones picked off the fields, laid dry, as at the Angle on Cemetery Ridge. */
import { useEffect, useMemo } from 'react';
import { IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, Vector3 } from 'three';
import { mulberry32 } from '../parts';

/** A stone that lay in the frost for a thousand winters: a few flat breaks on a round lump, one unit across. */
function stone(seed: number) {
    const random = mulberry32(seed), g = new IcosahedronGeometry(.5, 2), p = g.attributes.position, v = new Vector3();
    const breaks = Array.from({ length: 9 }, () => ({ n: new Vector3(random() - .5, random() - .5, random() - .5).normalize(), d: .34 + random() * .12 }));
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        for (const { n, d } of breaks) { const over = v.dot(n) - d; if (over > 0) v.addScaledVector(n, -over); }
        p.setXYZ(i, v.x * 1.16, v.y * 1.2, v.z * 1.16);
    }
    g.computeVertexNormals();
    return g;
}

const TONES = ['#8d8675', '#77746a', '#9b9482', '#6b675d', '#857b69', '#a39d8d'];

export function FieldWall({ from, to, high = 1.35 }: { from: [number, number]; to: [number, number]; high?: number }) {
    const [x0, z0] = from, [x1, z1] = to;
    const meshes = useMemo(() => {
        const long = Math.hypot(x1 - x0, z1 - z0), turn = -Math.atan2(z1 - z0, x1 - x0), random = mulberry32(Math.round(long * 13)), rows = 4, course = high / rows;
        const stones: { at: [number, number, number]; size: [number, number, number]; turn: number; tone: number }[] = [];
        for (let row = 0; row < rows; row++) for (const side of row < rows - 1 ? [-1, 1] : [0]) {
            for (let x = -long / 2 - random() * .5; x < long / 2;) {
                // a cap of broad flat stones ties the two faces together
                const wide = side ? .42 + random() ** 1.6 * .9 : .7 + random() * .8, deep = side ? .5 + random() * .22 : .95 + random() * .2, lean = .1 * row;
                // here and there one has rolled off the top
                if (side || random() > .12) stones.push({ at: [x + wide / 2, course * (row + .5) + (random() - .5) * .06, side * (.36 - lean * .5) + (random() - .5) * .1], size: [wide * 1.12, course * (1.18 + random() * .3), deep], turn: (random() - .5) * .3 + (random() < .5 ? Math.PI : 0), tone: random() });
                else stones.push({ at: [x + wide / 2, .16, (random() < .5 ? -1 : 1) * (.95 + random() * .7)], size: [wide * .8, .42, .6], turn: random() * 6, tone: random() });
                x += wide * .96;
            }
        }
        const spot = new Object3D(), colour = new Color(), skin = new MeshStandardMaterial({ roughness: .96 });
        return [1, 2, 3, 4].map(shape => {
            const mine = stones.filter((_, i) => i % 4 === shape - 1), mesh = new InstancedMesh(stone(shape * 71), skin, mine.length);
            mine.forEach(({ at, size, turn: yaw, tone }, i) => {
                spot.position.set(...at);
                spot.scale.set(...size);
                spot.rotation.set((tone - .5) * .24, yaw, (tone * 7 % 1 - .5) * .16);
                spot.updateMatrix();
                mesh.setMatrixAt(i, spot.matrix);
                mesh.setColorAt(i, colour.set(TONES[Math.floor(tone * TONES.length)]).offsetHSL(0, 0, (tone * 13 % 1 - .5) * .08));
            });
            mesh.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
            mesh.rotation.y = turn;
            mesh.castShadow = mesh.receiveShadow = true;
            mesh.computeBoundingSphere();
            return mesh;
        });
    }, [x0, z0, x1, z1, high]);
    useEffect(() => () => meshes.forEach(mesh => { mesh.geometry.dispose(); mesh.dispose(); }), [meshes]);
    return <>{meshes.map(mesh => <primitive key={mesh.uuid} object={mesh} />)}</>;
}
