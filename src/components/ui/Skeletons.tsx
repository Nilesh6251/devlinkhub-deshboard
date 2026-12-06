import React from 'react';
import { cn } from '@/lib/utils';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'skeleton-shimmer rounded-xl bg-slate-200/80 dark:bg-white/10',
      className
    )}
  />
);

export const CardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-[#0E1433]">
    <div className="flex items-center justify-between">
      <Skeleton className="h-10 w-10 rounded-xl" />
      <Skeleton className="h-5 w-16 rounded-full" />
    </div>
    <Skeleton className="mt-4 h-8 w-28" />
    <Skeleton className="mt-2 h-4 w-40" />
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-white p-4 dark:border-white/10 dark:bg-[#0E1433]">
    <Skeleton className="h-10 w-full" />
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} className="h-12 w-full" />
    ))}
  </div>
);
