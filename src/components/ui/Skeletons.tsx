import React from 'react';
import { cn } from '@/lib/utils';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('skeleton-shimmer rounded-lg', className)} />
);

export const CardSkeleton: React.FC = () => (
  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-3.5 w-24" />
      </div>
      <Skeleton className="h-5 w-14 rounded-full" />
    </div>
    <Skeleton className="mt-4 h-7 w-24" />
    <Skeleton className="mt-2.5 h-3 w-36" />
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
    <Skeleton className="h-9 w-full" />
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} className="h-11 w-full" />
    ))}
  </div>
);
