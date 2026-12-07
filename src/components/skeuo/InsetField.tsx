import React from 'react';
import { cn } from '@/lib/utils';

interface InsetFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  wrapperClassName?: string;
}

export const InsetField = React.forwardRef<HTMLInputElement, InsetFieldProps>(
  ({ leftIcon, rightSlot, className, wrapperClassName, ...props }, ref) => (
    <div
      className={cn(
        'relative flex h-10 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 transition-colors focus-within:border-[var(--accent-primary)] focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/15',
        wrapperClassName
      )}
    >
      {leftIcon && <span className="mr-2 shrink-0 text-[var(--text-muted)]">{leftIcon}</span>}
      <input
        ref={ref}
        className={cn(
          'h-full w-full bg-transparent text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none',
          className
        )}
        {...props}
      />
      {rightSlot && <span className="ml-2 shrink-0">{rightSlot}</span>}
    </div>
  )
);
InsetField.displayName = 'InsetField';
