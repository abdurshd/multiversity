import React from 'react';
import { useTranslation } from 'react-i18next';
import MomentGrid from '../components/common/MomentGrid';

/* All moments: one heading, one line, the grid. Each card plays or explains itself. */
const ChaptersPage: React.FC = () => {
  const { t } = useTranslation('pages-chapters-list');
  return (
    <div className="min-h-screen bg-slate-950 py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl sm:text-5xl font-bold text-white">{t('page.title')}</h1>
        <p className="mt-3 mb-8 text-lg text-slate-300">{t('page.description')}</p>
        <MomentGrid />
      </div>
    </div>
  );
};

export default ChaptersPage;
