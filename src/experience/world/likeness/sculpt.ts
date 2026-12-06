import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Likeness } from './profiles';

type Point = [number, number, number];
type Sample = [Point, THREE.Color];
type Patch = (u: number, v: number) => Sample;

const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;
const TAU = Math.PI * 2;
const bell = (x: number, width: number) => Math.exp(-((x / width) ** 2));
const oval = (x: number, y: number, width: number, height: number) => bell(x, width) * bell(y, height);
const tone = (color: string) => new THREE.Color(color);

function patch(columns: number, rows: number, sample: Patch): THREE.BufferGeometry {
    const vertices: number[] = [];
    const colors: number[] = [];
    const uv: number[] = [];
    const indices: number[] = [];
    for (let row = 0; row <= rows; row++) {
        for (let column = 0; column <= columns; column++) {
            const u = column / columns;
            const v = row / rows;
            const [point, color] = sample(u, v);
            vertices.push(...point);
            colors.push(color.r, color.g, color.b);
            uv.push(u, v);
            const index = row * (columns + 1) + column;
            if (row > 0 && column > 0) {
                const below = index - columns - 1;
                indices.push(below - 1, below, index - 1, below, index, index - 1);
            }
        }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
}

function colorPart(geometry: THREE.BufferGeometry, color: THREE.Color) {
    const count = geometry.attributes.position.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([color.r, color.g, color.b], i * 3);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
}

function tube(points: Point[], radius: number, segments = 14) {
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), segments, radius, 6, false);
}

