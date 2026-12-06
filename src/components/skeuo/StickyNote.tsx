import React from 'react';
import { cn } from '@/lib/utils';

interface StickyNoteProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const StickyNote: React.FC<StickyNoteProps> = ({ title, children, className }) => (
  <div className={cn('skeuo-sticky relative p-4', className)}>
    <div
      aria-hidden="true"
      className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-black/10 dark:bg-white/15"
    />
    {title && (
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
        {title}
      </p>
    )}
    <div className="font-hand text-[18px] leading-snug text-[var(--ink)]">{children}</div>
  </div>
);
