import React, { createContext, useRef } from 'react';
import { m } from 'framer-motion';
import {
  MOTION_EASINGS,
  REDUCED_FADE_VARIANTS,
  blurItem,
  cardContent,
  cardShell,
  clearFilterOnComplete,
  groupVariants,
  useMotionPrefs,
} from '@/lib/motion';
import { cn } from '@/lib/utils';

export const MotionStackContext = createContext(false);

const MAX_STAGGER_GROUPS = 8;

const INTERIOR_CLASS_RE =
  /^(?:[a-z]+:)?(?:p|px|py|pt|pr|pb|pl|flex|inline-flex|grid|grid-cols-|items-|justify-|content-|place-|gap-|space-x-|space-y-|divide-|text-center)/;

function splitCardClasses(className?: string): { shellClass: string; contentClass: string } {
  if (!className) return { shellClass: '', contentClass: 'h-full' };
  const shell: string[] = [];
  const content: string[] = [];

  for (const token of className.split(/\s+/).filter(Boolean)) {
    if (INTERIOR_CLASS_RE.test(token)) {
      content.push(token);
    } else {
      shell.push(token);
    }
  }

  return {
    shellClass: shell.join(' '),
    contentClass: cn('h-full', content.join(' ')),
  };
}

function extractPlainText(node: React.ReactNode): string | null {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    const parts: string[] = [];
    for (const child of node) {
      const extracted = extractPlainText(child);
      if (extracted === null) return null;
      parts.push(extracted);
    }
    return parts.join('');
  }
  return null;
}

export const MotionStack: React.FC<{ children: React.ReactNode; className?: string }> = ({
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

export const MotionItem: React.FC<{
  children: React.ReactNode;
  index?: number;
  className?: string;
}> = ({ children, index, className }) => {
  const { reduced } = useMotionPrefs();
  const itemRef = useRef<HTMLDivElement | null>(null);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const delay = index !== undefined && index < MAX_STAGGER_GROUPS ? index * 0.05 : 0;

  return (
    <m.div
      ref={itemRef}
      variants={blurItem}
      initial="initial"
      animate="animate"
      transition={{ delay }}
      onAnimationComplete={(def) => clearFilterOnComplete(itemRef.current, def)}
      style={{ willChange: 'transform, opacity, filter' }}
      className={className}
    >
      {children}
    </m.div>
  );
};

export const MotionSection: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const { reduced } = useMotionPrefs();
  const sectionRef = useRef<HTMLElement | null>(null);

  return (
    <m.section
      ref={sectionRef}
      variants={reduced ? REDUCED_FADE_VARIANTS : blurItem}
      initial="initial"
      animate="animate"
      onAnimationComplete={(def) => clearFilterOnComplete(sectionRef.current, def)}
      style={reduced ? undefined : { willChange: 'transform, opacity, filter' }}
      className={className}
    >
      {children}
    </m.section>
  );
};

interface MotionCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  hoverable?: boolean;
  standalone?: boolean;
  screws?: boolean;
}

/**
 * Two-phase card wrapper:
 * 1. Empty card shell fades in (surface, border, shadow).
 * 2. ~120ms later, inner content blurs in from 8px to sharp and clears filter to none.
 * Includes a desktop-only rAF cursor-following spotlight (6% opacity) when hoverable.
 */
export const MotionCard: React.FC<MotionCardProps> = ({
  children,
  className,
  interactive = true,
  hoverable = true,
  screws = false,
}) => {
  const { reduced, lowEnd } = useMotionPrefs();
  const shellRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const canHover = interactive && hoverable;
  const enableSpotlight = canHover && !reduced && !lowEnd;
  const { shellClass, contentClass } = splitCardClasses(className);

  const handleMouseMove = enableSpotlight
    ? (e: React.MouseEvent<HTMLDivElement>) => {
        const node = shellRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
          node.style.setProperty('--spot-x', `${x}px`);
          node.style.setProperty('--spot-y', `${y}px`);
        });
      }
    : undefined;

  return (
    <m.div
      ref={shellRef}
      variants={reduced ? REDUCED_FADE_VARIANTS : cardShell}
      initial="initial"
      animate="animate"
      whileHover={!reduced && canHover ? { y: -2 } : undefined}
      whileTap={!reduced && canHover ? { scale: 0.99 } : undefined}
      onMouseMove={handleMouseMove}
      className={cn((enableSpotlight || screws) && 'relative', enableSpotlight && 'group', shellClass)}
    >
      {screws && (
        <>
          <span aria-hidden="true" className="skeuo-screw absolute left-3 top-3 z-10" />
          <span aria-hidden="true" className="skeuo-screw absolute right-3 top-3 z-10" />
          <span aria-hidden="true" className="skeuo-screw absolute bottom-3 left-3 z-10" />
          <span aria-hidden="true" className="skeuo-screw absolute bottom-3 right-3 z-10" />
        </>
      )}
      {enableSpotlight && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden rounded-[inherit] opacity-0 transition-opacity duration-200 group-hover:opacity-100 lg:block"
          style={{
            background:
              'radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(10, 10, 10, 0.06), transparent 70%)',
          }}
        />
      )}
      <m.div
        ref={contentRef}
        variants={reduced ? REDUCED_FADE_VARIANTS : cardContent}
        initial="initial"
        animate="animate"
        onAnimationComplete={(def) => clearFilterOnComplete(contentRef.current, def)}
        style={reduced ? undefined : { willChange: 'transform, opacity, filter' }}
        className={contentClass}
      >
        {children}
      </m.div>
    </m.div>
  );
};

interface MotionTitleProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  tabIndex?: number;
}

const WordSpan: React.FC<{ word: string; index: number }> = ({ word, index }) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  return (
    <m.span
      ref={spanRef}
      initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index, 5) * 0.04,
        ease: MOTION_EASINGS.enter,
      }}
      onAnimationComplete={(def) => clearFilterOnComplete(spanRef.current, def)}
      style={{ display: 'inline-block', willChange: 'transform, opacity, filter' }}
    >
      {word}
    </m.span>
  );
};

/**
 * Heading blur-sharpens word by word (40ms per word, capped at 6 words).
 */
export const MotionTitle: React.FC<MotionTitleProps> = ({
  children,
  as = 'h1',
  className,
  tabIndex,
}) => {
  const { reduced } = useMotionPrefs();
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const plainText = extractPlainText(children);
  const Tag = as;

  if (reduced) {
    return (
      <Tag tabIndex={tabIndex} className={className}>
        {children}
      </Tag>
    );
  }

  if (plainText === null) {
    const MotionTag = m[as];
    return (
      <MotionTag
        ref={headingRef}
        tabIndex={tabIndex}
        variants={blurItem}
        initial="initial"
        animate="animate"
        onAnimationComplete={(def) => clearFilterOnComplete(headingRef.current, def)}
        style={{ willChange: 'transform, opacity, filter' }}
        className={className}
      >
        {children}
      </MotionTag>
    );
  }

  const words = plainText.trim().split(/\s+/).filter(Boolean);

  return (
    <Tag tabIndex={tabIndex} className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <WordSpan word={word} index={idx} />
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
};
