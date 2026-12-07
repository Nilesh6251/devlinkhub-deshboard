import React from 'react';
import { cn } from '@/lib/utils';

interface StickyNoteProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const StickyNote: React.FC<StickyNoteProps> = ({ title, children, className }) => (
  <div className={cn('saas-card flex flex-col justify-between p-5', className)}>
    {title && (
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
          {title}
        </p>
        <span className="h-2 w-2 rounded-full bg-amber-500" />
      </div>
    )}
    <div className="flex-1 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
      {children}
    </div>
  </div>
);
