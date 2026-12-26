import { useEffect } from 'react';

/** After so many milliseconds without a move of the mouse the buttons over a film fade away. */
const REST = 2800;

/** Marks the page while the player only watches; the styles decide what fades (film.css). */
export function useRest() {
    useEffect(() => {
        const page = document.querySelector<HTMLElement>('.mv-experience');
        if (!page) return;
        let timer = 0;
        const wake = () => {
            window.clearTimeout(timer);
            if (page.dataset.rest) delete page.dataset.rest;
            timer = window.setTimeout(() => { page.dataset.rest = 'true'; }, REST);
        };
        const stir = (event: PointerEvent) => { if (event.pointerType !== 'mouse' || event.movementX || event.movementY) wake(); };
        wake();
        // H takes every word and button off the picture for a photograph; H or Escape brings them back
        const bare = (event: KeyboardEvent) => {
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || (event.target as HTMLElement | null)?.closest('input, textarea, select')) return;
            if (event.code === 'KeyH' && !page.dataset.bare) page.dataset.bare = 'true';
            else if (event.code === 'KeyH' || event.key === 'Escape') delete page.dataset.bare;
        };
        const hand = (event: PointerEvent) => {
            if (event.pointerType === 'mouse' && !event.movementX && !event.movementY) return;
            delete page.dataset.handsoff;
            window.clearTimeout(idle);
            idle = window.setTimeout(() => { page.dataset.handsoff = 'true'; }, REST + 1200);
        };
        let idle = window.setTimeout(() => { page.dataset.handsoff = 'true'; }, 9000);
        window.addEventListener('keydown', bare);
        window.addEventListener('pointermove', hand);
        window.addEventListener('pointerdown', hand);
        window.addEventListener('pointermove', stir);
        window.addEventListener('pointerdown', wake);
        window.addEventListener('keydown', wake);
        return () => {
            window.clearTimeout(timer);
            delete page.dataset.rest;
            window.clearTimeout(idle);
            delete page.dataset.bare;
            delete page.dataset.handsoff;
            window.removeEventListener('keydown', bare);
            window.removeEventListener('pointermove', hand);
            window.removeEventListener('pointerdown', hand);
            window.removeEventListener('pointermove', stir);
            window.removeEventListener('pointerdown', wake);
            window.removeEventListener('keydown', wake);
        };
    }, []);
}
