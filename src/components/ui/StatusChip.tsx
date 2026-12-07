import React from 'react';
import { cn } from '@/lib/utils';

type ChipTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'live'
  | 'brand';

interface StatusChipProps {
  label: string;
  tone?: ChipTone;
  dot?: boolean;
  className?: string;
}

const dotColors: Record<ChipTone, string> = {
  success: 'bg-emerald-600 dark:bg-emerald-400',
  warning: 'bg-amber-600 dark:bg-amber-400',
  danger: 'bg-rose-600 dark:bg-rose-400',
  info: 'bg-sky-600 dark:bg-cyan-400',
  neutral: 'bg-slate-400 dark:bg-slate-500',
  live: 'bg-emerald-500 animate-pulse',
  brand: 'bg-indigo-600 dark:bg-indigo-400',
};

const toneStyles: Record<ChipTone, string> = {
  success:
    'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300',
  warning:
    'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300',
  danger:
    'border-rose-500/25 bg-rose-500/10 text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300',
  info: 'border-sky-500/25 bg-sky-500/10 text-sky-800 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300',
  live: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300',
  brand:
    'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-400/15 dark:text-indigo-300',
  neutral:
    'border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)]',
};

export const StatusChip: React.FC<StatusChipProps> = ({
  label,
  tone = 'neutral',
  dot = true,
  className,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium leading-4 whitespace-nowrap',
        toneStyles[tone],
        className
      )}
    >
      {(dot || tone === 'live' || tone === 'success' || tone === 'warning' || tone === 'danger') && (
        <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotColors[tone])} />
      )}
      {label}
    </span>
  );
};
