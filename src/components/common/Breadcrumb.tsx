import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  const { t } = useTranslation('components-breadcrumb');

  return (
    <nav aria-label={t('aria_label')} className="mb-3 sm:mb-4">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {/* Home Link */}
        <li>
          <Link
            to="/"
            className="flex items-center text-slate-300 hover:text-white transition-colors"
            aria-label={t('home_label')}
          >
            <Home className="w-4 h-4" />
          </Link>
        </li>

        {/* Breadcrumb Items */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <React.Fragment key={`breadcrumb-${index}-${item.label}`}>
              <li>
                <ChevronRight aria-hidden="true" className="w-4 h-4 text-slate-400" />
              </li>
              <li>
                {item.path && !isLast ? (
                  <Link
                    to={item.path}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-white font-medium">{item.label}</span>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
