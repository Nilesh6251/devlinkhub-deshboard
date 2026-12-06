import React from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { MotionTooltip } from '@/components/motion';
import { cn } from '@/lib/utils';

interface TooltipTextProps {
  text: string;
  className?: string;
}

export const TooltipText: React.FC<TooltipTextProps> = ({ text, className }) => {
  return (
    <Tooltip.Provider delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span className={cn('block truncate', className)}>{text}</span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content sideOffset={6} asChild>
            <MotionTooltip className="z-50 max-w-xs rounded-xl border border-white/10 bg-[#070B1F] px-3 py-1.5 text-[13px] font-medium text-white shadow-xl">
              {text}
              <Tooltip.Arrow className="fill-[#070B1F]" />
            </MotionTooltip>
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
};
