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
    const eyeSize = .064;
    const noseY = -.065 * f.noseLength;
    const mouthY = -.185 - .033 * (f.noseLength - 1);
    const mouthWidth = .102 * f.mouth;
    const mouthLine = (x: number) => mouthY + .056 * f.expression * (x / mouthWidth) ** 2
        - .006 * bell(x, .019) + f.asymmetry * x * .035;
    const eyeLine = (x: number) => eyeY + (Math.abs(x) - eyeX) * f.eyelidTilt + Math.sign(x) * f.asymmetry * .009;
    const browLine = (x: number) => {
        const outer = (Math.abs(x) - eyeX) / .081;
        return .127 + .02 * Math.max(0, 1 - outer ** 2)
            - outer * .016 * f.browAngle + Math.sign(x) * f.asymmetry * .014;
    };
    const noseAxis = (y: number) => f.asymmetry * (.011 - y * .062);
    const halfWidth = (y: number) => (.36 + (.008 + .141 * (f.jaw - 1)) * (1 - smooth(y, -.31, -.045))) * f.width;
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
    const darkLip = skin.clone().lerp(tone('#391f1d'), .74);
    const teeth = tone('#d9c5ae');
    const portWine = tone('#93454e');
    const pink = skin.clone().lerp(tone('#b95f60'), profile.detail === 'rouge' ? .72 : .52);
    const noseWidth = f.noseWidth;
    const mouthOpening = .0045 + .044 * f.lipGap + .062 * Math.max(0, f.expression - .18);
    const skinColor = (x: number, y: number, z: number) => {
        const a = Math.abs(x);
        const color = skin.clone();
        const front = smooth(z, .05, .272);
        const cheekTint = profile.detail === 'rouge' ? .66 : profile.detail === 'weathered' || profile.detail === 'scar' ? .51 : .34;
        const cheeks = oval(a - .207, y + .08, .069, .087);
        const noseTint = oval(x - noseAxis(y), y - noseY, .072, .054);
        const socket = oval(a - eyeX, y - eyeLine(x), .078, .055);
        color.lerp(warm, front * (cheeks * cheekTint + noseTint * .19));
        color.lerp(shade, front * socket * (.18 + age * .26));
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
        color.lerp(shade, front * nasolabial * age * .52);
        const underEye = oval(a - eyeX - .015, y - eyeLine(x) + .041, .064, .012);
        color.lerp(shade, front * underEye * age * .39);
        const lipEnvelope = 1 - smooth(a, mouthWidth * .67, mouthWidth * 1.04);
        const d = y - mouthLine(x);
        const lip = bell(d, d > 0 ? .016 + mouthOpening : .023 + mouthOpening) * lipEnvelope;
        color.lerp(pink, front * lip * .88);
        color.lerp(darkLip, front * lipEnvelope * .98 * bell(d, mouthOpening));
        if (mouthOpening > .015 && d > .003 && d < mouthOpening * .72) {
            color.lerp(teeth, front * .77 * lipEnvelope * bell(x, mouthWidth * .74));
        }
        const nostril = oval(Math.abs(x - noseAxis(y)) - .042 * noseWidth, y - noseY + .023, .014, .009);
        color.lerp(darkLip, front * .57 * nostril);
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
            const line = x + .187 - (y + .02) * .34 + .005 * Math.sin(y * 56);
            const scar = oval(line, y + .025, .006, weathered ? .042 : .092);
            color.lerp(darkLip, front * (weathered ? .25 : .71) * scar);
            color.lerp(pink, front * (weathered ? .14 : .42) * oval(line - .009, y + .025, .005, .079));
        }
        return color;
    };
    const displacement = (x: number, y: number) => {
        const a = Math.abs(x);
        const noseX = x - noseAxis(y);
        const tip = .082 * f.nose * oval(noseX, y - noseY, .047 * noseWidth, .041);
        const bridge = .095 * f.nose * f.bridge * oval(noseX, y - .016, .045 * noseWidth, .116 * f.noseLength);
        const wing = .034 * oval(Math.abs(noseX) - .049 * noseWidth, y - noseY + .014, .029 * noseWidth, .031);
        const cheekbone = .052 * f.cheek * oval(a - .201, y + .011, .079, .081);
        const lowerCheek = .022 * f.jaw * oval(a - .165, y + .215, .073, .089);
        const temples = .019 * oval(a - .274, y - .123, .052, .067);
        const hollow = .03 * f.hollow * oval(a - .219, y + .151 - x * f.asymmetry * .12, .068, .092) * (.5 + age);
        const brow = .034 * f.brow * oval(a - eyeX, y - browLine(x), .099, .041);
        const socket = .043 * oval(a - eyeX, y - eyeLine(x), .078, .043);
        const bags = .023 * age * oval(a - eyeX, y - .016, .083, .023);
        const ridge = .022 * oval(x, y - .153, .047, .06);
        const lipY = y - mouthLine(x);
        const lips = .019 * oval(x, lipY - .016 - mouthOpening * .68, mouthWidth * .91, .016)
            + .024 * oval(x, lipY + .022 + mouthOpening * .55, mouthWidth * .94, .021)
            - .017 * oval(x, lipY, mouthWidth * .93, mouthOpening + .002);
        const philtrum = .012 * oval(x, y - mouthY - .034, .017, .021);
        const chin = .07 * f.chin * oval(x, y + .278, .142 * f.jaw, .075);
        const fold = .017 * age * oval(a - foldX(y), y + .147, .013, .074);
        const forehead = .0028 * age * bell(x, .17) * bell(y - .228, .096) * Math.sin(y * 147 - x * x * 87);
        return tip + bridge + wing + cheekbone + lowerCheek - temples - hollow + brow - socket
            + bags + ridge + lips - philtrum + chin - fold + forehead
            - (profile.detail === 'scar' ? .009 * oval(x + .187 - (y + .02) * .34, y + .025, .008, .086) : 0);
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
    return { f, age, eyeX, eyeY, eyeSize, eyeLine, browLine, mouthY, mouthWidth, noseY, frontZ, skull, skin, shade, warm, skinColor };
}

