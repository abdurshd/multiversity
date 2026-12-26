import { useId } from 'react';

interface Stop {
  id: string;
  year: number;
  title: string;
  active?: boolean;
}

/** Ordinal chapters on one winding line, or alternatives fanning out from a shared chapter. */
export function BranchRibbon({ stops, select, fork = false }: { stops: Stop[]; select: (id:string)=>void; fork?:boolean }) {
  const key = useId().replace(/:/g,'');
  if (!stops.length) return null;
  const width = Math.max(720, stops.length * 206);
  const x = (i:number) => (i+.5)*width/stops.length;
  const y = (i:number) => 64+Math.sin(i*2.7+.3)*22;
  const colors = ['#ffc66c','#75ecde','#b6baff','#fb9d98'];
  const picture = {'aria-hidden':true, viewBox:'0 0 '+width+' 184', preserveAspectRatio:'none'} as const;
  const paths = stops.map((_,i)=>{
    const a=fork?width/2:i?x(i-1):0, b=fork?8:i?y(i-1):63;
    return 'M'+a+' '+b+' C'+a+' 52 '+x(i)+' 18 '+x(i)+' '+y(i);
  });
  return <div className="mt-5 overflow-x-auto rounded-2xl border border-sky-200/20 bg-slate-950">
    <div className="relative isolate flex" style={{minWidth:Math.min(width,stops.length*172)}}>
      <svg {...picture} className="absolute inset-0 -z-10 h-full w-full">
        <defs>
          <linearGradient id={key} x2="0" y2="1">
            <stop stopColor="#0d1737"/><stop offset=".5" stopColor="#294e69"/><stop offset="1" stopColor="#071320"/>
          </linearGradient>
        </defs>
        <rect width={width} height="184" fill={'url(#'+key+')'}/>
        {Array.from({length:74},(_,i)=><circle key={i} cx={(i*337)%width} cy={(i*59)%98} r={i%3?.8:1.55} fill="#c1ecff" opacity=".53"/>)}
        {[0,1,2].map(n=><path key={n} d={'M0 184 '+Array.from({length:62},(_,i)=>'L'+(width*i/61)+' '+(94+n*21+Math.sin(i*.62+n)*12+Math.cos(i*2.8)*7)).join(' ')+'V184Z'} fill={['#213b54','#15283f','#0a1729'][n]}/>)}
        {stops.map(({id},i)=><path key={id} d={paths[i]} fill="none" stroke={colors[i%4]} strokeWidth="10" opacity=".12"/>)}
      </svg>
      {/* on a layer of their own, or the moving lines would have the whole landscape painted again and again */}
      <svg {...picture} className="absolute inset-0 -z-10 h-full w-full will-change-transform">
        {stops.map(({id},i)=><path key={id} d={paths[i]} fill="none" stroke={colors[i%4]} strokeWidth="2.3" strokeDasharray="7 3" className="mv-ribbon-line"/>)}
      </svg>
      <svg {...picture} className="absolute inset-0 -z-10 h-full w-full">
        {stops.map(({id},i)=><g key={id}>
          <circle cx={x(i)} cy={y(i)} r="12" stroke={colors[i%4]} strokeWidth="2" fill="#192943"/>
          <circle cx={x(i)} cy={y(i)} r="6" fill={colors[i%4]}/>
        </g>)}
      </svg>
      {stops.map((stop,i)=><button type="button" key={stop.id} onClick={()=>select(stop.id)} aria-pressed={fork?!!stop.active:undefined}
        className="min-w-0 flex-1 cursor-pointer break-words border-b-4 border-transparent px-3 pb-3 pt-24 text-left text-sm font-semibold text-white hover:bg-sky-200/10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white aria-pressed:border-teal-300 aria-pressed:bg-teal-300/10">
        <strong className="block text-xl tabular-nums" style={{color:colors[i%4]}}>{stop.year}</strong>{stop.title}
      </button>)}
    </div>
  </div>;
}