function createFace(profile: Likeness) {
    const { face: f } = profile;
    const age = profile.age ?? .35;
    const eyeX = .141 * f.eyeGap;
    const eyeY = .065;
    const eyeSize = .06;
    const noseY = -.065 * f.noseLength;
    const mouthY = -.185 - .033 * (f.noseLength - 1);
    const mouthWidth = .102 * f.mouth;
    const mouthLine = (x: number) => mouthY + .036 * f.expression * (x / mouthWidth) ** 2
        - .006 * bell(x, .019);
    const eyeLine = (x: number) => eyeY + (Math.abs(x) - eyeX) * .04;
    const halfWidth = (y: number) => (.36 + (.008 + .098 * (f.jaw - 1)) * (1 - smooth(y, -.31, -.045))) * f.width;
    const breadth = (y: number) => {
        const latitude = (y - .025) / .423;
        const ellipse = Math.sqrt(Math.max(0, 1 - latitude ** 2));
        return ellipse * (1 + .063 * bell(y + .224, .115) * f.jaw);
    };
    const base = (x: number, y: number) => .339 * Math.sqrt(Math.max(0, breadth(y) ** 2 - (x / halfWidth(y)) ** 2));
    const foldX = (y: number) => .077 - (.078 + y) * .36;
    const skinGrain = (x: number, y: number) => Math.sin(x * 127 + Math.sin(y * 59)) * Math.sin(y * 141 + Math.cos(x * 31));
    const skin = tone(profile.skin);
    const warm = skin.clone().lerp(tone(profile.detail === 'rouge' ? '#c3545d' : '#a94f46'), profile.detail === 'rouge' ? .67 : .48);
    const shade = skin.clone().multiplyScalar(.68);
    const darkLip = skin.clone().lerp(tone('#482b26'), .66);
    const teeth = tone('#d9c5ae');
    const portWine = tone('#93454e');
    const pink = skin.clone().lerp(tone('#b95f60'), profile.detail === 'rouge' ? .6 : .32);
    const noseWidth = f.noseWidth;
    const mouthOpening = f.expression > .2 ? .013 + f.expression * .013 : .0045;
    const skinColor = (x: number, y: number, z: number) => {
        const a = Math.abs(x);
        const color = skin.clone();
        const front = smooth(z, .05, .272);
        const cheekTint = profile.detail === 'rouge' ? .72 : profile.detail === 'weathered' ? .38 : .24;
        const cheeks = oval(a - .207, y + .08, .069, .087);
        const noseTint = oval(x, y - noseY, .072, .054);
        const socket = oval(a - eyeX, y - eyeY, .078, .052);
        color.lerp(warm, front * (cheeks * cheekTint + noseTint * .19));
        color.lerp(shade, front * socket * (.17 + age * .18));
        color.multiplyScalar(1 + .045 * skinGrain(x, y) * (.35 + age * .45));
        const forehead = bell(x, .17) * bell(y - .219, .063);
        const furrow = .63 * bell(x - .033 + (y - .17) * .38, .009) + .51 * bell(x + .028 - (y - .17) * .32, .008);
        const outerEye = (a - eyeX - .046);
        const crowFoot = bell(outerEye - .032, .028) * bell(y - .047 + outerEye * .26, .032);
        color.multiplyScalar(1 - front * age * (
            forehead * .075 * bell(Math.sin(y * 133 + x * x * 72), .29)
            + furrow * bell(y - .166, .039) * .173
            + crowFoot * .107 * bell(Math.sin((y + outerEye * .39) * 158), .29)
        ));
        const nasolabial = oval(a - foldX(y), y + .14, .009, .067);
        color.lerp(shade, front * nasolabial * age * .38);
        const lipEnvelope = 1 - smooth(a, mouthWidth * .67, mouthWidth * 1.04);
        const d = y - mouthLine(x);
        const lip = bell(d, d > 0 ? .012 : .021) * lipEnvelope;
        color.lerp(pink, front * lip * .85);
        color.lerp(darkLip, front * lipEnvelope * .94 * bell(d, mouthOpening));
        if (mouthOpening > .01 && d > 0 && d < .008) color.lerp(teeth, front * lipEnvelope * .6 * bell(x, mouthWidth * .64));
        color.lerp(shade, front * .6 * oval(a - .046 * noseWidth, y - noseY + .022, .016, .011));
        if (profile.detail === 'birthmark') {
            const silhouette = oval(x - .083, y - .333, .039, .042)
                + .69 * oval(x - .139, y - .288, .031, .033)
                + .56 * oval(x - .065, y - .366, .026, .024)
                + .65 * oval(x - .105, y - .242, .014, .017)
                + .72 * oval(x - .065, y - .263, .014, .013);
            color.lerp(portWine, front * .83 * smooth(silhouette + .085 * skinGrain(x, y), .34, .65));
        }
        if (profile.detail === 'scar' || profile.detail === 'weathered') {
            const weathered = profile.detail === 'weathered';
            color.lerp(warm, front * (weathered ? .12 : .36) * oval(x + .18 - (y + .02) * .42, y + .027, .006, .056));
        }
        return color;
    };
    const displacement = (x: number, y: number) => {
        const a = Math.abs(x);
        const tip = .107 * f.nose * oval(x, y - noseY, .046 * noseWidth, .044);
        const bridge = .085 * f.nose * oval(x, y - .014, .051 * noseWidth, .104 * f.noseLength);
        const wing = .034 * oval(a - .049 * noseWidth, y - noseY + .014, .029 * noseWidth, .031);
        const cheekbone = .058 * f.cheek * oval(a - .192, y + .029, .105, .105);
        const lowerCheek = .015 * f.jaw * oval(a - .186, y + .207, .071, .109);
        const temples = .015 * oval(a - .274, y - .123, .052, .067);
        const hollow = .012 * oval(a - .207, y + .153, .072, .105) * (.5 + age);
        const brow = .034 * f.brow * oval(a - eyeX, y - .129 + (a - eyeX) * .17, .091, .045);
        const socket = .035 * oval(a - eyeX, y - eyeLine(x), .074, .04);
        const bags = .018 * age * oval(a - eyeX, y - .016, .083, .023);
        const ridge = .022 * oval(x, y - .153, .047, .06);
        const lips = .04 * oval(x, y - mouthLine(x), mouthWidth * 1.2, .057)
            + .013 * oval(x, y - mouthLine(x) + .018, mouthWidth * .94, .018);
        const philtrum = .012 * oval(x, y - mouthY - .034, .017, .021);
        const chin = .07 * f.chin * oval(x, y + .278, .142 * f.jaw, .075);
        const fold = .009 * age * oval(a - foldX(y), y + .147, .013, .074);
        const forehead = .0028 * age * bell(x, .17) * bell(y - .228, .096) * Math.sin(y * 147 - x * x * 87);
        return tip + bridge + wing + cheekbone + lowerCheek - temples - hollow + brow - socket
            + bags + ridge + lips - philtrum + chin - fold + forehead;
    };
    const frontZ = (x: number, y: number) => {
        const z = base(x, y);
        return z - .019 + smooth(z, .08, .239) * displacement(x, y);
    };
    const skull = (angle: number, y: number): Point => {
        const ring = breadth(y);
        const x = Math.sin(angle) * ring * halfWidth(y);
        const z = Math.cos(angle) * ring * .339;
        return [x, y, z - .019 + smooth(z, .08, .239) * displacement(x, y)];
    };
    return { f, age, eyeX, eyeY, eyeSize, eyeLine, mouthY, mouthWidth, noseY, frontZ, skull, skin, shade, warm, skinColor };
}

