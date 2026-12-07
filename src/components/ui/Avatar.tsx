import React from 'react';
import { cn, getInitials } from '@/lib/utils';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const tones = [
  'bg-slate-800 dark:bg-slate-700',
  'bg-indigo-600 dark:bg-indigo-500',
  'bg-cyan-700 dark:bg-cyan-600',
  'bg-slate-700 dark:bg-slate-600',
];

function pickTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return tones[Math.abs(hash) % tones.length];
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'md', className }) => {
  const sizeClasses = {
    xs: 'h-5 w-5 text-[9px]',
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-8 w-8 text-[11px]',
    lg: 'h-10 w-10 text-[13px]',
    xl: 'h-14 w-14 text-base',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(
          'rounded-full object-cover ring-1 ring-[var(--border-subtle)]',
          sizeClasses[size],
          className
        )}
      />
    );
  }

  return (
    <div
      title={name}
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-1 ring-black/10 dark:ring-white/10',
        pickTone(name),
        sizeClasses[size],
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
};
