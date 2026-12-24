/* The reins: keys, or the mouse held to one side of the middle. */
import type { Reins } from './drive';

const LEFT = new Set(['KeyA', 'ArrowLeft']), RIGHT = new Set(['KeyD', 'ArrowRight']), FAST = new Set(['KeyW', 'ArrowUp']), SLOW = new Set(['KeyS', 'ArrowDown']);
/** For keyboards and tools that send no key position. */
const NAMED: Record<string, string> = { a: 'KeyA', d: 'KeyD', w: 'KeyW', s: 'KeyS', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight', arrowup: 'ArrowUp', arrowdown: 'ArrowDown' };

/** `flies`: the mouse points to where one wants to go, up or down as well. */
export function takeReins(canvas: HTMLElement, flies = false) {
    const down = new Set<string>(), reins: Reins = { steer: 0, gas: 0 };
    let held: [number, number] | null = null;
    const which = (event: KeyboardEvent) => event.code || NAMED[event.key.toLowerCase()] || '';
    const ours = (code: string) => LEFT.has(code) || RIGHT.has(code) || FAST.has(code) || SLOW.has(code);
    const press = (event: KeyboardEvent) => {
        const code = which(event), target = event.target as HTMLElement | null;
        if (event.ctrlKey || event.metaKey || event.altKey || !ours(code) || target?.closest('input, select, textarea')) return;
        event.preventDefault();
        down.add(code);
    };
    const lift = (event: KeyboardEvent) => { down.delete(which(event)); };
    const point = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        held = [(event.clientX - box.left) / box.width * 2 - 1, (event.clientY - box.top) / box.height];
    };
    const grab = (event: PointerEvent) => { if (event.button === 0) point(event); };
    const move = (event: PointerEvent) => { if (held) point(event); };
    const drop = () => { held = null; };
    const leave = () => { held = null; down.clear(); };
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', lift);
    window.addEventListener('blur', leave);
    canvas.addEventListener('pointerdown', grab);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
    const any = (keys: Set<string>) => [...keys].some(key => down.has(key)) ? 1 : 0;
    return {
        /** What the hands want now: 1 is left and faster. */
        read(): Reins {
            reins.steer = any(LEFT) - any(RIGHT);
            reins.gas = any(FAST) - any(SLOW);
            if (held) {
                const [x, y] = held;
                if (!reins.steer && Math.abs(x) > .06) reins.steer = -Math.sign(x) * Math.min(1, (Math.abs(x) - .06) / .5);
                if (!reins.gas) reins.gas = flies ? Math.max(-1, Math.min(1, (Math.abs(y - .5) < .07 ? 0 : y - .5) * 2.8)) : y < .55 ? 1 : y > .82 ? -1 : 0;
            }
            return reins;
        },
        release() {
            window.removeEventListener('keydown', press);
            window.removeEventListener('keyup', lift);
            window.removeEventListener('blur', leave);
            canvas.removeEventListener('pointerdown', grab);
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', drop);
            window.removeEventListener('pointercancel', drop);
        },
    };
}
