import React, { useRef } from 'react';
import { m } from 'framer-motion';
import {
  REDUCED_FADE_VARIANTS,
  blurItem,
  clearFilterOnComplete,
  groupVariants,
  useMotionPrefs,
} from '@/lib/motion';
import { MotionStackContext } from './MotionSection';

const MAX_STAGGER_ITEMS = 8;

export const MotionList: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const { reduced } = useMotionPrefs();
  return (
    <MotionStackContext.Provider value={true}>
      <m.div
        variants={reduced ? REDUCED_FADE_VARIANTS : groupVariants}
        initial="initial"
        animate="animate"
        className={className}
      >
        {children}
      </m.div>
    </MotionStackContext.Provider>
  );
};

export const MotionListItem: React.FC<{
  children: React.ReactNode;
  index?: number;
  className?: string;
}> = ({ children, index = 0, className }) => {
  const { reduced } = useMotionPrefs();
  const itemRef = useRef<HTMLDivElement | null>(null);

  if (reduced || index >= MAX_STAGGER_ITEMS) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      ref={itemRef}
      variants={blurItem}
      initial="initial"
      animate="animate"
      transition={{ delay: index * 0.04 }}
      onAnimationComplete={(def) => clearFilterOnComplete(itemRef.current, def)}
      style={{ willChange: 'transform, opacity, filter' }}
      className={className}
    >
      {children}
    </m.div>
  );
};
