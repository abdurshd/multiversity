import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { matchPath, useLocation } from 'react-router-dom';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { allChapters, getChapterById } from '../../data';
import { loadChapterTranslations } from '../../i18n';

const languages = [
  { code: 'en', label: 'English' },
  { code: 'uz', label: 'Oʻzbek' },
  { code: 'ko', label: '한국어' },
];

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation('common-ui');
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const active = languages.find(({ code }) => code === i18n.resolvedLanguage) ?? languages[0];

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  const selectLanguage = async (language: string) => {
    if (language === active.code) {
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    setPending(true);
    setFailed(false);

    const chapterId = matchPath('/chapters/:id', pathname)?.params.id
      ?? matchPath('/timeline/:id/:branch', pathname)?.params.id
      ?? matchPath('/simulation/:id', pathname)?.params.id;
    const chapters = matchPath('/compare', pathname)
      ? allChapters.map(({ id }) => id)
      : chapterId && getChapterById(chapterId) ? [chapterId] : [];
    try {
      const loaded = await Promise.all(chapters.map((id) => loadChapterTranslations(id, language)));
      if (loaded.some((namespace) => !namespace)) {
        setFailed(true);
        return;
      }
      await i18n.changeLanguage(language);
      if (root.current?.contains(document.activeElement)) trigger.current?.focus();
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setOpen(!open);
          setFailed(false);
        }}
        className="flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-slate-400 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:gap-2 sm:px-3"
      >
        <Globe aria-hidden="true" className="size-4 shrink-0 text-sky-300" />
        <span className="sr-only">{t('common.language')} </span>
        <span lang={active.code}>{active.label}</span>
        <ChevronDown aria-hidden="true" className="hidden size-3.5 text-slate-300 sm:block" />
      </button>
      <div id={menuId} hidden={!open} aria-busy={pending} className="absolute right-0 z-50 mt-2 w-40 rounded-xl border border-slate-600 bg-slate-900 p-1.5 shadow-xl">
        {languages.map(({ code, label }) => (
          <button
            type="button"
            key={code}
            lang={code}
            aria-pressed={active.code === code}
            aria-disabled={pending}
            onClick={() => { if (!pending) void selectLanguage(code); }}
            className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300 aria-pressed:bg-slate-800"
          >
            {label}
            {active.code === code && <Check aria-hidden="true" className="size-4 text-amber-300" />}
          </button>
        ))}
        {failed && <p role="alert" className="px-3 py-2 text-sm text-rose-200">{t('states.error')}</p>}
      </div>
    </div>
  );
}