type Face = ReturnType<typeof createFace>;

function eyes(face: Face, profile: Likeness, parts: THREE.BufferGeometry[]) {
    const { f, eyeX, eyeY, eyeSize, eyeLine, frontZ, skin, age } = face;
    const white = tone('#e6dbca');
    const iris = tone(profile.eyes ?? '#614937');
    const pupil = tone('#171518');
    const wet = white.clone().lerp(tone('#ffffff'), .6);
    const lidColor = skin.clone().lerp(tone('#77493c'), .34);
    const brow = tone(profile.hair[1]).lerp(tone('#30241b'), .52);
    for (const side of [-1, 1]) {
        const aperture = (x: number) => Math.max(0, 1 - ((Math.abs(x) - eyeX) / eyeSize) ** 2) ** .76;
        const lid = (x: number, upper: boolean) => eyeLine(x) + aperture(x) * (upper ? .023 : -.014) * f.lid;
        const eyeZ = (x: number, y: number) => frontZ(x, y) + .005 + .022 * aperture(x) * bell(y - eyeLine(x), .029);
        parts.push(patch(44, 26, (u, v) => {
            const x = side * eyeX + mix(-eyeSize, eyeSize, u);
            const y = mix(lid(x, false), lid(x, true), v);
            const d = Math.hypot(x - side * (eyeX - .003), y - eyeY - .001);
            const color = white.clone().lerp(lidColor, .42 * (Math.abs(u - .5) * 2) ** 3);
            color.lerp(iris, 1 - smooth(d, .017, .021));
            color.lerp(pupil, (1 - smooth(d, .0175, .023)) * (smooth(d, .015, .021) + 1 - smooth(d, .008, .01)));
            color.lerp(wet, .92 * oval(x - side * eyeX + .009, y - eyeY - .008, .0035, .0031));
            return [[x, y, eyeZ(x, y)], color];
        }));
        for (const upper of [true, false]) {
            parts.push(patch(26, 5, (u, v) => {
                const x = side * eyeX + mix(-eyeSize - .002, eyeSize + .002, u);
                const line = lid(x, upper);
                const ridge = (upper ? .017 : .012) * (aperture(x) * .8 + .2);
                const y = line + (v - (upper ? .12 : .83)) * ridge;
                const color = skin.clone().lerp(lidColor, (1 - Math.abs(v - (upper ? .12 : .83))) * (upper ? .58 : .32));
                const depth = mix(frontZ(x, y) + .002, eyeZ(x, line) + .003, 1 - Math.abs(v - (upper ? .12 : .83)));
                return [[x, y, depth], color];
            }));
        }
        if (age > .5) {
            parts.push(patch(22, 4, (u, v) => {
                const x = side * eyeX + mix(-.062, .074, u);
                const y = eyeLine(x) - .032 + .014 * ((Math.abs(x) - eyeX) / .078) ** 2 + (v - .5) * .006;
                const color = skin.clone().lerp(face.shade, age * .2 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI));
                return [[x, y, frontZ(x, y) + .001], color];
            }));
        }
        parts.push(patch(24, 8, (u, v) => {
            const x = side * eyeX + mix(-.081, .081, u);
            const outer = side === 1 ? u : 1 - u;
            const arc = Math.sin(outer * Math.PI);
            const width = (.008 + .014 * f.brow) * arc ** .6 * (1.28 - outer * .64);
            const y = .122 + .015 * arc - (outer - .4) * .028 * f.brow + (v - .5) * width;
            const color = skin.clone().lerp(brow, .88 * arc ** .32 * Math.sin(v * Math.PI) ** .43);
            color.multiplyScalar(1 + .09 * Math.sin(u * 102 + v * 1.8));
            return [[x, y, frontZ(x, y) + .003 + .008 * arc * Math.sin(v * Math.PI)], color];
        }));
    }
}

