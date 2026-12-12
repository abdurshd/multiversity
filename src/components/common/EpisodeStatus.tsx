import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, CheckCircle } from 'lucide-react';
import { loadExperienceTranslations } from '../../i18n';
import { playInfo, readDiscovered } from '../../experience/progress';

export function EpisodeStatus({ id, detail=false }: { id:string; detail?:boolean }) {
    const {t}=useTranslation('components-experience');
    const {duration,finished,saved}=playInfo(id);
    const [names,setNames]=useState(false);
    useEffect(()=>{
        if(!detail||!finished)return;
        let live=true;
        loadExperienceTranslations(id).then(()=>{if(live)setNames(true);}).catch(()=>{});
        return ()=>{live=false;};
    },[detail,finished,id]);
    const titles=names ? [...new Set(readDiscovered(id).map(k=>t('experience-'+id+':endings.'+k+'.title',{defaultValue:''})).filter(Boolean))] : [];
    return <div className="mt-3 text-sm text-sky-200">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1"><Clock size={15}/>{t('journey.time',{minutes:duration})}</span>
            {saved && <span className="text-amber-200">● {t('journey.started')}</span>}
            {finished && <span className="inline-flex items-center gap-1 text-teal-200"><CheckCircle size={15}/>{t('journey.finished')}</span>}
        </div>
        {detail && saved && <p className="mt-2 text-slate-300">{t('journey.resumeNote')}</p>}
        {titles.length>0 && <details>
            <summary className="min-h-11 cursor-pointer py-3">{t('journey.found')} · {titles.length}</summary>
            <ul className="list-inside list-disc">{titles.map(title=><li key={title}>{title}</li>)}</ul>
        </details>}
    </div>;
}

export function EpisodeLoading({ id, stage }: { id:string; stage:0|1|2 }) {
    const {t}=useTranslation('components-experience');
    const title='pages-chapters-list:chapters.'+id.replace(/-/g,'_');
    return <div className="mv-preparing" role="status" aria-live="polite">
        <strong>{t(title+'.title')}</strong>
        <p>{t(title+'.role')}</p>
        <div className="flex items-center gap-3 text-sm font-bold text-amber-200">
            <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-amber-200/30 border-t-amber-200 motion-safe:animate-spin"/>
            {stage+1} / 3 · {t('journey.load.'+stage)}
        </div>
        <progress aria-label={t('journey.load.'+stage)} max={3} value={stage} className="w-full accent-amber-300"/>
    </div>;
}
