import { memo } from 'react';

const stars = Array.from({ length: 420 }, (_, i) => [(i * 271.3) % 1400 - 200, (i * 137.7) % 800 - 100, .3 + (i * 7) % 11 * .12]);

/** The land itself: a relief painted from real heights, or the solar system. */
export const Landscape = memo(function Landscape({ picture, id }: { picture?: string; id: string }) {
    if (picture) return <image href={`/atlas/${picture}.webp`} x="-200" y="-100" width="1400" height="800" preserveAspectRatio="none" />;
    return <>
        <defs>
            <radialGradient id={`${id}sky`} cx=".17" cy=".4" r="1"><stop stopColor="#4a3218" /><stop offset=".18" stopColor="#1b2036" /><stop offset="1" stopColor="#050a16" /></radialGradient>
            <radialGradient id={`${id}sun`}><stop stopColor="#fffbe6" /><stop offset=".22" stopColor="#ffd98a" /><stop offset=".4" stopColor="#ff9d3b" stopOpacity=".5" /><stop offset="1" stopColor="#ff9d3b" stopOpacity="0" /></radialGradient>
        </defs>
        <rect x="-200" y="-100" width="1400" height="800" fill={`url(#${id}sky)`} />
        {stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 5 ? '#cfe2ff' : '#ffdfb0'} opacity={.35 + r * .4} />)}
        {[135, 240, 480, 620, 775].map(r => <ellipse key={r} cx="80" cy="219" rx={r} ry={r * .57} stroke="#8fb6da" opacity=".4" fill="none" />)}
        <circle cx="80" cy="219" r="95" fill={`url(#${id}sun)`} />
    </>;
});
