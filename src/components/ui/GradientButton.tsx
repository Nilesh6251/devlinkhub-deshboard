import React from 'react';
import { m, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useMotionPrefs } from '@/lib/motion';

interface GradientButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children?: React.ReactNode;
}

export const GradientButton = React.forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    const { reduced } = useMotionPrefs();

    const sizeClasses = {
      sm: 'h-8 px-3 text-[12.5px] rounded-lg gap-1.5',
      md: 'h-9 px-3.5 text-[13px] rounded-lg gap-1.5',
      lg: 'h-10 px-4 text-[13.5px] rounded-xl gap-2',
    };

    const variantClasses = {
      primary: 'btn-primary',
      secondary:
        'bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-indigo-500/20 hover:bg-indigo-500/15',
      outline:
        'border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]',
      ghost:
        'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]',
      danger:
        'bg-[#DC2626] text-white border border-[#DC2626] shadow-sm hover:bg-[#B91C1C]',
    };

    const isDisabled = Boolean(disabled || loading);

    return (
      <m.button
        ref={ref}
        disabled={isDisabled}
        whileTap={!reduced && !isDisabled ? { scale: 0.985 } : undefined}
        transition={{ duration: 0.1 }}
        className={cn(
          'inline-flex shrink-0 items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] disabled:pointer-events-none disabled:opacity-50 select-none',
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {loading && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </m.button>
    );
  }
);
GradientButton.displayName = 'GradientButton';
