/* Standing grass and wild flowers on the open ground of a scene, moved by the same wind as the trees. */
import { useEffect, useMemo } from 'react';
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import type { EnvironmentId } from '../types';
import { mulberry32 } from '../world/parts';
import { sway } from './foliage';

type Rect = readonly [left: number, right: number, far: number, near: number];

interface Sward {
    area: Rect;
    /** Tufts per square unit. */
    thick: number;
    tall: number;
    colours: string[];
    /** Flower heads, one in this many tufts. */
    flowers?: { one: number; colours: string[] };
    /** Roads, floors and buildings that stay bare. */
    bare?: Rect[];
    discs?: readonly (readonly [x: number, z: number, radius: number])[];
    height?: number;
}

function tuft() {
    const at: number[] = [], normal: number[] = [], tone: number[] = [], index: number[] = [];
    for (let i = 0; i < 15; i++) {
        const a = i * 2.4, r = .08 + (i % 5) * .11, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .55 + (i * 37 % 10) / 18, bend = .18 + (i % 4) * .07;
        const dx = Math.cos(a + 1.2) * .024, dz = Math.sin(a + 1.2) * .024, b = at.length / 3;
        at.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x - dx * .6 + Math.cos(a) * bend * .4, h * .6, z - dz * .6 + Math.sin(a) * bend * .4,
            x + dx * .6 + Math.cos(a) * bend * .4, h * .6, z + dz * .6 + Math.sin(a) * bend * .4, x + Math.cos(a) * bend, h, z + Math.sin(a) * bend);
        for (let k = 0; k < 5; k++) normal.push(Math.cos(a) * .3, .95, Math.sin(a) * .3);
        for (const k of [.62, .62, .95, .95, 1.25]) tone.push(k, k, k * .92);
        index.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(at, 3));
    g.setAttribute('normal', new Float32BufferAttribute(normal, 3));
    g.setAttribute('color', new Float32BufferAttribute(tone, 3));
    g.setIndex(index);
    return g;
}


function flower() {
    const at: number[] = [], index: number[] = [], normal: number[] = [];
    for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2, n = i * 4;
        for (const [r, turn, y] of [[.015, 0, .9], [.1, -.5, .94], [.13, 0, .96], [.1, .5, .94]]) { at.push(Math.cos(a + turn) * r, y, Math.sin(a + turn) * r); normal.push(0, 1, 0); }
        index.push(n, n + 2, n + 1, n, n + 3, n + 2);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(at, 3));
    g.setAttribute('normal', new Float32BufferAttribute(normal, 3));
    g.setIndex(index);
    return g;
}

const within = (x: number, z: number, [l, r, t, b]: Rect) => x > l && x < r && z > t && z < b;

export function Meadow({ sward, fine = true }: { sward: Sward; fine?: boolean }) {
    const field = useMemo(() => {
        const { area: [l, r, t, b], thick, tall, colours, flowers, bare = [], discs = [], height = 0 } = sward;
        const random = mulberry32(5), spots: [number, number, number][] = [];
        const tries = Math.min(fine ? 26000 : 6000, Math.round((r - l) * (b - t) * thick * (fine ? 1 : .3)));
        for (let i = 0; i < tries; i++) {
            const x = l + random() * (r - l), z = t + random() * (b - t);
            // grass grows in patches, thinning towards the edge of the field
            const patch = Math.sin(x * .21 + Math.sin(z * .13) * 2) * Math.sin(z * .19 + Math.sin(x * .11) * 2);
            const rim = Math.min(x - l, r - x, z - t, b - z) / 14;
            if (random() > Math.min(1, rim) * (.62 + patch * .38) || bare.some(rect => within(x, z, rect)) || discs.some(([u, v, d]) => (x - u) ** 2 + (z - v) ** 2 < d * d)) continue;
            spots.push([x, z, .6 + random() * .7 + patch * .25]);
        }
        const spot = new Object3D(), tone = new Color();
        const blades = new MeshStandardMaterial({ vertexColors: true, roughness: .95, side: DoubleSide });
        blades.onBeforeCompile = shader => {
            sway(shader, '5.');
            // a blade is lit like the ground it stands on, whichever side is seen
            shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
        };
        blades.customProgramCacheKey = () => 'meadow';
        const grass = new InstancedMesh(tuft(), blades, spots.length);
        const heads = flowers ? spots.filter((_, i) => i % flowers.one === 0) : [];
        const petals = new MeshStandardMaterial({ roughness: .8, side: DoubleSide });
        petals.onBeforeCompile = blades.onBeforeCompile;
        petals.customProgramCacheKey = blades.customProgramCacheKey;
        const bloom = new InstancedMesh(flower(), petals, heads.length);
        const put = (mesh: InstancedMesh, list: typeof spots, shades: string[], lift: number) => {
            list.forEach(([x, z, size], i) => {
                const k = tall * size;
                spot.position.set(x, height, z);
                spot.rotation.set(0, random() * 6.3, 0);
                spot.scale.set(k * 1.3, k * lift, k * 1.3);
                spot.updateMatrix();
                mesh.setMatrixAt(i, spot.matrix);
                mesh.setColorAt(i, tone.set(shades[Math.floor(random() * shades.length)]).offsetHSL((random() - .5) * .03, (random() - .5) * .1, (random() - .5) * .07));
            });
            mesh.receiveShadow = true;
            mesh.computeBoundingSphere();
        };
        put(grass, spots, colours, 1);
        if (flowers) put(bloom, heads, flowers.colours, 1.05);
        return { grass, bloom };
    }, [sward, fine]);
    useEffect(() => () => {
        for (const mesh of [field.grass, field.bloom]) {
            mesh.geometry.dispose();
            (mesh.material as MeshStandardMaterial).dispose();
            mesh.dispose();
        }
    }, [field]);
    return <><primitive object={field.grass} />{field.bloom.count > 0 && <primitive object={field.bloom} />}</>;
}

const SWARDS: Partial<Record<EnvironmentId, Sward>> = {
    'marne-1914': {
        area: [-70, 74, -12, 74], thick: 2, tall: .7, colours: ['#7d9150', '#8b9a55', '#6f8a49', '#a39d5c'], height: .04,
        flowers: { one: 13, colours: ['#c43a2c', '#d1452f', '#4d68b8', '#efe9d6'] }, bare: [[34, 74, -12, 48]], discs: [[0, 60, 5]],
    },
    gettysburg: {
        area: [-82, 84, 26, 98], thick: 1.7, tall: .8, colours: ['#a29c5a', '#8f9a55', '#b3a566', '#7f9150'], height: .04,
        flowers: { one: 24, colours: ['#efe9d6', '#e2c24a', '#c9b6d8'] },
    },
    'reykjavik-1986': {
        area: [-62, 64, -52, 46], thick: 1.3, tall: .5, colours: ['#8d9a5c', '#a19b62', '#7c8c55', '#b0a56e'], height: .04,
        bare: [[-9.4, 1.4, -32, 19.4], [-32, 0, -40, -21]],
    },
    'southwick-1944': {
        area: [-74, 74, -44, 62], thick: 1.1, tall: .7, colours: ['#5f7a45', '#6c8449', '#557040'], height: .04,
        bare: [[-27, 27, -44, 30]],
    },
};

/** The grass that belongs to a scene, if it has open ground. */
export function SceneMeadow({ environment, fine }: { environment: EnvironmentId; fine: boolean }) {
    const sward = SWARDS[environment];
    return sward ? <Meadow sward={sward} fine={fine} /> : null;
}
