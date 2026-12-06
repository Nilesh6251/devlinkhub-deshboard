import React from 'react';
import { Avatar } from '@/components/ui/Avatar';

interface AvatarStackProps {
  names: string[];
  max?: number;
}

export const AvatarStack: React.FC<AvatarStackProps> = ({ names, max = 4 }) => {
  const visible = names.slice(0, max);
  const overflow = Math.max(0, names.length - max);

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((name, idx) => (
        <Avatar
          key={`${name}-${idx}`}
          name={name}
          size="sm"
          className="ring-2 ring-[var(--surface-card)]"
        />
      ))}
      {overflow > 0 && (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F5] text-[13px] font-bold text-[#0A0A0A] ring-2 ring-[var(--surface-card)] dark:bg-white/15 dark:text-white">
          +{overflow}
        </span>
      )}
    </div>
  );
};
