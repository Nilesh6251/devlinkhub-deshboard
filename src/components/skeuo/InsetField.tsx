import React from 'react';
import { cn } from '@/lib/utils';

interface InsetFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  wrapperClassName?: string;
}

export const InsetField = React.forwardRef<HTMLInputElement, InsetFieldProps>(
  ({ leftIcon, rightSlot, className, wrapperClassName, ...props }, ref) => (
    <div className={cn('inset relative flex h-11 items-center px-3.5', wrapperClassName)}>
      {leftIcon && <span className="mr-2.5 shrink-0 text-[var(--ink-3)]">{leftIcon}</span>}
      <input
        ref={ref}
        className={cn(
          'h-full w-full bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none',
          className
        )}
        {...props}
      />
      {rightSlot && <span className="ml-2 shrink-0">{rightSlot}</span>}
    </div>
  )
);
InsetField.displayName = 'InsetField';
