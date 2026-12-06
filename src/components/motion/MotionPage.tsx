import React, { useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import {
  REDUCED_FADE_VARIANTS,
  clearFilterOnComplete,
  pageVariants,
  useMotionPrefs,
} from '@/lib/motion';
import { focusRouteHeading } from '@/lib/navOrder';

interface MotionPageProps {
  children: React.ReactNode;
  direction?: 1 | -1;
  isDetail?: boolean;
  className?: string;
}

/**
 * Standard route wrapper for standalone routes:
 * Applies Blur-to-Sharp + Fade transition and clears filter on completion.
 */
export const MotionPage: React.FC<MotionPageProps> = ({
  children,
  className,
}) => {
  const { reduced } = useMotionPrefs();
  const pageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <m.div
      ref={pageRef}
      data-motion-page
      variants={reduced ? REDUCED_FADE_VARIANTS : pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onAnimationStart={(def) => {
        if (def === 'exit' && pageRef.current && pageRef.current.style.filter === 'none') {
          pageRef.current.style.filter = 'blur(0px)';
        }
      }}
      onAnimationComplete={(def) => {
        clearFilterOnComplete(pageRef.current, def);
        if (def === 'animate') {
          focusRouteHeading();
        }
      }}
      style={reduced ? undefined : { willChange: 'transform, opacity, filter' }}
      className={className}
    >
      {children}
    </m.div>
  );
};
