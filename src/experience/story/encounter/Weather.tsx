import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, type LineSegments, type Points } from 'three';
import { mulberry32 } from '../../world/parts';
import { softSprite } from '../../world/textures';

const WIDE = 9, HIGH = 4.2;

/** Rain or snow over the few metres round a meeting. */
export function Weather({ kind }: { kind: 'rain' | 'snow' }) {
    const drops = useRef<LineSegments & Points>(null);
    const rain = kind === 'rain', count = rain ? 420 : 520;
    const [shape, start] = useMemo(() => {
        const random = mulberry32(77), from = Float32Array.from({ length: count * 4 }, random);
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(new Float32Array(count * (rain ? 6 : 3)), 3));
        return [g, from] as const;
    }, [count, rain]);
    const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        const at = shape.attributes.position as BufferAttribute, t = still ? 4 : clock.elapsedTime, to = at.array as Float32Array;
        for (let i = 0; i < count; i++) {
            const a = start[i * 4], b = start[i * 4 + 1], c = start[i * 4 + 2], d = start[i * 4 + 3];
            const fall = rain ? 6.5 + d * 1.5 : .55 + d * .35, y = HIGH - (b * HIGH + t * fall) % HIGH;
            const x = (a - .5) * WIDE + (rain ? y * .08 : Math.sin(t * .7 + d * 20) * .18), z = (c - .55) * WIDE + (rain ? 0 : Math.cos(t * .5 + a * 20) * .15);
            if (rain) to.set([x, y, z, x + .012, y + .16, z], i * 6);
            else to.set([x, y, z], i * 3);
        }
        at.needsUpdate = true;
    });
    return rain
        ? <lineSegments ref={drops} geometry={shape} frustumCulled={false}><lineBasicMaterial color="#c4d2dc" transparent opacity={.3} depthWrite={false} /></lineSegments>
        : <points ref={drops} geometry={shape} frustumCulled={false}><pointsMaterial map={softSprite()} color="#f4f8fc" size={.085} transparent opacity={.85} depthWrite={false} /></points>;
}
