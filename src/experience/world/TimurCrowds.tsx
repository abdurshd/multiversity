import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from './parts';
import { SetPieces } from './TimurSet';
import { softSprite } from './textures';

export type Track = {
    floor?: number;
    x: number;
    z: number;
    angle: number;
    length: number;
    speed: number;
    offset: number;
    phase: number;
    scale: number;
    variant: number;
    mounted: boolean;
    military: boolean;
};
type V3 = [number, number, number];
const colors = ['#8c2839', '#246e73', '#be672e', '#254265', '#604363', '#936b41'];
const hide = ['#935632', '#563429', '#b49371', '#513731', '#c2ad92', '#84482c'];
const { sin, cos, PI } = Math;

function marketTracks() {
    const tracks: Track[] = [];
    const rand = mulberry32(1404);
    function row(x: number, z: number, angle: number, length: number, n: number, speed: number) {
        for (let i = 0; i < n; i++)
            tracks.push({
                x,
                z,
                angle,
                length,
                speed,
                offset: (i + 0.07 + rand() * 0.86) / n,
                scale: (rand() < 0.09 ? 0.94 : 1.26) + rand() * 0.17,
                phase: rand() * PI * 2,
                variant: Math.floor(rand() * 6),
                military: false,
                mounted: false,
            });
    }
    // A vendor remains inside each awning. The opposite row faces the counter.
    for (const [x, z, a, count] of [
        [0, -31, 0, 7],
        [-31, -2, PI / 2, 8],
        [31, 6, -PI / 2, 6],
    ]) {
        for (let i = 0; i < count; i++) {
            if (z === -31 && i === 3) continue;
            const dx = (i - (count - 1) * 0.5) * 6.52;
            for (const d of [3.18, 6.32, 7.63]) {
                const u = dx + (rand() - 0.5) * 3.81;
                row(
                    x + cos(a) * u + sin(a) * d,
                    z - sin(a) * u + cos(a) * d,
                    a + (d > 4 ? PI : 0) + (rand() - 0.5) * 0.84,
                    0,
                    1,
                    0,
                );
            }
        }
    }
    // Counter-flow along the bazaar axis, leaving the rills and council clear.
    for (let i = 0; i < 6; i++) {
        const d = (i - 2.5) * 1.46;
        row(11 + d, -11 + d, PI * 0.75, 39, 12, i % 2 ? 1.18 : -1.43);
    }
    for (const side of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
            row(side * 3, -19 + k * 2.7, (side * PI) / 2, 15, 7, k ? 1.21 : -1.39);
            row(side * (19.05 + 1.02 * k), -14, 0, 22, 12, k ? 1.24 : -1.38);
            row(side * 5.7, 6.82 + k * 1.72, (side * PI) / 2, 11, 4, k ? 1.34 : -1.32);
            row(side * (6.25 + k * 2.16), -14, 0, 12, 5, k ? 1.23 : -1.18);
        }
        row(side * 7, 24, (side * PI) / 2, 10, 5, 1.22);
    }
    return tracks;
}

function expedition(retreat: boolean, coastal: boolean) {
    const rand = mulberry32(1405);
    const tracks: Track[] = [];
    const length = coastal ? 104 : 184;
    for (let lane = -5; lane <= 5; lane++) {
        if (retreat && Math.abs(lane) > 2) continue;
        const mounted = Math.abs(lane) >= 4 || (retreat && Math.abs(lane) === 2);
        const count = Math.floor(length / (retreat ? 8 : mounted ? 4.7 : 2.55));
        for (let i = 0; i < count; i++) {
            tracks.push({
                x: (coastal ? -16 : -29) + lane * 1.35 + (rand() - 0.5) * 0.47,
                z: coastal ? -36 : -146,
                angle: 0,
                length,
                speed: retreat ? -1.31 : 1.89,
                offset: (i + rand() * 0.42) / count,
                scale: 1.23 + rand() * 0.15,
                phase: rand() * PI * 2,
                variant: i % 9 === 1 && lane % 2 === 0 ? 0 : 1 + Math.floor(rand() * 5),
                military: true,
                mounted,
            });
        }
    }
    return tracks;
}

