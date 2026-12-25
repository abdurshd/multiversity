/* Lies beside a `Person` and bends it: takes last frame's bend off before the motion runs, and puts the new one on after it. */
import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Object3D } from 'three';
import { bodyOf } from './stoop';

export function Bend({ root, pose, metre }: { root: RefObject<Group | null>; pose: () => [low: number, look: number, nod?: number]; metre: number }) {
    const body = useRef<ReturnType<typeof bodyOf>>(null), of = useRef<Object3D | null>(null);
    useFrame(() => {
        // the model comes in a moment after its place in the scene
        const model = root.current?.children[0] ?? null;
        if (model !== of.current) { of.current = model; body.current = model && bodyOf(model); }
        body.current?.relax();
    }, -6);
    useFrame(() => { const [low, look, nod] = pose(); body.current?.bend(low, look, metre, nod); });
    return null;
}
