import { useMemo } from 'react';
import type { Vec3 } from '../../types';
import { mulberry32 } from '../parts';
import { canvasTexture } from '../textures';

/** An old landscape in oils: evening sky, far hills, a river and dark trees. */
function landscape(seed: number) {
    return canvasTexture(`painting-${seed}`, 512, (ctx, s) => {
        const random = mulberry32(seed);
        const sky = ctx.createLinearGradient(0, 0, 0, s * .62);
        sky.addColorStop(0, '#5d6f7c'); sky.addColorStop(.6, '#b9a984'); sky.addColorStop(1, '#e2c68f');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < 90; i++) {
            ctx.fillStyle = `rgba(${random() < .5 ? '238,218,176' : '92,98,104'},${.05 + random() * .12})`;
            ctx.beginPath(); ctx.ellipse(random() * s, random() * s * .42, 30 + random() * 90, 6 + random() * 20, 0, 0, 7); ctx.fill();
        }
        ['#7d8580', '#63705f', '#4a563f', '#343c2a'].forEach((tone, layer) => {
            const base = s * (.52 + layer * .09), phase = random() * 9;
            ctx.fillStyle = tone; ctx.beginPath(); ctx.moveTo(0, s);
            for (let x = 0; x <= s; x += 6) ctx.lineTo(x, base - Math.abs(Math.sin(x * .008 + phase)) * (52 - layer * 11) - Math.sin(x * .05 + phase) * 5);
            ctx.lineTo(s, s); ctx.fill();
        });
        const water = ctx.createLinearGradient(0, s * .74, 0, s);
        water.addColorStop(0, '#cdb583'); water.addColorStop(1, '#5c6358');
        ctx.fillStyle = water; ctx.beginPath(); ctx.moveTo(s * .47, s * .74); ctx.bezierCurveTo(s * .7, s * .8, s * .3, s * .88, s * .34, s); ctx.lineTo(s * .8, s);
        ctx.bezierCurveTo(s * .72, s * .88, s * .76, s * .8, s * .53, s * .74); ctx.fill();
        for (const side of [0, 1]) for (let i = 0; i < 260; i++) {
            const x = (side ? s : 0) + (side ? -1 : 1) * random() * s * .24, y = s * (.36 + random() * .5);
            ctx.fillStyle = ['#23291a', '#30371f', '#4a4a26', '#5d5329'][Math.floor(random() * 4)];
            ctx.globalAlpha = .7; ctx.beginPath(); ctx.ellipse(x, y, 5 + random() * 13, 4 + random() * 8, random() * 3, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
    });
}

/** A picture in a gilded frame, hung on a wall. It faces +z before it is turned. */
export function Painting({ at, size: [w, h], turn = 0, seed = 1 }: { at: Vec3; size: [number, number]; turn?: number; seed?: number }) {
    const picture = useMemo(() => landscape(seed), [seed]);
    return (
        <group position={at} rotation={[0, turn, 0]}>
            <mesh position={[0, 0, .06]}><planeGeometry args={[w - .7, h - .7]} /><meshStandardMaterial map={picture} roughness={.5} userData={{ grain: 'none' }} /></mesh>
            {[-1, 1].map(side => (
                <group key={side}>
                    <mesh castShadow position={[0, side * (h - .4) / 2, .06]} rotation={[0, 0, 0]}><boxGeometry args={[w, .4, .24]} /><meshStandardMaterial color="#a8813c" metalness={.55} roughness={.38} /></mesh>
                    <mesh castShadow position={[side * (w - .4) / 2, 0, .06]}><boxGeometry args={[.4, h, .24]} /><meshStandardMaterial color="#a8813c" metalness={.55} roughness={.38} /></mesh>
                </group>
            ))}
        </group>
    );
}