// Articulated parts are shared by all instances. A separate low resolution
// silhouette carries the column into the distance without drawing facial detail.
function model(variant: number, army: boolean, mounted: boolean, distant: boolean) {
    const set = new SetPieces();
    const tunic = army ? ['#8c2f35', '#614935', '#355063', '#423d3d', '#523e3d', '#6d5038'][variant] : colors[variant];
    const skin = ['#a36b4c', '#cb9469', '#865239', '#b77e57', '#c99368', '#b4774a'][variant];
    const cap = army ? '#4c4540' : ['#f2dcbc', '#ecd7b3', '#9e4e33', '#e4c49b', '#b88e56', '#674634'][variant];
    const y = mounted ? 0.42 : 0;
    const bead = (c: string, p: V3, r: V3, rot = 0) =>
        set.add(c, new THREE.SphereGeometry(1, 8, 6), p, [rot, 0, 0], r);
    if (mounted) {
        const horse = hide[variant];
        if (distant) set.box(horse, [0.57, 0.72, 1.82], [0, 1.18, 0]);
        else {
            bead(horse, [0, 1.22, 0], [0.366, 0.437, 1.016]);
            bead(horse, [0, 1.193, -0.607], [0.399, 0.465, 0.47]);
            bead(horse, [0, 1.26, 0.565], [0.36, 0.41, 0.42]);
            bead('#281e20', [0, 0.91, -1], [0.087, 0.58, 0.107], 0.24);
            bead('#231e1f', [0, 1.72, 0.736], [0.145, 0.527, 0.19], 0.54);
            set.box(tunic, [0.82, 0.46, 0.88], [0, 1.35, -0.19]);
            set.box('#e5b467', [0.83, 0.045, 0.91], [0, 1.17, -0.19]);
            for (const side of [-1, 1]) {
                set.rod('#32282a', [side * 0.21, 1.52, 0], [side * 0.427, 0.946, 0.15], 0.083);
                set.rod('#432d29', [side * 0.1, 1.7, 0.3], [side * 0.136, 1.835, 1.36], 0.016);
                set.cylinder(horse, 0.015, 0.057, 0.206, [side * 0.079, 2.273, 1.073], 6);
                bead('#201920', [side * 0.14, 2.102, 1.247], [0.031, 0.033, 0.031]);
            }
        }
        set.rod(horse, [0, 1.24, 0.57], [0, 2.11, 1.085], 0.216);
        set.rod(horse, [0, 2.12, 1.095], [0, 1.82, 1.5], 0.146);
        if (!distant) {
            bead(horse, [0, 2.059, 1.154], [0.183, 0.206, 0.244], 0.55);
            bead('#483327', [0, 1.828, 1.478], [0.153, 0.142, 0.159]);
            set.rod('#332321', [0, 1.92, 1.364], [0, 1.899, 1.395], 0.164);
        }
    }
    if (!mounted) set.cylinder(tunic, 0.179, 0.275, 0.62, [0, 0.761, 0], distant ? 5 : 10);
    set.cylinder(tunic, 0.229, 0.173, 0.428, [0, 1.188 + y, 0], distant ? 5 : 9);
    set.cylinder(skin, 0.113, 0.095, 0.258, [0, 1.534 + y, 0.015], 7);
    set.cylinder(cap, army ? 0.033 : 0.13, 0.158, 0.147, [0, 1.697 + y, 0.013], 8);
    if (!distant) {
        set.cylinder('#422d27', 0.207, 0.21, 0.076, [0, 1.016 + y, 0], 10);
        set.cylinder('#d5b278', 0.16, 0.155, 0.026, [0, 1.641 + y, 0.013], 9);
        if (variant % 2 === 0) bead('#422b23', [0, 1.457 + y, 0.09], [0.091, 0.102, 0.056]);
        bead(skin, [0, 1.562 + y, 0.012], [0.122, 0.145, 0.116]);
        for (const v of [-1, 1]) {
            bead('#39201c', [v * 0.044, 1.566 + y, 0.119], [0.014, 0.009, 0.009]);
            set.rod(tunic, [v * 0.19, 1.34 + y, 0], [v * 0.27, 1.054 + y, 0.061], 0.078);
            const hand: V3 = [v * 0.174, 1 + y + (army || mounted ? 0.23 : (variant % 3) * 0.065), 0.327];
            set.rod(tunic, [v * 0.27, 1.054 + y, 0.061], hand, 0.068);
            bead(skin, hand, [0.042, 0.05, 0.058]);
        }
        set.rod('#c59959', [-0.118, 1.332 + y, 0.188], [0.104, 1.053 + y, 0.168], 0.011);
        if (!army && variant % 3 === 0) bead('#c89159', [0, 1.194, 0.326], [0.178, 0.122, 0.147]);
        if (army) {
            set.rod('#4a3424', [0.26, 0.528 + y, 0.144], [0.178, 2.465 + y, 0.473], 0.017);
            set.cylinder('#b2a898', 0.006, 0.049, 0.317, [0.178, 2.58 + y, 0.486], 6);
            set.add(
                '#745133',
                new THREE.CylinderGeometry(0.272, 0.272, 0.093, 10),
                [0, 1.2 + y, -0.191],
                [PI / 2, 0, 0],
            );
        }
    }
    if (army && variant === 0) {
        set.cylinder('#56301d', 0.023, 0.033, 3.54, [0.254, 2.12 + y, 0.235], 6);
        set.box('#a12732', [0.049, 0.77, 1.65], [0.254, 3.37 + y, -0.562]);
        set.box('#f3c585', [0.06, 0.062, 1.68], [0.254, 3.69 + y, -0.562]);
        set.cylinder('#f0b765', 0.003, 0.094, 0.36, [0.254, 3.956 + y, 0.235], 7);
    }
    if (distant)
        for (const side of [-1, 1])
            set.box('#362c28', [0.123, 0.87, 0.153], [side * 0.105, 0.435, mounted ? side * 0.621 : 0]);
    return set.finish();
}

