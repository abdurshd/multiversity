import { useExperience } from '../store';
import type { ExperienceScript } from '../types';

// Developer links replay a path through the same stat gates as a live game.
// No script strings or JS from the query are evaluated.
export function openReview(script:ExperienceScript,target:string,raw:string,record:boolean){
    const store=useExperience;
    const flags=raw.split(',').filter(Boolean);
    store.setState({preview:true});
    const start=store.getState();
    start.begin();
    const seen=new Set<string>();
    while(!seen.has(store.getState().beatId)){
        const s=store.getState(),beat=script.beats[s.beatId];
        if(!beat || beat.id===target || beat.kind==='ending')break;
        seen.add(beat.id);
        if(beat.kind==='cinematic')s.skipCinematic();
        if(beat.kind==='sneak'){
            s.addFlags(flags.filter(f=>f===beat.unseen||f===beat.around||beat.answers.some(a=>a.flags?.includes(f))));
            s.slipAway();
        }
        if(beat.kind==='ride'){
            s.addFlags(flags.filter(f=>f===beat.arrivals.early.flag||f===beat.arrivals.late.flag));
            s.skipRide();
        }
        if(beat.kind==='explore'){
            const h=beat.hotspots.find(item=>item.advancesTo);
            if(!h?.advancesTo)break;
            s.visitHotspot(h.id);
            s.choose(h.effects,undefined,h.advancesTo);
        }
        if(beat.kind==='choice'){
            const choice=beat.options.filter(o=>o.flags?.length && o.flags.every(f=>flags.includes(f)))
                .sort((a,b)=>flags.indexOf(a.flags?.[0]??'')-flags.indexOf(b.flags?.[0]??''))[0];
            if(!choice)break;
            s.choose(choice.effects,choice.flags,choice.next,choice.id);
        }
        if(beat.kind==='battle'){
            const id=beat.battle.id;
            const won=flags.includes(id+':won')||flags.includes(id+':victory');
            if(!won && !flags.includes(id+':defeat'))break;
            s.addFlags(flags.filter(f=>f.startsWith(id+':')));
            if(won)s.addFlags([id+':won']);
            s.finishBattle(won?'victory':'defeat',won?beat.battle.onVictory:beat.battle.onDefeat);
        }
    }
    const current=store.getState();
    if(current.beatId!==target || flags.some(f=>!current.flags.includes(f))){
        // A single flag is also useful to stage a later shot in isolation.
        store.setState(start);
        start.addFlags(flags);
        start.gotoBeat(target);
    }
    if(store.getState().phase==='ending')store.setState({dispatchPending:false,recordOpen:record});
}
