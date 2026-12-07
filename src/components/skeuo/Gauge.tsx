import React from 'react';
import { cn } from '@/lib/utils';

interface GaugeProps {
  value: number;
  label?: string;
  className?: string;
}

/**
 * Clean precision semicircular arc meter with indigo-cyan stroke.
 */
export const Gauge: React.FC<GaugeProps> = ({ value, label = 'Readiness', className }) => {
  const clamped = Math.max(0, Math.min(100, value));
  const arcLen = 201;
  const dashOffset = arcLen - (clamped / 100) * arcLen;

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <svg viewBox="0 0 160 92" className="h-24 w-40 overflow-visible">
        <defs>
          <linearGradient id="dlhGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#0891B2" />
          </linearGradient>
        </defs>
        <path
          d="M 16 78 A 64 64 0 0 1 144 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="text-[var(--surface-2)]"
        />
        <path
          d="M 16 78 A 64 64 0 0 1 144 78"
          fill="none"
          stroke="url(#dlhGaugeGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="-mt-7 text-center">
        <p className="text-[26px] font-semibold leading-none tracking-tight tabular-nums text-[var(--text-primary)]">
          {clamped}%
        </p>
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
          {label}
        </p>
      </div>
    </div>
  );
};
