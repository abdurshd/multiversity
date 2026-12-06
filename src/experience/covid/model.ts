import { create } from 'zustand';
import { useExperience } from '../store';

export const DESTINATIONS = ['hospital', 'clinic', 'outreach'] as const;
export type Destination = typeof DESTINATIONS[number];
export type Allocation = Record<Destination, number>;
export const REQUESTED: Readonly<Allocation> = { hospital: 4, clinic: 3, outreach: 2 };
export const TARGET: Readonly<Allocation> = { hospital: 3, clinic: 2, outreach: 1 };
export const DESTINATION_STYLE = {
    hospital: { color: '#67c9da', symbol: '+' },
    clinic: { color: '#e7b773', symbol: '◇' },
    outreach: { color: '#a0cf99', symbol: '◎' },
} satisfies Record<Destination, { color: string; symbol: string }>;
export const emptyAllocation = (): Allocation => ({ hospital: 0, clinic: 0, outreach: 0 });
export const totalCrates = (a: Readonly<Allocation>) => DESTINATIONS.reduce((total, id) => total + a[id], 0);
export const CRATES = totalCrates(TARGET);

export function shipmentRow(allocation: Allocation, id: Destination) {
    const sent = allocation[id];
    return { sent, requested: REQUESTED[id], target: TARGET[id], short: Math.max(0, REQUESTED[id] - sent), surplus: Math.max(0, sent - REQUESTED[id]) };
}

export function callerDestination(allocation: Allocation): Destination {
    // A completely missed delivery is the strongest challenge. Keep the order stable for ties.
    return DESTINATIONS.find(id => allocation[id] === 0)
        ?? DESTINATIONS.reduce((worst, id) => shipmentRow(allocation, id).short > shipmentRow(allocation, worst).short ? id : worst);
}
export function validAllocation(a: Allocation): boolean {
    return DESTINATIONS.every(id => Number.isInteger(a[id]) && a[id] >= 0 && a[id] <= CRATES) && totalCrates(a) <= CRATES;
}
export function allocate(a: Allocation, id: Destination, delta: number): Allocation {
    if (!DESTINATIONS.includes(id) || ![-1, 1].includes(delta) || !validAllocation(a)) return a;
    const next = { ...a, [id]: a[id] + delta };
    return validAllocation(next) ? next : a;
}
export function allocationFlags(a: Allocation): string[] {
    if (!validAllocation(a) || totalCrates(a) !== CRATES) return [];
    return [
        ...(DESTINATIONS.every(id => a[id] >= TARGET[id]) ? ['balanced'] : []),
        ...(DESTINATIONS.some(id => a[id] === 0) ? ['coverage-gap'] : []),
        'dispatched',
    ];
}
interface ShiftState {
    allocation: Allocation;
    sealed: boolean;
    revision: number;
    preview: { beat: string; option: string } | null;
    select: (beat: string, option: string) => void;
    adjust: (id: Destination, delta: number) => void;
    seal: () => void;
    reset: () => void;
    overview: () => void;
}
export const useCovidShift = create<ShiftState>((set, get) => ({
    allocation: emptyAllocation(), sealed: false, revision: 0, preview: null,
    select: (beat, option) => set({ preview: { beat, option } }),
    adjust: (id, delta) => {
        const run = useExperience.getState();
        if (get().sealed || run.script?.chapterId !== 'covid-pandemic' || run.beatId !== 'manifest' || run.phase !== 'explore') return;
        set(s => ({ allocation: allocate(s.allocation, id, delta) }));
    },
    seal: () => {
        const run = useExperience.getState();
        const { allocation, sealed } = get();
        if (run.script?.chapterId !== 'covid-pandemic' || run.beatId !== 'manifest' || run.phase !== 'explore' || sealed) return;
        const flags = allocationFlags(allocation);
        if (!flags.length) return;
        set({ sealed: true });
        run.choose(undefined, flags, 'loading');
    },
    reset: () => set({ allocation: emptyAllocation(), sealed: false, revision: 0, preview: null }),
    overview: () => set(s => ({ revision: s.revision + 1 })),
}));
/** Read current state inside every action: stale DOM clicks cannot cross beats. */
export function chooseCovidOption(beatId: string, optionId: string) {
    const run = useExperience.getState();
    if (run.script?.chapterId !== 'covid-pandemic' || run.beatId !== beatId || run.phase !== 'choice') return;
    const beat = run.script.beats[beatId];
    if (beat.kind !== 'choice') return;
    const option = beat.options.find(o => o.id === optionId);
    if (option) {
        useCovidShift.setState({ preview: null });
        run.choose(option.effects, [...(option.flags ?? []), `choice:${beatId}:${optionId}`], option.next, option.id);
    }
}
export function advanceCovidScene(beatId: string, narrationIndex: number) {
    const run = useExperience.getState();
    if (run.script?.chapterId !== 'covid-pandemic' || run.beatId !== beatId || run.narrationIndex !== narrationIndex || run.phase !== 'cinematic') return;
    run.advanceNarration();
}
export function openCovidReport(id: string | null) {
    const run = useExperience.getState();
    if (run.script?.chapterId !== 'covid-pandemic' || run.beatId !== 'reports' || run.phase !== 'explore') return;
    const beat = run.script.beats.reports;
    if (id === null) { run.openHotspot(null); return; }
    if (beat.kind !== 'explore' || !beat.hotspots.some(h => h.id === id)) return;
    run.visitHotspot(id); run.openHotspot(id);
}
export function openCovidManifest() {
    const run = useExperience.getState();
    if (run.script?.chapterId !== 'covid-pandemic' || run.beatId !== 'reports' || run.phase !== 'explore') return;
    run.gotoBeat('manifest');
}
