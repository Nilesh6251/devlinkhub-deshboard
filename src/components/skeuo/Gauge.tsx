import React from 'react';
import { cn } from '@/lib/utils';

interface GaugeProps {
  value: number; // 0 to 100
  label?: string;
  className?: string;
}

/**
 * Monochrome analog semicircular gauge with ticks and crisp SVG needle.
 */
export const Gauge: React.FC<GaugeProps> = ({ value, label = 'Health', className }) => {
  const clamped = Math.max(0, Math.min(100, value));
  const angleDeg = -90 + (clamped / 100) * 180;
  const r = 64;
  const cx = 80;
  const cy = 78;
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const nx = cx + (r - 12) * Math.cos(rad);
  const ny = cy + (r - 12) * Math.sin(rad);

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <svg viewBox="0 0 160 96" className="h-24 w-36 overflow-visible">
        <path
          d="M 16 78 A 64 64 0 0 1 144 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="text-black/10 dark:text-white/10"
        />
        <path
          d="M 16 78 A 64 64 0 0 1 144 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="201"
          strokeDashoffset={201 - (clamped / 100) * 201}
          className="text-[var(--ink)] transition-all duration-700"
        />
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-[var(--ink)] transition-all duration-700"
        />
        <circle cx={cx} cy={cy} r="5" className="fill-[var(--ink)]" />
      </svg>
      <div className="-mt-2 text-center">
        <span className="font-serif text-2xl font-extrabold tabular-nums text-[var(--ink)]">
          {clamped}
        </span>
        <span className="ml-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-3)]">
          / 100 {label}
        </span>
      </div>
    </div>
  );
};
