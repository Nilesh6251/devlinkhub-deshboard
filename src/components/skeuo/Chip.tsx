import React from 'react';
import { cn } from '@/lib/utils';

interface ChipProps {
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({ label, tone = 'neutral', icon, className }) => {
  const dotColor =
    tone === 'success'
      ? 'bg-[#1F7A3D]'
      : tone === 'danger'
        ? 'bg-[#B42318]'
        : tone === 'warning'
          ? 'bg-[#A15C00]'
          : 'bg-[#6B6B6B]';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[var(--paper-2)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--ink)] dark:border-white/10',
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dotColor)} />
      {icon}
      <span>{label}</span>
    </span>
  );
};
