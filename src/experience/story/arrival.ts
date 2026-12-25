import type { TFunction } from 'i18next';
import type { ExperienceScript, Hotspot } from '../types';
import { dispatches } from '../dispatches';
import { noteId, sites } from './sites';

// Insert the local into the existing places menu and keyboard traversal.
// Visiting them in the opening scene earns the same evidence as speaking
// to them at the investigation. Keep the story exit last.
export function withWitness(script:ExperienceScript,t:TFunction):ExperienceScript {
    const site=sites[script.chapterId];
    // the court scribe waits on his own square, which is not the first place of his episode
    const scene=Object.values(script.beats).filter(b=>b.kind==='explore').find(b=>site?.trade!=='scribe' || b.environment===site.world);
    const decision=script.beats[dispatches[script.chapterId]?.beat];
    if(!site?.arrival || !scene || decision?.kind!=='choice' || !decision.options[1])return script;
    const [x,y,z]=site.arrival;
    const prefix='experience-'+script.chapterId+':street.';
    const name=t(prefix+'name');
    const speaker='local-'+site.world;
    const {scale}=site;
    const person:Hotspot={
        id:noteId(decision.id,decision.options[1].id),
        label:name, title:name+' · '+t('street.witness'), icon:'◇', speaker,
        description:t(prefix+'voice.first'),position:site.arrival,
        closeUp:{path:[[x+scale,y+5*scale,z+(site.turn?-12:12)*scale]],
            lookPath:[[x,y+2.35*scale,z]],duration:1},
    };
    const hotspots=[...scene.hotspots.filter(h=>!h.advancesTo),person,...scene.hotspots.filter(h=>h.advancesTo)];
    return {...script,beats:{...script.beats,[scene.id]:{...scene,hotspots}},
        characters:{...script.characters,[speaker]:{id:speaker,name:person.title,role:t('street.witness'),outfit:site.outfit,face:'',robe:site.cloth,hat:'#333a40',accent:'#e5b15a',hair:'#33231f'}}};
}
