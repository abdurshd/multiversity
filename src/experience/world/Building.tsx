import { useEffect, useMemo } from 'react';
import { MeshStandardMaterial } from 'three';
import type { Vec3 } from '../types';
import { windowGlass } from './houseKit';
import { brickwork, type Courses } from './masonry';
import type { Built } from './mason';

/** A finished building. `lit` is the share of rooms with a lamp on; keep `build` and `courses` outside the component that draws it. */
export function Building({ build, at, turn = 0, lit = .08, day = 0, courses, clean = false }: { build: () => Built; at?: Vec3; turn?: number; lit?: number; day?: number; courses?: Courses; clean?: boolean }) {
    const built = useMemo(build, [build]);
    const [stone, brick, glass] = useMemo(() => {
        const plain = new MeshStandardMaterial({ vertexColors: true, roughness: .8 });
        if (clean) plain.userData.grain = 'none';
        return [plain, brickwork(courses), windowGlass(lit, day)] as const;
    }, [courses, lit, day, clean]);
    useEffect(() => () => { built.stone.dispose(); built.brick?.dispose(); built.glass?.dispose(); }, [built]);
    useEffect(() => () => { stone.dispose(); brick.dispose(); glass.dispose(); }, [stone, brick, glass]);
    return <group position={at} rotation={[0, turn, 0]}>
        <mesh geometry={built.stone} material={stone} castShadow receiveShadow />
        {built.brick && <mesh geometry={built.brick} material={brick} castShadow receiveShadow />}
        {built.glass && <mesh geometry={built.glass} material={glass} />}
    </group>;
}
