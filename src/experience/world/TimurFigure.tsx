import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getLikeness, type Likeness } from './likeness/profiles';
import { LikenessHead } from './likeness/Head';
import { LikenessHeadpiece } from './likeness/Headpiece';
import { SetPieces, TimurSet } from './TimurSet';
import { rosette, softSprite } from './textures';

const wardrobe = {
    emir: ['timur', '#642034', '#a5363c', '#e4b45c', '#fbebc5'],
    prince: ['shahrukh', '#153358', '#275382', '#d6ae5e', '#8b3235'],
    scholar: ['local-samarkand-day', '#164648', '#27695c', '#d6a467', '#ffedcb'],
    boy: ['ulugh-beg', '#453564', '#674478', '#e1b774', '#e5c28a'],
    rider: ['pir-muhammad', '#4c322a', '#7f5040', '#bd8554', '#44332e'],
};
type Outfit = keyof typeof wardrobe;
type Gesture = 'command' | 'listen' | 'read' | 'rest';
type V3 = [number, number, number];

// Tailor a continuous silk surface from cross-sections at the hem, waist,
// shoulder and neck. Ease the accordion pleats away above the sash.
function kaftan() {
    const rings = [
        [0.32, 0.32, 0.239],
        [0.37, 0.31, 0.234],
        [0.72, 0.24, 0.188],
        [0.95, 0.187, 0.134],
        [1.02, 0.185, 0.133],
        [1.06, 0.21, 0.15],
        [1.29, 0.243, 0.149],
        [1.37, 0.254, 0.141],
        [1.42, 0.206, 0.11],
        [1.46, 0.096, 0.083],
    ];
    const g = new THREE.LatheGeometry(
        rings.map(([h, w]) => new THREE.Vector2(w, h)),
        80,
    );
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const [h, w, d] = rings[i % rings.length],
            a = Math.atan2(p.getX(i), p.getZ(i));
        const pleat = Math.sin(16 * a + 2 * h) * 0.012 * Math.abs(h - 1) * 1.8;
        p.setXYZ(i, Math.sin(a) * (w + pleat), h + 0.008 * Math.cos(a * 4), Math.cos(a) * (d + pleat));
        g.attributes.uv.setY(i, h - 0.32);
    }
    g.computeVertexNormals();
    return g;
}

function trimmings(trim: string, skin: string, reading: boolean) {
    const s = new SetPieces();
    s.cylinder(skin, 0.085, 0.092, 0.183, [0, 1.485, 0]);
    for (const x of [-0.115, 0.115]) {
        s.cylinder('#433029', 0.09, 0.064, 0.39, [x, 0.225, 0]);
        s.orb('#342322', [0.081, 0.061, 0.15], [x, 0.074, 0.064]);
        s.orb('#513930', [0.06, 0.041, 0.066], [x, 0.084, 0.162]);
    }
    for (const [y, x, z, h, color] of [
        [0.346, 0.335, 0.253, 0.03, trim],
        [0.38, 0.327, 0.247, 0.009, trim],
        [0.989, 0.21, 0.154, 0.094, '#4e2523'],
        [1.026, 0.211, 0.157, 0.01, trim],
        [0.951, 0.211, 0.157, 0.01, trim],
    ] as const)
        s.add(color, new THREE.CylinderGeometry(1, 1, h, 48), [0, y, 0], undefined, [x, 1, z]);
    for (let i = -5; i <= 5; i++) {
        const a = i * 0.47;
        s.orb(trim, [0.018, 0.021, 0.015], [0.211 * Math.sin(a), 0.988, 0.156 * Math.cos(a)]);
    }
    s.box(trim, [0.1, 0.07, 0.02], [0, 0.987, 0.165]);
    s.orb('#148183', [0.023, 0.022, 0.013], [0, 0.987, 0.183]);
    for (const side of [-1, 1]) {
        s.rod(trim, [0.074 * side, 1.456, 0.07], [0.13 * side, 1.369, 0.128], 0.018);
        s.rod(trim, [0.13 * side, 1.37, 0.128], [0, 1.202, 0.16], 0.016);
    }
    s.rod(trim, [0, 1.202, 0.16], [0.134, 1.05, 0.126], 0.015);
    s.rod(trim, [0.134, 0.94, 0.12], [0.187, 0.34, 0.213], 0.012);
    for (let i = 0; i < 4; i++)
        s.orb(trim, [0.012, 0.013, 0.012], [0.035 + i * 0.03, 1.2 - 0.04 * i, 0.164 - 0.01 * i]);
    if (reading) {
        s.box('#efe0b3', [0.38, 0.025, 0.248], [0, 1.13, 0.37], [0.5, 0, 0]);
        for (const x of [-0.19, 0.19])
            s.add('#e7c288', new THREE.CylinderGeometry(0.025, 0.025, 0.263, 12), [x, 1.13, 0.37], [2.07, 0, 0]);
        for (let i = 0; i < 6; i++)
            s.box(
                '#785036',
                [0.25 - (i % 3) * 0.033, 0.003, 0.006],
                [0, 1.173 - i * 0.012, 0.322 + i * 0.022],
                [0.5, 0, 0],
            );
    }
    return s.finish();
}

