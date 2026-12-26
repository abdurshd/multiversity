import type { BattleConfig, BattleSide } from '../types';

/** What the army wore, where the map's marker colour is too far from it. */
const CLOTH: Partial<Record<string, Partial<Record<BattleSide, string>>>> = {
    chosin: { player: '#8d8f6c', enemy: '#b39f78' }, pusan: { player: '#94946e', enemy: '#a99a6c' }, marne: { player: '#8d968a' }, kaiserschlacht: { player: '#8d968a', enemy: '#ab9a6c' },
    convoy: { player: '#9b9a70', enemy: '#a8935c' }, cuba: { player: '#8f976c', enemy: '#9c9a62' }, omaha: { player: '#a39d74', enemy: '#87917f' }, alamein: { enemy: '#b3a477' },
    sudeten: { player: '#a09a68', enemy: '#87917f' }, sa: { player: '#628a72', enemy: '#a5814f' }, odeon: { player: '#628a72', enemy: '#8f8a6c' }, bendler: { player: '#949c8c', enemy: '#737d86' },
    coup: { player: '#8fa9c9', enemy: '#565b63' },
};
export const clothOf = (config: BattleConfig, side: BattleSide) => CLOTH[config.id]?.[side] ?? config[side].color;

/** A man of that army with his hands free: he serves a gun or carries the colours. */
export function handOf({ player, era }: BattleConfig) {
    const hat = player.helmet ?? (era === 'ww2' ? 'm1' : 'brodie');
    return hat === 'kepi' ? 'police' : `gunner-${hat}`;
}
