import { useEffect, useMemo } from 'react';
import type { Likeness } from './profiles';
import { buildLikeness } from './sculpt';

export function LikenessHead({ profile }: { profile: Likeness }) {
    const geometry = useMemo(() => buildLikeness(profile), [profile]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    return (
        <mesh name="likeness-head" geometry={geometry} castShadow>
            <meshStandardMaterial vertexColors roughness={0.79} emissive={profile.skin} emissiveIntensity={0.075} />
        </mesh>
    );
}
