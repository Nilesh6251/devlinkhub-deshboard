import React, { Suspense, useEffect, useRef } from 'react';
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom';
import { m } from 'framer-motion';
import { TopProgressBar } from '@/components/motion';
import { CardSkeleton, TableSkeleton } from '@/components/ui/Skeletons';
import {
  REDUCED_FADE_VARIANTS,
  clearFilterOnComplete,
  pageVariants,
  useMotionPrefs,
  type PageTransitionCustom,
} from '@/lib/motion';
import { computeRouteDirection, focusRouteHeading } from '@/lib/navOrder';

const ROUTE_DOC_TITLES: Record<string, string> = {
  '/app': 'Mission Control',
  '/app/analytics': 'Insights',
  '/app/live-activity': 'Live Feed',
  '/app/timeline': 'Event Roadmap',
  '/app/data-center': 'Builders',
  '/app/action-center': 'Squad Board',
  '/app/teams': 'Squads',
  '/app/evaluators': 'Judges',
  '/app/mentors': 'Mentor Hub',
  '/app/communications': 'Broadcast',
  '/app/certificates': 'Certificates',
  '/app/report': 'Event Report',
  '/app/pulse': 'Build Pulse',
  '/app/demo-day': 'Demo Day',
  '/app/replay': 'Event Replay',
  '/app/profile': 'My Profile',
  '/app/settings': 'Settings',
  '/app/moderators': 'Moderators',
  '/app/guides': 'Guides',
  '/profile': 'My Profile',
  '/settings': 'Settings',
};

const RouteSkeleton: React.FC = () => (
  <>
    <TopProgressBar />
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <TableSkeleton rows={6} />
    </div>
  </>
);

/**
 * Route transition outlet for /app/*:
 * Keeps Sidebar and TopNavbar completely still while the content area
 * transitions Blur-to-Sharp with sidebar direction & detail-zoom awareness.
 */
export const AnimatedOutlet: React.FC = () => {
  const location = useLocation();
  const navType = useNavigationType();
  const outlet = useOutlet();
  const { reduced } = useMotionPrefs();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const prevPathRef = useRef<string | null>(null);

  const { direction, isDetail } = computeRouteDirection(
    prevPathRef.current,
    location.pathname,
    navType
  );
  const custom: PageTransitionCustom = { direction, isDetail };

  useEffect(() => {
    prevPathRef.current = location.pathname;
    window.scrollTo({ top: 0, behavior: 'auto' });
    const title = ROUTE_DOC_TITLES[location.pathname] ?? 'Workspace';
    document.title = `${title} — DevLinkHub`;
  }, [location.pathname]);

  return (
    <div className="overflow-x-clip">
      <m.div
        key={location.pathname}
        ref={pageRef}
        data-motion-page
        custom={custom}
        variants={reduced ? REDUCED_FADE_VARIANTS : pageVariants}
        initial="initial"
        animate="animate"
        onAnimationComplete={(def) => {
          clearFilterOnComplete(pageRef.current, def);
          if (def === 'animate') {
            focusRouteHeading();
          }
        }}
        style={reduced ? undefined : { willChange: 'transform, opacity, filter' }}
      >
        <Suspense fallback={<RouteSkeleton />}>{outlet}</Suspense>
      </m.div>
    </div>
  );
};
