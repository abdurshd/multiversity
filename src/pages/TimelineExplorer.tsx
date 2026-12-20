import { BranchRibbon } from '../components/timeline/BranchRibbon';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, CalendarDays, ChevronDown, GitBranch } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Chapter, Timeline } from '../types';
import { getChapterById, getTimelineById } from '../data';
import { chronological, eventDate } from '../components/timeline/eventDate';
import AnimatedTimeline from '../components/timeline/AnimatedTimeline';
import EventTrack from '../components/timeline/EventTrack';
import { Breadcrumb } from '../components/common/Breadcrumb';
import SiteDialog from '../components/common/SiteDialog';
import { loadChapterTranslations } from '../i18n';

const StrategyTable = lazy(() => import('../components/simulation/StrategyTable'));

const actionClass = 'inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-amber-300 px-4 font-bold text-slate-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300';

export default function TimelinePage() {
  const { chapterId, timelineId } = useParams<{ chapterId: string; timelineId: string }>();
  const { t } = useTranslation('pages-timeline-explorer');
  const chapter = chapterId && getChapterById(chapterId);
  const timeline = chapterId && timelineId && getTimelineById(chapterId, timelineId);
  if (chapter && timeline) return <TimelineExplorer key={`${chapter.id}/${timeline.id}`} chapter={chapter} timeline={timeline} />;

  return (
    <section className="grid min-h-[60vh] place-items-center bg-slate-950 p-6 text-center text-white">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="mb-5 mt-2 text-slate-300">{t('description')}</p>
        <Link to="/chapters" className={actionClass}>{t('buttons.back_to_chapters')}</Link>
      </div>
    </section>
  );
}

interface TimelineEventTranslation {
  title?: string;
  description?: string;
  impact?: string;
}

interface TimelineConsequenceTranslation {
  category?: string;
  short_term?: string;
  long_term?: string;
  global_impact?: string;
}

interface TimelineButterflyTranslation {
  trigger?: string;
  consequence?: string;
  magnitude?: string;
  timespan?: number;
}

interface TimelineTranslation {
  title?: string;
  description?: string;
  divergence_description?: string;
  present_day_status?: string;
  events?: Record<string, TimelineEventTranslation>;
  consequences?:
  | Record<string, TimelineConsequenceTranslation>
  | TimelineConsequenceTranslation[]
  | TimelineConsequenceTranslation;
  butterfly_effects?: Record<string, TimelineButterflyTranslation> | TimelineButterflyTranslation[];
  butterfly?: Record<string, TimelineButterflyTranslation> | TimelineButterflyTranslation[];
}

const VALID_CONSEQUENCE_CATEGORIES = new Set([
  'political',
  'social',
  'economic',
  'cultural',
  'technological',
  'geographic',
  'military',
  'humanitarian',
]);

const VALID_BUTTERFLY_MAGNITUDES = new Set(['small', 'medium', 'large', 'massive', 'infinite']);


