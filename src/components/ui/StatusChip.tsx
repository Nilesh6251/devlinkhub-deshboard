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
  success: 'bg-[#1F7A3D]',
  warning: 'bg-[#A15C00]',
  danger: 'bg-[#B42318]',
  info: 'bg-[#3A3A3A] dark:bg-zinc-400',
  neutral: 'bg-[#6B6B6B]',
  live: 'bg-[#1F7A3D] animate-pulse',
  brand: 'bg-[#0A0A0A] dark:bg-white',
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
        'inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[var(--paper-2)] px-2 py-0.5 text-[11px] font-semibold leading-none text-[var(--ink)] dark:border-white/10',
        className
      )}
    >
      {(dot || tone === 'live' || tone === 'success' || tone === 'warning' || tone === 'danger') && (
        <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[tone])} />
      )}
      {label}
    </span>
  );
};
