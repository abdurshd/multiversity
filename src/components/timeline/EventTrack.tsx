import { scaleLinear } from 'd3';

export default function EventTrack({ label, years, start, end, color, activeYear, onSelect }: {
  label: string;
  years: number[];
  start: number;
  end: number;
  color: string;
  activeYear?: number | null;
  onSelect: (year: number) => void;
}) {
  const scale = scaleLinear().domain([start, end]).range([7, 93]);
  const rows: number[] = [];
  const points = [...new Set(years)].sort((a, b) => a - b).map((year) => {
    const x = scale(year);
    const free = rows.findIndex((previous) => x - previous >= 16);
    const row = free < 0 ? rows.length : free;
    rows[row] = x;
    return { year, x, row };
  });

  return (
    <div className="relative mt-2" style={{ height: Math.max(1, rows.length) * 44 }}>
      <div aria-hidden="true" className="absolute inset-x-[7%] bottom-0 h-px bg-slate-600" />
      {points.map(({ year, x, row }) => (
        <div key={year} className="absolute bottom-0 w-px" style={{ left: `${x}%`, height: row * 44 + 22, backgroundColor: color }}>
          <button
            type="button"
            aria-label={`${label} · ${year}`}
            aria-pressed={activeYear === undefined ? undefined : activeYear === year}
            onClick={() => onSelect(year)}
            className="absolute -top-5 left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full hover:bg-slate-800/65 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white aria-pressed:z-10 aria-pressed:bg-slate-700"
          >
            <span className="size-3 rounded-full ring-4 ring-slate-950" style={{ backgroundColor: color }} />
          </button>
        </div>
      ))}
    </div>
  );
}
