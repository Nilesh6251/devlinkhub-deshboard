import React from 'react';
import { cn } from '@/lib/utils';

export const GlossyButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'btn-primary inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg px-4 text-[13.5px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:pointer-events-none disabled:opacity-50',
      className
    )}
    {...props}
  >
    {children}
  </button>
));
GlossyButton.displayName = 'GlossyButton';
