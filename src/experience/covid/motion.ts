import { useSyncExternalStore } from 'react';

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(update: () => void) {
    const query = window.matchMedia(motionQuery);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
}
export function useReducedCovidMotion() {
    return useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);
}
