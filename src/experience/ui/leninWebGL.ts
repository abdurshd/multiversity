export type LeninRendererTier = 'hardware' | 'software' | 'unavailable';

/** Select a renderer before mounting Canvas. The council stays mounted if a context cannot be created. */
export function leninRendererTier(createCanvas?: () => Pick<HTMLCanvasElement, 'getContext'>): LeninRendererTier {
    if (!createCanvas && typeof document === 'undefined') return 'unavailable';
    try {
        const canvas = createCanvas ? createCanvas() : document.createElement('canvas');
        const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
        if (!gl) return 'unavailable';
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /swiftshader|llvmpipe|software/i.test(renderer) ? 'software' : 'hardware';
    } catch {
        return 'unavailable';
    }
}
