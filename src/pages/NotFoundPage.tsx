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
    <div className="flex min-h-screen flex-col justify-between bg-white text-[#0A0A0A]">
      <header className="px-6 pt-8">
        <div className="mx-auto flex max-w-[1200px] justify-center">
          <Link
            to="/"
            aria-label="DevLinkHub Home"
            className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2"
          >
            <DevLinkLogo sizeClass="h-12" />
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <MotionPage>
          <MotionStack>
            <MotionCard className="flex flex-col items-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4F5F9] text-[#0A0A0A]">
            <Compass className="h-8 w-8" />
          </div>
          <p className="text-[13px] font-bold uppercase tracking-widest text-[#3F4558]">404</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#0A0A0A] sm:text-4xl">
            Page not found on DevLinkHub
          </h1>
          <p className="mt-3 text-[16px] text-[#3F4558]">
            The page you requested does not exist or moved.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/app"
                className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white"
              >
                <Home className="h-4 w-4" />
                <span>Go to dashboard</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white"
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

      <footer className="px-6 pb-8 text-center text-[13px] font-medium text-[#3F4558]">
        © 2026 DevLinkHub
      </footer>
    </div>
  );
};
