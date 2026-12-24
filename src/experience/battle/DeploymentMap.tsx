import { useTranslation } from 'react-i18next';
import type { BattleConfig, BattleDeployment, BattleSide, FieldPoint } from '../types';
import { fieldGuides, formationHeading } from './deployment';

const sides: BattleSide[] = ['player', 'enemy'];
const points = (route: FieldPoint[]) => route.map(([x, z]) => `${x},${z}`).join(' ');

export function DeploymentMap({ battle, field, colors }: {
    battle: BattleConfig;
    field: BattleDeployment;
    colors: Record<BattleSide, string>;
}) {
    const { t } = useTranslation('components-experience');
    const { at: [x, z], terrain } = field.objective;
    const landmarks = field.landmark ?? [];
    const guides = fieldGuides(battle);
    const visiblePoints = [
        field.player.at, field.enemy.at, field.objective.at, ...landmarks, ...guides.map(guide => guide.at),
        ...sides.flatMap(side => field[side].route?.map(point => point.at) ?? []),
    ];
    const xs = visiblePoints.map(point => point[0]);
    const zs = visiblePoints.map(point => point[1]);
    const minZ = Math.min(...zs) - 15;
    const height = Math.max(...zs) + 15 - minZ;
    const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const width = Math.max(130, height * 1.6, Math.max(...xs) - Math.min(...xs) + 18);
    const minX = centerX - width / 2;

    return (
        <figure className="mv-deployment">
            <svg aria-hidden="true" viewBox={`${minX} ${minZ} ${width} ${height}`} data-terrain={terrain}>
                {[-1, 0, 1].map(i => (
                    <path key={i} className="mv-map-contour"
                        d={`M ${minX} ${minZ + height * (0.52 + i * 0.19)}
                            Q ${minX + width * 0.42} ${minZ + height * (0.18 + i * 0.19)},
                            ${minX + width} ${minZ + height * (0.63 + i * 0.19)}`} />
                ))}
                {landmarks.length > 0 && <polyline className="mv-map-landmark" points={points(landmarks)} />}
                {guides.map(({ at: [gx, gz], kind }) => (
                    <g key={`${gx},${gz}`} transform={`translate(${gx} ${gz})`} color={colors.enemy}>
                        {kind === 'cover'
                            ? <path className="mv-battle-map-cover" d="M -5 3 V -2 L -2 -4 H 2 L 5 -2 V 3 Z M -2 0 H 2" />
                            : <path className="mv-battle-map-gap" d="M -5 -3 H 5 M -5 3 H 5" />}
                    </g>
                ))}
                <circle cx={x} cy={z} r="8" className="mv-map-pin-ring" />
                <path d={`M ${x},${z - 4.3} l4.3,4.3 -4.3,4.3 -4.3,-4.3 Z`} className="mv-map-pin" />
                {sides.map(side => {
                    const { at: [sx, sz], route, hold } = field[side];
                    const heading = formationHeading(field, side);
                    const color = colors[side];
                    return (
                        <g key={side} stroke={color} fill={color} className="mv-map-formation">
                            {!!route?.length && <polyline className="mv-map-route"
                                points={points([[sx, sz], ...route.map(point => point.at)])} />}
                            {hold && <path d={`M ${sx - 12},${sz} h24`}
                                transform={`rotate(${-heading * 180 / Math.PI} ${sx} ${sz})`}
                                strokeWidth="4" strokeOpacity=".65" strokeLinecap="round" />}
                            {side === 'player' ? <circle cx={sx} cy={sz} r="5" className="mv-map-unit" />
                                : <rect x={sx - 4.3} y={sz - 4.3} width="8.6" height="8.6" rx="1" className="mv-map-unit" />}
                        </g>
                    );
                })}
            </svg>
            <figcaption>
                <strong>{t('battle.deployment')}</strong>
                <span className="mv-map-terrain"><i aria-hidden="true" />{t(`battle.terrain.${terrain}`)}</span>
            </figcaption>
            <ul className="mv-map-key">
                {sides.map(side => (
                    <li key={side}>
                        <i aria-hidden="true" data-side={side} style={{ background: colors[side] }} />
                        <span>{battle[side].name} <small>· {t(field[side].hold ? 'battle.holding' : 'battle.advancing')}</small></span>
                    </li>
                ))}
            </ul>
        </figure>
    );
}
