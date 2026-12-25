import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { KpiSparkline } from '@/components/shared/KpiSparkline';
import { MotionCard, MotionNumber } from '@/components/motion';

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  precision?: number;
  icon: React.ReactNode;
  deltaPercent?: number;
  deltaLabel?: string;
  contextText?: string;
  sparkline?: number[];
  className?: string;
}

export function StatsGrid({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`kpi-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ${className}`}>{children}</div>;
}

export const StatCard: React.FC<StatCardProps> = React.memo(
  ({
    title,
    value,
    suffix = '',
    precision = 0,
    icon,
    deltaPercent,
    deltaLabel,
    contextText,
    sparkline,
    className,
  }) => {
    const hasDelta = typeof deltaPercent === 'number' && !Number.isNaN(deltaPercent);
    const positive = (deltaPercent ?? 0) >= 0;

    return (
      <MotionCard className={cn('saas-card kpi-card flex min-h-[130px] flex-col p-4 sm:p-5', className)}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)]">
              {icon}
            </div>
            <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">{title}</p>
          </div>
          {sparkline && sparkline.length > 1 && (
            <KpiSparkline data={sparkline} stroke="var(--accent-primary)" />
          )}
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <p className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-[var(--text-primary)] tabular-nums sm:text-[30px]">
            <MotionNumber value={value} precision={precision} suffix={suffix} duration={700} />
          </p>

          {hasDelta && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium tabular-nums',
                positive
                  ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                  : 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
              )}
            >
              {positive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {positive ? `+${deltaPercent}%` : `${deltaPercent}%`}
            </span>
          )}
        </div>

        {(contextText || deltaLabel) && (
          <p className="mt-2 text-[12px] text-[var(--text-muted)]">
            {contextText ?? deltaLabel}
          </p>
        )}
      </MotionCard>
    );
  }
);
StatCard.displayName = 'StatCard';
