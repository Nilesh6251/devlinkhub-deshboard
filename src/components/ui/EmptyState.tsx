import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { FolderSearch } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  REDUCED_FADE_VARIANTS,
  clearFilterOnComplete,
  scaleIn,
  useMotionPrefs,
  zoomPop,
} from '@/lib/motion';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Records Found',
  description = 'Try adjusting your search query or filters, or add a new record to get started.',
  action,
  icon,
  className,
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
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] px-6 py-14 text-center',
        className
      )}
    >
      <m.div
        ref={iconRef}
        variants={reduced ? REDUCED_FADE_VARIANTS : zoomPop}
        onAnimationComplete={(def) => clearFilterOnComplete(iconRef.current, def)}
        className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[#F4F4F5] text-[#0A0A0A] dark:bg-white/10 dark:text-white"
      >
        {icon || <FolderSearch className="h-8 w-8" />}
      </m.div>
      <h3 className="font-heading text-lg font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-[15px] text-[var(--text-muted)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </m.div>
  );
};