type Face = ReturnType<typeof createFace>;

function eyes(face: Face, profile: Likeness, parts: THREE.BufferGeometry[]) {
    const { f, eyeX, eyeSize, eyeLine, browLine, frontZ, skin, age } = face;
    const white = tone('#d6c6b6');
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
            const dx = x - side * (eyeX - .003);
            const dy = y - eyeLine(side * eyeX) - .001;
            const d = Math.hypot(dx, dy);
            const spokes = .09 * Math.cos(Math.atan2(dy, dx) * 11);
            const color = white.clone().lerp(lidColor, .47 * (Math.abs(u - .5) * 2) ** 3);
            color.lerp(iris.clone().multiplyScalar(.91 + spokes), 1 - smooth(d, .021, .026));
            color.lerp(pupil, (1 - smooth(d, .021, .026)) * (.59 * smooth(d, .019, .024) + 1 - smooth(d, .007, .01)));
            color.lerp(wet, .62 * oval(dx + .007, dy - .007, .0039, .0032));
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
            const y = browLine(x) + (v - .5) * width;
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
    const curled = form === 'mane' || form === 'wig' || form === 'pouf' || form === 'receding-curls';
    const low = long || form === 'mane' ? -.26 : form === 'covered' ? .012 : -.158;
    const foreheads = { bald: .29, receding: .302, 'receding-curls': .29, covered: .38, crop: .245, part: .266, wave: .27, queue: .26, wig: .275, pouf: .261, long: .25, mane: .245, center: .204 };
    const volume = { bald: .012, receding: .032, 'receding-curls': .055, covered: .019, crop: .034, part: .046, wave: .066, queue: .055, wig: .061, pouf: .126, long: .058, mane: .102, center: .065 };
    const sparse = form === 'bald' || form === 'receding' || form === 'receding-curls' || form === 'long';
    const margin = form === 'bald' ? 1.23 : form === 'receding-curls' ? .86 : form === 'receding' ? .98 : 1.03;
    const density = sparse ? 64 : 94;
    parts.push(patch(density, 29, (u, v) => {
        const angle = sparse ? mix(margin, TAU - margin, u) : (u - .5) * TAU;
        const a = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
        const side = smooth(a, .57, 1.64);
        const part = form === 'part' ? .052 * bell(angle + .43, .18) - .04 * bell(angle - .31, .27)
            : form === 'center' ? .075 * bell(angle, .22) : .013 * Math.sin(angle * 7);
        const edge = clamp(mix(foreheads[form] + part + face.f.hairline, low, side), -.31, .435);
        const latitude = Math.asin((edge - .025) / .423);
        // A bare crown ends below the front hairline. Full hair converges at one crown point.
        const sparseEdge = Math.sin(Math.PI * u) ** .42;
        const upper = sparse ? mix(latitude, form === 'bald' ? .87 : 1.22, sparseEdge) : Math.PI / 2;
        const yaw = mix(latitude, upper, v);
        const [x, y, z] = face.skull(angle, .025 + Math.sin(yaw) * .423);
        const lock = Math.sin(angle * (curled ? 22 : 13) + v * (curled ? 11 : 6) + Math.sin(angle * 3) * 1.25);
        const strand = Math.sin(angle * (curled ? 68 : 104) + v * 11 + lock * .8);
        const sweep = smooth(v, 0, .31) * (sparse ? sparseEdge : 1);
        const taper = Math.cos(yaw) * (sparse ? 1 - smooth(v, .69, 1) : 1);
        const bulge = (.0015 + (.025 + .014 * lock + .004 * strand) * sweep * taper) * (sparse ? sparseEdge : 1);
        const crest = form === 'wig' || form === 'queue' ? 1 + .19 * lock + Math.sin(angle) * .13 : 1;
        const height = volume[form] * crest * sweep * (sparse ? taper : smooth(yaw, .13, 1.49));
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
                const z = .048 - .018 * i + (form === 'receding-curls' ? side * .024 : 0);
                const roll = new THREE.SphereGeometry(1, 14, 10)
                    .scale(form === 'mane' ? .093 : .064, .046, curled ? .123 : .082)
                    .rotateY(side * (-.39 + .09 * i)).rotateZ(side * (.34 + .12 * (i % 2))).translate(x, y, z);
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
        const length = { point: .275, long: .368, goatee: .257, chinstrap: .22, whiskers: .158, box: .244 }[form];
        const full = form === 'long' || form === 'point' || form === 'goatee';
        const goatee = form === 'goatee';
        parts.push(patch(80, 42, (u, v) => {
            const along = 2 * u - 1;
            const edge = Math.abs(along);
            const top = mouthY - (form === 'chinstrap' ? .075 : .051)
                + edge ** (goatee ? 2 : 2.1) * (goatee ? -.047 : .245);
            const rounding = full ? 1.35 : 3.7;
            const bottom = mouthY - length + edge ** rounding * (length - (goatee ? .075 : .023));
            const taper = full ? .52 + .48 * smooth(v, 0, .62) : .79 + .21 * v;
            const x = along * beardWidth * taper;
            const tuft = Math.sin(along * 29 + (1 - v) * 3.4 + Math.sin(along * 9 + v) * 1.6);
            const fine = Math.sin(along * 138 - v * 17 + tuft);
            const root = smooth(v, .76, 1);
            const y = mix(bottom, top, v) + .011 * tuft * (1 - v) ** 4 + .006 * fine * root;
            const forward = .339 - .19 * edge ** 1.84 - .084 * smooth(-y, .325, .625);
            const surface = mix(forward, frontZ(x, y) + .007, root);
            const z = Math.max(frontZ(x, y) + .004, surface) + (1 - root) * (.006 * tuft + .0025 * fine);
            const gray = (.20 + age * .18) * clamp(.36 + tuft * .42 + fine * .22 + (1 - v) * .17, 0, 1);
            const color = beard.clone().lerp(tone('#c8b7a3'), gray);
            color.multiplyScalar(.90 + tuft * .085 + fine * .083);
            color.lerp(face.skin, .8 * smooth(v, .963, 1) * (1 - .4 * Math.abs(tuft)));
            if (form === 'whiskers') color.lerp(face.skin, 1 - smooth(edge, .45, .67));
            return [[x, y, z], color];
        }));
    }
    if (profile.moustache) {
        const [form, hex] = profile.moustache;
        const color = tone(hex);
        const width = { pencil: .104, chevron: .147, handlebar: .213, walrus: .175, toothbrush: .052 }[form] * f.width;
        const thickness = { pencil: .018, chevron: .044, handlebar: .047, walrus: .066, toothbrush: .034 }[form];
        for (const side of [-1, 1]) {
            parts.push(patch(29, 12, (u, v) => {
                const along = side === 1 ? u : 1 - u;
                const x = side * mix(.004, width, along);
                const lift = form === 'handlebar' ? .102 * along ** 3 : form === 'toothbrush' ? 0 : -.024 * along;
                const middle = mouthY + .036 + lift + .008 * Math.sin(along * Math.PI);
                const breadth = form === 'toothbrush' ? .87 * (1 - smooth(along, .85, 1)) :
                    (Math.sin(Math.PI * along) * .79 + (1 - along) * .48) ** .73;
                const y = middle + (v - .5) * thickness * breadth;
                const strand = Math.sin(along * 72 - v * 10);
                const z = frontZ(x, y) + .008 + (.014 + .003 * strand) * Math.sin(v * Math.PI) * breadth;
                return [[x, y, z], color.clone().multiplyScalar(.94 + .23 * strand + .07 * Math.sin(along * 194))];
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
