import React from 'react';
import { cn } from '@/lib/utils';
import { MotionItem, MotionTitle } from '@/components/motion';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  nextStep?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  secondaryActions?: React.ReactNode;
  tabs?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  badge,
  action,
  secondaryActions,
  tabs,
  className,
}) => {
  return (
    <div className={cn('mb-5 space-y-3', className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <MotionTitle
              tabIndex={-1}
              className="text-[22px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)] outline-none sm:text-[24px]"
            >
              {title}
            </MotionTitle>
            {badge}
          </div>
          {subtitle && (
            <MotionItem>
              <p className="max-w-2xl text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {subtitle}
              </p>
            </MotionItem>
          )}
        </div>
        {(secondaryActions || action) && (
          <MotionItem className="flex shrink-0 flex-wrap items-center gap-2">
            {secondaryActions}
            {action}
          </MotionItem>
        )}
      </div>
      {tabs && <MotionItem>{tabs}</MotionItem>}
    </div>
  );
};
