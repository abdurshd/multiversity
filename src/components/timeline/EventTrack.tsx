import { scaleLinear } from 'd3';
import { useTranslation } from 'react-i18next';

export default function EventTrack({ label, years, start, end, color, activeYear, onSelect }: {
  label: string;
  years: number[];
  start: number;
  end: number;
  color: string;
  activeYear?: number | null;
  onSelect: (year: number) => void;
}) {
  const { i18n } = useTranslation();
  const scale = scaleLinear().domain([start, end]).range([0, 100]);
  const rows: number[] = [];
  const points = [...new Set(years)].sort((a, b) => a - b).map((year) => {
    const x = scale(year);
    const free = rows.findIndex(previous => x - previous >= 42);
    const row = free < 0 ? rows.length : free;
    rows[row] = x;
    return { year, x, row };
  });

  return (
    <div className="relative mx-10 mt-2" style={{ height: Math.max(1, rows.length) * 48 + 12 }}>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3 border-b border-slate-500"
        style={{ background: 'repeating-linear-gradient(90deg, #64748b88 0 1px, transparent 1px 5%)' }} />
      {points.map(({ year, x, row }) => {
        const date = year.toLocaleString(i18n.resolvedLanguage, { useGrouping: Math.abs(year) >= 10000 });
        const selected = year === activeYear;
        return (
          <div key={year} className="absolute bottom-0 w-px" style={{ left: `${x}%`, height: row * 48 + 35, backgroundColor: color }}>
            <span aria-hidden="true" className="absolute -bottom-1 -left-1 size-2 rotate-45" style={{ background: color }} />
            <button type="button" aria-label={`${label} · ${date}`} aria-pressed={selected}
              onClick={() => onSelect(year)}
              className="absolute -top-[22px] left-1/2 z-10 h-11 min-w-11 -translate-x-1/2 rounded-lg border bg-slate-950 px-1.5 text-xs font-bold whitespace-nowrap tabular-nums hover:brightness-125 focus-visible:outline-2 focus-visible:outline-white"
              style={{ borderColor: color, color: selected ? '#0f172a' : color, backgroundColor: selected ? color : undefined }}>
              {date}
            </button>
          </div>
        );
      })}
    </div>
  );
}
