import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, ArrowRight, CalendarDays, GitBranch, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getChapterById } from '../data';
import { hasExperience } from '../experience/available';
import { loadChapterTranslations } from '../i18n';
import AnimatedCharacter, { CharacterPortrait } from '../components/common/AnimatedCharacter';
import { Breadcrumb } from '../components/common/Breadcrumb';
import EpisodeFilm from '../components/common/EpisodeFilm';
import ChapterArtwork from '../components/common/ChapterArtwork';
import { playInfo } from '../experience/progress';
import { EpisodeStatus } from '../components/common/EpisodeStatus';
import SiteDialog from '../components/common/SiteDialog';

const primaryAction = 'inline-flex min-h-12 w-fit items-center gap-2 rounded-xl bg-amber-300 px-5 font-bold text-slate-950 transition-colors hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300';
const secondaryAction = 'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-sky-200 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300';

export default function ChapterDetail() {
  const { id } = useParams<{ id: string }>();
  const chapter = id ? getChapterById(id) : undefined;
  return chapter ? <Chapter key={chapter.id} chapter={chapter} /> : <MissingChapter />;
}

function MissingChapter() {
  const { t } = useTranslation('common-ui');
  return (
    <section className="grid min-h-[60vh] place-items-center bg-slate-950 p-6 text-center text-white">
      <div>
        <h1 className="text-3xl font-bold">{t('states.not_found')}</h1>
        <p className="mb-5 mt-2 text-slate-300">{t('messages.chapter_not_available')}</p>
        <Link to="/chapters" className={primaryAction}>{t('buttons.back_to_chapters')}</Link>
      </div>
    </section>
  );
}

