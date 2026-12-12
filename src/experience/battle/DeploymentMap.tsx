import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { BattleConfig, BattleDeployment, BattleSide, FieldPoint } from '../types';
import { useBattleHud } from './battleSim';
import { ExpandableMap } from '../../components/theater/ExpandableMap';
import { Relief } from './Relief';

const sides: BattleSide[] = ['player', 'enemy'];
const points = (route: FieldPoint[]) => route.map(([x, z]) => `${x},${z}`).join(' ');
const urban = new Set(['bastille', 'odeon', 'sa', 'bendler', 'philadelphia-raid', 'coup', 'convoy']);

export function DeploymentMap({ battle, field, colors, live = false }: {
    battle: BattleConfig;
    field: BattleDeployment;
    colors: Record<BattleSide, string>;
    live?: boolean;
}) {
    const { t } = useTranslation('components-experience');
    const key = useId().replace(/:/g, '');
    const deployment = useBattleHud(s => s.deploymentLines);
    const lines = useBattleHud(s => live ? s.lines : null);
    const { at: [x, z], terrain } = field.objective;
    const landmarks = field.landmark ?? [];
    const visiblePoints = [
        field.player.at, field.enemy.at, field.objective.at, ...landmarks,
        ...sides.flatMap(side => deployment?.[side].ranks ?? []),
        ...sides.flatMap(side => field[side].route?.map(point => point.at) ?? []),
    ];
    const xs = visiblePoints.map(point => point[0]);
    const zs = visiblePoints.map(point => point[1]);
    const top = Math.min(...zs) - 25;
    const beach = terrain === 'beach';
    const height = Math.max(...zs, beach ? 82 : -Infinity) + 25 - top;
    const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const width = Math.max(130, height * 1.83, Math.max(...xs) - Math.min(...xs) + 50);
    const left = centerX - width / 2;
    const size = width / 260;
    const remaining = (side: BattleSide) => lines?.[side].count ??
        (battle[side].infantry + battle[side].archers + battle[side].cavalry);
    // The deployment landmark marks the defenses. Match the separate
    // shoreline in the 3D water shader at mid-tide.
    const shore: FieldPoint[] = beach ? Array.from({ length: 64 }, (_, i) => {
        const px = left + i / 63 * width;
        return [px, 76 + 4 * Math.sin(px * .035) + 2 * Math.sin(px * .087)];
    }) : [];
    const blocks = urban.has(battle.id);
    return (
        <ExpandableMap>
        <figure className="mv-deployment">
            <div className="mv-atlas" style={{ aspectRatio: width / height }}>
                <Relief field={field} id={battle.id} left={left} top={top} width={width} height={height} />
                <svg aria-hidden="true" viewBox={`${left} ${top} ${width} ${height}`} data-terrain={terrain}>
                    <defs>
                        {sides.map(side => <g id={key + side + 'rank'} key={side} stroke="#12202c" strokeWidth=".32">
                            <ellipse cx=".45" cy=".6" rx="1.47" ry=".5" fill="#15222a" opacity=".47" />
                            <path d="M-.46 .63v-.98h.92v.98M-1.17-.4v-1.15Q0-2.27 1.17-1.55V-.4Z" fill={colors[side]} />
                            <circle cy="-2.11" r=".74" fill="#f3ce9f"/>
                            <path d="M-1-2.4L0-3.06 1-2.4Z" fill={colors[side]}/>
                        </g>)}
                        <pattern id={key} width={width / 12} height={width / 12} patternUnits="userSpaceOnUse">
                            <path d={`M0 ${width / 12} V0 H${width / 12}`} stroke="#fff1bc" opacity=".22" fill="none" strokeWidth=".8" />
                        </pattern>
                        {sides.map(side => <marker key={side} id={key + side} orient="auto" markerWidth="5" markerHeight="5" refX="4" refY="2.5">
                            <path d="M0 0 L5 2.5 L0 5 L1.4 2.5Z" fill={colors[side]} />
                        </marker>)}
                    </defs>
                    {beach && <>
                        <polygon fill="#285470" opacity=".92" points={points([
                            ...shore, [left + width, top + height], [left, top + height],
                        ])} />
                        <polyline points={points(shore)} stroke="#f1eed2" opacity=".72" strokeWidth="2" fill="none" />
                        {[-1, 0, 1].map(offset => <polyline key={offset} points={points(shore)} stroke="#96c7d7"
                            opacity=".4" strokeDasharray="9 3" fill="none" transform={`translate(0 ${10 + offset * 4})`} />)}
                    </>}
                    {blocks && [-1, 1].map(sign => <g key={sign} transform={`translate(${x + sign * 54} ${z}) rotate(${sign * 12})`}>
                        {Array.from({ length: 24 }, (_, i) => <rect key={i} x={i % 4 * 8 - 16} y={Math.floor(i / 4) * 10 - 24}
                            width={4 + i % 3} height="7" stroke="#382f25" fill="#b9a489" opacity=".85" />)}
                    </g>)}
                    {battle.id === 'antietam' && <path d="M90 -110 Q111 -38 89 17 T88 112" fill="none" stroke="#72afc4" strokeWidth="6" />}
                    <rect x={left} y={top} width={width} height={height} fill={`url(#${key})`} />
                    <rect x={left + 3} y={top + 3} width={width - 6} height={height - 6} fill="none" stroke="#eee0ac" opacity=".48" />
                    {landmarks.length > 0 && <>
                        <polyline stroke="#211f1d" opacity=".48" strokeWidth="6" fill="none" points={points(landmarks)} />
                        <polyline className="mv-map-landmark" points={points(landmarks)} />
                        {terrain === 'river' && <g transform={`translate(${x} ${z})`}>
                            <rect x="-4" y="-13" width="8" height="26" fill="#b89564" stroke="#382a1b" />
                            <path d="M-3 -11v22 M3 -11v22" stroke="#f7deaf" />
                        </g>}
                        {terrain === 'wall' && landmarks.map(([px, pz], i) =>
                            <rect key={i} x={px - 4} y={pz - 4} width="8" height="8" fill="#decda6" stroke="#49382a" strokeWidth="1.5" />
                        )}
                    </>}
                    {sides.map(side => {
                        const { at: [sx, sz], route, hold } = field[side];
                        const color = colors[side];
                        const line = lines?.[side];
                        const path = route?.map(point => point.at) ?? [field.objective.at];
                        return <g key={side} stroke={color} fill={color}>
                            {!hold && !lines && <polyline className="mv-map-route" markerEnd={`url(#${key + side})`}
                                points={points([[sx, sz], ...path])} />}
                            {(line ?? deployment?.[side])?.ranks.map(([px, pz], index) =>
                                <use key={index} href={`#${key + side}rank`} x={px} y={pz} />)}
                            {line && <>
                                <polyline points={points(line.edge)} strokeWidth="1.2" fill="none" strokeLinejoin="round" />
                                {line.motion !== null && <path d={`M${line.x} ${line.z} l${Math.sin(line.motion) * size * 19} ${Math.cos(line.motion) * size * 19}`}
                                    className="mv-map-route" markerEnd={`url(#${key + side})`} />}
                            </>}
                        </g>;
                    })}
                    <g transform={`translate(${x} ${z}) scale(${size})`}>
                        <circle r="7" className="mv-map-pin-ring" />
                        <path d="M0 -4.3 l4.3,4.3 -4.3,4.3 -4.3,-4.3 Z" className="mv-map-pin" />
                    </g>
                    {sides.map(side => {
                        const [sx, sz] = field[side].at;
                        const right = sx > centerX || (sx === centerX && side === 'enemy');
                        const cx = left + (right ? width - 21 * size : 21 * size);
                        return <g key={side} transform={`translate(${cx} ${sz}) scale(${size})`}>
                            <rect x="-15" y="-8" width="30" height="16" rx={side === 'player' ? 8 : 2}
                                stroke={colors[side]} fill="#101c24" />
                            <text textAnchor="middle" y="3.3" fontSize="10" fontWeight="700" fill="white">{remaining(side)}</text>
                        </g>;
                    })}
                </svg>
            </div>
            <figcaption>
                <strong>{t(live ? 'battle.field' : 'battle.deployment')}</strong>
                <span className="mv-map-terrain"><i aria-hidden="true" />{t(`battle.terrain.${terrain}`)}</span>
            </figcaption>
            <ul className="mv-map-key">
                {sides.map(side => (
                    <li key={side}>
                        <i aria-hidden="true" data-side={side} style={{ background: colors[side] }} />
                        <span><b>{remaining(side)}</b> · {battle[side].name} {!live && <small>· {t(field[side].hold ? 'battle.holding' : 'battle.advancing')}</small>}</span>
                    </li>
                ))}
            </ul>
        </figure>
        </ExpandableMap>
    );
}
