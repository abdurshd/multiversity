import { memo, useMemo } from 'react';
import { Html } from '@react-three/drei';
import { Check, MessageCircle } from 'lucide-react';
import { figureScale, streets, useStreetBeat } from '../walk/streets';
import { walkTo } from '../walk/walkState';
import { useExperience } from '../store';
import { WorldScene } from '../world/WorldScene';
import { HeroCharacter } from '../world/HeroCharacter';
import { TimurFigure } from '../world/TimurFigure';
import { Street } from '../world/places/Street';
import { Company } from './Company';
import { Encounter } from './encounter/Encounter';
import { meetingOf, metreAt } from './encounter/meetings';
import { Registan } from './Registan';
import { homeOf, meeting, sites, streetState, witnessOf, type Site } from './sites';
import { useVisit } from './visit';

/** The witness's size on the opening scene's own stage, before the stage itself is scaled. */
const FIGURE=1.52;

const Witness=memo(function Witness({site}:{site:Site}) {
    const def=useExperience(s=>s.script?.characters?.['local-'+sites[s.script.chapterId].world]);
    if(site.trade==='scribe')return <TimurFigure outfit="scholar" position={[0,0,0]} facing={.1} scale={2.7} gesture="read"/>;
    return def?<group scale={[.82,1,.95]}><HeroCharacter def={def} placement={{id:def.id,position:[0,0,0],facing:.1,pose:'idle'}}
        scale={FIGURE} nameplate={false}/></group>:null;
});

/** Reappears in the same coat when the player returns to the street. */
export function ArrivalWitness() {
    const script=useExperience(s=>s.script);
    const beat=useStreetBeat();
    const active=useExperience(s=>s.activeHotspotId);
    const visited=useExperience(s=>s.visitedHotspots);
    if(!script || beat?.kind!=='explore')return null;
    const site=sites[script.chapterId];
    const person=beat.hotspots.find(h=>h.speaker?.startsWith('local-'));
    if(!site?.arrival || !person)return null;
    const talk=()=>{
        if(beat.walk)walkTo(person.position[0],person.position[2],person.id);
        else {
            const state=useExperience.getState();
            state.visitHotspot(person.id);
            state.openHotspot(person.id);
        }
    };
    // on a street they are as tall as the one who walks up to them
    const size=site.trade!=='scribe' && streets[beat.environment] ? figureScale('witness',beat.environment)/FIGURE : site.scale;
    return <group position={site.arrival} rotation-y={site.turn??0} scale={size}>
        <Witness site={site}/>
        {!active && !beat.walk && <Html center position={[0,6.63,0]} zIndexRange={[16,0]}>
            <button type="button" className="mv-local-name" onClick={talk} aria-label={person.label}>
                {visited.includes(person.id)?<Check size={17}/>:<MessageCircle size={17}/>}
                <span>{person.label}</span>
            </button>
        </Html>}
    </group>;
}

/** Passers-by on the witness's own street, in metres. */
const dressOf=(site:Site,snow:boolean)=>snow?'winter':site.world==='philadelphia'?'colonial':site.world==='paris-1789'?'worker':site.trade==='clinic'?'medic':site.trade==='water'?'future':
    site.world==='senate-1825'?'imperial':site.trade==='wire'?'victorian':site.world==='seoul-1945'?'hanbok':site.trade==='network'||site.world==='union-square-1991'?'modern':'coat';

export function WitnessStreet(){
    const chapter=useExperience(s=>s.script!.chapterId);
    const flags=useExperience(s=>s.flags);
    const decisions=useExperience(s=>s.decisions);
    const place=useExperience(s=>s.beatId);
    const home=useMemo(()=>homeOf(chapter,place,decisions),[chapter,place,decisions]);
    const ending=useExperience(s=>s.ending);
    const beat=useExperience(s=>s.script?.beats[s.beatId]);
    const focus=useExperience(s=>s.inspection);
    const visit=useVisit()??'search';
    const {ground:site,away}=useMemo(()=>visit==='search'?meeting(home,beat):{ground:home,away:false},[visit,home,beat]);
    // a room on the home site's own ground: the scene as it is
    const room=away && site.world===home.world;
    const still=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const state=useMemo(()=>streetState(site,flags,decisions,ending?.id),[site,flags,decisions,ending]);
    const {closed,open}=state;
    const scribe=site.trade==='scribe';
    const last=decisions[decisions.length-1];
    const about=visit==='search'?place??'':last?.beatId??'';
    const scene=useMemo(()=>meetingOf(chapter,visit,about,site.world,away,state),[chapter,visit,about,site.world,away,state]);
    const options=useMemo(()=>({beat:about,ids:visit==='search'?beat?.kind==='choice'?beat.options.map(o=>o.id):[]:last?[last.optionId,'','news']:[]}),[about,visit,beat,last]);
    const snow=site.world==='union-square-1991' && (beat?.id==='departure' || beat?.id==='ending') && ending?.id!=='committee';
    const world=scribe && closed && !away?'samarkand-dusk':site.world;
    const metre=metreAt(site.world,room);
    const turn=site.turn??0, busy=closed?1:open?5:3, pace=still?0:.68;
    return <>
        <WorldScene environment={world} visiting={!room}/>
        {!scribe && !away && <group position={site.at} scale={metre} rotation-y={turn}>
            <Street height={1.72} floor={.01} dress={dressOf(site,snow)} lanes={[[-3.4,-8.5,.12,6,busy,pace],[3.3,-2.6,Math.PI-.1,6.5,busy,pace*1.08]]}/>
        </group>}
        {scribe && !away && <group position={site.at} scale={.58} rotation-y={turn}><Registan {...state}/></group>}
        {away && <group position={site.at} scale={metre/2.9} rotation-y={turn}><Company world={site.world}/></group>}
        <Encounter key={`${visit}/${about}`} model={witnessOf(chapter,home,about)} who={'local-'+sites[chapter].world} meeting={scene} at={site.at} turn={turn} metre={metre} options={options}
            talkative={visit!=='result' || focus===1}/>
    </>;
}
