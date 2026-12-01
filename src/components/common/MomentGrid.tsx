/* Grid of history "moments": cover art, the year, the decision at stake and one action.
   A playable moment goes straight into its 3D episode. */
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Info, Play } from 'lucide-react';
import { MOMENTS, momentHref } from '../../data/moments';
import { hasExperience } from '../../experience/available';

export default function MomentGrid() {
    const { t } = useTranslation('pages-chapters-list');
    // playable moments first, so the first screen is all things you can play
    const ordered = [...MOMENTS].sort((a, b) => Number(hasExperience(b.id)) - Number(hasExperience(a.id)));
    return (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ordered.map((m) => {
                const playable = hasExperience(m.id);
                const key = `chapters.${m.translationKey}`;
                return (
                    <li key={m.id} className="relative">
                        <Link
                            to={momentHref(m.id, playable)}
                            className="group relative block h-72 overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400/60"
                        >
                            <img
                                src={m.image}
                                alt=""
                                loading="lazy"
                                className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${playable ? '' : 'grayscale-[60%] opacity-70'}`}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-5">
                                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-300/90">
                                    {t(`${key}.title`)}
                                </p>
                                <p className="mt-2 text-lg font-semibold leading-snug text-white">{t(`${key}.hook`)}</p>
                                {playable ? (
                                    <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-2 text-sm font-bold text-slate-950 shadow-lg transition-transform group-hover:scale-105">
                                        <Play className="h-4 w-4 fill-current" />
                                        {t('card.play')}
                                    </span>
                                ) : (
                                    <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1.5 text-xs text-slate-200">
                                        {t('card.soon')} · {t('card.read')}
                                    </span>
                                )}
                            </div>
                        </Link>
                        {playable && (
                            <Link
                                to={`/chapters/${m.id}`}
                                className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs text-slate-100 backdrop-blur hover:bg-slate-800"
                            >
                                <Info className="h-3.5 w-3.5" />
                                {t('card.about')}
                            </Link>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
