import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { SetPieces, TimurSet } from '../world/TimurSet';
import { softSprite } from '../world/textures';
import { b, InstancedBoxes } from '../world/modern/kit';
import { Banner } from '../world/parts';
import { TimurFigure } from '../world/samarkandDetails';

/** The same ankle and shoulder anchors are used for each diagonal pair of legs. */
function camelLegs(side: number) {
    const set = new SetPieces();
    for (const k of [-1, 1]) {
        const x = k * 0.91,
            z = side * k * 0.347;
        set.rod('#8c5838', [x, 0, z], [x + k * 0.095, -0.78, z], 0.135);
        set.orb('#714729', [0.128, 0.162, 0.126], [x + k * 0.095, -0.78, z]);
        set.rod('#815737', [x + k * 0.095, -0.78, z], [x - 0.03, -1.47, z], 0.091);
        set.orb('#473027', [0.216, 0.107, 0.152], [x + 0.033, -1.51, z]);
    }
    return set.finish();
}

const strides = [() => camelLegs(-1), () => camelLegs(1)];
const packAnimals = ['#bb7946', '#724c39', '#ce9c62', '#844f35'].map((coat, index) => () => {
    const set = new SetPieces();
    const blanket = index % 2 ? '#235566' : '#9a3934';
    set.orb(coat, [1.46, 0.74, 0.641], [0, 2, 0]);
    set.orb(coat, [0.46, 0.73, 0.45], [1, 2.14, 0]);
    set.orb(coat, [0.32, 0.93, 0.335], [1.49, 3.01, 0], [0, 0, -0.46]);
    set.orb(coat, [0.56, 0.331, 0.312], [1.96, 3.91, 0]);
    set.orb('#775238', [0.292, 0.169, 0.243], [2.312, 3.812, 0]);
    set.rod('#392820', [-1.28, 2.17, 0], [-1.61, 0.94, 0], 0.067);
    set.cylinder('#542b20', 0.296, 0.28, 0.086, [2.19, 3.902, 0], 14);
    for (const side of [-1, 1]) {
        set.orb(coat, [0.552, 0.68, 0.424], [side * 0.541, 2.62, 0]);
        set.orb(coat, [0.09, 0.192, 0.076], [1.78, 4.157, side * 0.19], [0, 0, 0.51]);
        set.orb('#241918', [0.052, 0.049, 0.043], [2.035, 3.97, 0.297 * side]);
        set.rod('#583129', [2.26, 3.87, 0.267 * side], [0.37, 2.51, 0.65 * side], 0.022);
        set.orb(blanket, [1.18, 0.783, 0.247], [0, 2.065, 0.531 * side]);
        set.rod('#edb14d', [-0.88, 1.66, 0.711 * side], [0.88, 1.66, 0.711 * side], 0.043);
        set.orb('#bf965f', [0.94, 0.415, 0.434], [0, 2.42, 0.854 * side]);
        for (const x of [-0.35, 0.35]) set.rod('#5e3926', [x, 2.871, 0.63 * side], [x, 1.83, 1.195 * side], 0.053);
    }
    return set.finish();
});

function PackTrain({ west }: { west: boolean }) {
    const group = useRef<Group>(null);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const elapsed = useRef(0);
    useFrame((_, dt) => {
        if (!group.current || still) return;
        const t = (elapsed.current += Math.min(0.1, dt));
        group.current.position.x = (west ? -1 : 1) * (((t * 1.95 + 32) % 64) - 32);
        group.current.children.forEach((camel, index) => {
            const step = Math.sin(t * 4.25 + index * 1.26);
            camel.children[0].position.y = Math.abs(step) * 0.063;
            camel.children[1].rotation.z = step * 0.231;
            camel.children[2].rotation.z = -step * 0.231;
        });
    });
    return (
        <group ref={group} position={[0, 0, -7]} scale={1.18} rotation-y={west ? Math.PI : 0}>
            {packAnimals.map((body, n) => (
                <group position={[n * 5 - 7.5, 0, 0]} key={n}>
                    <group>
                        <TimurSet build={body} shadows />
                    </group>
                    {strides.map((build, i) => (
                        <group position={[0, 1.61, 0]} key={i}>
                            <TimurSet build={build} shadows />
                        </group>
                    ))}
                    <mesh rotation-x={-Math.PI / 2} position-y={0.035}>
                        <planeGeometry args={[4.5, 2.2]} />
                        <meshBasicMaterial
                            map={softSprite()}
                            color="#201512"
                            transparent
                            opacity={0.57}
                            depthWrite={false}
                        />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

export function Registan({
    caravan,
    west,
    heir,
    closed,
    open,
}: {
    caravan: boolean;
    west: boolean;
    heir: number;
    closed: boolean;
    open: boolean;
}) {
    const rug = useMemo(() => {
        const tiles = [b(0, 0.01, 0, 11, 0.04, 4.7, '#832f42')];
        for (const z of [-2, 2]) {
            tiles.push(b(0, 0.05, z, 10.7, 0.02, 0.15, '#edc16b'));
            for (let i = -8; i <= 8; i++)
                tiles.push(
                    b(i * 0.61, 0.061, z * 0.82, 0.28, 0.02, 0.28, i % 2 ? '#f0c471' : '#57bca9', [0, 0.785, 0]),
                );
        }
        return tiles;
    }, []);
    return (
        <>
            <InstancedBoxes items={rug} />
            {caravan && <PackTrain west={west} />}
            {!closed &&
                !caravan &&
                [-1, 1].map((s, i) => (
                    <group key={i} position={[s * 5.7, 0, -4]}>
                        <Banner
                            height={6.6}
                            color={heir === 1 ? '#942e44' : heir === 2 ? '#00888f' : i ? '#295283' : '#bd6f2e'}
                        />
                        <TimurFigure
                            outfit={heir === 1 ? 'rider' : heir === 2 ? 'scholar' : 'prince'}
                            scale={2.25}
                            position={[s * -0.92, 0, 0.2]}
                            facing={s * -0.85}
                            gesture={heir === 2 ? 'read' : 'listen'}
                        />
                    </group>
                ))}
            {open && (
                <TimurFigure
                    outfit={heir === 1 ? 'prince' : 'scholar'}
                    gesture="read"
                    position={[2.7, 0, -2.8]}
                    facing={-0.58}
                    scale={2.38}
                />
            )}
            {heir === 3 && <TimurFigure outfit="rider" gesture="listen" position={[-2.8, 0, -3]} scale={2.25} />}
        </>
    );
}
