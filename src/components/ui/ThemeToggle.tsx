import React from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';
import { cn } from '@/lib/utils';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className }) => {
  const { theme, cycleTheme } = useAppStore();
  const { reduced } = useMotionPrefs();

  const label =
    theme === 'light'
      ? 'Theme: Light (click for Dark)'
      : theme === 'dark'
        ? 'Theme: Dark (click for System)'
        : 'Theme: System (click for Light)';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-10 min-w-[40px] items-center justify-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={theme}
          initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: -30, scale: 0.8 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, rotate: 30, scale: 0.8 }}
          transition={{ duration: reduced ? 0.1 : 0.16, ease: MOTION_EASINGS.enter }}
          className="inline-flex items-center justify-center"
        >
          {theme === 'light' && <Sun className="h-4 w-4 text-[#0A0A0A]" />}
          {theme === 'dark' && <Moon className="h-4 w-4 text-white" />}
          {theme === 'system' && <Monitor className="h-4 w-4 text-[#52525B]" />}
        </m.span>
      </AnimatePresence>
      <span className="hidden capitalize sm:inline">{theme}</span>
    </button>
  );
};
