import React from 'react';
import { cn } from '@/lib/utils';

export const GlossyButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'btn-primary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] disabled:pointer-events-none disabled:opacity-50',
      className
    )}
    {...props}
  >
    {children}
  </button>
));
GlossyButton.displayName = 'GlossyButton';
