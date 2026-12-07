import React, { useRef } from 'react';
import { m, type HTMLMotionProps } from 'framer-motion';
import {
  REDUCED_FADE_VARIANTS,
  clearFilterOnComplete,
  overlayBackdrop,
  popVariants,
  useMotionPrefs,
} from '@/lib/motion';

function mergeRefs<T>(a: React.ForwardedRef<T>, b: React.MutableRefObject<T | null>) {
  return (node: T | null) => {
    b.current = node;
    if (typeof a === 'function') a(node);
    else if (a) a.current = node;
  };
}

export const MotionBackdrop = React.forwardRef<HTMLDivElement, HTMLMotionProps<'div'>>(
  ({ className, onClick, style, ...props }, ref) => {
    const { reduced } = useMotionPrefs();
    const localRef = useRef<HTMLDivElement | null>(null);
    return (
      <m.div
        ref={mergeRefs(ref, localRef)}
        variants={reduced ? REDUCED_FADE_VARIANTS : overlayBackdrop}
        initial="initial"
        animate="animate"
        exit="exit"
        onAnimationStart={(def) => {
          if (def === 'exit' && localRef.current) {
            localRef.current.style.pointerEvents = 'none';
          }
        }}
        onClick={onClick}
        style={style}
        className={className}
        {...props}
      />
    );
  }
);
MotionBackdrop.displayName = 'MotionBackdrop';

interface MotionDialogProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  origin?: 'center' | 'top';
}

export const MotionDialog = React.forwardRef<HTMLDivElement, MotionDialogProps>(
  ({ children, className, origin = 'center', style, ...props }, ref) => {
    const { reduced } = useMotionPrefs();
    const localRef = useRef<HTMLDivElement | null>(null);
    return (
      <m.div
        ref={mergeRefs(ref, localRef)}
        variants={reduced ? REDUCED_FADE_VARIANTS : popVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        onAnimationComplete={(def) => clearFilterOnComplete(localRef.current, def)}
        style={{
          transformOrigin: origin === 'top' ? 'top center' : 'center center',
          willChange: reduced ? undefined : 'transform, opacity, filter',
          ...style,
        }}
        className={className}
        {...props}
      >
        {children}
      </m.div>
    );
  }
);
MotionDialog.displayName = 'MotionDialog';

interface MotionDropdownProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  originVar?: string;
}

export const MotionDropdown = React.forwardRef<HTMLDivElement, MotionDropdownProps>(
  (
    {
      children,
      className,
      originVar = 'var(--radix-dropdown-menu-content-transform-origin, top right)',
      style,
      ...props
    },
    ref
  ) => {
    const { reduced } = useMotionPrefs();
    const localRef = useRef<HTMLDivElement | null>(null);
    return (
      <m.div
        ref={mergeRefs(ref, localRef)}
        variants={reduced ? REDUCED_FADE_VARIANTS : popVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        onAnimationComplete={(def) => clearFilterOnComplete(localRef.current, def)}
        style={{
          transformOrigin: originVar,
          willChange: reduced ? undefined : 'transform, opacity, filter',
          ...style,
        }}
        className={className}
        {...props}
      >
        {children}
      </m.div>
    );
  }
);
MotionDropdown.displayName = 'MotionDropdown';

export const MotionPopover = React.forwardRef<
  HTMLDivElement,
  Omit<MotionDropdownProps, 'originVar'>
>(({ children, className, ...props }, ref) => (
  <MotionDropdown
    ref={ref}
    originVar="var(--radix-popover-content-transform-origin, center top)"
    className={className}
    {...props}
  >
    {children}
  </MotionDropdown>
));
MotionPopover.displayName = 'MotionPopover';

export const MotionTooltip = React.forwardRef<
  HTMLDivElement,
  Omit<MotionDropdownProps, 'originVar'>
>(({ children, className, ...props }, ref) => (
  <MotionDropdown
    ref={ref}
    originVar="var(--radix-tooltip-content-transform-origin, center)"
    className={className}
    {...props}
  >
    {children}
  </MotionDropdown>
));
MotionTooltip.displayName = 'MotionTooltip';
