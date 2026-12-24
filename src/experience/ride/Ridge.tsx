/* Mountains beyond the last hill: a painted ring that travels with the rider, already the colour of the air in front of it. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, DoubleSide, MeshBasicMaterial, type Mesh } from 'three';
import { useRun } from './run';
import { smooth } from './track';

const AROUND = 720, UP = 8;

export function Ridge({ high, far = 900, haze, rock, snow, mesas = false }: { high: number; far?: number; haze: string; rock: string; snow?: string; /** Flat tops and steep sides instead of peaks. */ mesas?: boolean }) {
    const { track, going } = useRun(), mesh = useRef<Mesh>(null);
    const [shape, paint] = useMemo(() => {
        const at: number[] = [], tone: number[] = [], index: number[] = [], air = new Color(haze), stone = new Color(rock), white = new Color(snow ?? rock), c = new Color();
        /** Sharp crests: noise folded at zero, in ever smaller sizes. */
        const ridges = (x: number, z: number) => [1.6, 3.7, 8.3, 18].reduce((sum, k, i) => sum + (1 - Math.abs(track.rough(x * k + i * 7, z * k, 1)) * 1.25) * .5 ** i, 0) / 1.875;
        const height = (a: number) => {
            // the pattern has to meet itself again
            const x = Math.cos(a) * 5, z = Math.sin(a) * 5, t = track.rough(x * 1.4 + 40, z * 1.4, 4, .55);
            return mesas ? high * (.12 + smooth(t, -.05, .03) * .42 + smooth(t, .16, .21) * .34 + track.rough(x * 9, z * 9, 2) * .03) : high * (.12 + (.5 + track.rough(x * .4, z * .4 + 9, 2) * .6) * Math.max(.1, ridges(x, z) - .25) * 1.25);
        };
        for (let i = 0; i <= AROUND; i++) {
            const a = i / AROUND * Math.PI * 2, h = height(a), near = height(a + .012) - h;
            for (let j = 0; j <= UP; j++) {
                const t = j / UP;
                at.push(Math.sin(a) * far, -30 + (h + 30) * t, Math.cos(a) * far);
                const cut = track.rough(a * 70 + t * 2.4, t * 4, 3);
                c.copy(stone).multiplyScalar(1 + Math.max(-.4, Math.min(.4, near / high * 3 + cut * .8)));
                if (snow) c.lerp(white, smooth(t * .7 + cut * 1.1 + near / high * 3, .2, .55) * .9);
                c.lerp(air, .46 + (1 - t) * .5);
                tone.push(c.r, c.g, c.b);
                if (i < AROUND && j < UP) { const n = i * (UP + 1) + j; index.push(n, n + UP + 1, n + 1, n + 1, n + UP + 1, n + UP + 2); }
            }
        }
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
        g.setAttribute('color', new BufferAttribute(new Float32Array(tone), 3));
        g.setIndex(index);
        return [g, new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide })] as const;
    }, [track, high, far, haze, rock, snow, mesas]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    useFrame(() => { mesh.current?.position.set(going.x * .8, 0, going.z * .94); });
    return <mesh ref={mesh} geometry={shape} material={paint} frustumCulled={false} renderOrder={-5} />;
}
