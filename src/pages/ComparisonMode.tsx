import { BranchRibbon } from '../components/timeline/BranchRibbon';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, GitBranch, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { eventDate } from '../components/timeline/eventDate';
import EventTrack from '../components/timeline/EventTrack';
import { allChapters } from '../data';
import { loadChapterTranslations } from '../i18n';
import type { HistoricalEvent } from '../types';

const branches = allChapters.flatMap((chapter) => chapter.alternativeTimelines.map((timeline) => ({
  key: `${chapter.id}/${timeline.id}`,
  chapter,
  timeline,
})));

const laneColors = ['#fcd34d', '#7dd3fc', '#c4b5fd', '#86efac', '#fda4af'];

export default function ComparisonMode() {
  const { t, i18n } = useTranslation(['pages-comparison-mode', 'common-ui']);
  const language = i18n.resolvedLanguage || 'en';
  const [params] = useSearchParams();
  const preselected = params.get('timeline');
  const [selection, setSelection] = useState<string[]>(() => branches.some(({ key }) => key === preselected) && preselected ? [preselected] : []);
  const [pickerOpen, setPickerOpen] = useState(true);
  const [filter, setFilter] = useState({ language, text: '' });
  const search = filter.language === language ? filter.text : '';
  const [mode, setMode] = useState<'events' | 'graph'>('events');
  const [activePoint, setActivePoint] = useState<{ branch: string; year: number } | null>(null);
  const [loadedLanguage, setLoadedLanguage] = useState('');
  const results = useRef<HTMLHeadingElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const options = useRef<HTMLUListElement>(null);
  const edit = useRef<HTMLButtonElement>(null);
  const hasBundles = allChapters.every(({ id }) => i18n.hasResourceBundle(language, `chapter-${id}`));
  const ready = hasBundles || loadedLanguage === language;

  useEffect(() => {
    if (hasBundles) return;
    let current = true;
    void Promise.all(allChapters.map(({ id }) => loadChapterTranslations(id, language))).then(() => {
      if (current) setLoadedLanguage(language);
    });
    return () => { current = false; };
  }, [hasBundles, language]);

  const translateBranch = ({ chapter, timeline }: typeof branches[number]) => ({
    title: t(`chapter-${chapter.id}:timelines.${timeline.id}.title`, { defaultValue: timeline.title }),
    chapter: t(`pages-chapters-list:chapters.${chapter.id.replace(/-/g, '_')}.title`, { defaultValue: chapter.title }),
    description: t(`chapter-${chapter.id}:timelines.${timeline.id}.description`, { defaultValue: timeline.description }),
  });

  const selected = selection.flatMap((key) => {
    const branch = branches.find((candidate) => candidate.key === key);
    return branch ? [branch] : [];
  });
  const query = search.trim().toLocaleLowerCase(language);
  const eventEntries = selected.flatMap((branch, lane) => branch.timeline.keyEvents.map((event) => ({ branch, event, lane })));
  const years = [...new Set(eventEntries.map(({ event }) => event.year))].sort((a, b) => a - b);
  const featured = selected[0]?.chapter ?? branches[0].chapter;
  const start = years[0];
  const end = years[years.length - 1];
  const pointBranch = selected.find(({ key }) => key === activePoint?.branch);
  const pointEvents = eventEntries.filter(({ event }) => event.year === activePoint?.year);
  const formatYear = (year: number) => year.toLocaleString(language, { useGrouping: Math.abs(year) >= 10000 });

  const toggle = (key: string) => {
    if (activePoint?.branch === key) setActivePoint(null);
    setSelection((previous) => previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key]);
  };

  const eventDetail = (branch: typeof branches[number], event: HistoricalEvent) => {
    const path = `chapter-${branch.chapter.id}:timelines.${branch.timeline.id}.events.${event.id}`;
    return {
      title: t(`${path}.title`, { defaultValue: event.title }),
      description: t(`${path}.description`, { defaultValue: event.description }),
    };
  };

  return (
    <div className="min-h-screen overflow-clip bg-slate-950 text-slate-100 [word-break:keep-all]">
      <header className="border-b border-slate-800 bg-[radial-gradient(ellipse_at_85%_0%,#17395b_0%,#101e33_38%,#090f20_75%)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-9 sm:px-6 sm:py-12">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">{t('title')}</h1>
            <p className="mt-3 text-base leading-relaxed text-slate-300 sm:text-lg">{t('subtitle')}</p>
          </div>
          <GitBranch aria-hidden="true" className="hidden size-20 shrink-0 text-sky-300/70 sm:block" strokeWidth={1} />
        </div>
        {ready && pickerOpen && <div className="mx-auto -mt-7 max-w-6xl px-4 pb-6 sm:px-6">
          <h2 className="font-semibold text-sky-200">{t('picker.title')} · {t('pages-chapters-list:chapters.'+featured.id.replace(/-/g,'_')+'.title',{defaultValue:featured.title})}</h2>
          <BranchRibbon fork stops={branches.filter(b=>b.chapter===featured).map(branch=>({
            id:branch.key, active:selection.includes(branch.key), year:branch.timeline.divergenceYear, title:translateBranch(branch).title
          }))} select={toggle}/>
        </div>}
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {pickerOpen && (
          <section aria-labelledby="timeline-picker" className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
            <div className="border-b border-slate-800 p-4 sm:p-6">
              <h2 id="timeline-picker" className="text-xl font-semibold text-white sm:text-2xl">{t('picker.title')}</h2>
              <label className="relative mt-4 block max-w-lg">
                <span className="sr-only">{t('picker.search')}</span>
                <Search aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-slate-400" />
                <input
                  ref={searchRef}
                  type="search"
                  placeholder={t('picker.search')}
                  value={search}
                  onChange={(event) => { setFilter({ language, text: event.target.value }); options.current?.scrollTo({ top: 0 }); }}
                  className="min-h-12 w-full rounded-xl border border-slate-600 bg-slate-950 py-2 pl-11 pr-3 text-base text-white outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-300"
                />
              </label>
            </div>
            {ready ? (
              <ul ref={options} className="grid max-h-72 content-start gap-1.5 overflow-y-auto p-3 sm:grid-cols-2 sm:p-4">
                {branches.filter((branch) => {
                  const localized = translateBranch(branch);
                  return [localized.title, localized.chapter, localized.description, String(branch.timeline.divergenceYear)]
                    .some((value) => value.toLocaleLowerCase(language).includes(query));
                }).map((branch) => {
                  const localized = translateBranch(branch);
                  const lane = selection.indexOf(branch.key);
                  const checked = lane !== -1;
                  const dates = [...new Set(branch.timeline.keyEvents.map(e => e.year))];
                  const first = Math.min(branch.timeline.divergenceYear, ...dates);
                  const span = Math.max(1, Math.max(...dates) - first);
                  return (
                    <li key={branch.key}>
                      <button
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggle(branch.key)}
                        className="flex min-h-[4rem] w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-300 aria-pressed:border-sky-700 aria-pressed:bg-sky-950"
                      >
                        <svg aria-hidden="true" viewBox="0 0 84 44" className="hidden w-20 shrink-0 rounded-lg bg-slate-950 sm:block"
                          color={checked ? laneColors[lane % laneColors.length] : '#94a3b8'}>
                          <path d="M5 31H79" stroke="#475569" strokeDasharray="3 3" />
                          <path d="M5 31Q14 31 16 22T26 13H79" fill="none" stroke="currentColor" />
                          <circle cx="7" cy="31" r="3" fill="#fbbf24" />
                          {dates.map(year => <circle key={year} cx={27 + 50 * (year - first) / span} cy="13" r="2.6" fill="currentColor" />)}
                        </svg>
                        <span className="min-w-0 flex-1">
                          <span className="block break-words font-semibold text-white">{localized.title}</span>
                          <span className="mt-0.5 block text-sm text-slate-300">{localized.chapter} · {formatYear(branch.timeline.divergenceYear)}</span>
                        </span>
                        <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-md border ${checked ? 'border-sky-300 bg-sky-300 text-slate-950' : 'border-slate-500 bg-slate-950'}`}>
                          {checked && <Check className="size-4" />}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="hidden rounded-xl px-3 py-4 text-slate-300 only:list-item sm:col-span-2">{t('picker.no_results')}</li>
              </ul>
            ) : (
              <p role="status" className="p-5 text-slate-300">{t('common-ui:states.loading')}</p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-4 py-3 sm:px-6">
              <p aria-live="polite" className="text-sm text-slate-300">{t('picker.selected', { count: selected.length })}</p>
              <button
                type="button"
                disabled={selected.length < 2 || !ready}
                onClick={() => {
                  setPickerOpen(false);
                  requestAnimationFrame(() => results.current?.focus());
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-300 px-4 font-bold text-slate-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 disabled:bg-slate-800 disabled:text-slate-400"
              >
                {t('picker.done')}
              </button>
            </div>
          </section>
        )}

        {ready && selected.length > 0 && (
          <section aria-labelledby="compare-results" className="rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="compare-results" ref={results} tabIndex={-1} className="text-xl font-semibold text-white focus:outline-none sm:text-2xl">{t('results.title')}</h2>
              {!pickerOpen && (
                <button
                  ref={edit}
                  type="button"
                  onClick={() => {
                    setPickerOpen(true);
                    requestAnimationFrame(() => searchRef.current?.focus());
                  }}
                  className="min-h-11 rounded-lg border border-slate-600 px-3 text-sm font-semibold text-sky-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-300"
                >
                  {t('picker.edit')}
                </button>
              )}
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {selected.map((branch, lane) => {
                const localized = translateBranch(branch);
                return (
                  <li key={branch.key} className="flex items-start gap-2 rounded-xl border border-slate-700 bg-slate-950 p-2 pl-3" style={{ borderInlineStart: `3px solid ${laneColors[lane % laneColors.length]}` }}>
                    <div className="min-w-0 flex-1 py-1">
                      <Link to={`/timeline/${branch.key}`} className="inline-flex min-h-11 items-center gap-1 rounded text-sm font-semibold text-slate-100 hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-sky-300">
                        <span className="break-words">{localized.title}</span><ArrowUpRight aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-sky-300" />
                      </Link>
                      <p className="mt-1 text-xs text-slate-300">{localized.chapter} · {t('results.event_count', { count: branch.timeline.keyEvents.length })}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={t('results.remove', { title: localized.title })}
                      onClick={() => {
                        toggle(branch.key);
                        if (selected.length <= 2) setPickerOpen(true);
                        requestAnimationFrame(() => {
                          if (selected.length <= 2) searchRef.current?.focus();
                          else (edit.current ?? results.current)?.focus();
                        });
                      }}
                      className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>

            {years.length > 0 && (
              <div className="mt-6">
                <div className="inline-flex gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1">
                  {(['events', 'graph'] as const).map((value) => (
                    <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)} className="min-h-11 rounded-lg px-4 text-sm font-semibold text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300 aria-pressed:bg-slate-700 aria-pressed:text-white">
                      {t(`results.${value}`)}
                    </button>
                  ))}
                </div>
                {mode === 'events' ? (
                  <ol className="mt-5 space-y-4">
                    {years.map((year) => (
                      <li key={year} className="grid gap-2 border-t border-slate-800 pt-3 sm:grid-cols-[minmax(5rem,auto)_1fr] sm:gap-3">
                        <h3 className="py-1 text-lg font-bold tabular-nums text-sky-200">{formatYear(year)}</h3>
                        <div className="grid content-start gap-2 lg:grid-cols-2">
                          {eventEntries.filter(({ event }) => event.year === year).map(({ event, branch, lane }) => {
                            const localized = eventDetail(branch, event);
                            return (
                              <details key={`${branch.key}/${event.id}`} className="group rounded-xl border border-slate-700 bg-slate-950 open:border-slate-500" style={{ borderInlineStart: `3px solid ${laneColors[lane % laneColors.length]}` }}>
                                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 py-2 focus-visible:outline-2 focus-visible:outline-sky-300">
                                  <span>
                                    <span className="block text-xs text-slate-300">{translateBranch(branch).title}{event.month && ` · ${eventDate(event, language)}`}</span>
                                    <span className="mt-1 block font-semibold text-white">{localized.title}</span>
                                  </span>
                                  <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-sky-200 group-open:rotate-180" />
                                </summary>
                                <p className="px-3 pb-3 text-sm leading-relaxed text-slate-300">{localized.description}</p>
                              </details>
                            );
                          })}
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="mt-4 rounded-xl border border-slate-700 bg-slate-950 p-3 sm:p-4">
                    <p className="mb-4 text-sm text-slate-300">{t('results.graph_hint')}</p>
                    {selected.map((branch, lane) => {
                      const localized = translateBranch(branch);
                      const color = laneColors[lane % laneColors.length];
                      return (
                        <div key={branch.key} className="border-t border-slate-800 py-3">
                          <h3 className="break-words text-sm font-semibold" style={{ color }}>{localized.title}</h3>
                          <EventTrack
                            label={localized.title}
                            years={branch.timeline.keyEvents.map(({ year }) => year)}
                            start={start}
                            end={end}
                            color={color}
                            activeYear={activePoint?.year ?? null}
                            onSelect={(year) => setActivePoint({ branch: branch.key, year })}
                          />
                        </div>
                      );
                    })}
                    <div className="flex justify-between px-10 text-sm tabular-nums text-slate-300">
                      <span>{start === undefined ? '' : formatYear(start)}</span>
                      {end !== undefined && end !== start && <span>{formatYear(end)}</span>}
                    </div>
                    {pointBranch && activePoint && (
                      <div aria-live="polite" className="mt-4 space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-3">
                        <h3 className="text-sm font-semibold text-sky-200">{formatYear(activePoint.year)}</h3>
                        {pointEvents.map(({ branch, event, lane }) => {
                          const localized = eventDetail(branch, event);
                          return <div key={`${branch.key}/${event.id}`} className="border-l-2 pl-3" style={{ borderColor: laneColors[lane % laneColors.length] }}>
                            <span className="text-sm text-slate-300">{translateBranch(branch).title}</span><p className="font-semibold text-white">{localized.title}</p><p className="mt-1 text-sm leading-relaxed text-slate-300">{localized.description}</p></div>;
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
