import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface BreadcrumbsProps {
  currentPage: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ currentPage }) => {
  const location = useLocation();
  const isHome = location.pathname === '/app';

  if (isHome) {
    return null;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-3 flex flex-wrap items-center gap-1 text-[12px] text-[var(--text-muted)]"
    >
      <Link
        to="/app"
        className="rounded-md px-1.5 py-0.5 font-medium transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
      >
        Mission Control
      </Link>
      <ChevronRight className="h-3.5 w-3.5 opacity-55" />
      <span className="px-1.5 py-0.5 font-medium text-[var(--text-primary)]">
        {currentPage}
      </span>
    </nav>
  );
};