function ears(face: Face, parts: THREE.BufferGeometry[]) {
    for (const side of [-1, 1]) {
        const x = side * .337 * face.f.width;
        const y = -.003;
        const z = .019;
        parts.push(colorPart(new THREE.SphereGeometry(1, 14, 12).scale(.057, .092, .055).rotateZ(-side * .18).translate(x, y, z), face.skin));
        parts.push(colorPart(new THREE.SphereGeometry(1, 12, 8).scale(.032, .062, .018).rotateZ(-side * .22).translate(x + side * .014, y + .004, z + .036), face.warm));
        parts.push(colorPart(tube([
            [x - side * .016, y + .025, z + .044], [x + side * .009, y + .054, z + .048],
            [x + side * .032, y + .03, z + .044], [x + side * .016, y - .011, z + .05],
        ], .008, 10), face.skin));
    }
}

function hair(face: Face, profile: Likeness, parts: THREE.BufferGeometry[]) {
    const [form, hex] = profile.hair;
    const color = tone(hex);
    const ash = color.clone().lerp(tone('#c1ab96'), .25 * face.age);
    const long = form === 'long' || form === 'center';
    const curled = form === 'mane' || form === 'wig' || form === 'pouf';
    const low = long || form === 'mane' ? -.26 : form === 'covered' ? .012 : -.158;
    const foreheads = { bald: .29, receding: .288, covered: .38, crop: .245, part: .266, wave: .27, queue: .26, wig: .275, pouf: .261, long: .25, mane: .245, center: .204 };
    const volume = { bald: .012, receding: .027, covered: .024, crop: .041, part: .076, wave: .096, queue: .071, wig: .105, pouf: .17, long: .064, mane: .137, center: .076 };
    const sparse = form === 'bald' || form === 'receding' || form === 'long';
    const margin = form === 'bald' ? 1.23 : form === 'receding' ? .98 : 1.03;
    const density = sparse ? 64 : 94;
    parts.push(patch(density, 29, (u, v) => {
        const angle = sparse ? mix(margin, TAU - margin, u) : (u - .5) * TAU;
        const a = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
        const side = smooth(a, .57, 1.64);
        const part = form === 'part' ? .052 * bell(angle + .43, .18) - .04 * bell(angle - .31, .27)
            : form === 'center' ? .075 * bell(angle, .22) : .013 * Math.sin(angle * 7);
        const edge = clamp(mix(foreheads[form] + part, low, side), -.31, .435);
        const latitude = Math.asin((edge - .025) / .423);
        // A bare crown ends below the front hairline. Full hair converges at one crown point.
        const sparseEdge = Math.sin(Math.PI * u) ** .42;
        const upper = sparse ? mix(latitude, form === 'bald' ? .87 : 1.22, sparseEdge) : Math.PI / 2;
        const yaw = mix(latitude, upper, v);
        const [x, y, z] = face.skull(angle, .025 + Math.sin(yaw) * .423);
        const lock = Math.sin(angle * (curled ? 22 : 13) + v * (curled ? 11 : 6));
        const strand = Math.sin(angle * (curled ? 68 : 104) + v * 11 + lock * .8);
        const sweep = smooth(v, 0, .31) * (sparse ? sparseEdge : 1);
        const taper = Math.cos(yaw) * (sparse ? 1 - smooth(v, .69, 1) : 1);
        const bulge = (.0015 + (.038 + .013 * lock + .004 * strand) * sweep * taper) * (sparse ? sparseEdge : 1);
        const height = volume[form] * sweep * (sparse ? taper : smooth(yaw, .13, 1.49));
        const tint = color.clone().lerp(ash, clamp(.28 + .22 * lock + .14 * strand, 0, 1));
        tint.multiplyScalar(.96 + .115 * lock + .058 * strand);
        if (sparse && (v > .85 || sparseEdge < .29)) tint.lerp(face.skin, .9 * Math.max(smooth(v, .85, 1), 1 - smooth(sparseEdge, 0, .29)));
        return [[x + Math.sin(angle) * bulge, y + height, z + Math.cos(angle) * bulge], tint];
    }));
    if (form === 'bald' || form === 'receding') return;
    if (long) {
        for (const side of [-1, 1]) {
            for (let lock = 0; lock < 4; lock++) {
                const x = side * face.f.width;
                const z = lock * -.028;
                const tip = (.319 + lock * .025) * x;
                parts.push(colorPart(tube([
                    [.334 * x, .182 - lock * .007, .02 + z],
                    [(.386 + lock * .011) * x, .015, .016 + z],
                    [(.359 + lock * .012) * x, -.106, .025 + z],
                    [tip, -.247 - lock * .023, .049 + z],
                    [tip - .031 * x, -.297 - lock * .018, -.016 + z],
                ], .0265 - lock * .002, 24), color.clone().lerp(ash, .12 + lock * .16)));
            }
        }
    }
    if (curled || form === 'queue') {
        const sides = form === 'pouf' ? 3 : 4;
        for (const side of [-1, 1]) {
            for (let i = 0; i < sides; i++) {
                const y = .09 - i * (curled ? .049 : .071);
                const x = side * (.325 * face.f.width + (curled ? .02 : 0) - i * .004);
                const z = .015 - .021 * i;
                const roll = new THREE.SphereGeometry(1, 14, 10)
                    .scale(form === 'mane' ? .093 : .064, .046, curled ? .123 : .082)
                    .rotateY(side * -.39).rotateZ(side * .34).translate(x, y, z);
                parts.push(colorPart(roll, color.clone().lerp(ash, (i % 3) * .27)));
            }
        }
    }
    if (form === 'wig' || form === 'queue') {
        parts.push(colorPart(new THREE.CapsuleGeometry(.059, .18, 5, 12).rotateX(.46).translate(0, -.198, -.29), color));
        parts.push(colorPart(new THREE.BoxGeometry(.158, .038, .047).translate(0, -.162, -.35), tone('#393135')));
    }
}