export function Sleeve({ side, gesture, outfit='scholar', skin, work }: { side: number; gesture: Gesture; outfit?: Outfit; skin: string; work?: string }) {
    const [, cloth, shade, trim] = work ? ['',work,work,'#cabca4'] : wardrobe[outfit];
    const command = gesture === 'command' && side === -1;
    const folded = gesture === 'listen' || gesture === 'read';
    const arm = useRef<THREE.Group>(null);
    const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const clothParts = useMemo(() => {
        const section = (points: number[][]) => {
            const g = new THREE.LatheGeometry(
                points.map(([y, w]) => new THREE.Vector2(w, y)),
                28,
            );
            const p = g.attributes.position;
            for (let i = 0; i < p.count; i++) {
                const v = i % points.length;
                const f = 1 + 0.034 * Math.sin(v * 2 + Math.atan2(p.getX(i), p.getZ(i)) * 6);
                p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f);
            }
            g.computeVertexNormals();
            return g;
        };
        return [
            section([
                [-0.369, 0.012],
                [-0.348, 0.064],
                [-0.322, 0.088],
                [-0.283, 0.093],
                [-0.251, 0.083],
                [-0.22, 0.089],
                [-0.177, 0.083],
                [-0.077, 0.095],
                [-0.012, 0.094],
                [0.024, 0.084],
                [0.054, 0.058],
                [0.071, 0.017],
            ]),
            section([
                [-0.29, 0.073],
                [-0.262, 0.072],
                [-0.25, 0.072],
                [-0.214, 0.062],
                [-0.172, 0.067],
                [-0.103, 0.084],
                [-0.072, 0.081],
                [-0.047, 0.091],
                [0, 0.087],
                [0.04, 0.071],
                [0.067, 0.031],
                [0.078, 0.002],
            ]),
        ];
    }, []);
    useEffect(() => () => clothParts.forEach((g) => g.dispose()), [clothParts]);
    const fabric = work?undefined:rosette(cloth, shade, outfit === 'emir' ? '#ca8745' : shade, [3, 2]);
    const lower = useCallback(() => {
        const s = new SetPieces();
        s.cylinder(trim, 0.075, 0.08, 0.026, [0, -0.254, 0], 24);
        s.cylinder(trim, 0.071, 0.074, 0.006, [0, -0.226, 0], 24);
        s.cylinder(shade, 0.078, 0.081, 0.017, [0, -0.274, 0], 24);
        s.orb(skin, [0.037, 0.065, 0.044], [0, -0.309, 0.008]);
        s.orb(skin, [0.018, 0.044, 0.019], [-side * 0.03, -0.317, 0.038], [0.3, 0, -side * 0.5]);
        for (let i = 0; i < 4; i++)
            s.orb(
                skin,
                [0.013, i === 0 ? 0.054 : 0.044, 0.012],
                [0, -0.37, 0.038 - i * 0.022],
                [command && i === 0 ? 0 : 0.19, 0, -side * 0.19],
            );
        return s.finish();
    }, [shade, trim, skin, side, command]);
    const bend = command ? -1.84 : folded ? -1.36 : -0.22;
    useFrame(({ clock }) => {
        if (arm.current && !still)
            arm.current.rotation.x =
                bend + (command ? 0.24 : folded ? 0.017 : 0.05) * Math.sin(clock.elapsedTime * 1.72);
    });
    return (
        <group
            position={[side * (work?.285:.213), 1.34, 0]}
            rotation={[
                command ? -0.61 : folded ? -0.32 : -0.1,
                folded ? -side * (work?.55:.42) : 0,
                side * (command ? 0.32 : 0.13),
            ]}
        >
            <mesh geometry={clothParts[0]} castShadow>
                <meshStandardMaterial color={work} map={fabric} roughness={0.71} />
            </mesh>
            <group ref={arm} position={[0, -0.295, 0]} rotation-x={bend}>
                <mesh geometry={clothParts[1]} castShadow>
                    <meshStandardMaterial color={work} map={fabric} roughness={0.71} />
                </mesh>
                <TimurSet build={lower} shadows />
            </group>
        </group>
    );
}