function feet(mounted: boolean) {
    const set = new SetPieces();
    for (const side of mounted ? [-1, 1] : [1]) {
        const x = mounted ? side * 0.202 : 0,
            z = mounted ? side * 0.592 : 0;
        set.cylinder(
            mounted ? '#654a36' : '#46342a',
            mounted ? 0.107 : 0.081,
            mounted ? 0.046 : 0.056,
            mounted ? 1.04 : 0.56,
            [x, mounted ? -0.52 : -0.28, z],
            7,
        );
        set.box('#312522', [0.134, 0.115, mounted ? 0.166 : 0.248], [x, mounted ? -1.02 : -0.516, z + 0.052]);
    }
    return set.finish();
}

export function People({ tracks, figure=model }: { tracks: Track[]; figure?:typeof model }) {
    const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const parts = useMemo(() => {
        const groups = new Map<number, Track[]>();
        for (const t of tracks) {
            const key = t.variant + (t.mounted ? 6 : 0);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key)!.push(t);
        }
        const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
        const dark = new THREE.MeshBasicMaterial({
            map: softSprite(),
            color: '#251720',
            transparent: true,
            opacity: 0.61,
            depthWrite: false,
        });
        const batches = Array.from(groups.values()).map((rows) => {
            const { variant, military, mounted } = rows[0];
            const near = new THREE.InstancedMesh(figure(variant, military, mounted, false), paint, rows.length);
            const far = new THREE.InstancedMesh(figure(variant, military, mounted, true), paint, rows.length);
            const legs = new THREE.InstancedMesh(feet(mounted), paint, rows.length * 2);
            const shadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), dark, rows.length);
            const all = [near, far, legs, shadows];
            for (const mesh of all) {
                mesh.frustumCulled = false;
                mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            }
            return { rows, near, far, legs, shadows, all };
        });
        return { batches, paint, dark, dummy: new THREE.Object3D() };
    }, [tracks,figure]);
    useEffect(
        () => () => {
            parts.batches.forEach((b) =>
                b.all.forEach((m) => {
                    m.geometry.dispose();
                    m.dispose();
                }),
            );
            parts.paint.dispose();
            parts.dark.dispose();
        },
        [parts],
    );
    const elapsed = useRef(0);
    useFrame(({ camera }, dt) => {
        if (!still) elapsed.current += Math.min(0.12, dt);
        const time = elapsed.current,
            obj = parts.dummy;
        for (const { rows, near, far, legs, shadows, all } of parts.batches) {
            for (const mesh of all) mesh.count = 0;
            for (const u of rows) {
                const { angle, length, speed, military, phase, scale, mounted } = u;
                const d = length ? THREE.MathUtils.euclideanModulo(u.offset * length + time * speed, length) : 0;
                const wander = military || !speed ? 0 : 0.46 * sin(0.48 * d + phase) + 0.18 * cos(phase);
                const z = u.z + cos(angle) * d - sin(angle) * wander;
                const x = u.x + sin(angle) * d + cos(angle) * wander + (military ? sin(z * 0.068) * 3.25 : 0);
                const range = (camera.position.x - x) ** 2 + (camera.position.z - z) ** 2 + camera.position.y ** 2;
                if (range > 177 ** 2) continue;
                const turn = angle + (speed < 0 ? PI : 0) + (military ? 0.22 * cos(z * 0.068) : 0);
                const wave = sin(time * (mounted ? 3.9 : 4.7) + phase);
                const lift = speed ? Math.abs(wave) * 0.047 : 0.013;
                // Sit on the paving, with enough clearance over the two rill crossings.
                const base = u.floor ?? (military
                    ? 0.015
                    : Math.abs(z - 2) < 1.07 && Math.abs(x) < 18.5
                      ? 0.443
                      : Math.hypot(x, z) < 28
                        ? 0.052
                        : 0.012);
                obj.position.set(x, base + lift * scale, z);
                obj.rotation.set(0, turn + (speed ? 0.056 * wave : 0.36 * sin(time + phase)), 0.023 * wave, 'YXZ');
                obj.scale.setScalar(scale);
                obj.updateMatrix();
                const mesh = range > 44 ** 2 ? far : near;
                mesh.setMatrixAt(mesh.count++, obj.matrix);
                if (range < 82 ** 2) {
                    obj.position.set(x + 0.42, base + 0.021, z - 0.22);
                    obj.rotation.set(-PI / 2, 0, 0);
                    obj.scale.set(mounted ? 4.7 : 3.37, mounted ? 3.8 : 1.52, 1);
                    obj.updateMatrix();
                    shadows.setMatrixAt(shadows.count++, obj.matrix);
                }
                if (mesh === far) continue;
                for (let side = -1; side <= 1; side += 2) {
                    const spread = mounted ? 0 : 0.105 * side * scale;
                    const stride = speed ? side * wave * (mounted ? 0.27 : 0.42) : 0;
                    const reach = (mounted ? 1.078 : 0.57) * scale * cos(stride);
                    const liftFoot =
                        Math.max(0, side * cos(time * (mounted ? 3.9 : 4.7) + phase)) * (speed ? 0.095 : 0);
                    obj.position.set(x + spread * cos(turn), base + reach + liftFoot, z - spread * sin(turn));
                    obj.rotation.set(stride, turn, 0, 'YXZ');
                    obj.scale.setScalar(scale);
                    obj.updateMatrix();
                    legs.setMatrixAt(legs.count++, obj.matrix);
                }
            }
            for (const mesh of all) mesh.instanceMatrix.needsUpdate = true;
        }
    });
    return <>{parts.batches.flatMap((b, i) => b.all.map((m, j) => <primitive key={i * 4 + j} object={m} />))}</>;
}

export function BazaarCrowd() {
    const tracks = useMemo(marketTracks, []);
    return <People tracks={tracks} />;
}
export function TimurColumn({ retreat = false, coastal = false }: { retreat?: boolean; coastal?: boolean }) {
    const tracks = useMemo(() => expedition(retreat, coastal), [retreat, coastal]);
    return <People tracks={tracks} />;
}
