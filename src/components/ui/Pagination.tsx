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
        'flex flex-col gap-3 border-t border-[var(--border-subtle)] px-4 py-3.5 text-[13px] text-[var(--text-secondary)] lg:flex-row lg:items-center lg:justify-between',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-3 tabular-nums">
        <span>
          Showing{' '}
          <strong className="text-[var(--text-primary)]">{formatNumber(startIdx)}</strong>–
          <strong className="text-[var(--text-primary)]">{formatNumber(endIdx)}</strong> of{' '}
          <strong className="text-[var(--text-primary)]">{formatNumber(totalItems)}</strong>
        </span>

        {onPageSizeChange && (
          <label className="inline-flex items-center gap-2">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              aria-label="Rows per page"
              className="h-10 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-[13px] font-semibold text-[var(--text-primary)] focus:border-[#0A0A0A] focus:outline-none"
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

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={safePage <= 1}
          aria-label="First page"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:bg-[#F4F4F5] disabled:opacity-40"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:bg-[#F4F4F5] disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === safePage ? 'page' : undefined}
            className={cn(
              'inline-flex h-10 min-w-[40px] items-center justify-center rounded-[10px] px-2.5 text-[13px] font-bold tabular-nums transition',
              p === safePage
                ? 'bg-[#27272A] text-white dark:bg-white dark:text-[#18181B]'
                : 'border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[#F4F4F5]'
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:bg-[#F4F4F5] disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={safePage >= totalPages}
          aria-label="Last page"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:bg-[#F4F4F5] disabled:opacity-40"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>

        <form onSubmit={handleJump} className="ml-1 flex items-center gap-1.5">
          <input
            type="number"
            min={1}
            max={totalPages}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            placeholder={`1-${totalPages}`}
            aria-label="Jump to page number"
            className="h-10 w-20 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-[13px] text-[var(--text-primary)] tabular-nums focus:border-[#0A0A0A] focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-[13px] font-semibold text-[var(--text-primary)] transition hover:bg-[#E4E4E7]"
          >
            Go
          </button>
        </form>
      </div>
    </div>
  );
};