export function TimurFigure({
    outfit,
    gesture,
    position,
    facing = 0,
    scale = 1,
    recline = false,
}: {
    outfit: Outfit;
    gesture: Gesture;
    position: V3;
    facing?: number;
    scale?: number;
    recline?: boolean;
}) {
    const [id, cloth, shade, trim, hat] = wardrobe[outfit];
    const profile = useMemo<Likeness>(() => {
        const study = getLikeness({ id, skin: '#b67a55' });
        study.face.lid = outfit === 'emir' ? 0.79 : 0.9;
        study.eyes = '#2e201b';
        if (outfit === 'emir')
            return { ...study, skin: '#b37a55', beard: ['long', '#766653'], moustache: ['chevron', '#72614b'] };
        if (outfit === 'boy') return { ...study, age: 0.05, beard: undefined, moustache: undefined };
        if (outfit === 'prince')
            return { ...study, age: 0.32, beard: ['point', '#39261f'], moustache: ['chevron', '#3c2923'] };
        return { ...study, hair: ['covered', '#46352b'] };
    }, [outfit, id]);
    const head = useRef<THREE.Group>(null),
        body = useRef<THREE.Group>(null);
    const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const robe = useMemo(kaftan, []);
    useEffect(() => () => robe.dispose(), [robe]);
    const fittings = useCallback(() => trimmings(trim, profile.skin, gesture === 'read'), [trim, profile, gesture]);
    const facialHair = useCallback(() => {
        const set = new SetPieces();
        const color = profile.beard?.[1] ?? '#493023';
        const length = outfit === 'emir' ? 0.157 : 0.085;
        for (let i = -9; i <= 9; i++) {
            const t = i / 9;
            const y = -0.326 + t * t * 0.156;
            const z = 0.224 - 0.102 * t * t;
            set.orb(
                i % 3 ? color : outfit === 'emir' ? '#93836b' : '#52382c',
                [0.042, 0.073 + length * (1 - t * t), 0.073],
                [t * 0.292, y, z],
                [-0.22, 0, -t * 0.47],
            );
        }
        return set.finish();
    }, [outfit, profile]);
    const tilt = gesture === 'read' ? 0.16 : 0.014;
    useFrame(({ clock }) => {
        if (still || recline || !head.current || !body.current) return;
        const t = clock.elapsedTime + position[0] * 2;
        head.current.rotation.y = 0.17 * Math.sin(0.94 * t) + 0.06 * Math.sin(2.1 * t);
        head.current.rotation.x = tilt + 0.046 * Math.sin(2.13 * t);
        body.current.scale.y = 1 + 0.003 * Math.sin(t * 2.35);
    });
    return (
        <group position={position} rotation-y={facing} scale={scale}>
            {!recline && (
                <mesh rotation-x={-Math.PI / 2} position-y={0.035}>
                    <planeGeometry args={[1.42, 0.92]} />
                    <meshBasicMaterial
                        map={softSprite()}
                        color="#201512"
                        transparent
                        opacity={0.63}
                        depthWrite={false}
                    />
                </mesh>
            )}
            <group ref={body} rotation-x={recline ? -Math.PI * 0.45 : 0}>
                <mesh geometry={robe} castShadow receiveShadow>
                    <meshStandardMaterial
                        map={rosette(cloth, shade, outfit === 'emir' ? '#d89f57' : shade, [7, 5])}
                        roughness={0.62}
                        side={THREE.DoubleSide}
                    />
                </mesh>
                <TimurSet build={fittings} shadows />
                <group
                    ref={head}
                    position={[0, 1.618, 0.012]}
                    scale={outfit === 'boy' ? 0.356 : 0.322}
                    rotation-x={tilt}
                >
                    <LikenessHead profile={profile} />
                    {profile.beard && <TimurSet build={facialHair} />}
                    <LikenessHeadpiece
                        style={outfit === 'rider' ? 'timurid-helm' : outfit === 'boy' ? 'timurid-cap' : 'turban'}
                        accent={trim}
                        hat={hat}
                    />
                    {outfit === 'emir' && (
                        <mesh position={[0, 0.42, 0.417]} scale={[0.078, 0.11, 0.056]}>
                            <octahedronGeometry />
                            <meshStandardMaterial color="#15ada7" metalness={0.35} roughness={0.22} />
                        </mesh>
                    )}
                </group>
                {[-1, 1].map((side) => (
                    <Sleeve key={side} side={side} gesture={gesture} outfit={outfit} skin={profile.skin} />
                ))}
            </group>
        </group>
    );
}
