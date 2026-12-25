/* The straits below the castle: living water, a stony beach on both banks and wooded hills on the far side. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, MathUtils, MeshStandardMaterial, Object3D, PlaneGeometry } from 'three';
import { useWater } from '../../look/Sea';
import { Wood, type Planted } from '../../look/Wood';
import { mulberry32 } from '../parts';
import { Model } from '../Model';
import { buildGalley } from '../ships';

const near = (z: number) => 50 + Math.sin(z * .056) * 10;
const across = (z: number) => 128 + Math.sin(z * .035 - .7) * 22;
const { lerp, smoothstep } = MathUtils;

/** Height of the far bank: a beach, then steep ground under rounded tops. */
function hill(x: number, z: number) {
    const inland = x - across(z);
    const top = 22 + Math.sin(z * .023 + 1.2) * 9 + Math.sin(z * .061 + x * .02) * 4 + Math.sin(x * .047 - z * .012) * 5;
    const folds = Math.sin(z * .17 + x * .05) * 1.3 + Math.sin(z * .31 - x * .11) * .6;
    const ends = smoothstep(z, -250, -170) * (1 - smoothstep(z, 90, 190));
    return -.6 + (smoothstep(inland, -4, 8) * 1.4 + smoothstep(inland, 6, 74) * (top + folds)) * ends * (1 - smoothstep(inland, 110, 190));
}

function farBank() {
    const g = new PlaneGeometry(1, 1, 56, 110).rotateX(-Math.PI / 2), p = g.attributes.position, tone: number[] = [];
    const sand = new Color('#c9b48c'), earth = new Color('#a58d62'), green = new Color('#7f8a52'), rock = new Color('#93866f'), c = new Color();
    for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i) * 440 - 30, x = across(z) - 6 + (p.getX(i) + .5) ** 1.5 * 200, y = hill(x, z);
        const slope = Math.abs(hill(x + 2, z) - y) / 2, patch = Math.sin(x * .13 + z * .07) * Math.sin(z * .11 - x * .04);
        p.setXYZ(i, x, y, z);
        c.copy(sand).lerp(earth, smoothstep(y, .6, 4)).lerp(green, smoothstep(y, 3, 14) * (.5 + patch * .5)).lerp(rock, smoothstep(slope, .42, .8) * .8);
        tone.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new Float32BufferAttribute(tone, 3));
    g.computeVertexNormals();
    return g;
}

function water() {
    const g = new PlaneGeometry(1, 1, 20, 70).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i) * 440 - 30;
        p.setXYZ(i, lerp(near(z), across(z) + 3, p.getX(i) + .5), .085, z);
    }
    g.computeVertexNormals();
    return g;
}

/** Weathered stones along both waterlines, larger and smaller ones lying together. */
function stones() {
    const shape = new IcosahedronGeometry(1, 3), p = shape.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(x * 3.1 + y * 2.3) * .12 + Math.sin(z * 4.7 - x * 2.1) * .09 + Math.sin(y * 7 + z * 5) * .04;
        p.setXYZ(i, x * k, y * k, z * k);
    }
    shape.computeVertexNormals();
    const rand = mulberry32(105), mesh = new InstancedMesh(shape, new MeshStandardMaterial({ roughness: .95 }), 210), spot = new Object3D(), c = new Color();
    mesh.material.userData.grain = 'ground';
    for (let i = 0; i < 210; i++) {
        const z = rand() * 330 - 190, bank = i % 3 ? near(z) - 1.6 + rand() * 3.2 : across(z) - 2 + rand() * 4, size = .25 + rand() ** 3 * 1.9;
        spot.position.set(bank, size * .12, z);
        spot.rotation.set(rand() * .5, rand() * 6.3, rand() * .5);
        spot.scale.set(size * (1 + rand() * .7), size * (.5 + rand() * .35), size);
        spot.updateMatrix();
        mesh.setMatrixAt(i, spot.matrix);
        mesh.setColorAt(i, c.set('#a29a88').offsetHSL(0, 0, (rand() - .5) * .14));
    }
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
}

const TREES: Planted[] = (() => {
    const rand = mulberry32(61), trees: Planted[] = [];
    while (trees.length < 130) {
        const z = rand() * 330 - 200, x = across(z) + 12 + rand() ** 1.4 * 105, y = hill(x, z);
        if (y < 2 || Math.sin(x * .05) + Math.sin(z * .043 + 1) < -.35) continue;
        const kind = rand();
        trees.push({ at: [x, y - .3, z], tall: 6 + rand() * 6, species: kind < .5 ? 'cypress' : kind < .8 ? 'pine' : 'oak' });
    }
    return trees;
})();

const FLEET: [x: number, z: number, turn: number, size: number][] = [[78, -30, .5, .85], [93, -62, .32, .85], [104, -98, .2, .8], [84, 14, .74, .85], [101, -142, .1, .75]];

function Galleys() {
    const group = useRef<Group>(null);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        group.current?.children.forEach((ship, i) => {
            const [x, z, turn] = FLEET[i], way = Math.sin(t * .05 + i) * 7;
            ship.position.set(x + Math.sin(turn) * way, .05 + Math.sin(t * .9 + i * .7) * .12, z + Math.cos(turn) * way);
            ship.rotation.set(Math.sin(t * .8 + i) * .012, turn, Math.sin(t * .7 + i * 1.9) * .03);
        });
    });
    return <group ref={group}>
        {FLEET.map(([x, z, turn, size], i) => <group key={i} position={[x, .05, z]} rotation={[0, turn, 0]}>
            <Model build={buildGalley} scale={size} roughness={.85} metalness={0} grain="none" />
        </group>)}
    </group>;
}

export function Strait({ ships }: { ships: boolean }) {
    const sea = useWater({ color: '#2f6f7f', calm: true });
    const bank = useMemo(farBank, []), sheet = useMemo(water, []), shore = useMemo(stones, []);
    useEffect(() => () => { bank.dispose(); sheet.dispose(); shore.geometry.dispose(); shore.material.dispose(); shore.dispose(); }, [bank, sheet, shore]);
    return <>
        <mesh geometry={sheet} material={sea} receiveShadow />
        <mesh geometry={bank} receiveShadow castShadow>
            <meshStandardMaterial vertexColors roughness={1} userData={{ grain: 'ground' }} />
        </mesh>
        <primitive object={shore} />
        <Wood trees={TREES} far shadow={false} />
        {ships && <Galleys />}
    </>;
}
