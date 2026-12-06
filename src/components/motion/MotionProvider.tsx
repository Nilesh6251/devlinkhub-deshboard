import React, { useEffect } from 'react';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { useMotionPrefs } from '@/lib/motion';

const loadFeatures = () => import('framer-motion').then((mod) => mod.domMax);

export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { reduced } = useMotionPrefs();

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reduced ? 'true' : 'false';
  }, [reduced]);

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <LazyMotion features={loadFeatures} strict={false}>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
};
