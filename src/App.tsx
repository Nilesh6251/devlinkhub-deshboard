import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ScrollToTop } from '@/components/shared/ScrollToTop';
import { useAppStore } from '@/store/useAppStore';
import { Auth, PublicPage, RegistrationPage, organizerDestination } from './hosting/Public';
import { Shell } from './hosting/Shell';
import { request, type Session } from './hosting/model';
import { Blank } from './hosting/ui';

const Overview = lazy(() => import('./hosting/Overview').then((m) => ({ default: m.Overview })));
const Participants = lazy(() =>
  import('./hosting/Management').then((m) => ({ default: m.Participants }))
);
const Projects = lazy(() => import('./hosting/Management').then((m) => ({ default: m.Projects })));
const JudgingPage = lazy(() => import('./hosting/PeopleWorkspace').then((m) => ({ default: m.JudgingPage })));
const MentorsPage = lazy(() => import('./hosting/PeopleWorkspace').then((m) => ({ default: m.MentorsPage })));
const Posts = lazy(() => import('./hosting/Management').then((m) => ({ default: m.Posts })));
const ActivityPage = lazy(() =>
  import('./hosting/Management').then((m) => ({ default: m.ActivityPage }))
);
const Account = lazy(() => import('./hosting/Account').then((m) => ({ default: m.Account })));
const Events = lazy(() => import('./hosting/Account').then((m) => ({ default: m.Events })));
const Help = lazy(() => import('./hosting/Account').then((m) => ({ default: m.Help })));
const Examples = lazy(() => import('./hosting/Examples'));
const PrivacyPage = lazy(() =>
  import('@/pages/LegalPages').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() => import('@/pages/LegalPages').then((m) => ({ default: m.TermsPage })));
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 10000 } } });
const redirects: Record<string, string> = {
  'data-center': 'participants',
  timeline: 'schedule',
  'live-activity': 'activity',
  'action-center': 'teams',
  evaluators: 'judging',
  communications: 'announcements',
  report: 'analytics',
  pulse: 'activity',
  'demo-day': 'judging',
  guides: 'help',
  moderators: 'settings',
  mentors: 'help',
};

function OrganizerApp() {
  const { pathname, search } = useLocation();
  const { data, error, refetch } = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      const session = await request<Session>('/session');
      if (
        location.pathname === '/' &&
        session.demoEnabled &&
        !session.user &&
        !sessionStorage.getItem('dl-logged-out')
      )
        return request<Session>('/demo', {});
      return session;
    },
    refetchInterval: 30000,
  });
  if (error)
    return (
      <div className="dl">
        <Blank title="Unable to connect to your workspace">
          <button className="btn" onClick={() => refetch()}>
            Try again
          </button>
        </Blank>
      </div>
    );
  if (!data)
    return (
      <p className="p-8" role="status">
        Loading workspace…
      </p>
    );
  const home = data.user ? '/app' : '/login';
  return (
    <Routes>
      <Route path="/" element={<Navigate to={home} replace />} />
      <Route
        path="/login"
        element={
          data.user && !data.user.demo ? (
            <Navigate to={organizerDestination(search)} replace />
          ) : (
            <Auth key="login" signup={false} demo={!data.user && data.demoEnabled} />
          )
        }
      />
      <Route
        path="/signup"
        element={
          data.user && !data.user.demo ? (
            <Navigate to={organizerDestination(search)} replace />
          ) : (
            <Auth key="signup" signup demo={false} />
          )
        }
      />
      <Route path="/onboarding" element={<Navigate to={home} replace />} />
      <Route path="/profile" element={<Navigate to="/app/profile" replace />} />
      <Route path="/settings" element={<Navigate to="/app/settings" replace />} />
      <Route path="/app" element={<Shell key={data.user?.id} session={data} />}>
        <Route index element={<Overview />} />
        <Route path="events" element={<Events />} />
        <Route path="analytics" element={<Overview analytics />} />
        <Route path="participants" element={<Participants />} />
        <Route path="teams" element={<Projects mode="Teams" />} />
        <Route path="submissions" element={<Projects mode="Submissions" />} />
        <Route path="judging" element={<JudgingPage />} />
        <Route path="mentors" element={<MentorsPage />} />
        <Route path="schedule" element={<Posts schedule />} />
        <Route path="announcements" element={<Posts />} />
        <Route path="certificates" element={<Participants certificates />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="settings" element={<Account />} />
        <Route path="profile" element={<Account profile />} />
        <Route path="help" element={<Help />} />
        {data.user?.demo && <Route path="examples/:tool" element={<Examples />} />}
        {Object.entries(redirects).map(([path, to]) => (
          <Route
            key={path}
            path={path}
            element={
              <Navigate
                replace
                to={
                  '/app/' +
                  (data.user?.demo &&
                  [
                    'mentors',
                    'evaluators',
                    'timeline',
                    'action-center',
                    'pulse',
                    'demo-day',
                    'communications',
                    'report',
                  ].includes(path)
                    ? 'examples/' + path
                    : to)
                }
              />
            }
          />
        ))}
      </Route>
      <Route path="*" element={<NotFoundPage key={pathname} signedIn={!!data.user} />} />
    </Routes>
  );
}

export default function App() {
  const theme = useAppStore((s) => s.theme);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () =>
      document.documentElement.classList.toggle(
        'dark',
        theme === 'dark' || (theme === 'system' && mq.matches)
      );
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  return (
    <ErrorBoundary>
      <QueryClientProvider client={client}>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ScrollToTop />
          <Suspense
            fallback={
              <p className="p-8" role="status">
                Loading…
              </p>
            }
          >
            <Routes>
              <Route path="/events/:id" element={<PublicPage />} />
              <Route path="/events/:id/register" element={<RegistrationPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<OrganizerApp />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster position="bottom-right" theme={theme} richColors />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
