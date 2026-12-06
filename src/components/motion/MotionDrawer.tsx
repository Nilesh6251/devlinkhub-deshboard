import React, { useRef } from 'react';
import { m, type HTMLMotionProps, type PanInfo } from 'framer-motion';
import {
  REDUCED_FADE_VARIANTS,
  clearFilterOnComplete,
  drawerLeftVariants,
  drawerRightVariants,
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

interface MotionDrawerProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  side?: 'right' | 'left';
  onClose?: () => void;
}

export const MotionDrawer = React.forwardRef<HTMLDivElement, MotionDrawerProps>(
  ({ children, side = 'right', onClose, className, style, ...props }, ref) => {
    const { reduced } = useMotionPrefs();
    const contentRef = useRef<HTMLDivElement | null>(null);
    const variants = reduced
      ? REDUCED_FADE_VARIANTS
      : side === 'left'
        ? drawerLeftVariants
        : drawerRightVariants;

    const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (!onClose) return;
      if (side === 'right' && (info.offset.x > 90 || info.velocity.x > 400)) {
        onClose();
      } else if (side === 'left' && (info.offset.x < -90 || info.velocity.x < -400)) {
        onClose();
      }
    };

    return (
      <m.div
        ref={ref}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        drag={!reduced && onClose ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.18}
        onDragEnd={handleDragEnd}
        style={{ willChange: reduced ? undefined : 'transform, opacity', ...style }}
        className={className}
        {...props}
      >
        <m.div
          ref={contentRef}
          variants={reduced ? REDUCED_FADE_VARIANTS : popVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          onAnimationComplete={(def) => clearFilterOnComplete(contentRef.current, def)}
          style={reduced ? undefined : { willChange: 'transform, opacity, filter' }}
          className="flex min-h-0 flex-1 flex-col"
        >
          {children}
        </m.div>
      </m.div>
    );
  }
);
MotionDrawer.displayName = 'MotionDrawer';

interface MotionSheetProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
}

export const MotionSheet = React.forwardRef<HTMLDivElement, MotionSheetProps>(
  ({ children, className, ...props }, ref) => {
    const { reduced } = useMotionPrefs();
    const localRef = useRef<HTMLDivElement | null>(null);
    return (
      <m.div
        ref={mergeRefs(ref, localRef)}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, filter: 'blur(6px)' }}
        animate={{
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { type: 'spring', stiffness: 320, damping: 32 },
        }}
        exit={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, y: 16, filter: 'blur(6px)', transition: { duration: 0.15 } }
        }
        onAnimationComplete={(def) => clearFilterOnComplete(localRef.current, def)}
        style={reduced ? undefined : { willChange: 'transform, opacity, filter' }}
        className={className}
        {...props}
      >
        {children}
      </m.div>
    );
  }
);
MotionSheet.displayName = 'MotionSheet';
