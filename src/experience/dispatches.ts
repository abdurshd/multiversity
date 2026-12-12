interface Dispatch {
    beat: string;
    evidence: string;
}

export const dispatches: Record<string, Dispatch> = {
    'timur-legacy': { beat: 'council-choice', evidence: 'registan' },
    'us-independence': { beat: 'declaration-choice', evidence: 'print-shop' },
    'french-revolution': { beat: 'bastille-choice', evidence: 'bakery' },
    'lincoln-era': { beat: 'election-choice', evidence: 'telegraph' },
    'russian-empire': { beat: 'negotiation', evidence: 'documents' },
    'lenin-revolution': { beat: 'supply', evidence: 'lenin-rail' },
    'ussr-collapse': { beat: 'mandate', evidence: 'mandates' },
    'hitler-rise': { beat: 'putsch-choice', evidence: 'pensioner' },
    'world-war-1': { beat: 'sarajevo-choice', evidence: 'car' },
    'world-war-2': { beat: 'munich-choice', evidence: 'czechs' },
    'korea-destiny': { beat: 'trusteeship-choice', evidence: 'parallel' },
    'cold-war': { beat: 'berlin-choice', evidence: 'candy' },
    'covid-pandemic': { beat: 'warning-choice', evidence: 'report' },
    'ai-revolution': { beat: 'awakening-choice', evidence: 'rosa' },
    'future-earth': { beat: 'filter-choice', evidence: 'ngozi' },
};
