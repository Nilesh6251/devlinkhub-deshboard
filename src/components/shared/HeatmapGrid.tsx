import React from 'react';
import { m } from 'framer-motion';
import { MOTION_DURATIONS, MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface HeatmapGridProps {
  rows: { day: string; slots: { hour: string; count: number }[] }[];
}

export const HeatmapGrid: React.FC<HeatmapGridProps> = React.memo(({ rows }) => {
  const { reduced } = useMotionPrefs();
  const max = Math.max(1, ...rows.flatMap((r) => r.slots.map((s) => s.count)));

  const getCellStyle = (count: number) => {
    const ratio = count / max;
    if (ratio > 0.75) return 'bg-[#27272A] text-white dark:bg-white dark:text-[#18181B]';
    if (ratio > 0.5) return 'bg-[#52525B] text-white dark:bg-zinc-400 dark:text-[#18181B]';
    if (ratio > 0.25) return 'bg-[#D4D4D8] text-[#18181B] dark:bg-zinc-600 dark:text-white';
    return 'bg-[#F4F4F5] text-[#71717A] dark:bg-white/5 dark:text-zinc-400';
  };

  const hours = rows[0]?.slots.map((s) => s.hour) ?? [];

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[440px] space-y-2">
        <div className="grid grid-cols-9 gap-1.5 text-center text-[13px] font-semibold text-[var(--text-muted)]">
          <span />
          {hours.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>

        {rows.map((row, rowIdx) => (
          <m.div
            key={row.day}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduced ? 0.1 : MOTION_DURATIONS.fast,
              delay: reduced ? 0 : rowIdx * 0.04,
              ease: MOTION_EASINGS.enter,
            }}
            className="grid grid-cols-9 items-center gap-1.5"
          >
            <span className="text-[13px] font-semibold text-[var(--text-primary)]">{row.day}</span>
            {row.slots.map((slot) => (
              <m.div
                key={slot.hour}
                whileHover={reduced ? undefined : { scale: 1.06 }}
                title={`${row.day} ${slot.hour}: ${slot.count} registrations`}
                className={cn(
                  'flex h-8 items-center justify-center rounded-lg text-[13px] font-semibold tabular-nums',
                  getCellStyle(slot.count)
                )}
              >
                {slot.count}
              </m.div>
            ))}
          </m.div>
        ))}
      </div>
    </div>
  );
});
HeatmapGrid.displayName = 'HeatmapGrid';
