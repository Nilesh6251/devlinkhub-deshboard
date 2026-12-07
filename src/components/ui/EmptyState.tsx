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
  title = 'Nothing here yet',
  description = 'New records will appear here once they are added, or try loosening your search filters.',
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
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] px-6 py-12 text-center',
        className
      )}
    >
      <m.div
        ref={iconRef}
        variants={reduced ? REDUCED_FADE_VARIANTS : zoomPop}
        onAnimationComplete={(def) => clearFilterOnComplete(iconRef.current, def)}
        className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)]"
      >
        {icon || <FolderSearch className="h-5 w-5" />}
      </m.div>
      <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-[var(--text-muted)]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </m.div>
  );
};
