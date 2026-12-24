import { useEffect } from 'react';

const NAMES = '.mv-place-label, .mv-local-name, .mv-character-name';
const GAP = 5, REACH = 130;

export interface Box { left: number; right: number; top: number; bottom: number }

/** How far each name has to rise so that none covers another. The lowest name on the screen stays where it is. */
export function spread(boxes: Box[]): number[] {
    const lifts = boxes.map(() => 0), settled: Box[] = [];
    const order = boxes.map((_, i) => i).sort((a, b) => boxes[b].bottom - boxes[a].bottom);
    for (const i of order) {
        const { left, right, top, bottom } = boxes[i];
        let lift = 0;
        for (let pass = 0; pass <= settled.length; pass++) {
            const under = settled.find(s => left < s.right + GAP && right > s.left - GAP && top - lift < s.bottom + GAP && bottom - lift > s.top - GAP);
            if (!under) break;
            lift = bottom - under.top + GAP;
        }
        lifts[i] = Math.min(lift, REACH);
        settled.push({ left, right, top: top - lifts[i], bottom: bottom - lifts[i] });
    }
    return lifts;
}

/** Keeps the names that float over people and places from covering each other. */
export function useClearLabels(active: boolean) {
    useEffect(() => {
        if (!active) return;
        const lifted = new WeakMap<HTMLElement, number>();
        const timer = window.setInterval(() => {
            const names = [...document.querySelectorAll<HTMLElement>(NAMES)].filter(name => name.offsetWidth > 0);
            if (names.length < 2 && !names.some(name => lifted.get(name))) return;
            const lifts = spread(names.map(name => {
                const { left, right, top, bottom } = name.getBoundingClientRect(), up = lifted.get(name) ?? 0;
                return { left, right, top: top + up, bottom: bottom + up };
            }));
            names.forEach((name, i) => {
                if (Math.abs((lifted.get(name) ?? 0) - lifts[i]) < 1.5) return;
                lifted.set(name, lifts[i]);
                name.style.translate = lifts[i] ? `0 ${-lifts[i]}px` : '';
            });
        }, 140);
        return () => window.clearInterval(timer);
    }, [active]);
}
