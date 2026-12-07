import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { REDUCED_FADE_VARIANTS, clearFilterOnComplete, tabSlideZoom, useMotionPrefs } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface MotionTabItem<T extends string> {
  value: T;
  label: React.ReactNode;
}

interface MotionTabsProps<T extends string> {
  items: MotionTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  className?: string;
  children?: React.ReactNode;
}

export function MotionTabs<T extends string>({
  items,
  value,
  onChange,
  layoutId = 'motion-tab-pill',
  className,
  children,
}: MotionTabsProps<T>) {
  const { reduced } = useMotionPrefs();
  const prevIdxRef = useRef(items.findIndex((i) => i.value === value));
  const panelRef = useRef<HTMLDivElement | null>(null);
  const currentIdx = items.findIndex((i) => i.value === value);
  const direction = currentIdx >= prevIdxRef.current ? 1 : -1;

  const handleSelect = (next: T) => {
    prevIdxRef.current = currentIdx;
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        className={cn(
          'inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] p-1',
          className
        )}
      >
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelect(item.value)}
              className={cn(
                'relative inline-flex min-h-[34px] items-center rounded-lg px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
                active
                  ? 'font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              )}
            >
              {active && (
                <m.span
                  layoutId={layoutId}
                  transition={
                    reduced
                      ? { duration: 0.1 }
                      : { type: 'spring', stiffness: 420, damping: 36 }
                  }
                  className="absolute inset-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {children && (
        <div className="overflow-x-clip">
          <m.div
            key={value}
            ref={panelRef}
            custom={direction}
            variants={reduced ? REDUCED_FADE_VARIANTS : tabSlideZoom}
            initial="initial"
            animate="animate"
            onAnimationComplete={(def) => clearFilterOnComplete(panelRef.current, def)}
            style={reduced ? undefined : { willChange: 'transform, opacity, filter' }}
          >
            {children}
          </m.div>
        </div>
      )}
    </div>
  );
}
