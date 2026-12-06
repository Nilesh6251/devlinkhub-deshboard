import React from 'react';
import { cn, getInitials } from '@/lib/utils';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const tones = [
  'bg-[#3F3F46]',
  'bg-[#52525B]',
  'bg-[#27272A]',
  'bg-[#71717A]',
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
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-10 w-10 text-sm',
    xl: 'h-14 w-14 text-base',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn('rounded-full object-cover ring-1 ring-black/10', sizeClasses[size], className)}
      />
    );
  }

  return (
    <div
      title={name}
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-heading font-bold text-white shadow-sm ring-1 ring-black/10 dark:ring-white/15',
        pickTone(name),
        sizeClasses[size],
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
};
