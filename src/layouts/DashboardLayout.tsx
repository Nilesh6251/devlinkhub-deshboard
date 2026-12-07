import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, WifiOff } from 'lucide-react';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { AnimatedOutlet } from '@/components/AnimatedOutlet';
import { prefetchLikelyRoutes } from '@/lib/routePrefetch';
import { useGlobalShortcuts } from '@/hooks/useGlobalShortcuts';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const CommandPalette = lazy(() =>
  import('@/components/layout/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);
const CopilotPanel = lazy(() =>
  import('@/components/shared/CopilotPanel').then((m) => ({ default: m.CopilotPanel }))
);
const OnboardingTour = lazy(() =>
  import('@/components/shared/OnboardingTour').then((m) => ({ default: m.OnboardingTour }))
);

const routeTitles: Record<string, string> = {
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

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const commandPaletteOpen = useAppStore((s) => s.commandPaletteOpen);
  const copilotOpen = useAppStore((s) => s.copilotOpen);
  const tourOpen = useAppStore((s) => s.tourOpen);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setCopilotOpen = useAppStore((s) => s.setCopilotOpen);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);

  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    prefetchLikelyRoutes();
  }, []);

  const currentPage = routeTitles[location.pathname] || 'Workspace';

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useGlobalShortcuts({
    onToggleCommandPalette: () =>
      setCommandPaletteOpen(!useAppStore.getState().commandPaletteOpen),
    onOpenCommandPalette: () => setCommandPaletteOpen(true),
    onToggleCopilot: () => setCopilotOpen(!useAppStore.getState().copilotOpen),
    onToggleShortcuts: () => setShortcutsOpen(!useAppStore.getState().shortcutsOpen),
    onNavigateDashboard: () => navigate('/app'),
    onNavigateAnalytics: () => navigate('/app/analytics'),
    onNavigatePulse: () => navigate('/app/pulse'),
  });

  if (!isAuthenticated) {
    const redirectTarget = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />;
  }

  return (
    <div
      className={cn(
        'skeuo-app-bg min-h-screen pb-16 text-[var(--text-primary)] lg:pb-0'
      )}
    >
      <div className="relative z-10">
        <TopNavbar />

        <Suspense fallback={null}>
          {commandPaletteOpen && <CommandPalette />}
          {copilotOpen && <CopilotPanel />}
          {tourOpen && <OnboardingTour />}
        </Suspense>

        {offline && (
          <div className="flex items-center justify-center gap-2 bg-[#A15C00] px-4 py-2 text-[13px] font-bold text-white">
            <WifiOff className="h-4 w-4" />
            You are offline. Workspace changes are cached locally.
          </div>
        )}

        <div className="flex">
          <Sidebar />

          <main className="min-w-0 flex-1 overflow-x-clip px-3 py-4 sm:px-5 lg:px-6">
            <div className="mx-auto max-w-[1340px]">
              <Breadcrumbs currentPage={currentPage} />
              <ErrorBoundary resetKey={location.pathname}>
                <AnimatedOutlet />
              </ErrorBoundary>
            </div>
          </main>
        </div>

        {/* Lightweight Copilot Floating Trigger (loads Copilot chunk lazily on click or Ctrl+J) */}
        <button
          type="button"
          onClick={() => setCopilotOpen(true)}
          aria-label="Ask DevLink AI"
          className="btn-primary fixed bottom-16 right-4 z-40 inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold lg:bottom-4"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Ask DevLink AI</span>
        </button>

        <MobileBottomNav />
      </div>
    </div>
  );
};
