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

/**
 * Shared segmented tab strip with a gliding layoutId indicator pill
 * and horizontal direction-aware tab panel transitions.
 */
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
          'inset inline-flex flex-wrap items-center gap-1 rounded-[16px] p-1',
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
                'relative min-h-[38px] rounded-[12px] px-4 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]',
                active
                  ? 'text-[var(--ink)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              )}
            >
              {active && (
                <m.span
                  layoutId={layoutId}
                  transition={
                    reduced
                      ? { duration: 0.1 }
                      : { type: 'spring', stiffness: 380, damping: 34 }
                  }
                  className="raised absolute inset-0 rounded-[12px]"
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
