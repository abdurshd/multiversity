import { useExperience } from '../store';
import { alone, sites, noteId } from './sites';

export const visitOf=(s:ReturnType<typeof useExperience.getState>)=>{
        if (!s.script || !sites[s.script.chapterId]) return null;
        if (s.dispatchPending) return 'result';
        // the witness first, then the ending's own place behind the last page
        if (s.phase==='ending') return s.recordOpen ? null : 'return';
        if (s.phase==='choice' && s.survey && !alone.has(s.beatId??'')) return 'search';
        return null;
};

export const useVisit=()=>useExperience(visitOf);

export function inspect(index:number) {
    const s=useExperience.getState();
    const beat=s.script?.beats[s.beatId];
    if(beat?.kind==='choice' && s.survey && !s.dispatchPending){
        const option=beat.options[index];
        if(option) s.visitHotspot(noteId(beat.id, option.id));
    }
    useExperience.setState({inspection:s.inspection===index ? -1 : index});
}
