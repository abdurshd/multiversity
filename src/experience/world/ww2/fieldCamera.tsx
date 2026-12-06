import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

/** Open each battlefield on its terrain landmark, then hand the view to orbit controls. */
export function FieldOpeningCamera({ field }: { field: 'border' | 'desert' | 'coast' }) {
    const placed = useRef(false);
    const portrait = useThree(state => state.size.width < state.size.height);
    useFrame(({ camera }) => {
        if (placed.current) return;
        placed.current = true;
        if (field === 'coast') camera.position.set(portrait ? 20 : 38, portrait ? 105 : 89, portrait ? 131 : 139);
        else if (field === 'border') camera.position.set(portrait ? 16 : 35, portrait ? 101 : 87, portrait ? 110 : 123);
        else camera.position.set(portrait ? 24 : 38, portrait ? 106 : 91, portrait ? 103 : 113);
        camera.lookAt(0, 1.5, 0);
    });
    return null;
}
