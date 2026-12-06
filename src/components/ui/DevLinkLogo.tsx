import React from 'react';
import { cn } from '@/lib/utils';

interface DevLinkLogoProps {
  variant?: 'horizontal' | 'icon';
  surface?: 'pill' | 'dark' | 'light-wordmark';
  sizeClass?: string;
  className?: string;
}

/**
 * Renders the DevLinkHub brand mark cleanly on light or dark surfaces.
 * Uses transparent /logo-dark.png on white surfaces and /logo-on-dark.png on dark surfaces.
 */
export const DevLinkLogo: React.FC<DevLinkLogoProps> = ({
  variant = 'horizontal',
  surface = 'light-wordmark',
  sizeClass = 'h-9',
  className,
}) => {
  if (variant === 'icon') {
    return (
      <div
        className={cn(
          'inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-black/10 shadow-sm',
          className
        )}
      >
        <img
          src="/devlink-logo.jpg"
          alt="DevLinkHub"
          className="h-full w-full scale-110 object-cover contrast-110"
        />
      </div>
    );
  }

  if (surface === 'dark') {
    return (
      <div className={cn('inline-flex items-center select-none', className)}>
        <img
          src="/logo-on-dark.png"
          alt="DevLinkHub — Build · Connect · Grow"
          className={cn(sizeClass, 'w-auto object-contain')}
        />
      </div>
    );
  }

  return (
    <div className={cn('inline-flex items-center select-none', className)}>
      <img
        src="/logo-dark.png"
        alt="DevLinkHub — Build · Connect · Grow"
        className={cn('block w-auto object-contain dark:hidden', sizeClass)}
      />
      <img
        src="/logo-on-dark.png"
        alt="DevLinkHub — Build · Connect · Grow"
        className={cn('hidden w-auto object-contain dark:block', sizeClass)}
      />
    </div>
  );
};
