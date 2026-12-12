import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BookOpen, Play } from 'lucide-react';
import { MOMENTS, momentHref } from '../../data/moments';
import { hasExperience } from '../../experience/available';
import { EpisodeStatus } from './EpisodeStatus';
import { playInfo } from '../../experience/progress';
import ChapterArtwork from './ChapterArtwork';

const playableMoments = MOMENTS.filter(({ id }) => hasExperience(id));
const readingMoments = MOMENTS.filter(({ id }) => !hasExperience(id));

export default function MomentGrid() {
  const { t } = useTranslation('pages-chapters-list');
  const groups = [
    { moments: playableMoments, heading: t('catalog.playable'), playable: true },
    { moments: readingMoments, heading: t('catalog.stories'), playable: false },
  ];
  return (
    <div className="space-y-10">
      {groups.filter(({ moments }) => moments.length > 0).map(({ moments, heading, playable }) => (
        <section key={String(playable)} aria-label={heading}>
          <h2 className="mb-4 border-b border-slate-800 pb-3 text-base font-semibold text-slate-200 sm:text-lg">{heading}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {moments.map((moment, index) => {
              const key = `chapters.${moment.translationKey}`;
              const info = playInfo(moment.id);
              const title = t(`${key}.title`);
              return (
                <li key={moment.id}>
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 transition-colors hover:border-slate-500">
                    <div className="relative aspect-[2/1] overflow-hidden bg-slate-800">
                      <ChapterArtwork id={moment.id} src={moment.image} priority={playable && index === 0} eager={playable && index < 3} />
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent" />
                    </div>
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <h3 className="text-xl font-bold leading-tight tracking-tight text-white [word-break:keep-all]">{title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300 [word-break:keep-all]">{t(`${key}.hook`)}</p>
                      {playable && <>
                        <p className="mt-2 text-sm leading-relaxed text-slate-200">{t(`${key}.role`)}</p>
                        <EpisodeStatus id={moment.id}/>
                      </>}
                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-700/70 pt-3">
                        <Link
                          to={playable ? info.href : momentHref(moment.id, false)}
                          aria-label={info.saved ? t('components-experience:journey.return',{title}) : t(playable ? 'card.play_title' : 'card.read_title', { title })}
                          className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${playable ? 'bg-amber-300 text-slate-950 hover:bg-amber-200' : 'bg-sky-950 text-sky-100 hover:bg-sky-900'}`}
                        >
                          {playable ? <Play aria-hidden="true" className="size-4 fill-current" /> : <BookOpen aria-hidden="true" className="size-4" />}
                          {t(info.saved ? 'components-experience:journey.resume' : playable ? 'card.play' : 'card.read')}
                        </Link>
                        {playable && (
                          <Link
                            to={`/chapters/${moment.id}`}
                            aria-label={t('card.about_title', { title })}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-sky-200 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
                          >
                            {t('card.about')}
                            <ArrowRight aria-hidden="true" className="size-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
