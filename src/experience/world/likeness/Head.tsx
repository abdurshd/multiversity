import { useEffect, useMemo } from 'react';
import type { Likeness } from './profiles';
import { buildLikeness } from './sculpt';

export function LikenessHead({ profile, bronze }: { profile: Likeness; bronze?: string }) {
    const geometry = useMemo(() => buildLikeness(profile), [profile]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    return (
        <mesh name={`likeness-${profile.id}`} geometry={geometry} castShadow>
            <meshStandardMaterial color={bronze} vertexColors={!bronze}
                roughness={bronze ? .58 : .79} metalness={bronze ? .42 : 0}
                emissive={bronze ?? profile.skin} emissiveIntensity={bronze ? .12 : .095} />
        </mesh>
    );
}
