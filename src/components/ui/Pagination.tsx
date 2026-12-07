import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';

interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

function getSlidingPages(current: number, totalPages: number): number[] {
  const maxVisible = 5;
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  let start = Math.max(1, current - 2);
  const end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  className,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);
  const pages = getSlidingPages(safePage, totalPages);

  const [jumpInput, setJumpInput] = useState('');

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(jumpInput);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= totalPages) {
      onPageChange(parsed);
      setJumpInput('');
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 text-[12.5px] text-[var(--text-secondary)] lg:flex-row lg:items-center lg:justify-between',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-3 tabular-nums">
        <span>
          Showing{' '}
          <strong className="font-semibold text-[var(--text-primary)]">
            {formatNumber(startIdx)}
          </strong>
          –
          <strong className="font-semibold text-[var(--text-primary)]">
            {formatNumber(endIdx)}
          </strong>{' '}
          of{' '}
          <strong className="font-semibold text-[var(--text-primary)]">
            {formatNumber(totalItems)}
          </strong>
        </span>

        {onPageSizeChange && (
          <label className="inline-flex items-center gap-2">
            <span className="text-[var(--text-muted)]">Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              aria-label="Rows per page"
              className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2 text-[12.5px] font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={safePage <= 1}
          aria-label="First page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronsLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === safePage ? 'page' : undefined}
            className={cn(
              'inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-[12.5px] font-medium tabular-nums transition',
              p === safePage
                ? 'bg-[var(--text-primary)] font-semibold text-[var(--surface-card)]'
                : 'border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]'
            )}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={safePage >= totalPages}
          aria-label="Last page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronsRight className="h-3.5 w-3.5" />
        </button>

        <form onSubmit={handleJump} className="ml-1 flex items-center gap-1">
          <input
            type="number"
            min={1}
            max={totalPages}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            placeholder={`1–${totalPages}`}
            aria-label="Jump to page number"
            className="h-8 w-[68px] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 text-center text-[12.5px] text-[var(--text-primary)] tabular-nums [appearance:textfield] focus:border-[var(--accent-primary)] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="submit"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
          >
            Go
          </button>
        </form>
      </div>
    </div>
  );
};
