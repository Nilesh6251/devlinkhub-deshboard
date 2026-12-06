import React from 'react';
import { cn } from '@/lib/utils';

interface CoinButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg';
}

export const CoinButton = React.forwardRef<HTMLButtonElement, CoinButtonProps>(
  ({ className, size = 'md', children, ...props }, ref) => {
    const sizes = {
      sm: 'h-8 w-8',
      md: 'h-10 w-10',
      lg: 'h-12 w-12',
    };
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'coin inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] disabled:pointer-events-none disabled:opacity-50',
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
