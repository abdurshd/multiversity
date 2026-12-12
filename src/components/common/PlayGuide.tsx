import { canRenderUnion3D } from '../../experience/ui/unionWebGL';
import { Component, lazy, Suspense, useEffect, useState, type PropsWithChildren } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Footprints, MessagesSquare, Split, Map, Flag, Orbit, Volume2 } from 'lucide-react';
import { MOMENTS } from '../../data/moments';
import { playInfo } from '../../experience/progress';
import { finishLesson, replayGuide, useLesson } from '../../experience/tutorial';
import SiteDialog from './SiteDialog';

function openingEpisode() {
    return MOMENTS.map(m => ({...m,...playInfo(m.id)})).sort((a,b)=>b.at-a.at)[0];
}

const TourModel=lazy(()=>import('../../experience/story/TourModel'));
const steps=[['explore','walk'],['decide','learn'],['change','return']] as const;

class MiniatureBoundary extends Component<PropsWithChildren,{failed:boolean}> {
    state={failed:false};
    static getDerivedStateFromError(){return {failed:true};}
    render(){return this.state.failed?null:this.props.children;}
}

function GuidedStart({close}:{close:()=>void}){
    const {t}=useTranslation('components-experience');
    const [step,setStep]=useState(0);
    const [webgl]=useState(()=>canRenderUnion3D());
    const [title,copy]=steps[step];
    const start=t('journey.start',{title:t('pages-chapters-list:chapters.'+MOMENTS[0].translationKey+'.title')});
    const primary="min-h-12 inline-flex items-center justify-center rounded-xl bg-amber-300 text-slate-950 font-bold px-5 py-2 text-center";
    return <SiteDialog title={t('guide.help')} onClose={close}>
        <div className="relative aspect-[2/1] overflow-hidden rounded-xl bg-cover bg-center" aria-hidden="true"
            style={{backgroundImage:'url(/images/chapters/timur-legacy/main.png)'}}>
            {webgl && <MiniatureBoundary><Suspense fallback={null}><TourModel step={step}/></Suspense></MiniatureBoundary>}
            <span className="absolute left-2 top-2 rounded-lg bg-slate-950/85 px-3 py-1 text-sm text-amber-200">{step+1} / 3</span>
        </div>
        <div className="my-4" aria-live="polite" aria-atomic="true">
            <h3 className="text-xl font-bold text-amber-200">{t('tour.'+title)}</h3>
            <p className="mt-1 leading-relaxed text-slate-200">{t('tour.'+copy)}</p>
        </div>
        <div className="flex flex-wrap-reverse items-center justify-between gap-2">
            <button type="button" onClick={close} className="min-h-11 text-sm font-bold text-sky-200 hover:underline">{t('guide.skip')}</button>
            {step===steps.length-1 ? <Link className={primary} to="/experience/timur-legacy?play=1" onClick={close} autoFocus>{start} →</Link>
                : <button type="button" className={primary} onClick={()=>setStep(step+1)}>{t('cinematic.next')} →</button>}
        </div>
    </SiteDialog>;
}

export function FirstVisit() {
    const [show,setShow]=useState(useLesson('intro'));
    useEffect(()=>{ if(show) finishLesson('intro'); },[show]);
    return show?<GuidedStart close={()=>setShow(false)}/>:null;
}

const lessons = [
    ['walk',Footprints],['talk',MessagesSquare],['choice',Split],['map',Map],['orders',Flag],['ending',Orbit],['sound',Volume2],
] as const;

export function PlayGuide() {
    const {t}=useTranslation('components-experience');
    const [tour,setTour]=useState(false);
    const [open,setOpen]=useState(false);
    const [reset,setReset]=useState(false);
    const first = openingEpisode();
    const title = t('pages-chapters-list:chapters.'+first.translationKey+'.title');
    return <>
        <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold text-sky-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300"
            aria-haspopup="dialog" onClick={()=>{setOpen(true);setReset(false);finishLesson('intro');}}>
            <BookOpen size={16}/> {t('guide.help')}
        </button>
        {tour && <GuidedStart close={()=>setTour(false)}/>}
        {open && <SiteDialog title={t('guide.help')} onClose={()=>setOpen(false)}>
            <p>{t('journey.pitch')}</p>
            <p className="mt-2 text-sky-200">{t('guide.intro')}</p>
            <button type="button" className="min-h-11 font-bold text-amber-200" onClick={()=>{setOpen(false);setTour(true);}}>{t('tour.open')} →</button>
            <ul className="my-4 grid gap-3 text-sm leading-relaxed text-slate-200">
                {lessons.map(([key,Icon])=><li className="flex items-start gap-3" key={key}>
                    <Icon className="mt-1 shrink-0 text-amber-300" size={18}/>{t('guide.'+key)}
                </li>)}
            </ul>
            <div className="flex flex-wrap gap-2">
                <Link to={first.href} onClick={()=>setOpen(false)} className="inline-flex min-h-12 items-center rounded-xl bg-amber-300 px-4 py-2 font-bold text-slate-950">
                    {t(first.saved?'journey.return':'journey.start',{title})} →
                </Link>
                <button className="min-h-12 rounded-xl border border-sky-300/50 px-3 text-sm text-sky-100" type="button"
                    onClick={()=>{replayGuide();setReset(true);}}>{t('guide.replay')}</button>
            </div>
            {reset && <p role="status" className="mt-2 text-teal-200">{t('guide.reset')}</p>}
        </SiteDialog>}
    </>;
}
