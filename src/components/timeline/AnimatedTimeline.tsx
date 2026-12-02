import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { HistoricalEvent } from '../../types';

export default function AnimatedTimeline({ events, onEventClick }: {
  events: HistoricalEvent[];
  onEventClick: (event: HistoricalEvent) => void;
}) {
  const { i18n } = useTranslation();
  const sortedEvents = [...events].sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0) || (a.day ?? 0) - (b.day ?? 0));

  return (
    <ol className="relative mt-4 space-y-3 before:absolute before:bottom-6 before:left-[0.4375rem] before:top-5 before:w-px before:bg-sky-500/50">
      {sortedEvents.map((event) => (
        <li key={event.id} className="relative pl-6">
          <span aria-hidden="true" className="absolute left-0 top-6 size-4 rounded-full border-[3px] border-slate-950 bg-sky-300" />
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onEventClick(event)}
            className="flex min-h-16 w-full items-start gap-3 rounded-xl border border-slate-700 bg-slate-900 p-3 text-left transition-colors hover:border-sky-500/70 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 sm:p-4"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium tabular-nums text-sky-200">{event.year.toLocaleString(i18n.resolvedLanguage, { useGrouping: Math.abs(event.year) >= 10000 })}</span>
              <span className="mt-1 block text-base font-bold text-white sm:text-lg">{event.title}</span>
              <span className="mt-1 block line-clamp-2 text-sm leading-relaxed text-slate-300">{event.description}</span>
            </span>
            <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-sky-300" />
          </button>
        </li>
      ))}
    </ol>
  );
}
