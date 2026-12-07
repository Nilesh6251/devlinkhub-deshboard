import type { NavigationType } from 'react-router-dom';

/**
 * Top-to-bottom visual order of sidebar routes inside the dashboard shell.
 * Used to compute horizontal slide direction when changing routes.
 */
export const SIDEBAR_ROUTE_ORDER: Record<string, number> = {
  '/app': 0,
  '/app/timeline': 1,
  '/app/pulse': 2,
  '/app/evaluators': 3,
  '/app/data-center': 4,
  '/app/teams': 5,
  '/app/action-center': 6,
  '/app/mentors': 7,
  '/app/communications': 8,
  '/app/analytics': 9,
  '/app/certificates': 10,
  '/app/report': 11,
  '/app/replay': 12,
  '/app/live-activity': 13,
  '/app/demo-day': 14,
  '/app/moderators': 15,
  '/app/settings': 16,
  '/settings': 16,
  '/app/guides': 17,
  '/app/profile': 18,
  '/profile': 18,
};

export function isDetailPath(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  if (pathname.startsWith('/app/') && segments.length > 2) return true;
  if (pathname.startsWith('/dev/')) return true;
  return false;
}

export function getRouteOrder(pathname: string): number {
  if (pathname in SIDEBAR_ROUTE_ORDER) return SIDEBAR_ROUTE_ORDER[pathname];
  const base = `/${pathname.split('/').filter(Boolean).slice(0, 2).join('/')}`;
  return SIDEBAR_ROUTE_ORDER[base] ?? 99;
}

export function computeRouteDirection(
  prevPath: string | null,
  nextPath: string,
  navigationType: NavigationType
): { direction: 1 | -1; isDetail: boolean } {
  const nextIsDetail = isDetailPath(nextPath);
  const prevIsDetail = prevPath ? isDetailPath(prevPath) : false;

  if (nextIsDetail || prevIsDetail) {
    return { direction: navigationType === 'POP' ? -1 : 1, isDetail: true };
  }

  if (!prevPath || prevPath === nextPath) {
    return { direction: 1, isDetail: false };
  }

  const prevOrder = getRouteOrder(prevPath);
  const nextOrder = getRouteOrder(nextPath);
  const rawDir: 1 | -1 = nextOrder >= prevOrder ? 1 : -1;

  return {
    direction: navigationType === 'POP' ? (rawDir === 1 ? -1 : 1) : rawDir,
    isDetail: false,
  };
}

export function focusRouteHeading() {
  if (typeof document === 'undefined') return;
  const active = document.activeElement;
  if (
    active &&
    active !== document.body &&
    active !== document.documentElement &&
    !active.closest('aside, nav')
  ) {
    return;
  }
  const heading = document.querySelector('main h1') as HTMLElement | null;
  if (heading) {
    if (!heading.hasAttribute('tabindex')) {
      heading.setAttribute('tabindex', '-1');
    }
    heading.focus({ preventScroll: true });
  }
}
