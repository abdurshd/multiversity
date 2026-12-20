import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MultiversityIcon from '../icons/MultiversityIcon';

const linkClass = 'inline-flex min-h-10 items-center rounded text-sm text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300';

export function Footer() {
  const { t } = useTranslation(['common-footer', 'common-nav']);
  const groups = [
    {
      label: t('sections.quick_links'),
      links: [
        { path: '/chapters', label: t('common-nav:nav.play') },
        { path: '/compare', label: t('links.compare') },
      ],
    },
    {
      label: t('sections.resources'),
      links: [
        { path: '/documentation', label: t('links.documentation') },
        { path: '/faq', label: t('links.faq') },
        { path: '/support', label: t('links.support') },
      ],
    },
  ];

  return (
    <footer className="colophon border-t border-slate-800 bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-1">
            <Link to="/" className="inline-flex min-h-10 items-center gap-2 rounded font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300">
              <MultiversityIcon className="size-5 text-sky-300" />
              Multiversity
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-300">{t('cta.description')}</p>
          </div>
          {groups.map(({ label, links }) => (
            <nav key={label} aria-label={label}>
              <p className="mb-0.5 text-sm font-semibold text-white">{label}</p>
              <ul>
                {links.map(({ path, label }) => <li key={path}><Link to={path} className={linkClass}>{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 border-t border-slate-800 pt-3">
          <p className="text-sm text-slate-400">{t('legal.copyright', { year: new Date().getFullYear() })}</p>
          <div className="flex flex-wrap gap-x-4">
            <Link to="/privacy" className={linkClass}>{t('legal.privacy')}</Link>
            <Link to="/terms" className={linkClass}>{t('legal.terms')}</Link>
            <Link to="/accessibility" className={linkClass}>{t('legal.accessibility')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
