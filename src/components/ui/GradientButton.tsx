import React from 'react';
import { m, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useMotionPrefs } from '@/lib/motion';

interface GradientButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children?: React.ReactNode;
}

export const GradientButton = React.forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    const { reduced } = useMotionPrefs();

    const sizeClasses = {
      sm: 'min-h-[32px] px-2.5 text-[12px] rounded-[9px] gap-1.5',
      md: 'min-h-[36px] px-3.5 text-[13px] rounded-[10px] gap-1.5',
      lg: 'min-h-[40px] px-4 text-[14px] rounded-[11px] gap-2',
    };

    const variantClasses = {
      primary:
        'btn-primary group relative overflow-hidden',
      outline:
        'raised text-[var(--ink)] hover:brightness-[0.98]',
      ghost:
        'bg-transparent text-[var(--ink-2)] hover:bg-black/5 hover:text-[var(--ink)] dark:hover:bg-white/10',
      danger: 'bg-[#B42318] text-white hover:bg-[#991B1B] shadow-sm',
    };

    const isDisabled = Boolean(disabled || loading);

    return (
      <m.button
        ref={ref}
        disabled={isDisabled}
        whileHover={!reduced && !isDisabled ? { y: -1 } : undefined}
        whileTap={!reduced && !isDisabled ? { scale: 0.98 } : undefined}
        transition={{ duration: 0.12 }}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2 dark:focus-visible:ring-white disabled:pointer-events-none disabled:opacity-50 select-none',
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {variant === 'primary' && !reduced && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-500 group-hover:translate-x-full dark:via-black/10"
          />
        )}
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </m.button>
    );
  }
);
GradientButton.displayName = 'GradientButton';
