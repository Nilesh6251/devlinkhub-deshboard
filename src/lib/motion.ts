import { useEffect, useState } from 'react';
import type { Variants } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';

export const MOTION_DURATIONS = {
  instant: 0.12,
  quick: 0.22,
  smooth: 0.45,
  fast: 0.18,
  base: 0.22,
  slow: 0.45,
} as const;

export const MOTION_EASINGS = {
  enter: [0.22, 1, 0.36, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const MOTION_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 34,
} as const;

export const DRAWER_SPRING = MOTION_SPRING;

export const REDUCED_FADE_VARIANTS: Variants = {
  initial: { opacity: 1 },
  animate: { opacity: 1, transition: { duration: 0 } },
  exit: { opacity: 1, transition: { duration: 0 } },
};

export interface PageTransitionCustom {
  direction: 1 | -1;
  isDetail?: boolean;
}

/**
 * Clears any lingering CSS filter and will-change after enter animation completes
 * so text stays razor-sharp and sticky/fixed children are never trapped in a stacking context.
 */
export function clearFilterOnComplete(el: HTMLElement | null, definition: unknown) {
  if (!el) return;
  if (
    definition === 'animate' ||
    (typeof definition === 'object' &&
      definition !== null &&
      'opacity' in definition &&
      (definition as { opacity?: number }).opacity === 1)
  ) {
    el.style.filter = 'none';
    el.style.transform = 'none';
    el.style.willChange = 'auto';
    el.style.pointerEvents = 'auto';
  }
}

export const pageVariants: Variants = {
  initial: (custom?: PageTransitionCustom) => {
    const dir = custom?.direction ?? 1;
    if (custom?.isDetail) {
      return {
        opacity: 0,
        filter: 'blur(12px)',
        scale: dir === 1 ? 0.97 : 1.02,
        y: 0,
      };
    }
    return {
      opacity: 0,
      filter: 'blur(12px)',
      y: 12 * dir,
      scale: 0.99,
    };
  },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    scale: 1,
    transition: {
      duration: MOTION_DURATIONS.smooth,
      ease: MOTION_EASINGS.enter,
    },
  },
  exit: (custom?: PageTransitionCustom) => {
    const dir = custom?.direction ?? 1;
    if (custom?.isDetail) {
      return {
        opacity: 0,
        filter: 'blur(8px)',
        scale: dir === 1 ? 1.02 : 0.97,
        y: 0,
        transition: {
          duration: 0.2,
          ease: MOTION_EASINGS.exit,
        },
      };
    }
    return {
      opacity: 0,
      filter: 'blur(8px)',
      y: -8 * dir,
      transition: {
        duration: 0.2,
        ease: MOTION_EASINGS.exit,
      },
    };
  },
};

export const pageSlide = pageVariants;
export const pageTransition = pageVariants;

export const groupVariants: Variants = {
  initial: { opacity: 1 },
  animate: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.15,
      ease: MOTION_EASINGS.exit,
    },
  },
};

export const blurItem: Variants = {
  initial: {
    opacity: 0,
    filter: 'blur(10px)',
    y: 12,
  },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: {
      duration: 0.38,
      ease: MOTION_EASINGS.enter,
    },
  },
  exit: {
    opacity: 0,
    filter: 'blur(6px)',
    y: -6,
    transition: {
      duration: 0.16,
      ease: MOTION_EASINGS.exit,
    },
  },
};

export const cardShell: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: MOTION_EASINGS.enter,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: 0.16,
      ease: MOTION_EASINGS.exit,
    },
  },
};

export const cardContent: Variants = {
  initial: {
    opacity: 0,
    filter: 'blur(8px)',
    y: 6,
  },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: {
      duration: 0.34,
      delay: 0.12,
      ease: MOTION_EASINGS.enter,
    },
  },
  exit: {
    opacity: 0,
    filter: 'blur(4px)',
    transition: {
      duration: 0.14,
      ease: MOTION_EASINGS.exit,
    },
  },
};

