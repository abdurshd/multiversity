import { useTranslation } from 'react-i18next';
import { divergence, useExperience } from '../store';
import { dispatches } from '../dispatches';
import './dispatch.css';

export function HistoryGauge() {
    const { t } = useTranslation('components-experience');
    const decisions = useExperience(s => s.decisions);
    const total = decisions.filter(d => d.historical !== undefined).length;
    const different = decisions.filter(d => d.historical === false).length;
    const value = divergence(decisions);
    const ending = useExperience(s=>s.ending);
    return <div className="mv-drift">
        {total ? <>
            <span>{t('ending.divergence')} · {value}%</span>
            <meter min={0} max={100} value={value} aria-label={t('ending.divergence')}/>
            <small>{t('dispatch.scored',{total,different})}</small>
        </> : decisions.length ? t('dispatch.fiction') : null}
        {ending && <small>{t(ending.historical?'ending.real_world':'ending.new_world')}</small>}
    </div>;
}

export function HistoryTrail() {
    const { t } = useTranslation('components-experience');
    const script = useExperience(s => s.script);
    const decisions = useExperience(s => s.decisions);
    if (!script || !decisions.length) return null;
    const first = decisions.find(d=>dispatches[script.chapterId]?.beat===d.beatId);
    return <>
        <HistoryGauge/>
        <details className="mv-trail">
            <summary>{t('ending.decision_log')} · {decisions.length}</summary>
            {decisions.map(d=>{
                const b=script.beats[d.beatId];
                const choice=b?.kind==='choice' && b.options.find(o=>o.id===d.optionId);
                return choice && <p key={d.beatId}>
                    {d.historical===true?'◆':d.historical===false?'⑂':'·'} <b>{choice.label}</b>
                    {d===first && <span className="block">{t('experience-'+script.chapterId+':dispatch.'+d.optionId+'.text')}</span>}
                </p>;
            })}
        </details>
    </>;
}
