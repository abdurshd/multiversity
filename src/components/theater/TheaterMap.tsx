import { memo, useId, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { BattleConfig, BattleSide } from '../../experience/types';
import { plateFor, type Point } from './atlas';
import { arrange, sweep } from './markers';
import { Landscape } from './Landscape';
import './map.css';

const move = ([x, y]: Point) => `translate(${x} ${y})`;
const planets: Record<string, string> = { mars: '#d2683c', earth: '#3f8fd0', luna: '#cfd3d6', 'jupiter-station': '#d9a878', 'asteroid-hub': '#9b8d7c', 'dyson-anchor': '#ffd98a' };

/** A block of soldiers with its colours, drawn as the pieces on a campaign table. */
function Army({ at, to, colour, id }: { at: Point; to: Point; colour: string; id: string }) {
    const angle = Math.atan2(to[1] - at[1], to[0] - at[0]);
    return (
        <g transform={`${move(at)} scale(1.25)`}>
            <g className="mv-theater-march" style={{ '--march-x': `${Math.cos(angle) * 5}px`, '--march-y': `${Math.sin(angle) * 4}px` } as CSSProperties}>
                <ellipse cx="8" cy="15" rx="52" ry="19" fill="#07131a" opacity=".42" />
                {Array.from({ length: 5 }, (_, row) => Array.from({ length: 8 }, (_, file) => (
                    <use key={`${row}-${file}`} href={`#${id}man`} x={(file - 3.5) * 10 + (row - 2) * 4} y={(row - 2) * 7 + 6} fill={colour} />
                )))}
                <path d="M0 10V-46" stroke="#241a12" strokeWidth="2.6" />
                <path d="M1-46Q14-52 27-46T48-47L42-37 48-27Q36-22 25-27T1-26Z" fill={colour} stroke="#fdf3d6" strokeWidth="1.6" />
            </g>
        </g>
    );
}

export const TheaterMap = memo(function TheaterMap({ battle, colors }: { battle: BattleConfig; colors: Record<BattleSide, string> }) {
    const { t } = useTranslation('components-simulation');
    const id = useId().replace(/[^a-zA-Z0-9]/g, '');
    const scroll = useRef<HTMLDivElement>(null);
    const plate = useMemo(() => plateFor(battle.id), [battle.id]);
    const { towns, focus, picture, trace } = plate;
    const { armies, labels } = arrange(plate, Object.fromEntries(Object.keys(towns).map(town => [town, t(`nodes.${town}`)])));
    const sides = (['player', 'enemy'] as const).map((side, i) => ({
        colour: colors[side], at: armies[i], arrow: sweep(plate[side], focus, i ? -1 : 1),
    }));
    useLayoutEffect(() => {
        const el = scroll.current;
        if (!el) return;
        const sheet = el.firstElementChild;
        if (!(sheet instanceof SVGSVGElement)) return;
        const centre = () => {
            const wide = sheet.clientWidth, high = sheet.clientHeight, scale = Math.max(wide / 1200, high / 720);
            const left = wide / 2 + (focus[0] - 500) * scale, top = high / 2 + (focus[1] - 300) * scale;
            el.scrollLeft = left - el.clientWidth / 2;
            el.scrollTop = parseFloat(getComputedStyle(sheet).marginTop) + top - el.clientHeight / 2;
            el.style.setProperty('--pin', `${left}px ${top}px`);
        };
        centre();
        const observer = new ResizeObserver(centre);
        observer.observe(el);
        return () => observer.disconnect();
    }, [focus]);
    return (
        <div className="mv-theater">
            <div ref={scroll} className="mv-theater-scroll" tabIndex={0}>
                <svg className="mv-theater-sheet" viewBox="-100 -60 1200 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label={battle.name}>
                    <Landscape id={id} picture={picture} />
                    <defs>
                        <g id={`${id}man`} stroke="#10181d" strokeWidth=".9">
                            <path d="M-2.4 0V-4H2.4V0M-3.4-3.5Q-3.6-9 0-9T3.4-3.5Z" /><circle cy="-11" r="2.5" fill="#f1d0a0" /><path d="M4-1V-14" stroke="#33261b" strokeWidth="1.2" />
                        </g>
                        {sides.map(({ colour }, i) => <radialGradient key={i} id={`${id}zone${i}`}><stop stopColor={colour} stopOpacity=".55" /><stop offset="1" stopColor={colour} stopOpacity="0" /></radialGradient>)}
                    </defs>
                    {picture && sides.map(({ at }, i) => <ellipse key={i} cx={at[0]} cy={at[1]} rx="150" ry="105" fill={`url(#${id}zone${i})`} />)}
                    {trace && <path className="mv-theater-trace" d={`M${trace.map(p => p.join(' ')).join('L')}`} />}
                    {sides.map(({ colour, arrow }, i) => (
                        <g key={i}>
                            <path d={arrow.shape} fill="#061017" opacity=".45" transform="translate(4 6)" />
                            <path d={arrow.shape} fill={colour} stroke="#fff4d6" strokeWidth="2" strokeLinejoin="round" />
                            <path className="mv-theater-arrow" d={arrow.spine} />
                        </g>
                    ))}
                    {labels.map(({ key, point, at }) => (
                        <g key={key}>
                            {picture ? <><circle cx={point[0]} cy={point[1]} r="5.4" fill="#fff6dc" stroke="#1d1712" strokeWidth="2" /><circle cx={point[0]} cy={point[1]} r="1.8" fill="#1d1712" /></>
                                : <circle cx={point[0]} cy={point[1]} r={key === 'jupiter-station' ? 21 : 12} fill={planets[key]} stroke="#fff4d6" strokeOpacity=".6" />}
                            <text className="mv-theater-town" x={at[0]} y={at[1] + 5.5}>{t(`nodes.${key}`)}</text>
                        </g>
                    ))}
                    {sides.map(({ colour, at }, i) => <Army key={i} at={at} to={focus} colour={colour} id={id} />)}
                    <g transform={move(focus)}>
                        <circle className="mv-theater-flare" r="34" />
                        <path d="M0-24L6-8 20-14 11 0 21 14 6 9 0 24 -6 9 -21 14 -11 0 -20-14 -6-8Z" fill="#ffc23d" stroke="#7a1f14" strokeWidth="2.6" strokeLinejoin="round" />
                        <circle r="6" fill="#fffbe0" />
                    </g>
                </svg>
            </div>
        </div>
    );
});
