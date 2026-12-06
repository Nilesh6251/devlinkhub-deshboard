import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FIXED_INITIATIVE } from '@/data/config';

interface BreadcrumbsProps {
  currentPage: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ currentPage }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-3 flex flex-wrap items-center gap-1 text-[12px] text-[var(--ink-3)]"
    >
      <Link
        to="/app"
        className="relative inline-flex min-h-[28px] items-center gap-1 rounded-md px-1.5 py-0.5 font-medium transition hover:bg-black/5 hover:text-[var(--ink)] after:absolute after:bottom-0.5 after:left-1.5 after:right-1.5 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:after:scale-x-100 dark:hover:bg-white/5"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Mission Control</span>
      </Link>
      <ChevronRight className="h-3.5 w-3.5 opacity-60" />
      <Link
        to="/app/analytics"
        className="relative rounded-lg px-2 py-1 font-medium text-[var(--ink-2)] transition hover:bg-black/5 hover:text-[var(--ink)] after:absolute after:bottom-1 after:left-2 after:right-2 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:after:scale-x-100 dark:hover:bg-white/5"
      >
        {FIXED_INITIATIVE.name}
      </Link>
      <ChevronRight className="h-3.5 w-3.5 opacity-60" />
      <span className="inset rounded-lg px-2.5 py-1 font-semibold text-[var(--ink)]">
        {currentPage}
      </span>
    </nav>
  );
};
