import React from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from './Skeletons';
import { ErrorState } from '@/components/shared/ErrorState';
import { MotionCard } from '@/components/motion';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  toolbar?: React.ReactNode;
  loading?: boolean;
  skeletonClassName?: string;
  error?: string | null;
  onRetry?: () => void;
  empty?: boolean;
  emptyMessage?: string;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = React.memo(
  ({
    title,
    subtitle,
    toolbar,
    loading,
    skeletonClassName = 'h-64',
    error,
    onRetry,
    empty,
    emptyMessage = 'No records match the current filters.',
    children,
    className,
  }) => {
    return (
      <MotionCard
        interactive={false}
        className={cn(
          'data-card p-4 shadow-card-light dark:shadow-card-dark',
          className
        )}
      >
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-[14.5px] font-bold text-[var(--text-primary)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">{subtitle}</p>
            )}
          </div>
          {toolbar && <div className="flex flex-wrap items-center gap-1.5">{toolbar}</div>}
        </div>

        {loading ? (
          <Skeleton className={cn('w-full', skeletonClassName)} />
        ) : error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : empty ? (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] text-sm text-[var(--text-muted)]">
            {emptyMessage}
          </div>
        ) : (
          children
        )}
      </MotionCard>
    );
  }
);
ChartCard.displayName = 'ChartCard';
