import React from 'react';
import { cn } from '@/lib/utils';

interface CoinButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg';
}

export const CoinButton = React.forwardRef<HTMLButtonElement, CoinButtonProps>(
  ({ className, size = 'md', children, ...props }, ref) => {
    const sizes = {
      sm: 'h-8 w-8',
      md: 'h-9 w-9',
      lg: 'h-11 w-11',
    };
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] shadow-sm transition hover:border-[var(--border-hover)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:pointer-events-none disabled:opacity-50',
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
CoinButton.displayName = 'CoinButton';
