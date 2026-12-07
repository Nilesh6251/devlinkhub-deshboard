import React from 'react';
import { m } from 'framer-motion';
import { slideRight, useMotionPrefs } from '@/lib/motion';

export const MotionToast: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const { pick } = useMotionPrefs();
  return (
    <m.div
      variants={pick(slideRight)}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </m.div>
  );
};

export const TopProgressBar: React.FC = () => (
  <m.div
    aria-hidden="true"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.15 }}
    className="fixed inset-x-0 top-0 z-[70] h-0.5 overflow-hidden bg-indigo-500/15"
  >
    <m.div
      initial={{ x: '-100%' }}
      animate={{ x: '100%' }}
      transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
      className="h-full w-1/2 bg-gradient-to-r from-indigo-500 via-cyan-400 to-indigo-500"
    />
  </m.div>
);
