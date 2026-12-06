import React from 'react';
import { cn } from '@/lib/utils';
import { MotionItem, MotionTitle } from '@/components/motion';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  nextStep?: string;
  action?: React.ReactNode;
  secondaryActions?: React.ReactNode;
  tabs?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  nextStep,
  action,
  secondaryActions,
  tabs,
  className,
}) => {
  return (
    <div className={cn('mb-4 space-y-2', className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <MotionTitle
            tabIndex={-1}
            className="font-serif text-[22px] font-extrabold leading-tight tracking-tight text-[var(--ink)] outline-none sm:text-[24px]"
          >
            {title}
          </MotionTitle>
          {subtitle && (
            <MotionItem>
              <p className="mt-0.5 text-[13px] text-[var(--ink-2)]">{subtitle}</p>
            </MotionItem>
          )}
          {nextStep && (
            <MotionItem>
              <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[var(--paper-2)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-2)] dark:border-white/10">
                <span className="font-bold uppercase tracking-[0.06em] text-[var(--ink-3)]">
                  Next:
                </span>
                <span>{nextStep}</span>
              </p>
            </MotionItem>
          )}
        </div>
        {(secondaryActions || action) && (
          <MotionItem className="flex flex-wrap items-center gap-2">
            {secondaryActions}
            {action}
          </MotionItem>
        )}
      </div>
      {tabs && <MotionItem>{tabs}</MotionItem>}
    </div>
  );
};
