import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useAppStore } from '@/store/useAppStore';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ScrollToTop } from '@/components/shared/ScrollToTop';
import { MotionProvider, TopProgressBar } from '@/components/motion';
import { CardSkeleton, TableSkeleton } from '@/components/ui/Skeletons';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const mod = await importer();
      sessionStorage.removeItem('dlh-chunk-retry');
      return mod;
    } catch (err) {
      if (!sessionStorage.getItem('dlh-chunk-retry')) {
        sessionStorage.setItem('dlh-chunk-retry', '1');
        window.location.reload();
        await new Promise<void>(() => {});
      }
      throw err;
    }
  });
}

const AuthPage = lazyWithRetry(() =>
  import('@/pages/AuthPages').then((m) => ({ default: m.AuthPage }))
);
const OnboardingPage = lazyWithRetry(() =>
  import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const PrivacyPage = lazyWithRetry(() =>
  import('@/pages/LegalPages').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazyWithRetry(() =>
  import('@/pages/LegalPages').then((m) => ({ default: m.TermsPage }))
);

const OrganizerDashboardPage = lazyWithRetry(() =>
  import('@/pages/OrganizerDashboardPage').then((m) => ({ default: m.OrganizerDashboardPage }))
);
const AnalyticsPage = lazyWithRetry(() =>
  import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const LiveActivityPage = lazyWithRetry(() =>
  import('@/pages/LiveActivityPage').then((m) => ({ default: m.LiveActivityPage }))
);
const TimelinePage = lazyWithRetry(() =>
  import('@/pages/TimelinePage').then((m) => ({ default: m.TimelinePage }))
);
const DataCenterPage = lazyWithRetry(() =>
  import('@/pages/DataCenterPage').then((m) => ({ default: m.DataCenterPage }))
);
const ActionCenterPage = lazyWithRetry(() =>
  import('@/pages/ActionCenterPage').then((m) => ({ default: m.ActionCenterPage }))
);
const TeamDirectoryPage = lazyWithRetry(() =>
  import('@/pages/TeamDirectoryPage').then((m) => ({ default: m.TeamDirectoryPage }))
);
const EvaluatorManagementPage = lazyWithRetry(() =>
  import('@/pages/EvaluatorManagementPage').then((m) => ({ default: m.EvaluatorManagementPage }))
);
const MentorManagementPage = lazyWithRetry(() =>
  import('@/pages/MentorManagementPage').then((m) => ({ default: m.MentorManagementPage }))
);
const CommunicationsPage = lazyWithRetry(() =>
  import('@/pages/CommunicationsPage').then((m) => ({ default: m.CommunicationsPage }))
);
const CertificatesPage = lazyWithRetry(() =>
  import('@/pages/CertificatesPage').then((m) => ({ default: m.CertificatesPage }))
);
const EventReportPage = lazyWithRetry(() =>
  import('@/pages/EventReportPage').then((m) => ({ default: m.EventReportPage }))
);
const ProfilePage = lazyWithRetry(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const WorkspaceSettingsPage = lazyWithRetry(() =>
  import('@/pages/WorkspaceSettingsPage').then((m) => ({ default: m.WorkspaceSettingsPage }))
);
const LockedPage = lazyWithRetry(() =>
  import('@/pages/LockedPage').then((m) => ({ default: m.LockedPage }))
);
const BuildPulsePage = lazyWithRetry(() =>
  import('@/pages/BuildPulsePage').then((m) => ({ default: m.BuildPulsePage }))
);
const DemoDayPage = lazyWithRetry(() =>
  import('@/pages/DemoDayPage').then((m) => ({ default: m.DemoDayPage }))
);
const EventReplayPage = lazyWithRetry(() =>
  import('@/pages/EventReplayPage').then((m) => ({ default: m.EventReplayPage }))
);
const MotionPlaygroundPage = lazyWithRetry(() =>
  import('@/pages/MotionPlaygroundPage').then((m) => ({ default: m.MotionPlaygroundPage }))
);
const NotFoundPage = lazyWithRetry(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      gcTime: 30 * 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const PageFallback: React.FC = () => (
  <>
    <TopProgressBar />
    <div className="mx-auto max-w-7xl space-y-6 p-6">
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

const RootRedirect: React.FC = () => {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  return <Navigate to={isAuthenticated ? '/app' : '/login'} replace />;
};

export function App() {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const darkActive = theme === 'dark' || (theme === 'system' && mq.matches);
      root.classList.toggle('dark', darkActive);
    };

    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  const resolvedToastTheme =
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <MotionProvider>
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <ScrollToTop />
            <Suspense fallback={<PageFallback />}>
              <Routes>
                {/* Entry Redirect */}
                <Route path="/" element={<RootRedirect />} />

                {/* Public Auth & Legal Routes */}
                <Route path="/login" element={<AuthPage mode="login" />} />
                <Route path="/signup" element={<AuthPage mode="signup" />} />
                <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
                <Route path="/verify-email" element={<AuthPage mode="verify" />} />
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />

                {/* Private Authenticated Organizer Dashboard Shell */}
                <Route path="/app" element={<DashboardLayout />}>
                  <Route index element={<OrganizerDashboardPage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="live-activity" element={<LiveActivityPage />} />
                  <Route path="timeline" element={<TimelinePage />} />
                  <Route path="data-center" element={<DataCenterPage />} />
                  <Route path="action-center" element={<ActionCenterPage />} />
                  <Route path="teams" element={<TeamDirectoryPage />} />
                  <Route path="evaluators" element={<EvaluatorManagementPage />} />
                  <Route path="mentors" element={<MentorManagementPage />} />
                  <Route path="communications" element={<CommunicationsPage />} />
                  <Route path="certificates" element={<CertificatesPage />} />
                  <Route path="report" element={<EventReportPage />} />
                  <Route path="pulse" element={<BuildPulsePage />} />
                  <Route path="demo-day" element={<DemoDayPage />} />
                  <Route path="replay" element={<EventReplayPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="settings" element={<WorkspaceSettingsPage />} />
                  <Route path="moderators" element={<LockedPage feature="Moderators" />} />
                  <Route path="guides" element={<LockedPage feature="Guides" />} />
                </Route>

                {/* Top-level profile & settings routes protected by DashboardLayout */}
                <Route element={<DashboardLayout />}>
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/settings" element={<WorkspaceSettingsPage />} />
                </Route>

                {/* Dev-only Motion Playground */}
                {import.meta.env.DEV && (
                  <Route path="/dev/motion" element={<MotionPlaygroundPage />} />
                )}

                {/* Branded 404 Catch-All */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
          <Toaster
            richColors
            position="bottom-right"
            theme={resolvedToastTheme}
            toastOptions={{ className: 'z-[70]' }}
            style={{ zIndex: 70 }}
          />
        </MotionProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
