import type { ComponentType } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export interface ResourceSection {
  id: string;
  title: string;
  content?: string;
  list?: string[];
  action?: string;
}

export default function SiteResourcePage({ namespace, icon: Icon, links = {}, questions = false }: {
  namespace: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  links?: Record<string, string>;
  questions?: boolean;
}) {
  const { t } = useTranslation(namespace);
  const sections = t('sections', { returnObjects: true }) as ResourceSection[];

  return (
    <div className="min-h-[70vh] bg-slate-950 text-slate-100 [word-break:keep-all]">
      <header className="border-b border-slate-800 bg-[radial-gradient(ellipse_at_80%_0%,#1a3a57_0%,#13233a_45%,#0c1425_85%)]">
        <div className="mx-auto flex max-w-4xl items-start gap-4 px-4 py-8 sm:gap-5 sm:px-6 sm:py-12">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-sky-400/40 bg-sky-950/70 text-sky-200 sm:size-12">
            <Icon aria-hidden={true} className="size-5 sm:size-6" />
          </span>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">{t('header.title')}</h1>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate-200 sm:text-lg">{t('header.subtitle')}</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl divide-y divide-slate-800 px-4 py-2 sm:px-6 sm:py-5">
        {sections.map((section) => {
          const href = links[section.id];
          const actionClass = 'mt-3 inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-sky-800 bg-sky-950 px-3 text-sm font-semibold text-sky-100 hover:bg-sky-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300';
          return (
            <section key={section.id} id={section.id} className={`grid gap-2 py-5 sm:py-6 ${questions ? '' : 'sm:grid-cols-[minmax(9rem,1fr)_2fr] sm:gap-6'}`}>
              <h2 className="text-lg font-bold leading-snug text-white sm:text-xl">{section.title}</h2>
              <div>
                {section.content && <p className="leading-relaxed text-slate-300">{section.content}</p>}
                {section.list && <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-slate-300">{section.list.map((item) => <li key={item}>{item}</li>)}</ul>}
                {section.action && href && (href.startsWith('/')
                  ? <Link to={href} className={actionClass}>{section.action}<ArrowRight aria-hidden="true" className="size-4" /></Link>
                  : <a href={href} className={actionClass}>{section.action}<ArrowRight aria-hidden="true" className="size-4" /></a>)}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
