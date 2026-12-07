import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, LogIn } from 'lucide-react';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { MotionCard, MotionPage, MotionStack } from '@/components/motion';
import { useAppStore } from '@/store/useAppStore';
import { usePageMeta } from '@/hooks/usePageMeta';

export const NotFoundPage: React.FC = () => {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  usePageMeta('404 Page Not Found — DevLinkHub', 'The requested page could not be found.');

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F6F7F9] text-slate-900">
      <header className="px-6 pt-8">
        <div className="mx-auto flex max-w-[1200px] justify-center">
          <Link
            to="/"
            aria-label="DevLinkHub Home"
            className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            <DevLinkLogo surface="light-wordmark" sizeClass="h-10" />
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <MotionPage>
          <MotionStack>
            <MotionCard
              interactive={false}
              className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-8 shadow-saas sm:p-10"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Compass className="h-7 w-7" />
              </div>
              <p className="font-mono text-[12px] font-semibold uppercase tracking-widest text-indigo-600">
                Error 404
              </p>
              <h1 className="mt-2 text-[24px] font-semibold tracking-tight text-slate-900 sm:text-[28px]">
                Page not found on DevLinkHub
              </h1>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-600">
                The page you requested does not exist or may have moved to another route.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                {isAuthenticated ? (
                  <Link
                    to="/app"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-[13.5px] font-semibold text-white transition hover:bg-slate-800"
                  >
                    <Home className="h-4 w-4" />
                    <span>Go to dashboard</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F172A] px-5 text-[13.5px] font-semibold text-white transition hover:bg-slate-800"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Go to login</span>
                  </Link>
                )}
              </div>
            </MotionCard>
          </MotionStack>
        </MotionPage>
      </main>

      <footer className="px-6 pb-8 text-center text-[12.5px] font-medium text-slate-500">
        © 2026 DevLinkHub
      </footer>
    </div>
  );
};