function Chapter({ chapter }: { chapter: NonNullable<ReturnType<typeof getChapterById>> }) {
  const { t, i18n } = useTranslation(['pages-chapters-list', 'common-ui', 'common-nav']);
  const language = i18n.resolvedLanguage || 'en';
  const namespace = `chapter-${chapter.id}`;
  const hasBundle = i18n.hasResourceBundle(language, namespace);
  const [loadedLanguage, setLoadedLanguage] = useState('');
  const [figureId, setFigureId] = useState<string | null>(null);
  const [branchId, setBranchId] = useState<string | null>(null);

  useEffect(() => {
    if (hasBundle) return;
    let current = true;
    void loadChapterTranslations(chapter.id, language).then(() => {
      if (current) setLoadedLanguage(language);
    });
    return () => { current = false; };
  }, [chapter.id, hasBundle, language]);

  const info = playInfo(chapter.id);
  const playable = hasExperience(chapter.id);
  const key = `chapters.${chapter.id.replace(/-/g, '_')}`;
  const title = t(`${key}.title`);
  const year = (value: number) => value.toLocaleString(language, { useGrouping: Math.abs(value) >= 10000 });
  const historicalRange = `${year(chapter.startYear)}–${year(chapter.endYear)}`;
  const artCaption = t(`${key}.art_caption`, { defaultValue: '' });
  const ready = hasBundle || loadedLanguage === language;
  const figures = chapter.keyFigures.map((figure) => ({
    ...figure,
    name: t(`${namespace}:figures.${figure.id}.name`, { defaultValue: figure.name }),
    role: t(`${namespace}:figures.${figure.id}.role`, { defaultValue: figure.role }),
    description: t(`${namespace}:figures.${figure.id}.description`, { defaultValue: figure.description }),
  }));
  const branches = chapter.alternativeTimelines.map((timeline) => {
    const path = `${namespace}:timelines.${timeline.id}`;
    return {
      ...timeline,
      title: t(`${path}.title`, { defaultValue: timeline.title }),
      description: t(`${path}.description`, { defaultValue: timeline.description }),
      divergenceDescription: t(`${path}.divergence_description`, { defaultValue: timeline.divergenceDescription }),
    };
  });
  const figure = figures.find(({ id }) => id === figureId);
  const branch = branches.find(({ id }) => id === branchId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 [word-break:keep-all]">
      <section className="chapter-intro relative isolate overflow-hidden border-b border-slate-800 bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-5">
          <Breadcrumb items={[{ label: t('common-nav:nav.chapters'), path: '/chapters' }, { label: title }]} />
        </div>
        <div className="mx-auto grid max-w-6xl items-center gap-0 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8 lg:pb-8">
          <figure className="relative isolate mx-4 overflow-hidden rounded-xl border border-slate-700 bg-[#0b1526] sm:mx-0 lg:col-start-2 lg:row-start-1">
            <div className="relative aspect-[2/1] sm:aspect-[2.5/1] lg:aspect-video">
              {playable ? <EpisodeFilm id={chapter.id} /> : <ChapterArtwork id={chapter.id} src={chapter.mainImage} priority />}
            </div>
            {artCaption && !playable && <figcaption className="px-3 py-2 text-xs text-slate-300">{artCaption}</figcaption>}
          </figure>

          <div className="px-4 pb-7 pt-5 sm:px-0 lg:col-start-1 lg:row-start-1 lg:py-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-sky-200">
              <CalendarDays aria-hidden="true" className="size-4" />
              <span>{t(`${key}.range`, { defaultValue: historicalRange })}</span>
            </p>
            <h1 className="mt-2 max-w-2xl text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">{t(`${key}.hook`)}</p>
            {playable ? (
              <>
              <p className="mt-2 text-slate-300">{t(`${key}.role`)}</p>
              <EpisodeStatus id={chapter.id} detail/>
              <Link to={info.href} className={`mt-5 ${primaryAction}`}>
                <Play aria-hidden="true" className="size-4 fill-current" />
                {t(info.saved?'common-nav:atlas.resume':'common-nav:atlas.play')}
              </Link>
              {info.saved && <Link className={secondaryAction+' ml-2'} to={`/experience/${chapter.id}?new=1`}>{t('components-experience:journey.fresh')}</Link>}
              </>
            ) : (
              <a href="#alternate-timelines" className={`mt-5 ${primaryAction}`}>
                <GitBranch aria-hidden="true" className="size-4" />
                {t('common-ui:buttons.explore_timelines')}
                <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-9 px-4 py-7 sm:space-y-12 sm:px-6 sm:py-10">
        <section aria-labelledby="historical-context" className="grid gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6 lg:grid-cols-[15rem_1fr] lg:gap-7">
          <h2 id="historical-context" className="text-xl font-bold tracking-tight text-white sm:text-2xl">{t('common-ui:labels.historical_context')}</h2>
          <p className="max-w-3xl leading-relaxed text-slate-200">{t(`${key}.context`, { defaultValue: chapter.historicalContext })}</p>
        </section>

        <section id="alternate-timelines" tabIndex={-1} aria-labelledby="alternatives-heading" className="scroll-mt-4 focus:outline-none">
          <div className="mb-4 max-w-3xl">
            <h2 id="alternatives-heading" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{t('common-ui:labels.alternative_timelines')}</h2>
            {chapter.id !== 'hitler-rise' && ready && (
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                <span className="font-semibold text-sky-200">{t('common-ui:labels.divergence_point')} · </span>
                {t(`${key}.turning_point`, { defaultValue: t(`${namespace}:meta.divergence_point`, { defaultValue: chapter.divergencePoint }) })}
              </p>
            )}
          </div>
          {ready ? (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {branches.map((timeline) => (
                <li key={timeline.id}>
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
                    {timeline.image && (
                      <div className="relative aspect-[2.5/1] overflow-hidden bg-slate-800">
                        <ChapterArtwork id={timeline.id} src={timeline.image} />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-4">
                      <p className="mb-1 text-sm font-medium tabular-nums text-sky-200">{year(timeline.divergenceYear)}</p>
                      <h3 className="text-lg font-bold text-white">{timeline.title}</h3>
                      <p className="mb-4 mt-2 flex-1 text-sm leading-relaxed text-slate-300">{timeline.description}</p>
                      <div className="flex flex-wrap items-center gap-1 border-t border-slate-700 pt-2">
                        <Link to={`/timeline/${chapter.id}/${timeline.id}`} aria-label={t('card.explore_title', { title: timeline.title })} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-950 px-3 text-sm font-bold text-sky-100 hover:bg-sky-900 focus-visible:outline-2 focus-visible:outline-sky-300">
                          {t('card.explore')} <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                        <button type="button" aria-haspopup="dialog" aria-label={t('card.preview_title', { title: timeline.title })} onClick={() => setBranchId(timeline.id)} className={secondaryAction}>{t('card.preview')}</button>
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : <p role="status" className="text-slate-300">{t('common-ui:states.loading')}</p>}
        </section>

        {ready && figures.length > 0 && (
          <section aria-labelledby="figures-heading">
            <h2 id="figures-heading" className="mb-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">{t(chapter.id === 'future-earth' ? 'catalog.future_cast' : 'common-ui:labels.meet_historical_characters')}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {figures.map((character) => (
                <li key={character.id}>
                  <AnimatedCharacter character={character} onInteract={({ id }) => setFigureId(id)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {figure && <SiteDialog title={figure.name} onClose={() => setFigureId(null)}>
        <div className="flex items-center gap-4">
          <CharacterPortrait character={figure} className="size-20 sm:size-24" />
          <div>
            <p className="font-semibold text-sky-200">{figure.role}</p>
            {figure.born !== undefined && <p className="mt-1 text-sm text-slate-300">{year(figure.born)}{figure.died !== undefined ? `–${year(figure.died)}` : ''}</p>}
          </div>
        </div>
        <p className="mt-4 leading-relaxed text-slate-200">{figure.description}</p>
      </SiteDialog>}

      {branch && <SiteDialog title={branch.title} onClose={() => setBranchId(null)}>
        <p className="leading-relaxed text-slate-200">{branch.description}</p>
        <div className="my-4 rounded-xl border border-slate-700 bg-slate-950 p-4">
          <p className="text-sm font-semibold text-sky-200">{t('common-ui:labels.divergence_point')} · {year(branch.divergenceYear)}</p>
          <p className="mt-1 leading-relaxed text-slate-200">{branch.divergenceDescription}</p>
        </div>
        <Link to={`/timeline/${chapter.id}/${branch.id}`} className={primaryAction}>{t('common-ui:buttons.explore_timeline')}<ArrowRight aria-hidden="true" className="size-4" /></Link>
      </SiteDialog>}
    </div>
  );
}
