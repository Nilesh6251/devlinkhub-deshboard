import React from 'react';
import { cn } from '@/lib/utils';
import { StatusChip } from '@/components/ui/StatusChip';

interface ChipProps {
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({ label, tone = 'neutral', icon, className }) => {
  if (icon) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--text-primary)]',
          className
        )}
      >
        {icon}
        <span>{label}</span>
      </span>
    );
  }
  return <StatusChip label={label} tone={tone} className={className} />;
};
