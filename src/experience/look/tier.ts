import { create } from 'zustand';

/** How much the player's machine is asked to draw. `ultra` is for computers with a real graphics card. */
export type Tier = 'low' | 'high' | 'ultra';

export const useTier = create<{ tier: Tier }>(() => ({ tier: 'high' }));

const STRONG = /apple (m\d|gpu)|geforce|nvidia|rtx|gtx|quadro|radeon (rx|pro)|\barc\b/i;
const NONE = /swiftshader|llvmpipe|software|basic render/i;

/** Names the graphics card without keeping a context open. */
function cardName(): string {
    try {
        const gl = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' });
        if (!gl) return '';
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return name;
    } catch {
        return '';
    }
}

export function pickTier(): Tier {
    if (typeof window === 'undefined') return 'high';
    if (window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4) return 'low';
    const card = cardName();
    if (NONE.test(card)) return 'low';
    return window.innerWidth >= 1000 && !window.matchMedia('(pointer: coarse)').matches && STRONG.test(card) ? 'ultra' : 'high';
}
