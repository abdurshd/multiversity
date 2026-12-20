import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Clock3, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { playInfo } from '../experience/progress';
import { MOMENTS } from '../data/moments';
import MomentGrid from '../components/common/MomentGrid';

function Dial({ index }: { index: number }) {
  return <svg className="dial" viewBox="-300 -300 600 600" aria-hidden="true" fill="none" stroke="currentColor">
    {[233,239,257,280].map(r => <circle key={r} r={r} opacity={r===239 ? .93 : .45}/>)}
    <g className="gear" style={{transform: 'rotate(' + index * 24 + 'deg)'}}>
    <circle r="248" strokeWidth="7" strokeDasharray="1 5.4926"/>
    {Array.from({ length: 48 }, (_,i) => <path key={i} d={i%4 ? 'M0 -240V-256' : 'M0 -234V-270'} transform={`rotate(${i*7.5})`}/>)}
    {[0,120,240].map(angle => <g key={angle} transform={`rotate(${angle+30})`}>
      <circle cy="-257" r="8" fill="#122629"/><circle cy="-257" r="3" fill="currentColor"/>
    </g>)}
    </g>
    {[0,90,180,270].map(angle => <path key={angle} d="M0 -298 7 -257 0 -231 -7 -257Z" transform={`rotate(${angle})`} fill="#eac889"/>)}
    <ellipse rx="420" ry="265" transform="rotate(-30)" opacity=".55"/>
    <ellipse rx="560" ry="310" transform="rotate(18)" opacity=".36"/>
    {[[301,-129],[-324,112],[293,151],[-282,-171]].map(([x,y]) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle r="11" strokeOpacity=".6"/>
        <path fill="currentColor" d="M0 -19 2 -2 14 0 2 2 0 19 -2 2 -14 0 -2 -2Z"/>
      </g>)}
    <path d="M-470 0H-270M270 0H440M0 -350V-275M0 275V360" opacity=".55"/>
  </svg>;
}

export default function LandingPage() {
  const { t } = useTranslation('common-nav');
  const [index, setIndex] = useState(() => {
    const dates = MOMENTS.map(m => playInfo(m.id).at);
    return dates.indexOf(Math.max(...dates));
  });
  const selected = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const button = selected.current;
    const track = button?.parentElement;
    if (button && track) track.scrollLeft = button.offsetLeft + (button.offsetWidth - track.clientWidth) / 2;
  }, [index]);
  const moment = MOMENTS[index];
  const info = playInfo(moment.id);
  const prefix = 'pages-chapters-list:chapters.' + moment.translationKey;
  const title = t(prefix + '.title');
  const split = title.lastIndexOf(' ');
  const step = (amount: number) => setIndex(current => (current + amount + MOMENTS.length) % MOMENTS.length);

  return <>
    <section className="observatory" aria-label={t('atlas.tag')}>
      <div className="panorama" style={{ backgroundImage: 'url(' + moment.image + ')' }}/>
      <div className="frame feature">
        <div className="aperture">
          <img key={moment.id} src={moment.image} fetchPriority="high" alt=""/>
          <Dial index={index}/>
        </div>
        <div className="feature-copy" aria-live="polite" aria-atomic="true">
          <p className="engraving">{t('atlas.tag')}</p>
          <h1 key={moment.id}>{split < 0 ? title : <>{title.slice(0,split)} <em>{title.slice(split+1)}</em></>}</h1>
          <p className="premise">{t(prefix + '.hook')}</p>
          <div className="feature-actions">
            <Link to={info.href} className="launch" aria-label={t(info.saved ? 'components-experience:journey.return' : 'components-experience:journey.start', { title })}>
              <Play size={16} fill="currentColor"/>{t(info.saved ? 'atlas.resume' : 'atlas.play')}
            </Link>
            <Link className="more" to={'/chapters/' + moment.id}>{t('atlas.details')}<ArrowRight size={16}/></Link>
            <span><Clock3 size={15}/>{t('components-experience:journey.time', { minutes: info.duration })}</span>
          </div>
        </div>
      </div>
      <div className="frame chronology">
        <button aria-label={t('atlas.previous')} onClick={() => step(-1)}><ArrowLeft/></button>
        <div role="group" aria-label={t('atlas.era')} onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          step(event.key === 'ArrowRight' ? 1 : -1);
          requestAnimationFrame(() => selected.current?.focus({preventScroll:true}));
        }}>
          {MOMENTS.map(({id,year,translationKey},i) => {
            const label = year + ' · ' + t('pages-chapters-list:chapters.' + translationKey + '.title');
            return <button key={id} ref={i===index ? selected : undefined} aria-pressed={i===index}
              tabIndex={index===i ? 0 : -1} aria-label={label} title={label} onClick={() => setIndex(i)}>{year}</button>;
          })}
        </div>
        <button aria-label={t('atlas.next')} onClick={() => step(1)}><ArrowRight/></button>
      </div>
    </section>
    <div className="frame shelf">
      <MomentGrid/>
    </div>
  </>;
}
