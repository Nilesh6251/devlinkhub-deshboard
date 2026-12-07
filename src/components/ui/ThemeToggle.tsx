import React from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';
import { cn } from '@/lib/utils';

export const ThemeToggle: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className,
}) => {
  const { theme, cycleTheme } = useAppStore();
  const { reduced } = useMotionPrefs();

  const label =
    theme === 'light'
      ? 'Theme: Light (switch to Dark)'
      : theme === 'dark'
        ? 'Theme: Dark (switch to System)'
        : 'Theme: System (switch to Light)';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[12.5px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-hover)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
        compact ? 'w-8 px-0' : 'min-w-[36px] px-2.5',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={theme}
          initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: -25, scale: 0.85 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, rotate: 25, scale: 0.85 }}
          transition={{ duration: reduced ? 0.1 : 0.14, ease: MOTION_EASINGS.enter }}
          className="inline-flex items-center justify-center"
        >
          {theme === 'light' && <Sun className="h-3.5 w-3.5" />}
          {theme === 'dark' && <Moon className="h-3.5 w-3.5" />}
          {theme === 'system' && <Monitor className="h-3.5 w-3.5" />}
        </m.span>
      </AnimatePresence>
      {!compact && <span className="hidden capitalize sm:inline">{theme}</span>}
    </button>
  );
};
