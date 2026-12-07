import React from 'react';
import { cn } from '@/lib/utils';

interface RaisedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  screws?: boolean;
  legalPad?: boolean;
}

export const RaisedCard: React.FC<RaisedCardProps> = ({
  children,
  className,
  ...props
}) => (
  <div className={cn('saas-card p-5', className)} {...props}>
    {children}
  </div>
);
