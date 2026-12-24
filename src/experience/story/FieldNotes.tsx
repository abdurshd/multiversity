import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { Check, BookOpen, MessageCircle, PackageOpen } from 'lucide-react';
import { useExperience } from '../store';
import { dispatches } from '../dispatches';
import { useNarrate } from '../ui/useNarrate';
import { alone, meeting, noteId, sites, streetState } from './sites';
import { inspect, useVisit } from './visit';
import { SceneNotes } from '../ui/SceneNotes';
import { symbols } from './symbols';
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
    useNarrate(reading || note || headline ? null : body,dispatch?undefined:'local-'+site.world);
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
    return <section className="mv-investigate">
        <div className="mv-field-heading">
            <small>{!away && t(prefix+'place')}{visit==='search' && (away?'':' · ')+t('street.look')}</small>
            <strong>{visit==='return'?s.ending?.title:visit==='result'?selected?.label:choice?.kind==='choice'?choice.title:''}</strong>
        </div>
        <div className="mv-field-notes">
            <div className="mv-statement" aria-live="polite">
                <strong>{note?t('street.found'):(dispatch||headline)?t('dispatch.effect'):name}</strong>
                <p>{body}</p>
                {visit==='result' && chapter!=='timur-legacy' && selected &&
                    <SceneNotes result reading={reading} setReading={setReading}/>}
            </div>
            <div className="mv-finds">
                {visit==='search' ? options.map((o,i)=>{
                    const Icon=s.visitedHotspots.includes(noteId(choice.id,o.id))?Check:symbols[i]??BookOpen;
                    return <button key={o.id} type="button" aria-pressed={i===index} onClick={()=>inspect(i)}>
                        <Icon size={16}/>{i===1?name:t(prefix+'notes.'+o.id).split(' · ')[0]}
                    </button>;
                }) : <>
                    {selected && <button type="button" aria-pressed={index===0} onClick={()=>inspect(0)}>
                        <BookOpen size={16}/>{t('street.item0')}
                    </button>}
                    <button type="button" aria-pressed={index===1} onClick={()=>inspect(1)}>
                        <MessageCircle size={16}/>{name}
                    </button>
                    {selected && <button type="button" aria-pressed={index===2} onClick={()=>inspect(2)}>
                        <PackageOpen size={16}/>{t('workplace.'+site.trade)}
                    </button>}
                </>}
                <button ref={action} type="button" className="mv-primary" onClick={next}>
                    {t(visit==='search'?'street.decide':visit==='return'?'street.record':'cinematic.next')} →
                </button>
            </div>
        </div>
    </section>;
}
