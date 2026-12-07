import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { GradientButton } from '@/components/ui/GradientButton';
import {
  REDUCED_FADE_VARIANTS,
  clearFilterOnComplete,
  popVariants,
  scaleIn,
  useMotionPrefs,
} from '@/lib/motion';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Could not load this section',
  message = 'We ran into a temporary issue syncing your workspace data. Please try again.',
  onRetry,
}) => {
  const { reduced } = useMotionPrefs();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const iconRef = useRef<HTMLDivElement | null>(null);

  return (
    <m.div
      ref={rootRef}
      variants={reduced ? REDUCED_FADE_VARIANTS : scaleIn}
      initial="initial"
      animate="animate"
      onAnimationComplete={(def) => clearFilterOnComplete(rootRef.current, def)}
      className="flex flex-col items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/[0.04] px-6 py-10 text-center"
    >
      <m.div
        ref={iconRef}
        variants={reduced ? REDUCED_FADE_VARIANTS : popVariants}
        onAnimationComplete={(def) => clearFilterOnComplete(iconRef.current, def)}
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400"
      >
        <AlertTriangle className="h-5 w-5" />
      </m.div>
      <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-md text-[13px] text-[var(--text-muted)]">{message}</p>
      {onRetry && (
        <GradientButton variant="outline" size="sm" onClick={onRetry} className="mt-4">
          <RotateCcw className="h-3.5 w-3.5" />
          Try again
        </GradientButton>
      )}
    </m.div>
  );
};
