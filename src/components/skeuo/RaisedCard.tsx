import React from 'react';
import { cn } from '@/lib/utils';

interface RaisedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  screws?: boolean;
  legalPad?: boolean;
}

export const RaisedCard: React.FC<RaisedCardProps> = ({
  children,
  className,
  screws = false,
  legalPad = false,
  ...props
}) => (
  <div
    className={cn(
      'raised relative p-5',
      legalPad && 'skeuo-legal-pad',
      className
    )}
    {...props}
  >
    {screws && (
      <>
        <span aria-hidden="true" className="skeuo-screw absolute left-3 top-3" />
        <span aria-hidden="true" className="skeuo-screw absolute right-3 top-3" />
        <span aria-hidden="true" className="skeuo-screw absolute bottom-3 left-3" />
        <span aria-hidden="true" className="skeuo-screw absolute bottom-3 right-3" />
      </>
    )}
    {children}
  </div>
);
