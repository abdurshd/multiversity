import { useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute, Color, PlaneGeometry } from 'three';
import { mulberry32 } from '../parts';
import { groundNoise } from '../textures';
import { b, InstancedBoxes } from '../modern/kit';
import { Orchard } from './fields';
import { cemeteryRidge as ground } from './ridge';
import type { Vec3 } from '../../types';

const paint = ['#687a33', '#bec461', '#d2a03d', '#697f40', '#897144', '#94a748', '#426243'].map(v => new Color(v));
const track = (x: number, z: number) => x - 28 - .81 * z;
function fields() {
    const mesh = new PlaneGeometry(360, 312, 192, 168).rotateX(-Math.PI / 2);
    const vertices = mesh.attributes.position;
    const colors = new Float32BufferAttribute(new Float32Array(vertices.count * 3), 3);
    const color = new Color(), mud = new Color('#684329'), edge = new Color('#bd965a');
    const random = mulberry32(1863);
    for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i), z = vertices.getZ(i);
        const u = x + z * .22, v = z - x * .22;
        const row = Math.floor((v + 20) / 32), col = Math.floor((u + 18) / 44);
        const field = Math.abs(row * 2 + col * 3 + 22) % paint.length;
        color.copy(paint[field]);
        const path = Math.abs(track(x, z));
        if (path < 6.4) color.copy(path < 4.1 ? mud : edge);
        else if (Math.abs((u + 18) % 44) < 1.8 || Math.abs((v + 20) % 32) < 1.5) color.copy(paint[6]);
        else color.multiplyScalar(.94 + Math.sin((field % 2 ? u : v) * 1.43) * .17);
        color.multiplyScalar(.82 + random() * .28);
        colors.setXYZ(i, color.r, color.g, color.b);
        vertices.setY(i, ground(x, z) + .09);
    }
    mesh.setAttribute('color', colors);
    mesh.computeVertexNormals();
    return mesh;
}

function meadow() {
    const random = mulberry32(387);
    const trees: Vec3[] = [];
    const timber: ReturnType<typeof b>[] = [];
    const blades: number[] = [];
    for (let i = 0; i < 6900; i++) {
        const x = random() * 210 - 105, z = random() * 180 - 90;
        if (Math.abs(track(x, z)) < 6 || Math.abs(z - 38) < 4) continue;
        const y = ground(x, z) + .04, h = .21 + random() * .64;
        blades.push(x - .19, y, z, x + .19, y, z, x + .32, y + h, z + .22);
    }
    const tufts = new BufferGeometry();
    tufts.setAttribute('position', new Float32BufferAttribute(blades, 3));
    for (const sign of [-1, 1]) {
        for (let i = -22; i < 23; i++) {
            const z = i * 4, x = track(0, z) * -1 + sign * 6;
            if (Math.abs(z) < 8 || Math.abs(z - 39) < 8) continue;
            const y = ground(x, z);
            timber.push(b(x, y + 1, z, .29, 2.4, .26, '#553a25'));
            const next = ground(x + 3.24, z + 4);
            for (const r of [.73, 1.6]) timber.push(b(x + 1.62, (y + next) / 2 + r, z + 2, .19, .23,
                Math.hypot(5.15, next - y), '#855333', [-Math.atan2(next - y, 5.15), .68, 0]));
        }
        for (let i = 0; i < 22; i++) {
            const z = -93 + i * 8.5, x = sign * (77 + random() * 9);
            if (sign < 0 && z > -51 && z < 64) continue;
            trees.push([x, ground(x, z), z]);
        }
    }
    for (const [x, z] of [[61, -22], [83, -41], [67, 25], [-59, -78]]) {
        const y = ground(x, z), red = z < -30;
        timber.push(b(x, y + 3, z, 11, 6, 8, red ? '#923c27' : '#e5c992'),
            b(x + 3, y + 7, z + 1, 1, 5, 1, '#774537'),
            b(x - 5.55, y + 2, z, .2, 4, 3, '#402f24'));
        for (const s of [-1, 1]) timber.push(
            b(x, y + 7.1, z + s * 2.17, 12.5, .5, 5.55, '#343139', [s * .52, 0, 0]),
            b(x - 5.56, y + 3.7, z + 2.95 * s, .2, 1.6, 1.1, '#263034'));
        for (let i = 0; i < 5; i++) {
            const tx = x + random() * 15, tz = z + 9 + random() * 4;
            trees.push([tx, ground(tx, tz), tz]);
        }
    }
    return { timber, trees, tufts };
}

export function Farmland() {
    const geo = useMemo(fields, []);
    const { timber, trees, tufts } = useMemo(meadow, []);
    const grain = useMemo(() => groundNoise('#e8eadc', [44, 39], 188, 'grass'), []);
    return <>
        <mesh geometry={geo} receiveShadow><meshStandardMaterial map={grain} bumpMap={grain} bumpScale={.25} vertexColors roughness={.95} /></mesh>
        <mesh geometry={tufts}><meshBasicMaterial side={2} color="#758737" /></mesh>
        <InstancedBoxes items={timber} shadow />
        <Orchard trees={trees} />
    </>;
}
