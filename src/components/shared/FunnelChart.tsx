import React from 'react';
import { m } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';
import type { FunnelStep } from '@/types';
import { formatNumber } from '@/lib/utils';

interface FunnelChartProps {
  steps: FunnelStep[];
}

export const FunnelChart: React.FC<FunnelChartProps> = ({ steps }) => {
  const { reduced } = useMotionPrefs();
  const max = Math.max(1, steps[0]?.count ?? 1);

  return (
    <div className="space-y-3.5">
      {steps.map((step, idx) => {
        const widthPct = Math.max(6, Math.round((step.count / max) * 100));
        return (
          <div key={step.id} className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="font-medium text-[var(--text-primary)]">
                <span className="mr-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                  0{idx + 1}
                </span>
                {step.label}
              </span>
              <div className="flex items-center gap-2.5 tabular-nums">
                {idx > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--text-secondary)]">
                    <ArrowDownRight className="h-3 w-3 text-[var(--text-muted)]" />
                    {step.dropOffPercent}% drop
                  </span>
                )}
                <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                  {formatNumber(step.count)}
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
              <m.div
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: widthPct / 100 }}
                transition={{
                  duration: reduced ? 0.1 : MOTION_DURATIONS.slow,
                  delay: reduced ? 0 : idx * 0.05,
                  ease: MOTION_EASINGS.enter,
                }}
                style={{ originX: 0 }}
                className="h-full w-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 dark:from-indigo-400 dark:to-cyan-400"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
