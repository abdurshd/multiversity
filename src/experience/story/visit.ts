import { useExperience } from '../store';
import { sites, noteId } from './sites';

export function useVisit() {
    return useExperience(s=>{
        if (!s.script || !sites[s.script.chapterId]) return null;
        if (s.dispatchPending) return 'result';
        if (s.phase==='ending') return 'return';
        if (s.phase==='choice' && s.survey) return 'search';
        return null;
    });
}

export function inspect(index:number) {
    const s=useExperience.getState();
    const beat=s.script?.beats[s.beatId];
    if(beat?.kind==='choice' && s.survey && !s.dispatchPending){
        const option=beat.options[index];
        if(option) s.visitHotspot(noteId(beat.id, option.id));
    }
    useExperience.setState({inspection:s.inspection===index ? -1 : index});
}
