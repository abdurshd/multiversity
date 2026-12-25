import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { Check, BookOpen } from 'lucide-react';
import { useExperience } from '../store';
import { dispatches } from '../dispatches';
import { useNarrate } from '../ui/useNarrate';
import { alone, meeting, noteId, sites, streetState } from './sites';
import { inspect, useVisit } from './visit';
import { SceneNotes } from '../ui/SceneNotes';
import { symbols } from './symbols';
import { meetingKey, useNotice } from './encounter/notice';
import './visit.css';

export function Evidence({option}:{option:string}){
    const {t}=useTranslation('components-experience');
    const chapter=useExperience(s=>s.script?.chapterId);
    const found=useExperience(s=>s.visitedHotspots.includes(noteId(s.beatId,option)));
    if(!found || !chapter)return null;
    return <span className="mv-learned">✓ {t('experience-'+chapter+':street.notes.'+option)}</span>;
}

export function ReviewSources(){
    const chapter=useExperience(s=>s.script?.chapterId);
    const {t}=useTranslation('components-experience');
    const own=useExperience(s=>alone.has(s.beatId??''));
    if(!chapter || !sites[chapter] || own)return null;
    return <button type="button" className="mv-revisit" onClick={()=>useExperience.setState({survey:true,inspection:-1})}>
        <BookOpen size={16}/> {t('street.look')}
    </button>;
}

export function FieldNotes(){
    const {t}=useTranslation('components-experience');
    const visit=useVisit();
    const s=useExperience();
    const script=s.script!;
    const chapter=script.chapterId;
    const site=sites[chapter];
    const decision=s.decisions[s.decisions.length-1];
    const choice=script.beats[visit==='search'?s.beatId:decision?.beatId??''];
    const options=choice?.kind==='choice'?choice.options:[];
    const index=s.inspection;
    const selected=options.find(o=>o.id===decision?.optionId);
    const first=decision?.beatId===dispatches[chapter]?.beat;
    const state=streetState(site,s.flags,s.decisions,s.ending?.id);
    const prefix='experience-'+chapter+':street.';
    const {away}=meeting(site,visit==='search'?choice:null);
    const name=t(prefix+'name');
    const fate=s.ending?.id==='western-campaign'?'west':s.ending?.id==='unified-succession-by-sword'?'revolt':state.fate;
    const scene=choice?.id==='dday-choice-b'?'dday-choice':choice?.id;
    const opening=visit==='search' && scene===dispatches[chapter]?.beat;
    const line=visit==='return'?fate:opening?'first':scene==='otrar-choice'?'winter':'middle';
    // A witness can have a specific memory at a turning point. Only the
    // investigation uses it, so it cannot override an ending or a dispatch.
    const voice=visit==='search'
        ? t([prefix+'voice.'+scene,prefix+'voice.'+line])
        : t(prefix+'voice.'+line);
    const effect=visit==='result' && index<0 || visit!=='search' && index===2;
    const source=visit==='search'?options[index]:index===0?selected:undefined;
    const note=source && t(prefix+'notes.'+source.id);
    const dispatch=effect && first && selected ? t('experience-'+chapter+':dispatch.'+selected.id+'.text'):null;
    const headline=effect && !first && selected ? t(prefix+'news.'+selected.id):null;
    const body=note || dispatch || headline || voice;
    const action=useRef<HTMLButtonElement>(null);
    const [reading, setReading] = useState(false);
    // nobody speaks before looking up from the work
    const noticed=useNotice(n=>n.met===meetingKey(visit,s.beatId));
    useNarrate(reading || note || headline || !noticed ? null : body,dispatch?undefined:'local-'+site.world);
    useEffect(()=>{ useNotice.setState({length:voice.length}); },[voice]);
    useEffect(()=>{
        action.current?.focus({preventScroll:true});
        const dismiss=(e:KeyboardEvent)=>{
            if(e.key==='Escape')useExperience.setState({inspection:-1});
        };
        window.addEventListener('keydown',dismiss);
        return ()=>window.removeEventListener('keydown',dismiss);
    },[visit,choice?.id]);
    const next=()=>{
        if(visit==='search')useExperience.setState({survey:false,inspection:-1});
        if(visit==='result')useExperience.setState({dispatchPending:false,inspection:-1});
        if(visit==='return')useExperience.setState({recordOpen:true,inspection:-1});
    };
    const short=name.split(' · ')[0];
    // a thing the witness only talks about goes by what it is, not by the name of the witness again
    const thing=(i:number)=>{
        const label=t(prefix+'notes.'+options[i].id).split(' · ')[0];
        return label!==short ? label : i ? t('workplace.'+site.trade) : t('street.item0');
    };
    const look=(i:number,label:string,known:boolean)=>{
        const Icon=known?Check:symbols[i]??BookOpen;
        return <button key={i} type="button" aria-pressed={i===index} onClick={()=>inspect(i)}><Icon size={14}/>{label}</button>;
    };
    return <section className="mv-investigate" data-met={noticed}>
        <div className="mv-field-heading">
            <strong>{visit==='return'?s.ending?.title:visit==='result'?selected?.label:choice?.kind==='choice'?choice.title:''}</strong>
            {!away && <small>{t(prefix+'place')}</small>}
        </div>
        <div className="mv-field-notes">
            {(noticed || index>=0) && <div className="mv-statement" key={body} aria-live="polite">
                <strong>{note?t('street.found'):(dispatch||headline)?t('dispatch.effect'):name}</strong>
                <p>{body}</p>
                {visit==='result' && chapter!=='timur-legacy' && selected &&
                    <SceneNotes result reading={reading} setReading={setReading}/>}
            </div>}
            <div className="mv-finds">
                {visit==='search' ? options.map((o,i)=>look(i,i===1?short:thing(i),s.visitedHotspots.includes(noteId(choice.id,o.id)))) : <>
                    {selected && look(0,t('street.item0'),false)}
                    {look(1,short,false)}
                    {selected && look(2,t('workplace.'+site.trade),false)}
                </>}
                <button ref={action} type="button" className="mv-primary" onClick={next}>
                    {t(visit==='search'?'street.decide':visit==='return'?'street.record':'cinematic.next')} →
                </button>
            </div>
        </div>
    </section>;
}
