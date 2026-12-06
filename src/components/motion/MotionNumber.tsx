import React, { useEffect, useRef, useState } from 'react';
import { useMotionPrefs } from '@/lib/motion';
import { cn, formatNumber } from '@/lib/utils';

interface MotionNumberProps {
  value: number;
  duration?: number;
  precision?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  onComplete?: () => void;
}

/**
 * Animated KPI counter with ease-out over 900ms and tabular-nums.
 * Runs on mount and smoothly interpolates from old value to new value on updates.
 */
export const MotionNumber: React.FC<MotionNumberProps> = ({
  value,
  duration = 900,
  precision = 0,
  prefix = '',
  suffix = '',
  className,
  onComplete,
}) => {
  const { reduced } = useMotionPrefs();
  const [display, setDisplay] = useState<number>(() => (reduced ? value : 0));
  const prevRef = useRef<number>(reduced ? value : 0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (reduced) {
      prevRef.current = value;
      setDisplay(value);
      onCompleteRef.current?.();
      return;
    }

    const from = prevRef.current;
    const to = value;
    if (from === to) {
      onCompleteRef.current?.();
      return;
    }

    let rafId = 0;
    let start: number | null = null;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (to - from) * eased;
      setDisplay(next);
      prevRef.current = next;

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
        setDisplay(to);
        onCompleteRef.current?.();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration, reduced]);

  const formatted =
    precision > 0
      ? display.toFixed(precision)
      : formatNumber(Math.round(display));

  return (
    <span className={cn('tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
