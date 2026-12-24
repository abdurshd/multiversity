import { useExperience } from './store';
import { readRun, runKey, writeLocal, type SavedRun } from './progress';
import { sites } from './story/sites';
import type { ExperienceScript } from './types';

export function resumeRun(script:ExperienceScript) {
    const run = readRun(script.chapterId);
    if(!run) return false;
    const beat=script.beats[run.beatId];
    if(!beat || beat.kind==='ending' || beat.id!==run.beatId) return false;
    const {stats,flags,decisions,visitedHotspots,checkpoints,previousBeatId,dispatchPending}=run;
    if(!decisions.every(d=>{
        const choice=script.beats[d.beatId];
        return choice?.kind==='choice' && choice.options.some(o=>o.id===d.optionId);
    }) || !checkpoints.every(c=>script.beats[c.beatId]?.id===c.beatId && c.decisions>=0 && c.decisions<=decisions.length))return false;
    if(dispatchPending){
        const d=decisions[decisions.length-1];
        const site=sites[script.chapterId];
        const from=script.beats[previousBeatId];
        if(!d||d.beatId!==previousBeatId||!site||from?.kind!=='choice'
            ||!from.options.some(o=>o.id===d.optionId && o.next===beat.id))return false;
    }
    const narrationIndex=beat.kind==='cinematic'?Math.max(0,Math.min(run.narrationIndex,beat.narration.length-1)):0;
    useExperience.setState({beatId:beat.id, phase:beat.kind, stats, flags, decisions, visitedHotspots,
        previousBeatId, dispatchPending, narrationIndex, checkpoints, battleRunKey:useExperience.getState().battleRunKey+1});
    return true;
}

/** Never store script text or live combat. A battle resumes at its briefing,
 * before any changes to stats or flags made in that battle. */
export function saveRun(chapter:string) {
    const state=useExperience.getState();
    if(state.script?.chapterId!==chapter || state.phase==='loading')return;
    if(state.phase==='ending') {
        writeLocal(runKey(chapter),null);
        return;
    }
    const {beatId,previousBeatId,narrationIndex,dispatchPending,checkpoints,decisions}=state;
    const last=checkpoints[checkpoints.length-1];
    const {flags,stats,visitedHotspots}=state.phase==='battle' && last?.beatId===beatId ? last : state;
    const data:SavedRun={at:Date.now(),beatId,previousBeatId,narrationIndex,dispatchPending,checkpoints,decisions,flags,stats,visitedHotspots};
    writeLocal(runKey(chapter),data);
}

export function trackRun(chapter:string) {
    // Choice, effects and the destination are applied in a single JS turn.
    let queued=false;
    const unsubscribe=useExperience.subscribe((s,old)=>{
        if(queued || (s.beatId===old.beatId && s.narrationIndex===old.narrationIndex && s.phase===old.phase &&
            s.visitedHotspots===old.visitedHotspots && s.flags===old.flags && s.dispatchPending===old.dispatchPending))return;
        queued=true;
        queueMicrotask(()=>{if(queued)saveRun(chapter);queued=false;});
    });
    saveRun(chapter);
    return ()=>{unsubscribe();if(queued)saveRun(chapter);queued=false;};
}
