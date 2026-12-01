import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Play, MousePointerClick, Split, Globe2 } from 'lucide-react';
import MomentGrid from '../components/common/MomentGrid';

/* Home: say what this is in one line, then let people pick a moment and play. */
const LandingPage: React.FC = () => {
  const { t } = useTranslation('pages-landing');

  const steps = [
    { icon: MousePointerClick, label: t('how.pick') },
    { icon: Split, label: t('how.decide') },
    { icon: Globe2, label: t('how.see') },
  ];

  const scrollToMoments = () => document.getElementById('moments')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-x-hidden w-full">
      <section className="relative px-4 sm:px-6 pt-20 pb-16 sm:pt-28 sm:pb-20 overflow-hidden">
        <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0" aria-hidden>
          <source src="/Hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/65 to-slate-950 z-0" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <h1 className="text-5xl sm:text-7xl font-bold text-white tracking-tight">{t('hero.title')}</h1>
          <p className="mt-5 text-lg sm:text-2xl text-slate-200">{t('hero.subtitle')}</p>
          <button
            type="button"
            onClick={scrollToMoments}
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-9 py-4 text-lg font-bold text-slate-950 shadow-2xl shadow-orange-900/40 transition-transform hover:scale-105"
          >
            <Play className="h-5 w-5 fill-current" />
            {t('hero.cta.primary')}
          </button>

          <ol className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-slate-200">
            {steps.map(({ icon: Icon, label }, i) => (
              <li key={label} className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10">
                  <Icon className="h-5 w-5 text-amber-300" />
                </span>
                <span className="text-sm sm:text-base font-medium">
                  <span className="text-amber-300/80 mr-1">{i + 1}.</span>
                  {label}
                </span>
              </li>
            ))}
          </ol>
        </motion.div>
      </section>

      <section id="moments" className="scroll-mt-24 px-4 sm:px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">{t('moments.heading')}</h2>
          <MomentGrid />
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
