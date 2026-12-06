import { useExperience } from '../../store';

export function useLincolnScene() {
    return useExperience(s => {
        if (s.script?.chapterId !== 'lincoln-era') return '';
        return s.phase === 'ending' ? s.ending?.id ?? s.beatId : s.beatId;
    });
}

export const whiteHouseScenes = new Set(['emancipation-choice', 'proclamation', 'delay-cinematic', 'stayed-home', 'lincoln-survives']);
