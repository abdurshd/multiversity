import { useEffect, useMemo } from 'react';
import type { Finish, Part } from './geometry';

export function WorldMaterial({ finish }: { finish: Finish }) {
    if (finish === 'lit') return <meshBasicMaterial vertexColors toneMapped={false} />;
    return <meshStandardMaterial vertexColors
        roughness={finish === 'matte' ? .88 : finish === 'metal' ? .44 : .31}
        metalness={finish === 'metal' ? .48 : finish === 'polished' ? .08 : 0} />;
}

export function Scenery({ build, castShadow = false }: { build: () => Part[]; castShadow?: boolean }) {
    const parts = useMemo(build, [build]);
    useEffect(() => () => parts.forEach(({ geometry }) => geometry.dispose()), [parts]);
    return <>{parts.map(({ finish, geometry }) => (
        <mesh key={finish} geometry={geometry} castShadow={castShadow} receiveShadow>
            <WorldMaterial finish={finish} />
        </mesh>
    ))}</>;
}