function facialHair(face: Face, profile: Likeness, parts: THREE.BufferGeometry[]) {
    const { f, frontZ, mouthY, age } = face;
    if (profile.beard) {
        const [form, hex] = profile.beard;
        const beard = tone(hex);
        const beardWidth = { point: .311, long: .325, goatee: .107, chinstrap: .329, whiskers: .341, box: .329 }[form] * f.width;
        const length = { point: .295, long: .38, goatee: .207, chinstrap: .151, whiskers: .135, box: .198 }[form];
        const slim = form === 'point' || form === 'goatee' || form === 'long';
        parts.push(patch(73, 34, (u, v) => {
            const along = 2 * u - 1;
            const edge = Math.abs(along);
            const goatee = form === 'goatee';
            const top = mouthY - (form === 'chinstrap' ? .066 : .044)
                + edge ** (goatee ? 2 : 2.4) * (goatee ? .011 : .275);
            const bottom = mouthY - length + edge ** 1.96 * (length - (goatee ? -.038 : .056));
            const y = mix(bottom, top, v);
            const taper = slim ? .69 + .31 * v : .86 + .14 * v;
            const x = along * beardWidth * taper;
            const underChin = .232 * (1 - smooth(y, -.405, -.305)) * (1 - edge ** 1.75);
            const tuft = Math.sin(along * 43 + (1 - v) * 1.64 + Math.sin(along * 9) * 1.6);
            const fine = Math.sin(along * 141 - v * 16);
            const border = smooth(edge, .80, 1) * (1 - smooth(v, .15, .62));
            const envelope = Math.sin(v * Math.PI) ** .72;
            const yWithEnds = y + .006 * (tuft + fine * .34) * (1 - v) ** 5;
            const aboveSkin = frontZ(x, y) + .006 + envelope * (.028 + tuft * .003 + fine * .0017);
            const rear = .028 + underChin - edge * .024;
            const color = beard.clone().lerp(tone('#a8947c'), (.12 + age * .22) * clamp(tuft * .33 + fine * .2, 0, 1));
            color.multiplyScalar(.98 + tuft * .082 + fine * .057);
            color.lerp(face.skin, .6 * Math.max(smooth(v, .936, 1), border));
            if (form === 'whiskers') color.lerp(face.skin, 1 - smooth(edge, .49, .67));
            return [[x, yWithEnds, Math.max(aboveSkin, rear)], color];
        }));
    }
    if (profile.moustache) {
        const [form, hex] = profile.moustache;
        const color = tone(hex);
        const width = { pencil: .113, chevron: .146, handlebar: .187, walrus: .171 }[form] * f.width;
        const thickness = { pencil: .018, chevron: .044, handlebar: .041, walrus: .06 }[form];
        for (const side of [-1, 1]) {
            parts.push(patch(29, 12, (u, v) => {
                const along = side === 1 ? u : 1 - u;
                const x = side * mix(.004, width, along);
                const lift = form === 'handlebar' ? .065 * along ** 5 : -.019 * along;
                const middle = mouthY + .036 + lift + .008 * Math.sin(along * Math.PI);
                const breadth = (Math.sin(Math.PI * along) * .79 + (1 - along) * .48) ** .73;
                const y = middle + (v - .5) * thickness * breadth;
                const strand = Math.sin(along * 72 - v * 10);
                const z = frontZ(x, y) + .008 + (.014 + .003 * strand) * Math.sin(v * Math.PI) * breadth;
                return [[x, y, z], color.clone().multiplyScalar(.96 + .21 * strand + .06 * Math.sin(along * 194))];
            }));
        }
    }
}

