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
    emptyMessage = 'Nothing to chart here yet for the selected filters.',
    children,
    className,
  }) => {
    return (
      <MotionCard
        interactive={false}
        className={cn('data-card p-4 sm:p-5', className)}
      >
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">{subtitle}</p>
            )}
          </div>
          {toolbar && <div className="flex shrink-0 flex-wrap items-center gap-1.5">{toolbar}</div>}
        </div>

        {loading ? (
          <Skeleton className={cn('w-full', skeletonClassName)} />
        ) : error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : empty ? (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-2)]/40 px-4 text-center text-[13px] text-[var(--text-muted)]">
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
