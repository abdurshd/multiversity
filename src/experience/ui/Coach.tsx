import { useTranslation } from 'react-i18next';
import { useLesson, type Lesson } from '../tutorial';

export function Coach({ topic, paths=false }: {topic:Exclude<Lesson,'intro'>;paths?:boolean}) {
    const show=useLesson(topic);
    const {t}=useTranslation('components-experience');
    if(!show)return null;
    return <span role="status" className={'mv-coach mv-coach-'+topic}>
        {t('guide.'+(paths ? 'paths' : (topic==='walk' || topic==='field') && window.matchMedia('(pointer: coarse)').matches ? topic+'Touch' : topic))}
    </span>;
}
