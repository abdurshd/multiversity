import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Check, Clock3, Play } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { playInfo } from '../experience/progress';
import { filmOf, MOMENTS } from '../data/moments';
import EpisodeFilm from '../components/common/EpisodeFilm';
import MomentGrid from '../components/common/MomentGrid';

/** A picture that is looked at will probably be chosen next. */
const fetchPicture = (id: string) => { new Image().src = filmOf(id).picture; };

export default function LandingPage() {
  const { t } = useTranslation('common-nav');
  const navigate = useNavigate();
  const [index, setIndex] = useState(() => {
    const dates = MOMENTS.map(m => playInfo(m.id).at);
    return dates.indexOf(Math.max(...dates));
  });
  const selected = useRef<HTMLButtonElement>(null);
  const moment = MOMENTS[index];
  const info = playInfo(moment.id);
  const titleOf = (key: string) => t('pages-chapters-list:chapters.' + key + '.title');
  const title = titleOf(moment.translationKey);
  const split = title.lastIndexOf(' ');
  const step = useCallback((amount: number) => setIndex(current => (current + amount + MOMENTS.length) % MOMENTS.length), []);

  useLayoutEffect(() => {
    const button = selected.current, track = button?.parentElement;
    if (button && track) track.scrollTo({ left: button.offsetLeft + (button.offsetWidth - track.clientWidth) / 2, behavior: 'smooth' });
    fetchPicture(MOMENTS[(index + 1) % MOMENTS.length].id);
  }, [index]);

  // as in a game's menu: the arrows choose, Enter plays
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const at = document.activeElement;
      if (event.altKey || event.ctrlKey || event.metaKey || window.scrollY > innerHeight / 2 || at !== document.body && !at?.closest('.reel')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        step(event.key === 'ArrowRight' ? 1 : -1);
        if (at !== document.body) requestAnimationFrame(() => selected.current?.focus({ preventScroll: true }));
      } else if (event.key === 'Enter' && at === document.body) navigate(info.href);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [info.href, navigate, step]);

  return <>
    <section className="title-screen" aria-label={t('atlas.tag')}>
      <EpisodeFilm id={moment.id}/>
      <div className="title-copy" aria-live="polite" aria-atomic="true">
        <p className="title-year">{moment.year}</p>
        <h1 key={moment.id}>{split < 0 ? title : <>{title.slice(0,split)} <em>{title.slice(split+1)}</em></>}</h1>
        <p className="title-hook">{t('pages-chapters-list:chapters.' + moment.translationKey + '.hook')}</p>
        <div className="title-actions">
          <Link to={info.href} className="launch" aria-label={t(info.saved ? 'components-experience:journey.return' : 'components-experience:journey.start', { title })}>
            <Play size={18} fill="currentColor"/>{t(info.saved ? 'atlas.resume' : 'atlas.play')}
          </Link>
          <Link className="title-more" to={'/chapters/' + moment.id}>{t('atlas.details')}</Link>
          <span><Clock3 size={15}/>{t('components-experience:journey.time', { minutes: info.duration })}</span>
        </div>
      </div>
      <div className="reel">
        <button type="button" className="reel-step" aria-label={t('atlas.previous')} onClick={() => step(-1)}><ArrowLeft/></button>
        <div className="reel-track" role="group" aria-label={t('atlas.era')}>
          {MOMENTS.map(({ id, year, image, translationKey }, i) => {
            const label = year + ' · ' + titleOf(translationKey);
            return <button type="button" key={id} ref={i === index ? selected : undefined} aria-pressed={i === index} tabIndex={i === index ? 0 : -1}
              aria-label={label} title={label} onClick={() => setIndex(i)} onPointerEnter={() => fetchPicture(id)}>
              <img src={image} alt="" decoding="async"/><span>{year}</span>
              {playInfo(id).finished && <Check className="reel-done" size={15}/>}
            </button>;
          })}
        </div>
        <button type="button" className="reel-step" aria-label={t('atlas.next')} onClick={() => step(1)}><ArrowRight/></button>
      </div>
    </section>
    <div className="frame shelf">
      <MomentGrid/>
    </div>
  </>;
}
