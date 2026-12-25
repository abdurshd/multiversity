import { useTranslation } from 'react-i18next';
import { useLesson, type Lesson } from '../tutorial';

export function Coach({ topic }: {topic:Exclude<Lesson,'intro'>}) {
    const show=useLesson(topic);
    const {t}=useTranslation('components-experience');
    if(!show)return null;
    return <span role="status" className={'mv-coach mv-coach-'+topic}>
        {t('guide.'+((topic==='walk' || topic==='field' || topic==='gun') && window.matchMedia('(pointer: coarse)').matches ? topic+'Touch' : topic))}
    </span>;
}
