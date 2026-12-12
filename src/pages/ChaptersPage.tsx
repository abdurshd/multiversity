import { useTranslation } from 'react-i18next';
import { FirstVisit } from '../components/common/PlayGuide';
import MomentGrid from '../components/common/MomentGrid';

export default function ChaptersPage() {
  const { t } = useTranslation('pages-chapters-list');
  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 bg-[radial-gradient(ellipse_at_80%_0%,#17385a_0%,#101b30_44%,#0c1425_85%)]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <h1 className="text-4xl font-bold tracking-tight text-white [word-break:keep-all] sm:text-5xl">{t('page.title')}</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">{t('page.description')}</p>
          <FirstVisit/>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-7 sm:px-6">
        <MomentGrid />
      </div>
    </div>
  );
}
