import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Check, Clock3, Play, Search } from 'lucide-react';
import { MOMENTS } from '../../data/moments';
import { playInfo } from '../../experience/progress';
import ChapterArtwork from './ChapterArtwork';

export default function MomentGrid({ library = false }: { library?: boolean }) {
  const { t } = useTranslation('pages-chapters-list');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const Heading = library ? 'h1' : 'h2';
  const filters = {
    all: t('common-nav:atlas.all'),
    saved: t('components-experience:journey.started'),
    finished: t('components-experience:journey.finished'),
  };
  const episodes = MOMENTS.map(moment => {
    const key = 'chapters.' + moment.translationKey;
    return { ...moment, ...playInfo(moment.id), title: t(key+'.title'), hook: t(key+'.hook'), role: t(key+'.role') };
  }).filter(m => (filter === 'all' || (filter === 'saved' ? m.saved : m.finished)) &&
    [m.title,m.year,m.hook,m.role].join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  return <section id="moments" aria-labelledby="episodes-title">
    <div className="catalog-head">
      <Heading id="episodes-title">{t('common-nav:atlas.episodes')} <sup aria-live="polite">{episodes.length}</sup></Heading>
      <div className="facets">
        {Object.entries(filters).map(([id,label]) => <button key={id} type="button" onClick={()=>setFilter(id)} aria-pressed={filter===id}>{label}</button>)}
      </div>
      <label className="find"><Search size={17}/><input type="search" value={query} onChange={event => setQuery(event.target.value)}
        placeholder={t('common-nav:atlas.search')} aria-label={t('common-nav:atlas.search')}/></label>
    </div>
    {!episodes.length && <div className="nothing">
      <p role="status">{t(query ? 'search.no_results' : 'common-nav:atlas.empty')}</p>
      <button onClick={()=>{setFilter('all');setQuery('');}}>{t('filters.clear_filters')}</button>
    </div>}
    <ul className="prints">
      {episodes.map(({id,title,hook,image,href,year,saved,finished,duration},i) =>
        <li key={id}>
          <article>
            <Link className="print" to={href} aria-label={t(saved ? 'components-experience:journey.return' : 'card.play_title',{title})}>
              <ChapterArtwork src={image} id={id} eager={i<3}/>
              <div className="stamp">{year}</div>
              <div className="print-caption">
                <div>
                  <span><Clock3 size={14}/>{t('components-experience:journey.time',{minutes:duration})}</span>
                  <h3>{title}</h3>
                </div>
                <span className="play-seal"><Play size={16} fill="currentColor"/></span>
              </div>
            </Link>
            <p>{hook}</p>
            <div className="print-links">
              <Link to={href}>{t(saved ? 'common-nav:atlas.resume' : 'common-nav:atlas.play')}<ArrowUpRight size={15}/></Link>
              {finished && <span title={t('components-experience:journey.finished')}><Check size={16}/><span className="sr-only">{t('components-experience:journey.finished')}</span></span>}
              <Link to={'/chapters/'+id} aria-label={t('card.about_title',{title})}>{t('common-nav:atlas.details')}</Link>
            </div>
          </article>
        </li>)}
    </ul>
  </section>;
}
