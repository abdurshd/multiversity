import { useMemo } from 'react';
import { useExperience } from '../store';
import type { BattleConfig } from '../types';
import { noteId } from './sites';

export function muster(battle:BattleConfig, flags:string[], prepared:boolean) {
    const has=(flag:string)=>flags.includes(flag);
    let change=0;
    switch(battle.id){
        case 'convoy': change=has('convoy')?6:0;break;
        case 'cuba': change=has('airstrike')?-6:0;break;
        case 'pusan': change=has('separate-gov')?4:0;break;
        case 'chosin': change=has('inchon')?5:has('breakout')?-4:0;break;
        case 'philadelphia-raid': change=has('raided')?-4:0;break;
        case 'yorktown': change=(has('drilled')?7:0)+(has('alliance')?5:has('alone')?-5:0)+(has('james-double')?3:0);break;
        case 'marne': change=has('encircled')?-4:has('wheeled')?5:0;break;
        case 'kaiserschlacht': change=has('sent-telegram')?-6:has('no-telegram')?3:0;break;
        case 'mars': change=has('upload')?4:0;break;
        case 'sudeten': change=has('resisted')?8:0;break;
        case 'alamein': change=has('radar')?7:has('bombed-berlin')?-5:0;break;
        case 'omaha': change=(has('delayed')?-7:0)+(has('alamein:won')?5:0);break;
        case 'antietam': change=has('immediate-buyout')?-5:has('war')?3:0;break;
        case 'gettysburg': change=(has('emancipation')?6:has('delayed')?-4:0)+(has('attacked-first')?-3:0);break;
        case 'bastille': change=has('stormed')?7:0;break;
        case 'valmy': change=has('escaped')?-8:has('restored')?3:has('arrested')?6:0;break;
        case 'marengo': change=has('coup')?4:0;break;
        case 'china-campaign': change=has('defied-fever')?-10:0;break;
        case 'gates-of-europe': change=has('path-west')?6:0;break;
        case 'steppe-revolt': change=has('heir-pir')?10:has('heir-shahrukh')?3:has('heir-council')?-5:0;break;
    }
    const delta=Math.max(-battle.player.infantry,change+(prepared?5:0));
    return {delta, config:delta ? {...battle,player:{...battle.player,infantry:battle.player.infantry+delta}} : battle};
}

// Capture the state on arrival. Tactical events during the battle must not
// recreate the simulation or change the totals printed on the briefing map.
export function useMuster(battle:BattleConfig|null){
    const checkpoint=useExperience(s=>s.checkpoints[s.checkpoints.length-1]);
    const decision=useExperience(s=>s.decisions[s.decisions.length-1]);
    return useMemo(()=>{
        if(!battle || !checkpoint)return null;
        const prepared=!!decision && checkpoint.visitedHotspots.includes(noteId(decision.beatId,decision.optionId));
        return muster(battle,checkpoint.flags,prepared);
    },[battle,checkpoint,decision]);
}
