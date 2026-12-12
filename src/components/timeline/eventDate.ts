import type { HistoricalEvent } from '../../types';

export function chronological(a: HistoricalEvent, b: HistoricalEvent) {
  return a.year - b.year || (a.month ?? 0) - (b.month ?? 0) || (a.day ?? 0) - (b.day ?? 0);
}

export function eventDate({ year, month, day }: HistoricalEvent, language?: string) {
  // Deep-time years can exceed the JS Date range.
  if (!month || year > 275759) return year.toLocaleString(language, { useGrouping: Math.abs(year) >= 10000 });
  return new Intl.DateTimeFormat(language, {
    year: 'numeric', month: 'long', day: day ? 'numeric' : undefined, timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day ?? 1)));
}