function TimelineExplorer({ chapter, timeline }: { chapter: Chapter; timeline: Timeline }) {
  const { t, i18n } = useTranslation(['pages-timeline-explorer', 'common-ui', 'pages-chapters-list']);
  const language = i18n.resolvedLanguage || 'en';
  const chapterNamespace = `chapter-${chapter.id}`;
  const hasBundle = i18n.hasResourceBundle(language, chapterNamespace);
  const [loadedLanguage, setLoadedLanguage] = useState('');
  const [showTable, setShowTable] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  useEffect(() => {
    if (hasBundle) return;
    let current = true;
    void loadChapterTranslations(chapter.id, language).then(() => {
      if (current) setLoadedLanguage(language);
    });
    return () => { current = false; };
  }, [chapter.id, hasBundle, language]);

  // Helper function to get timeline translation object
  const normalizeKeyVariants = (id: string) => [id, id.replace(/-/g, '_')];

  const getTimelineTranslation = (timelineId: string): TimelineTranslation | null => {
    const result = t(`${chapterNamespace}:timelines.${timelineId}`, { returnObjects: true });
    return typeof result === 'object' && result !== null ? (result as TimelineTranslation) : null;
  };

  // Helper to get event translation
  const getEventTranslation = (eventId: string): TimelineEventTranslation | null => {
    if (!timelineTrans?.events) return null;
    const [originalKey, underscoredKey] = normalizeKeyVariants(eventId);
    return timelineTrans.events[originalKey] || timelineTrans.events[underscoredKey];
  };

  // Helper to get consequence translation (supports id map, array, or single object legacy shape)
  const getConsequenceTranslation = (
    consequenceId: string,
    index: number,
    total: number,
  ): TimelineConsequenceTranslation | null => {
    if (!timelineTrans?.consequences) return null;
    const consequences = timelineTrans.consequences;
    const [originalKey, underscoredKey] = normalizeKeyVariants(consequenceId);

    if (Array.isArray(consequences)) {
      return consequences[index] || null;
    }

    const consequenceMap = consequences as Record<string, TimelineConsequenceTranslation>;
    const keyedTranslation = consequenceMap[originalKey] || consequenceMap[underscoredKey];
    if (keyedTranslation) return keyedTranslation;

    // Legacy shape: a single consequence object with short/long/global_impact fields
    const legacyConsequence = consequences as TimelineConsequenceTranslation;
    if (
      legacyConsequence.short_term ||
      legacyConsequence.long_term ||
      legacyConsequence.global_impact ||
      legacyConsequence.category
    ) {
      if (total === 1 || index === 0) {
        return legacyConsequence;
      }
    }

    return null;
  };

  // Helper to get butterfly effect translation (supports id map or ordered arrays)
  const getButterflyTranslation = (
    butterflyId: string,
    index: number,
  ): TimelineButterflyTranslation | null => {
    const butterflySource = timelineTrans?.butterfly_effects || timelineTrans?.butterfly;
    if (!butterflySource) return null;

    const [originalKey, underscoredKey] = normalizeKeyVariants(butterflyId);

    if (Array.isArray(butterflySource)) {
      return butterflySource[index] || null;
    }

    return butterflySource[originalKey] || butterflySource[underscoredKey];
  };

  if (!hasBundle && loadedLanguage !== language) {
    return <p role="status" className="min-h-[60vh] bg-slate-950 p-6 text-center text-slate-200">{t('common-ui:states.loading')}</p>;
  }

  const timelineTrans = getTimelineTranslation(timeline.id);

  // Construct fully translated timeline object
  const translatedTimeline: Timeline = {
    ...timeline,
    title: timelineTrans?.title || timeline.title,
    description: timelineTrans?.description || timeline.description,
    divergenceDescription: timelineTrans?.divergence_description || timeline.divergenceDescription,
    presentDayStatus: timelineTrans?.present_day_status || timeline.presentDayStatus,
    keyEvents: timeline.keyEvents.map(event => {
      const eventTrans = getEventTranslation(event.id);
      return {
        ...event,
        title: eventTrans?.title || event.title,
        description: eventTrans?.description || event.description,
        impact: eventTrans?.impact || event.impact,
      };
    }),
    consequences: timeline.consequences.map((consequence, index) => {
      const consequenceTrans = getConsequenceTranslation(consequence.id, index, timeline.consequences.length);
      const translatedCategory = consequenceTrans?.category;
      const category = (
        translatedCategory &&
        VALID_CONSEQUENCE_CATEGORIES.has(translatedCategory)
          ? translatedCategory
          : consequence.category
      ) as typeof consequence.category;

      return {
        ...consequence,
        category,
        shortTerm: consequenceTrans?.short_term || consequence.shortTerm,
        longTerm: consequenceTrans?.long_term || consequence.longTerm,
        globalImpact: consequenceTrans?.global_impact || consequence.globalImpact,
      };
    }),
    butterfly: timeline.butterfly.map((effect, index) => {
      const butterflyTrans = getButterflyTranslation(effect.id, index);
      const translatedMagnitude = butterflyTrans?.magnitude;
      const magnitude = (
        translatedMagnitude &&
        VALID_BUTTERFLY_MAGNITUDES.has(translatedMagnitude)
          ? translatedMagnitude
          : effect.magnitude
      ) as typeof effect.magnitude;

      return {
        ...effect,
        trigger: butterflyTrans?.trigger || effect.trigger,
        consequence: butterflyTrans?.consequence || effect.consequence,
        magnitude,
        timespan: butterflyTrans?.timespan || effect.timespan,
      };
    })
  };

  const year = (value: number) => value.toLocaleString(language, { useGrouping: Math.abs(value) >= 10000 });
  const ordered = [...translatedTimeline.keyEvents].sort(chronological);
  const eventIndex = ordered.findIndex(({ id }) => id === selectedEventId);
  const selectedEvent = ordered[eventIndex];
  const eventYears = translatedTimeline.keyEvents.map(({ year }) => year);
  const start = Math.min(translatedTimeline.divergenceYear, ...eventYears);
  const end = Math.max(translatedTimeline.divergenceYear, ...eventYears);
  const chapterTitle = t(`pages-chapters-list:chapters.${chapter.id.replace(/-/g, '_')}.title`, { defaultValue: chapter.title });
  const outcomeTitle = chapter.id === 'us-independence' && timeline.id === 'british-victory'
    ? t('sections.reference_outcome', { year: 2025 })
    : t('sections.present_day');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 [word-break:keep-all]">
      <section className="relative isolate overflow-hidden border-b border-slate-700 bg-slate-900">
        {timeline.image && <img src={timeline.image} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_46%]" />}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0b1223fa_0%,#0b1223e0_32%,#0b12236e_100%),linear-gradient(0deg,#0b1223_0%,transparent_75%)]" />
        <div className="mx-auto max-w-6xl px-4 pb-7 pt-4 sm:px-6 sm:pb-11 sm:pt-5">
          <Breadcrumb items={[
            { label: t('common-ui:nav.chapters'), path: '/chapters' },
            { label: chapterTitle, path: `/chapters/${chapter.id}` },
            { label: translatedTimeline.title },
          ]} />
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">{translatedTimeline.title}</h1>
          <p className="mt-3 max-w-xl leading-relaxed text-slate-100 sm:text-lg">{translatedTimeline.description}</p>
          <BranchRibbon stops={ordered} select={setSelectedEventId}/>
          {translatedTimeline.keyEvents.length > 0 && (
            <a href="#major-events" className={`mt-5 ${actionClass}`}>
              {t('sections.major_events')}<ArrowDown aria-hidden="true" className="size-4" />
            </a>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
        <section aria-labelledby="turning-point" className="mb-6 rounded-xl border border-sky-800 bg-sky-950/50 p-4 sm:mb-8 sm:p-5">
          <h2 id="turning-point" className="flex items-center gap-2 font-bold text-sky-100">
            <GitBranch aria-hidden="true" className="size-4 shrink-0 text-sky-300" />
            {t('sections.divergence_point')} · {year(translatedTimeline.divergenceYear)}
          </h2>
          <p className="mt-1.5 leading-relaxed text-slate-200">{translatedTimeline.divergenceDescription}</p>
        </section>

        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
          <div className="space-y-8">
            <BranchRibbon stops={ordered} select={setSelectedEventId}/>
          {translatedTimeline.keyEvents.length > 0 && (
              <section id="major-events" tabIndex={-1} className="scroll-mt-4 focus:outline-none">
                <h2 className="text-2xl font-bold tracking-tight text-white">{t('sections.major_events')}</h2>
                <AnimatedTimeline events={translatedTimeline.keyEvents} onEventClick={({ id }) => setSelectedEventId(id)} />
                {new Set(eventYears).size > 1 && <details className="group mt-4 rounded-xl border border-slate-700 bg-slate-900">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl px-4 font-semibold text-sky-200 focus-visible:outline-2 focus-visible:outline-sky-300">
                    {t('sections.graph')}<ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
                  </summary>
                  <div className="px-4 pb-4">
                    <p className="mb-2 text-sm text-slate-300">{t('labels.graph_hint')}</p>
                    <EventTrack label={translatedTimeline.title} years={eventYears} start={start} end={end} color="#7dd3fc" activeYear={selectedYear} onSelect={setSelectedYear} />
                    <div className="mt-1 flex justify-between px-10 text-sm tabular-nums text-slate-300">
                      <span>{year(start)}</span>
                      {start !== end && <span>{year(end)}</span>}
                    </div>
                    {selectedYear !== null && (
                      <div aria-live="polite">
                        <AnimatedTimeline events={translatedTimeline.keyEvents.filter((event) => event.year === selectedYear)} onEventClick={({ id }) => setSelectedEventId(id)} />
                      </div>
                    )}
                  </div>
                </details>}
              </section>
            )}

            {translatedTimeline.consequences.length > 0 && (
              <section>
                <h2 className="mb-4 text-2xl font-bold tracking-tight text-white">{t('sections.key_consequences')}</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {translatedTimeline.consequences.map(({ id, category, shortTerm, longTerm, globalImpact }) => (
                    <article key={id} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                      <h3 className="text-sm font-semibold text-sky-200">{t(`categories.${category}`)}</h3>
                      <p className="mt-2 font-semibold text-white">{shortTerm}</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{longTerm}</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{globalImpact}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="space-y-8">
            {translatedTimeline.presentDayStatus && (
              <section className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-5">
                <h2 className="text-xl font-bold tracking-tight text-white">{outcomeTitle}</h2>
                <p className="mt-2 leading-relaxed text-slate-300">{translatedTimeline.presentDayStatus}</p>
              </section>
            )}

            {translatedTimeline.butterfly.length > 0 && (
              <section>
                <h2 className="mb-4 text-2xl font-bold tracking-tight text-white">{t('sections.butterfly_effects')}</h2>
                <dl className="space-y-3">
                  {translatedTimeline.butterfly.map(({ id, trigger, consequence }) => (
                    <div key={id} className="border-l-2 border-violet-400/50 pl-3">
                      <dt className="font-semibold text-violet-100">{trigger}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-slate-300">{consequence}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </div>

        <div className="mt-9 flex flex-wrap gap-3 border-t border-slate-700 pt-5">
          <Link to={`/experience/${chapter.id}?play=1`} className={actionClass}>{t('common-nav:atlas.play')}</Link>
          <Link to={`/compare?timeline=${chapter.id}/${timeline.id}`} className={actionClass}>
            <GitBranch aria-hidden="true" className="size-4" />
            {t('buttons.compare_timelines')}
          </Link>
        </div>
        {!!chapter.interactiveScenarios?.length && <details className="strategy" onToggle={event => setShowTable(event.currentTarget.open)}>
          <summary>{t('common-nav:atlas.table')}</summary>
          {showTable && <Suspense fallback={<p role="status">{t('common-ui:states.loading')}</p>}>
            <StrategyTable chapter={chapter}/>
          </Suspense>}
        </details>}
      </div>

      {selectedEvent && (
        <SiteDialog title={selectedEvent.title} onClose={() => setSelectedEventId(null)}>
          <p className="flex items-center gap-2 text-sm font-semibold text-sky-200"><CalendarDays aria-hidden="true" className="size-4" />{eventDate(selectedEvent, language)}</p>
          <p className="my-3 leading-relaxed text-slate-200">{selectedEvent.description}</p>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">
            <p className="text-sm font-semibold text-sky-200">{t('sections.historical_impact')}</p>
            <p className="mt-1 leading-relaxed text-slate-200">{selectedEvent.impact}</p>
          </div>
          {chapter.keyFigures.some(({ id }) => selectedEvent.relatedFigures.includes(id)) && (
            <div className="mt-4">
              <p className="mb-1 font-semibold text-white">{t('sections.related_figures')}</p>
              <ul className="text-sm leading-relaxed text-slate-300">
                {chapter.keyFigures.filter(({ id }) => selectedEvent.relatedFigures.includes(id)).map((figure) => (
                  <li key={figure.id}>{t(`${chapterNamespace}:figures.${figure.id}.name`, { defaultValue: figure.name })}</li>
                ))}
              </ul>
            </div>
          )}
          {ordered.length > 1 && <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-700 pt-4">
            <button type="button" disabled={!eventIndex} onClick={() => setSelectedEventId(ordered[eventIndex - 1].id)}
              className="min-h-11 rounded-lg border border-slate-600 px-3 text-sm text-sky-200 disabled:opacity-40">
              ← {t('common-ui:buttons.previous')}
            </button>
            <span aria-live="polite" className="text-sm tabular-nums">{eventIndex + 1} / {ordered.length}</span>
            <button type="button" disabled={eventIndex === ordered.length - 1} onClick={() => setSelectedEventId(ordered[eventIndex + 1].id)}
              className="min-h-11 rounded-lg bg-sky-200 px-3 text-sm font-bold text-slate-950 disabled:opacity-40">
              {t('common-ui:buttons.next')} →
            </button>
          </div>}
        </SiteDialog>
      )}
    </div>
  );
}
