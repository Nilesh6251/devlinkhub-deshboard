import React, { useState } from 'react';
import { m } from 'framer-motion';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { KpiSparkline } from '@/components/shared/KpiSparkline';
import { MotionCard, MotionNumber } from '@/components/motion';
import { MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  precision?: number;
  icon: React.ReactNode;
  deltaPercent?: number;
  deltaLabel?: string;
  sparkline?: number[];
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = React.memo(
  ({
    title,
    value,
    suffix = '',
    precision = 0,
    icon,
    deltaPercent = 12,
    deltaLabel = 'vs yesterday',
    sparkline = [18, 22, 19, 25, 28, 24, 31, 35, 33, 39, 44, 41, 48, 52],
    className,
  }) => {
    const { reduced } = useMotionPrefs();
    const [deltaReady, setDeltaReady] = useState(reduced);
    const positive = deltaPercent >= 0;

    return (
      <MotionCard className={cn('saas-card p-3.5', className)}>
        <div className="flex items-start justify-between gap-2">
          <div className="coin flex h-8 w-8 items-center justify-center rounded-full text-[#0A0A0A]">
            {icon}
          </div>
          <KpiSparkline data={sparkline} stroke="#0A0A0A" />
        </div>

        <div className="mt-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            {title}
          </p>
          <p className="mt-1 font-serif text-[26px] font-extrabold leading-none tracking-tight text-[var(--ink)] tabular-nums sm:text-[28px]">
            <MotionNumber
              value={value}
              precision={precision}
              suffix={suffix}
              duration={900}
              onComplete={() => setDeltaReady(true)}
            />
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <m.span
              initial={reduced ? false : { opacity: 0, scale: 0.9 }}
              animate={
                deltaReady || reduced
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.9 }
              }
              transition={{ duration: reduced ? 0.1 : 0.22, ease: MOTION_EASINGS.enter }}
              className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[var(--paper-2)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--ink)] dark:border-white/10"
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  positive ? 'bg-[#1F7A3D]' : 'bg-[#B42318]'
                )}
              />
              {positive ? (
                <TrendingUp className="h-3.5 w-3.5 text-[#1F7A3D]" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-[#B42318]" />
              )}
              {positive ? `+${deltaPercent}%` : `${deltaPercent}%`}
            </m.span>
            <span className="text-[12px] font-medium text-[var(--ink-3)]">{deltaLabel}</span>
          </div>
        </div>
      </MotionCard>
    );
  }
);
StatCard.displayName = 'StatCard';
