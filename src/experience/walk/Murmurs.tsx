/* People in the street who say one short thing when the player comes close: no button, no menu, and only once. */
import { useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import { Crowd, type Live, type Member } from '../people/Crowd';
import type { Murmur } from '../types';
import { useExperience } from '../store';
import { useDeeds } from './deeds';
import { walker } from './walkState';

/** Metres within which a person speaks, and beyond which nobody listens any more. */
const EAR = 3.1, GONE = 5.6;
const CLIPS: NonNullable<Member['clip']>[] = ['talk', 'talk2'];

/** The words rise above the label of the thing at hand when the two would lie on top of each other. */
function clear(words: HTMLElement) {
    const lifted = Number(words.dataset.lift ?? 0), a = words.getBoundingClientRect();
    let up = 0;
    for (const mark of document.querySelectorAll('.mv-mark[data-near="true"] .mv-mark-name')) {
        const b = mark.getBoundingClientRect();
        if (b.width && a.left < b.right + 8 && b.left - 34 < a.right && a.top + lifted < b.bottom + 6 && b.top - 6 < a.bottom + lifted) up = Math.max(up, a.bottom + lifted - b.top + 10);
    }
    if (Math.abs(up - lifted) < 1) return;
    words.dataset.lift = String(up);
    words.style.setProperty('--lift', `${up}px`);
}

export function Murmurs({ murmurs, metre }: { murmurs: readonly Murmur[]; metre: number }) {
    const members = useMemo(() => murmurs.map((m): Member => ({ kind: m.kind, position: m.at, facing: m.facing, clip: m.clip ?? 'wait', tint: m.tint, ...(SMALL[m.kind] && { size: SMALL[m.kind] }) })), [murmurs]);
    const [saying, setSaying] = useState<number | null>(null);
    const said = useRef(new Set<string>()), until = useRef(0), root = useRef<Group>(null), words = useRef<HTMLParagraphElement>(null);
    const drive = (live: Live[], now: number) => {
        const busy = !walker.active || !!useExperience.getState().activeHotspotId || !!useDeeds.getState().answer;
        const gap = (l: Live) => Math.hypot(l.x - walker.position.x, l.z - walker.position.z) / metre;
        if (saying !== null) {
            const l = live[saying];
            if (l && root.current) root.current.position.set(l.x, l.y + metre * 2.02 * l.size, l.z);
            if (words.current) clear(words.current);
            if (busy || !l || now > until.current || gap(l) > GONE) {
                if (l) { l.clip = members[saying].clip!; l.since = now; }
                setSaying(null);
            }
            return;
        }
        if (busy || now < until.current + .8) return;
        const next = live.findIndex((l, i) => !said.current.has(murmurs[i].id) && gap(l) < EAR);
        if (next < 0) return;
        said.current.add(murmurs[next].id);
        until.current = now + 2.6 + murmurs[next].line.length * .06;
        if (live[next].clip !== 'sit' && live[next].clip !== 'crouch') { live[next].clip = next % 2 ? 'talk2' : 'talk'; live[next].since = now; }
        setSaying(next);
    };
    const line = saying === null ? null : murmurs[saying].line;
    return <>
        <Crowd members={members} metre={metre} clips={CLIPS} drive={drive} />
        <group ref={root}>{line && <Html center zIndexRange={[17, 0]} style={{ pointerEvents: 'none' }}><p ref={words} className="mv-murmur" role="status">{line}</p></Html>}</group>
    </>;
}
const SMALL: Record<string, number> = { boy: .74, girl: .66 };