export const popVariants: Variants = {
  initial: {
    opacity: 0,
    filter: 'blur(6px)',
    scale: 0.97,
  },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    scale: 1,
    transition: {
      duration: MOTION_DURATIONS.quick,
      ease: MOTION_EASINGS.enter,
    },
  },
  exit: {
    opacity: 0,
    filter: 'blur(6px)',
    scale: 0.97,
    transition: {
      duration: 0.14,
      ease: MOTION_EASINGS.exit,
    },
  },
};

export const tabPanel: Variants = {
  initial: (dir: number = 1) => ({
    opacity: 0,
    filter: 'blur(6px)',
    x: 16 * dir,
    scale: 0.99,
  }),
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    x: 0,
    scale: 1,
    transition: {
      duration: MOTION_DURATIONS.quick,
      ease: MOTION_EASINGS.enter,
    },
  },
  exit: (dir: number = 1) => ({
    opacity: 0,
    filter: 'blur(6px)',
    x: -12 * dir,
    transition: {
      duration: 0.15,
      ease: MOTION_EASINGS.exit,
    },
  }),
};

export const tabSlideZoom = tabPanel;

export const slideRight: Variants = {
  initial: { opacity: 0, filter: 'blur(6px)', x: 20 },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    x: 0,
    transition: { duration: 0.25, ease: MOTION_EASINGS.enter },
  },
  exit: {
    opacity: 0,
    filter: 'blur(6px)',
    x: 20,
    transition: { duration: 0.16, ease: MOTION_EASINGS.exit },
  },
};

export const slideInRight = slideRight;

export const slideLeft: Variants = {
  initial: { opacity: 0, filter: 'blur(6px)', x: -20 },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    x: 0,
    transition: { duration: 0.25, ease: MOTION_EASINGS.enter },
  },
  exit: {
    opacity: 0,
    filter: 'blur(6px)',
    x: -20,
    transition: { duration: 0.16, ease: MOTION_EASINGS.exit },
  },
};

export const slideInLeft = slideLeft;

export const slideUp: Variants = blurItem;

export const scaleIn: Variants = blurItem;

export const zoomPop: Variants = popVariants;

export const fadeScale: Variants = popVariants;

export const dialogZoom: Variants = popVariants;

export const overlayBackdrop: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

export const copilotPanelVariants: Variants = popVariants;

export const drawerRightVariants: Variants = {
  initial: { opacity: 0.4, x: '100%' },
  animate: { opacity: 1, x: 0, transition: DRAWER_SPRING },
  exit: {
    opacity: 0.2,
    x: '100%',
    transition: { duration: 0.2, ease: MOTION_EASINGS.exit },
  },
};

export const drawerVariants = drawerRightVariants;

export const drawerLeftVariants: Variants = {
  initial: { opacity: 0.4, x: '-100%' },
  animate: { opacity: 1, x: 0, transition: DRAWER_SPRING },
  exit: {
    opacity: 0.2,
    x: '-100%',
    transition: { duration: 0.2, ease: MOTION_EASINGS.exit },
  },
};

export const stagger: Variants = groupVariants;
export const staggerContainer = groupVariants;
export const staggerItem: Variants = blurItem;
export const listItem = blurItem;

export function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || mem <= 4;
}

/**
 * Returns whether reduced motion is requested via OS/browser preference OR Settings > Appearance toggle.
 */
export function useMotionPrefs() {
  const reduceAnimations = useAppStore((s) => s.reduceAnimations);
  const [osPrefersReduced, setOsPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setOsPrefersReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const reduced =
    !import.meta.env.DEV ||
    window.location.pathname !== '/dev/motion' ||
    reduceAnimations ||
    osPrefersReduced;

  const pick = (variants: Variants): Variants => (reduced ? REDUCED_FADE_VARIANTS : variants);

  return {
    reduced,
    lowEnd: isLowEndDevice(),
    pick,
    transition: reduced
      ? { duration: 0.1 }
      : { duration: MOTION_DURATIONS.base, ease: MOTION_EASINGS.enter },
  };
}
