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
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-2)] text-[11px] font-semibold text-[var(--text-secondary)] ring-2 ring-[var(--surface-card)]">
          +{overflow}
        </span>
      )}
    </div>
  );
};
