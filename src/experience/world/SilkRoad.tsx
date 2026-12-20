import { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { SetPieces } from './TimurSet';
import { mulberry32 } from './parts';
import { brickTexture, domeTexture, rosette, softSprite } from './textures';

const gold = '#dba955',
    wood = '#583321',
    limestone = '#e2bc82',
    jade = '#0d898c',
    blue = '#13395c';
type Point = [number, number, number];

// Build one buffer per surface finish. UVs follow the actual size of each
// wall, so a detail can run across several courses of masonry or a vault.
function buildStreet() {
    const rand = mulberry32(1404);
    const stone = new SetPieces(),
        tile = new SetPieces(),
        plain = new SetPieces(),
        glaze = new SetPieces(),
        silk = new SetPieces(),
        shade = new SetPieces();
    function block(group: SetPieces, color: string, size: Point, pos: Point, unit = 3) {
        const g = new THREE.BoxGeometry(...size),
            uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
            const side = i < 8 ? 2 : 0,
                v = i >= 8 && i < 16 ? 2 : 1;
            uv.setXY(i, (uv.getX(i) * size[side]) / unit, (uv.getY(i) * size[v]) / unit);
        }
        group.add(color, g, pos);
    }
    function shadow(x: number, z: number, w: number, d: number) {
        shade.add('#23151d', new THREE.PlaneGeometry(w, d), [x, 0.067, z], [-Math.PI / 2, 0, 0]);
    }
    function arch(x: number, y: number, z: number, k: number) {
        const shape = new THREE.Shape()
            .moveTo(-5, 0)
            .lineTo(-5, 11)
            .lineTo(5, 11)
            .lineTo(5, 0)
            .lineTo(3.55, 0)
            .lineTo(3.55, 4.7)
            .quadraticCurveTo(3.55, 7.8, 0, 9.5)
            .quadraticCurveTo(-3.55, 7.8, -3.55, 4.7)
            .lineTo(-3.55, 0)
            .closePath();
        const shell = new THREE.ExtrudeGeometry(shape, { depth: 1.55, bevelEnabled: false, curveSegments: 12 });
        const uv = shell.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k * 0.5, uv.getY(i) * k * 0.5);
        tile.add('#ffffff', shell, [x, y, z - 1.55 * k], undefined, [k, k, k]);
        for (const sign of [-1, 1]) {
            const edge = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(sign * 3.55, 4.7, 0),
                new THREE.Vector3(sign * 3.55, 7.8, 0),
                new THREE.Vector3(0, 9.5, 0),
            );
            plain.add(limestone, new THREE.TubeGeometry(edge, 16, 0.087, 6), [x, y, z + 0.03], undefined, [k, k, k]);
            for (const dx of [3.58, 4.72])
                plain.box(
                    limestone,
                    [k * 0.14, (dx < 4 ? 4.7 : 10.72) * k, 0.2 * k],
                    [x + sign * dx * k, y + (dx < 4 ? 2.35 : 5.36) * k, z],
                );
            plain.box(blue, [k * 0.12, 10.8 * k, 0.15 * k], [x + sign * 4.49 * k, y + 5.4 * k, z]);
        }
        plain.box(limestone, [10.16 * k, 0.18 * k, 0.52 * k], [x, y + 11 * k, z]);
        plain.box(jade, [9.42 * k, 0.32 * k, 0.13 * k], [x, y + 10.51 * k, z]);
        plain.box(gold, [9.48 * k, 0.072 * k, 0.17 * k], [x, y + 10.24 * k, z]);
    }
    function drum(x: number, y: number, z: number, r: number) {
        const profile = [
            [0.83, 0],
            [0.96, 0.21],
            [1, 0.43],
            [0.97, 0.65],
            [0.84, 0.93],
            [0.61, 1.15],
            [0.29, 1.32],
            [0.09, 1.42],
            [0, 1.49],
        ];
        const dome = new THREE.LatheGeometry(
            profile.map(([w, h]) => new THREE.Vector2(w * r, h * r)),
            160,
        );
        const p = dome.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const ridge = 1 + 0.016 * Math.cos(Math.atan2(p.getX(i), p.getZ(i)) * 40);
            p.setXYZ(i, p.getX(i) * ridge, p.getY(i), p.getZ(i) * ridge);
        }
        dome.computeVertexNormals();
        glaze.add('#ffffff', dome, [x, y, z]);
        const drum = new THREE.CylinderGeometry(0.87 * r, 0.9 * r, 0.74 * r, 48);
        const uv = drum.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14, uv.getY(i) * 2);
        tile.add('#ffffff', drum, [x, y - 0.37 * r, z]);
        for (const u of [0, -0.17, -0.73]) {
            plain.cylinder(jade, 0.91 * r, 0.92 * r, r * 0.073, [x, y + u * r, z], 48);
            plain.cylinder(gold, 0.917 * r, 0.926 * r, r * 0.019, [x, y + (u + 0.023) * r, z], 48);
        }
        plain.cylinder(gold, 0.02, r * 0.067, r * 0.32, [x, y + 1.55 * r, z]);
        plain.orb(gold, [0.043 * r, 0.064 * r, 0.043 * r], [x, y + 1.61 * r, z]);
    }

    // Friday mosque. A compressed courtyard separates the entrance under
    // repair from the prayer hall and two smaller domed bays.
    block(stone, '#ffffff', [31, 26, 26], [0, 13, -39], 5);
    drum(0, 34, -39, 12.4);
    arch(0, 0, -25, 2.4);
    plain.box('#51392d', [18, 22, 1], [0, 11, -25.5]);
    // The rear prayer hall is visible down the axis through the open iwan.
    for (let i = -7; i <= 7; i++) {
        plain.box(i % 2 ? '#724733' : '#633822', [0.84, 16, 0.22], [i * 0.89, 8, -24.86]);
        for (const y of [2, 6, 10, 14]) plain.orb(gold, [0.12, 0.12, 0.1], [i * 0.89, y, -24.72]);
    }
    for (const y of [1, 8, 15]) plain.box('#b98a46', [13.3, 0.24, 0.31], [0, y, -24.71]);
    for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
            const z = -3 - i * 4.76;
            block(tile, '#c7dee1', [1.1, 13, 1.1], [side * 10, 6.5, z], 1.6);
            plain.box(limestone, [1.6, 0.64, 1.6], [side * 10, 13, z]);
        }
        block(stone, '#c3ab94', [3.4, 18, 26], [side * 10.8, 9, -14]);
    }
    arch(0, 0, 0, 2.36);
    shadow(0, 0, 48, 21);
    for (const side of [-1, 1]) {
        block(stone, '#ffe9cc', [17, 12, 39], [side * 21, 6, -21]);
        drum(side * 21, 17, -22, 6.65);
        for (let j = 0; j < 3; j++) {
            const x = side * (15 + 6 * j);
            arch(x, 0, -1, 0.59);
            arch(x, 6.6, -1, 0.59);
            plain.box('#472d27', [4.6, 12, 0.25], [x, 6, -1.98]);
        }
        for (const [x, h, r] of [
            [side * 12.7, 28, 2.2],
            [side * 30, 22, 1.48],
        ]) {
            const tower = new THREE.CylinderGeometry(r * 0.65, r, h, 18);
            const uv = tower.attributes.uv;
            for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 11);
            tile.add('#ffffff', tower, [x, h / 2, 0]);
            for (const u of [0.04, 0.17, 0.34, 0.54, 0.73, 0.92, 1]) {
                const rad = r * (1.09 - 0.35 * u);
                plain.cylinder(jade, rad, rad, 0.65, [x, h * u, 0], 24);
                plain.cylinder(gold, rad + 0.035, rad + 0.035, 0.12, [x, h * u + 0.33, 0], 24);
            }
            plain.cylinder(limestone, r * 0.91, r * 0.67, 1.15, [x, h + 0.55, 0], 18);
            plain.cylinder(blue, r * 0.67, r * 0.69, 2.12, [x, h + 2.18, 0], 18);
            for (let j = 0; j < 10; j++)
                plain.cylinder(
                    limestone,
                    0.125,
                    0.165,
                    2.11,
                    [x + Math.cos((j * Math.PI) / 5) * r * 0.69, h + 2.18, Math.sin((j * Math.PI) / 5) * r * 0.69],
                    8,
                );
            plain.orb(jade, [r * 0.87, 1.76, r * 0.87], [x, h + 3.26, 0]);
            plain.cylinder(gold, 0.015, 0.15, 1.9, [x, h + 5, 0]);
        }
    }
    for (let i = 0; i <= 6; i++) {
        const x = 3.5 + i * 1.95;
        for (const z of [2.4, 4.6]) plain.cylinder(wood, 0.093, 0.11, 27.7, [x, 13.85, z], 7);
        for (let j = 1; j <= 8; j++) {
            const y = j * 3.2;
            if (i !== 6) plain.rod(wood, [x, y - 3.2, 4.6], [x + 1.95, y, 4.6], 0.058);
            if (!i) plain.box('#845337', [12.5, 0.15, 2.55], [9.3, y, 3.54]);
        }
    }
    for (let i = 0; i < 7; i++) plain.box(limestone, [22 - i * 0.34, 0.16, 0.89], [0, 0.08 + i * 0.16, 6.8 - i * 0.8]);

    // Rotate the mosque onto the bazaar axis, then continue baking the
    // surrounding buildings in city coordinates.
    const orient = (g: THREE.BufferGeometry) => g.rotateY(-Math.PI / 4).translate(43, 0, -43);
    const mosque = [stone, tile, plain, glaze, shade].map((group) => orient(group.finish()));
    const masonry = new SetPieces(),
        mosaic = new SetPieces(),
        props = new SetPieces(),
        contact = new SetPieces();
    const arcades = [
        [0, -31, 0, 7],
        [-31, -2, Math.PI / 2, 8],
        [31, 6, -Math.PI / 2, 6],
        [14, -33, -Math.PI / 4, 3],
        [33, -14, -Math.PI / 4, 3],
    ];
    for (const [cx, cz, a, count] of arcades) {
        const first = cz === -31;
        for (let i = 0; i < count; i++) {
            const dx = (i - (count - 1) * 0.5) * 6.52;
            const x = cx + Math.cos(a) * dx,
                z = cz - Math.sin(a) * dx;
            const high = first && i === 3;
            const h = high ? 13 : 6.7 + Math.floor(rand() * 2);
            const at = (u: number, y: number, d: number): Point => [
                x + Math.cos(a) * u + Math.sin(a) * d,
                y,
                z - Math.sin(a) * u + Math.cos(a) * d,
            ];
            const wall = new THREE.BoxGeometry(6.52, h, 6);
            const uv = wall.attributes.uv;
            for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 2, (uv.getY(j) * h) / 3);
            masonry.add(i % 3 ? '#fff5ed' : '#eecfae', wall, at(0, h / 2, -3), [0, a, 0]);
            props.box('#724931', [4.8, h * 0.81, 0.24], at(0, h * 0.405, 0.08), [0, a, 0]);
            for (let j = -5; j <= 5; j++) {
                props.box(j % 2 ? '#79442b' : '#603521', [0.402, h * 0.76, 0.096], at(j * 0.427, h * 0.38, 0.24), [
                    0,
                    a,
                    0,
                ]);
                if (high)
                    for (let k = 1; k <= 5; k++)
                        props.box(gold, [0.075, 0.075, 0.05], at(j * 0.427, k * 1.25, 0.331), [0, a, 0]);
            }
            if (high) {
                for (const y of [0.5, 3.14, 6.63, 7.32])
                    props.box(gold, [4.62, 0.105, 0.15], at(0, y, 0.31), [0, a, 0]);
                for (const dx of [-1.12, 1.12]) {
                    props.box('#3c2829', [1.93, 5.75, 0.12], at(dx, 3.6, 0.316), [0, a, 0]);
                    props.box('#895431', [1.73, 5.56, 0.12], at(dx, 3.6, 0.39), [0, a, 0]);
                    for (const y of [1.97, 4.99]) {
                        props.box('#cc9756', [1.07, 1.07, 0.095], at(dx, y, 0.47), [0, a, Math.PI / 4]);
                        props.box('#5d3828', [0.86, 0.86, 0.101], at(dx, y, 0.499), [0, a, Math.PI / 4]);
                    }
                    props.add(gold, new THREE.TorusGeometry(0.24, 0.044, 6, 16), at(dx * 0.42, 3.24, 0.57), [0, a, 0]);
                }
                for (let j = -3; j <= 3; j++)
                    props.box('#38232a', [0.23, 1.68, 0.22], at(j * 0.51, 8.48, 0.29), [0, a, 0]);
                for (const y of [7.6, 8.12, 8.64, 9.16, 9.68])
                    props.box(limestone, [4.51, 0.11, 0.21], at(0, y, 0.32), [0, a, 0]);
            }
            props.box(limestone, [6.66, 0.25, 6.5], at(0, h, -3), [0, a, 0]);
            const k = high ? 1.18 : 0.65;
            const shape = new THREE.Shape()
                .moveTo(-3.25, 0)
                .lineTo(-3.25, h)
                .lineTo(3.25, h)
                .lineTo(3.25, 0)
                .lineTo(2.32, 0)
                .lineTo(2.32, h * 0.42)
                .quadraticCurveTo(2.32, h * 0.68, 0, h * 0.84)
                .quadraticCurveTo(-2.32, h * 0.68, -2.32, h * 0.42)
                .lineTo(-2.32, 0)
                .closePath();
            mosaic.add(
                high ? '#fffaf1' : '#cfecec',
                new THREE.ExtrudeGeometry(shape, { depth: k, bevelEnabled: false, curveSegments: 8 }),
                at(0, 0, 0.24),
                [0, a, 0],
            );
            if (high || i % 3 === 0) props.orb(high ? jade : '#b58558', [3.11, high ? 4.25 : 1.91, 3.1], at(0, h, -3));
            contact.add('#251422', new THREE.PlaneGeometry(13, 15), at(0, 0.068, 1), [-Math.PI / 2, 0, a]);
            if (high) continue;
            for (let n = 0; n < 6; n++) {
                const u = -2.7 + n * 1.08;
                props.add(n % 2 ? gold : '#a83639', new THREE.ConeGeometry(0.076, 0.29, 5), at(u, 2.93, 6.45), [
                    Math.PI,
                    0,
                    0,
                ]);
            }
            const color = ['#992b35', '#d08c29', '#238079', '#943544', '#ce7741', '#185366'][(i + count) % 6];
            const roof = new THREE.PlaneGeometry(6.27, 5.8, 16, 8).rotateX(-Math.PI / 2);
            const p = roof.attributes.position;
            for (let j = 0; j < p.count; j++) {
                const u = p.getX(j) / 3.135,
                    d = p.getZ(j);
                p.setY(j, -0.23 * d - 0.56 * (1 - u * u) + 0.045 * Math.sin(u * 19));
            }
            roof.computeVertexNormals();
            silk.add(color, roof, at(0, 4.36, 3.6), [0, a, 0]);
            silk.add(color, new THREE.BoxGeometry(6.3, 0.57, 0.055), at(0, 3.3, 6.47), [0, a, 0]);
            for (const side of [-1, 1]) {
                props.cylinder(wood, 0.077, 0.105, 4, at(side * 3, 2, 6.24), 7);
                props.orb(gold, [0.13, 0.14, 0.13], at(side * 3, 4, 6.24));
                const rug = at(side * 2, 2.74, 2.27);
                silk.add(side === 1 ? color : '#d8a456', new THREE.BoxGeometry(1.63, 3.2, 0.085), rug, [0, a, 0]);
            }
            props.box(wood, [4.96, 0.91, 1.5], at(0, 0.455, 4.67), [0, a, 0]);
            silk.add(color, new THREE.BoxGeometry(4.99, 0.64, 1.55), at(0, 0.63, 4.68), [0, a, 0]);
            for (let j = -2; j <= 2; j++) {
                const pile = ['#b74d24', '#d69229', '#978033', '#a8312b', '#dfba86'][(j + i + 2) % 5];
                if (i % 2 === 0) {
                    props.cylinder('#ac7955', 0.44, 0.36, 0.33, at(j * 0.93, 1.1, 4.7), 10);
                    props.add(pile, new THREE.ConeGeometry(0.42, 0.42, 12), at(j * 0.93, 1.45, 4.7));
                } else {
                    for (let n = 0; n < 3; n++)
                        props.add(
                            n % 2 ? color : pile,
                            new THREE.CylinderGeometry(0.14, 0.14, 0.8, 10),
                            at(j * 0.93, 1.1 + n * 0.241, 4.7),
                            [0, a, Math.PI / 2],
                        );
                }
            }
        }
    }
    // The lower mud-brick roofs continue outward beyond the market.
    for (let i = 0; i < 280; i++) {
        const a = rand() * Math.PI * 2;
        const radius = 40 + rand() * 53;
        const x = Math.cos(a) * radius,
            z = Math.sin(a) * radius;
        if ((x > 0 && z < 0 && Math.abs(x + z) < 49) || (x < -26 && z > 25) || (Math.abs(x) < 20 && z > 0)) continue;
        const h = 3 + rand() * 7,
            w = 4 + rand() * 4;
        block(masonry, i % 2 ? '#ebd4b8' : '#fff4dd', [w, h, w], [x, h / 2, z]);
        props.box('#986543', [w + 0.28, 0.22, w + 0.28], [x, h, z]);
        for (let j = -1; j < 2; j++) props.box('#4e352c', [0.72, 0.99, 0.14], [x + j * 1.45, h - 1.42, z + w * 0.5]);
        if (i % 7 === 1) props.orb('#bc8554', [w * 0.46, 1.37, w * 0.46], [x, h, z]);
    }
    return [...mosque, masonry.finish(), mosaic.finish(), props.finish(), contact.finish(), silk.finish()];
}

export function SilkRoad() {
    const meshes = useMemo(buildStreet, []);
    const brick = brickTexture('#dfb880', '#917457', [1, 1]);
    const ceramic = rosette('#123965', '#108987', '#eed799', [1, 1]);
    const enamel = domeTexture('#078d9d', [14, 5]);
    const weave = rosette('#ffe8ba', '#c5b495', '#fffffa', [4, 3]);
    const maps = [brick, ceramic, null, enamel, softSprite(), brick, ceramic, null, softSprite(), weave];
    useEffect(() => () => meshes.forEach((g) => g.dispose()), [meshes]);
    return (
        <>
            {meshes.map((geometry, i) =>
                maps[i] === softSprite() ? (
                    <mesh key={i} geometry={geometry}>
                        <meshBasicMaterial vertexColors map={maps[i]} transparent opacity={0.55} depthWrite={false} />
                    </mesh>
                ) : (
                    <mesh key={i} geometry={geometry} castShadow receiveShadow>
                        <meshStandardMaterial
                            map={maps[i]}
                            vertexColors
                            roughness={i === 3 ? 0.34 : 0.81}
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                ),
            )}
        </>
    );
}
