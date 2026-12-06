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
    <div className="space-y-3">
      {steps.map((step, idx) => {
        const widthPct = Math.max(8, Math.round((step.count / max) * 100));
        return (
          <div key={step.id} className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-[var(--text-primary)]">
                {idx + 1}. {step.label}
              </span>
              <div className="flex items-center gap-3 tabular-nums">
                {idx > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[#F4F4F5] px-2.5 py-0.5 text-[13px] font-semibold text-[#3F3F46] dark:bg-white/10 dark:text-zinc-300">
                    <ArrowDownRight className="h-3.5 w-3.5" />
                    {step.dropOffPercent}% drop
                  </span>
                )}
                <span className="font-heading text-base font-extrabold text-[var(--text-primary)]">
                  {formatNumber(step.count)}
                </span>
              </div>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#F4F4F5] dark:bg-white/10">
              <m.div
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: widthPct / 100 }}
                transition={{
                  duration: reduced ? 0.1 : MOTION_DURATIONS.slow,
                  delay: reduced ? 0 : idx * 0.06,
                  ease: MOTION_EASINGS.enter,
                }}
                style={{ originX: 0 }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[#3F3F46] to-[#A1A1AA] dark:from-white dark:to-zinc-400"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
