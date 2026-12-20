import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';
import { GitBranch, Home, Menu, Play, X } from 'lucide-react';
import MultiversityIcon from '../icons/MultiversityIcon';
import { PlayGuide } from './PlayGuide';
import LanguageSwitcher from './LanguageSwitcher';

export default function NavigationHeader() {
  const { t } = useTranslation(['common-nav', 'common-ui']);
  const [open, setOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const items = [
    { path: '/', label: t('common-nav:nav.home'), icon: Home },
    { path: '/chapters', label: t('common-nav:nav.play'), icon: Play },
    { path: '/compare', label: t('common-nav:nav.compare'), icon: GitBranch },
  ];

  return (
    <header
      className="masthead relative z-40 border-b border-slate-800 bg-slate-950 px-4 text-slate-100 sm:px-6"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        setOpen(false);
        menuTrigger.current?.focus();
      }}
    >
      <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-2 sm:min-h-20 sm:gap-4">
        <Link to="/" onClick={() => setOpen(false)} className="wordmark mr-auto flex min-h-11 items-center gap-1.5 rounded-md font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:gap-2 sm:text-xl">
          <MultiversityIcon className="size-6 shrink-0 text-sky-300 sm:size-7" />
          <span>Multiversity</span>
        </Link>
        <nav
          id="site-navigation"
          className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-b border-slate-700 bg-slate-950 p-4 lg:static lg:flex lg:flex-row lg:border-0 lg:bg-transparent lg:p-0`}
        >
          {items.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300 aria-[current=page]:bg-sky-950 aria-[current=page]:text-sky-200"
            >
              <Icon aria-hidden="true" className="size-4 lg:hidden" />
              {label}
            </NavLink>
          ))}
          <PlayGuide/>
        </nav>
        <LanguageSwitcher />
        <button
          ref={menuTrigger}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="site-navigation"
          aria-label={t('common-ui:aria.toggle_menu')}
          className="grid size-11 shrink-0 place-items-center rounded-xl border border-slate-700 text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300 lg:hidden"
        >
          {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
        </button>
      </div>
    </header>
  );
}
