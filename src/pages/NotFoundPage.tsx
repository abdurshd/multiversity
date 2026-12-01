import { ArrowLeft, GitBranch } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  const { t } = useTranslation('pages-not-found');
  return (
    <div className="bg-[radial-gradient(ellipse_at_50%_0%,#173253_0%,#111b2e_35%,#090f20_75%)] px-4 py-14 text-center sm:px-6 sm:py-20">
      <div className="mx-auto max-w-lg">
        <div aria-hidden="true" className="mx-auto flex w-fit items-center gap-5 text-sky-200">
          <div className="h-px w-14 bg-gradient-to-r from-transparent to-sky-300" />
          <GitBranch className="size-14 -rotate-90" strokeWidth={1.3} />
          <div className="h-px w-14 border-t border-dashed border-sky-300/70" />
        </div>
        <p aria-hidden="true" className="mt-2 text-sm font-semibold tracking-[0.25em] text-sky-200">404</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white [word-break:keep-all] sm:text-5xl">{t('title')}</h1>
        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-slate-300">{t('description')}</p>
        <Link to="/" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-amber-300 px-5 font-bold text-slate-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t('buttons.go_home')}
        </Link>
        <div className="mt-4 flex flex-wrap justify-center gap-x-5">
          <Link to="/chapters" className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-sky-200 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-300">{t('buttons.explore_chapters')}</Link>
          <Link to="/support" className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-sky-200 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-300">{t('buttons.support')}</Link>
        </div>
      </div>
    </div>
  );
}
