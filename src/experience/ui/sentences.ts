/** Parts a text into its sentences. A single letter before a full stop is an abbreviation, as in "a.m.". */
export function sentences(text: string): string[] {
    const bits = text.split(/([.!?…]+["”»’)]*)\s+/), out: string[] = [];
    let held = '';
    for (let i = 0; i < bits.length; i += 2) {
        held += bits[i] + (bits[i + 1] ?? '');
        if (bits[i + 1]?.startsWith('.') && /(^|[^\p{L}])\p{L}$/u.test(bits[i])) { held += ' '; continue; }
        if (held.trim()) out.push(held.trim());
        held = '';
    }
    if (held.trim()) out.push(held.trim());
    return out;
}

/** How long a line looks: Korean syllables are twice as wide as Latin letters. */
const width = (text: string) => [...text].reduce((sum, letter) => sum + (letter >= '\u1100' && letter <= '\ud7a3' ? 1.85 : 1), 0);

/** What is asked, and, if the whole would be too long for one line, what has to be known first. */
export function asked(prompt: string, room = 92): { lead: string; question: string } {
    if (width(prompt) <= room) return { lead: '', question: prompt };
    const all = sentences(prompt);
    // the question itself, wherever it stands; otherwise the last thing said
    const at = Math.max(...all.map((line, i) => /[?？]["”»’)]*$/.test(line) ? i : -1));
    const [question = prompt] = all.splice(at < 0 ? all.length - 1 : at, 1);
    const lead = all.join(' ');
    // a word or two ("Dawn.") is no line of its own
    return width(lead) < 24 ? { lead: '', question: prompt } : { lead, question };
}

/** Which sentence of a battle's briefing gives the order, where it is not the last one. */
const ORDERS: Record<string, number> = { 'antietam-battle': 1, 'philadelphia-raid': 0, 'yorktown-allied': 0, 'yorktown-alone': 0, 'kaiserschlacht-battle': 1 };

/** The one sentence a commander needs before the battle. The whole briefing stays under "Battlefield". */
export function orderOf(beat: string, objective: string) {
    const all = sentences(objective);
    return all[ORDERS[beat] ?? all.length - 1] ?? objective;
}
