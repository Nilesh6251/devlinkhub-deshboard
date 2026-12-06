import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { AnimatePresence } from 'framer-motion';
import { MotionPopover } from '@/components/motion';
import { cn } from '@/lib/utils';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
  className?: string;
}

const presets = [
  { label: 'Hackathon Window (15 Oct – 20 Nov)', start: '2026-10-15', end: '2026-11-20' },
  { label: 'Last 14 Days', start: '2026-11-06', end: '2026-11-20' },
  { label: 'Last 7 Days', start: '2026-11-13', end: '2026-11-20' },
];

function formatDisplay(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onChange,
  className,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex h-10 items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-zinc-800',
            className
          )}
        >
          <Calendar className="h-4 w-4 text-zinc-800" />
          <span className="tabular-nums">
            {formatDisplay(startDate)} – {formatDisplay(endDate)}
          </span>
        </button>
      </Popover.Trigger>
      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content align="end" sideOffset={6} asChild>
              <MotionPopover className="z-50 w-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-2xl">
                <p className="mb-3 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Select Date Range
                </p>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-[var(--text-muted)]">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => onChange(e.target.value, endDate)}
                      className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-[var(--text-muted)]">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => onChange(startDate, e.target.value)}
                      className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>
                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                  <p className="mb-1.5 text-[13px] font-semibold text-[var(--text-muted)]">
                    Quick Presets
                  </p>
                  <div className="flex flex-col gap-1">
                    {presets.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          onChange(p.start, p.end);
                          setOpen(false);
                        }}
                        className="rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[var(--text-primary)] transition hover:bg-zinc-800/10 hover:text-zinc-950"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </MotionPopover>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
};
