import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { BESIDE, company, goesBy, guestOf } from '../people/company';
import { faces, type Face } from '../people/face';
import { useExperience } from '../store';
import type { ExploreBeat } from '../types';
import { walker } from './walkState';

/** Frames given to a figure that steps out of a crowd until it stands. */
const PATIENCE = 45;
/** How far a named speaker may stand from his stop, in metres: some lean on a rail beside it. */
const NEAR = 3.4;
/** And somebody without a name, where the script says that there is one. */
const PERSON = 2.6;

/** Finds the person at the stop that has just opened. */
export function Company({ beat, floor, metre }: { beat: ExploreBeat; floor: number; metre: number }) {
    const open = useExperience(s => s.activeHotspotId);
    const waited = useRef(0), called = useRef(false);
    useEffect(() => {
        const spot = open && beat.hotspots.find(h => h.id === open);
        if (!spot) return;
        const { person } = spot;
        company.stop = { id: spot.id, at: new Vector3(...spot.position), floor, metre, within: typeof person === 'string' ? NEAR : person ? PERSON : BESIDE, look: new Vector3(...spot.look ?? spot.position), kind: typeof person === 'string' ? person : undefined };
        waited.current = 0;
        called.current = false;
        return () => { Object.assign(company, { stop: null, face: null, turns: false, nobody: false, asking: false, offer: null, view: null }); };
    }, [open, beat, floor, metre]);
    useFrame(() => {
        const { stop } = company;
        if (!stop || company.face || company.nobody) return;
        const spot = beat.hotspots.find(h => h.id === stop.id), names = spot?.speaker ?? stop.kind;
        let least = Infinity, known = false, found: Face | null = null;
        for (const face of faces()) {
            const { place } = face, gap = Math.hypot(place.x - stop.at.x, place.z - stop.at.z) / metre;
            if (Math.abs(place.y - walker.position.y - metre * 1.6) > metre * 1.6) continue;
            const named = face.who === guestOf(stop.id) || !!names && goesBy(names, face.who);
            // the player's own face is the nearest of all
            if (!named && Math.hypot(place.x - walker.position.x, place.z - walker.position.z) < metre * .32) continue;
            if (gap > (named ? NEAR : stop.within) || names && !named || known && !named) continue;
            if (gap < least || named && !known) { least = gap; known = named; found = face; }
        }
        const take = () => { company.face = found; company.nobody = !found; company.asking = false; };
        waited.current += 1;
        // whoever has no name must be the nearest of all, those of the crowds included
        if (known || waited.current > PATIENCE) take();
        else if (waited.current === 2) company.asking = spot?.person !== false;
        else if (waited.current === 5) {
            company.asking = false;
            if (company.offer && company.offer.gap < least - .1) { called.current = true; company.offer.step(); }
        } else if (waited.current > 5 && !called.current) take();
    });
    return null;
}
