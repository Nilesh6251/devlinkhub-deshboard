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
  title = 'Unable to load this section',
  message = 'A temporary issue interrupted data synchronization. Please retry.',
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
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/5 px-6 py-12 text-center"
    >
      <m.div
        ref={iconRef}
        variants={reduced ? REDUCED_FADE_VARIANTS : popVariants}
        onAnimationComplete={(def) => clearFilterOnComplete(iconRef.current, def)}
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400"
      >
        <AlertTriangle className="h-6 w-6" />
      </m.div>
      <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text-muted)]">{message}</p>
      {onRetry && (
        <GradientButton variant="outline" size="sm" onClick={onRetry} className="mt-4">
          <RotateCcw className="h-4 w-4" />
          Retry
        </GradientButton>
      )}
    </m.div>
  );
};
