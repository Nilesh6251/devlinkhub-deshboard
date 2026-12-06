const prefetched = new Set<string>();

const routeImporters: Record<string, () => Promise<unknown>> = {
  '/app': () => import('@/pages/OrganizerDashboardPage'),
  '/app/analytics': () => import('@/pages/AnalyticsPage'),
  '/app/live-activity': () => import('@/pages/LiveActivityPage'),
  '/app/timeline': () => import('@/pages/TimelinePage'),
  '/app/data-center': () => import('@/pages/DataCenterPage'),
  '/app/action-center': () => import('@/pages/ActionCenterPage'),
  '/app/teams': () => import('@/pages/TeamDirectoryPage'),
  '/app/evaluators': () => import('@/pages/EvaluatorManagementPage'),
  '/app/mentors': () => import('@/pages/MentorManagementPage'),
  '/app/communications': () => import('@/pages/CommunicationsPage'),
  '/app/certificates': () => import('@/pages/CertificatesPage'),
  '/app/report': () => import('@/pages/EventReportPage'),
  '/app/pulse': () => import('@/pages/BuildPulsePage'),
  '/app/demo-day': () => import('@/pages/DemoDayPage'),
  '/app/replay': () => import('@/pages/EventReplayPage'),
  '/app/profile': () => import('@/pages/ProfilePage'),
  '/app/settings': () => import('@/pages/WorkspaceSettingsPage'),
};

export function prefetchRoute(path: string) {
  if (prefetched.has(path)) return;
  const loader = routeImporters[path];
  if (!loader) return;
  prefetched.add(path);
  void loader();
}

export function prefetchLikelyRoutes() {
  if (typeof window === 'undefined') return;
  const run = () => {
    prefetchRoute('/app/analytics');
    prefetchRoute('/app/data-center');
    prefetchRoute('/app/teams');
  };
  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(
      run
    );
  } else {
    globalThis.setTimeout(run, 1500);
  }
}