function accessories(face: Face, profile: Likeness, parts: THREE.BufferGeometry[]) {
    const { eyeX, eyeY, frontZ, mouthY } = face;
    if (profile.glasses) {
        const form = profile.glasses;
        const square = form === 'square';
        const color = tone(square ? '#42322d' : '#8d7352');
        const radius = square ? .009 : .0055;
        const lensY = eyeY - (form === 'pince-nez' ? .021 : .009);
        const lensWidth = square ? .098 : .083;
        const lensHeight = square ? .059 : .064;
        const depth = .352 + (face.f.nose - 1) * .021;
        for (const side of [-1, 1]) {
            const points: Point[] = [];
            for (let i = 0; i <= 32; i++) {
                const a = (i / 32) * TAU;
                const stretch = (n: number) => square ? Math.sign(n) * Math.abs(n) ** .57 : n;
                const dx = stretch(Math.cos(a)) * lensWidth;
                const x = side * eyeX + dx;
                points.push([x, lensY + stretch(Math.sin(a)) * lensHeight, depth - side * dx * .34]);
            }
            parts.push(colorPart(tube(points, radius, 40), color));
            if (form !== 'pince-nez') {
                parts.push(colorPart(tube([
                    [side * (eyeX + lensWidth), lensY + .015, depth - lensWidth * .34],
                    [side * .283 * face.f.width, lensY + .014, .192],
                    [side * .35 * face.f.width, lensY - .012, .004],
                ], radius, 12), color));
            }
        }
        parts.push(colorPart(tube([
            [-(eyeX - lensWidth), lensY + .012, depth + .026],
            [0, lensY + .043, frontZ(0, lensY + .043) + .017],
            [eyeX - lensWidth, lensY + .012, depth + .026],
        ], radius), color));
    }
    if (profile.detail === 'pipe') {
        parts.push(colorPart(tube([
            [-.072, mouthY - .008, .345], [-.123, mouthY - .008, .438],
            [-.213, mouthY - .05, .51], [-.252, mouthY - .042, .53],
        ], .014), tone('#b59a67')));
        parts.push(colorPart(new THREE.CylinderGeometry(.041, .031, .077, 14).rotateZ(.22).translate(-.252, mouthY - .03, .53), tone('#d8c59c')));
        parts.push(colorPart(new THREE.CircleGeometry(.034, 14).rotateX(-Math.PI / 2).rotateZ(.22).translate(-.26, mouthY + .008, .53), tone('#413427')));
    }
    if (profile.detail === 'cigar') {
        parts.push(colorPart(tube([
            [.072, mouthY - .003, .333], [.106, mouthY - .017, .398],
            [.171, mouthY - .047, .511],
        ], .029), tone('#725039')));
        parts.push(colorPart(new THREE.SphereGeometry(.028, 12, 8).translate(.171, mouthY - .047, .511), tone('#9c8771')));
    }
}

/** One opaque, vertex-coloured mesh for the anatomical sculpt and its small details. */
export function buildLikeness(profile: Likeness): THREE.BufferGeometry {
    const face = createFace(profile);
    const parts: THREE.BufferGeometry[] = [
        patch(136, 84, (u, v) => {
            const y = .025 + .423 * Math.sin((v - .5) * Math.PI);
            const point = face.skull((u - .5) * TAU, y);
            return [point, face.skinColor(...point)];
        }),
    ];
    ears(face, parts);
    eyes(face, profile, parts);
    hair(face, profile, parts);
    facialHair(face, profile, parts);
    accessories(face, profile, parts);
    const geometry = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
    geometry.scale(1, face.f.height, 1);
    geometry.computeBoundingSphere();
    return geometry;
}
