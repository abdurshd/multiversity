import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FirstVisit } from '../components/common/PlayGuide';
import { finishLesson } from '../experience/tutorial';
import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { playInfo } from '../experience/progress';
import { MOMENTS } from '../data/moments';
import MomentGrid from '../components/common/MomentGrid';

const tunnelRings = [14, 29, 48, 76, 117, 182];

export default function LandingPage() {
  const { t } = useTranslation('pages-landing');
  const hero = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [allowVideo, setAllowVideo] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 640px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setAllowVideo(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const element = video.current;
    const section = hero.current;
    if (!allowVideo || !element || !section) return;

    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void element.play().catch(() => {});
      else element.pause();
    });
    visibility.observe(section);
    return () => visibility.disconnect();
  }, [allowVideo]);

  const first = MOMENTS.map(m => ({...m,...playInfo(m.id)})).sort((a,b)=>b.at-a.at)[0];
  const title = t('pages-chapters-list:chapters.'+first.translationKey+'.title');
  return (
    <div className="min-h-screen bg-slate-950">
      <section ref={hero} className="relative isolate overflow-hidden border-b border-slate-800">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_75%_44%,#164365_0%,#15223d_30%,#0b1121_64%)]">
          <div className="absolute left-[79%] top-[47%] aspect-square w-[max(80vw,35rem)] -translate-x-1/2 -translate-y-1/2 rotate-[-18deg] scale-y-[0.58]">
            {tunnelRings.map((size, index) => (
              <div
                key={size}
                className="absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-300/30 shadow-[0_0_34px_#38bdf826,inset_0_0_22px_#38bdf829]"
                style={{ width: `${size}%`, borderRightColor: index % 2 === 0 ? '#fbbf2488' : '#38bdf822', borderWidth: index > 2 ? 2 : 1 }}
              />
            ))}
            <div className="absolute inset-0 rounded-full bg-[repeating-conic-gradient(from_9deg,transparent_0deg_28deg,#7dd3fc33_28.1deg_28.35deg,transparent_29deg_39deg)]" />
            <div className="absolute inset-[10%] rounded-full bg-[repeating-conic-gradient(from_20deg,#7dd3fc77_0deg_0.35deg,transparent_0.4deg_5deg)] [mask-image:radial-gradient(circle,transparent_0%_66%,black_67%_69%,transparent_70%)]" />
            <div className="absolute left-1/2 top-1/2 size-[12%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-300/35 blur-xl motion-safe:animate-[pulse_5s_ease-in-out_infinite]" />
          </div>
        </div>
        {allowVideo && (
          <video
            ref={video}
            src="/Hero.mp4"
            loop
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            onPlaying={() => setVideoPlaying(true)}
            onError={() => setVideoPlaying(false)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${videoPlaying ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,#070e1dee_0%,#070e1dd9_35%,#070e1d3d_100%),linear-gradient(0deg,#0b1223_0%,transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-16 lg:py-20">
          <h1 className="max-w-3xl text-[clamp(2.2rem,10vw,3rem)] font-bold tracking-[-0.045em] text-white [word-break:keep-all] sm:text-7xl lg:text-8xl">{t('hero.title')}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 [word-break:keep-all] sm:text-xl">{t('components-experience:journey.pitch')}</p>
          <FirstVisit/>
          <Link to={first.href} onClick={()=>finishLesson('intro')}
            className="mt-6 inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-amber-300 px-5 font-bold text-slate-950 transition-colors hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:mt-8"
          >
            {t(first.saved?'components-experience:journey.return':'components-experience:journey.start',{title})} →
          </Link>
          <a href="#moments" onClick={()=>finishLesson('intro')} className="ml-3 inline-flex min-h-12 items-center gap-2 px-2 font-semibold text-sky-100 hover:underline">
            {t('hero.cta.primary')}
            <ArrowDown aria-hidden="true" className="size-5" />
          </a>

        </div>
      </section>

      <section id="moments" tabIndex={-1} className="mx-auto max-w-6xl scroll-mt-4 px-4 pb-14 pt-7 focus:outline-none sm:px-6 sm:pt-10">
        <MomentGrid />
      </section>
    </div>
  );
}
