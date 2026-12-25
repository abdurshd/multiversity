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
        window.addEventListener('pointermove', stir);
        window.addEventListener('pointerdown', wake);
        window.addEventListener('keydown', wake);
        return () => {
            window.clearTimeout(timer);
            delete page.dataset.rest;
            window.removeEventListener('pointermove', stir);
            window.removeEventListener('pointerdown', wake);
            window.removeEventListener('keydown', wake);
        };
    }, []);
}
