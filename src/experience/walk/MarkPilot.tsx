import { useEffect } from 'react';
import { addAfterEffect, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { hold, paces, signs, useReveal } from './marks';
import { walker } from './walkState';

const spot = new Vector3();
const EDGE = [46, 92, 96] as const;

/** Moves every sign to where its place is in the picture, once the lens stands still for it. */
export function MarkPilot() {
    const camera = useThree(s => s.camera), size = useThree(s => s.size);
    useEffect(() => addAfterEffect(() => {
        const revealed = useReveal.getState().shown;
        for (const { el, at, seen, leads } of signs.values()) {
            const metres = walker.active ? Math.hypot(at[0] - walker.position.x, at[2] - walker.position.z) / walker.metre : 0;
            const near = el.dataset.near === 'true';
            // a far place hangs its sign higher, clear of the heads between
            spot.set(at[0], at[1] + (near ? 0 : Math.min(2.6, Math.max(0, metres - 6) * .07) * walker.metre), at[2]);
            const depth = spot.applyMatrix4(camera.matrixWorldInverse).z;
            spot.applyMatrix4(camera.projectionMatrix);
            const x = (spot.x + 1) / 2 * size.width, y = (1 - spot.y) / 2 * size.height, behind = depth > 0;
            const place = hold(x, y, behind, size.width, size.height, EDGE);
            const shown = near || leads ? 1 : place.edge ? 0 : revealed ? 1 : Math.max(0, Math.min(1, (seen - metres) / 3));
            const inside = near && place.edge ? place : leads || near ? place : { ...place, x, y };
            el.style.transform = `translate3d(${inside.x.toFixed(1)}px, ${inside.y.toFixed(1)}px, 0)`;
            el.style.setProperty('--seen', shown.toFixed(2));
            el.style.visibility = shown > .02 ? 'visible' : 'hidden';
            const edge = String(leads && !near && place.edge);
            if (el.dataset.edge !== edge) el.dataset.edge = edge;
            if (edge === 'true') el.style.setProperty('--turn', `${place.turn.toFixed(0)}deg`);
            // the distance keeps clear of an arrow that points down
            const low = String(edge === 'true' && place.turn > 30 && place.turn < 150);
            if (el.dataset.low !== low) el.dataset.low = low;
            // a name that would run out of the picture stands on the other side
            const left = String(inside.x > size.width * .72);
            if (el.dataset.left !== left) el.dataset.left = left;
            const far = leads && !near && walker.active && metres > 9 ? `${paces(metres)} m` : '';
            const label = el.querySelector('[data-far]');
            if (label && label.textContent !== far) label.textContent = far;
        }
    }), [camera, size]);
    return null;
}
