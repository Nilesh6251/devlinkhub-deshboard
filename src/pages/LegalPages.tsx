import React from 'react';
import { Link } from 'react-router-dom';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';

const LegalShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen flex-col justify-between bg-[#F6F7F9] text-slate-900">
    <header className="border-b border-slate-200 bg-white px-6 py-4 lg:px-10">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          aria-label="DevLinkHub"
          className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <DevLinkLogo surface="light-wordmark" sizeClass="h-9" />
        </Link>
      </div>
    </header>

    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-saas sm:p-10">
        {children}
      </div>
    </main>

    <footer className="border-t border-slate-200 bg-white px-6 py-5 text-[12.5px] font-medium text-slate-500 lg:px-10">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
        <span>© 2026 DevLinkHub</span>
        <div className="flex items-center gap-5">
          <Link to="/privacy" className="hover:text-slate-900 hover:underline">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-slate-900 hover:underline">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  </div>
);

export const PrivacyPage: React.FC = () => {
  usePageMeta(
    'Privacy Policy — DevLinkHub',
    'How DevLinkHub handles developer and organizer data.'
  );

  return (
    <LegalShell>
      <h1 className="text-[28px] font-semibold tracking-tight text-slate-900 sm:text-[32px]">
        Privacy Policy
      </h1>
      <p className="mt-1.5 text-[13px] text-slate-500">Effective date: October 2026</p>

      <div className="mt-8 space-y-6 text-[14.5px] leading-relaxed text-slate-600">
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">1. Information we collect</h2>
          <p className="mt-2">
            DevLinkHub stores the name and email address you provide when you create an account or
            register for an event. It also records check-ins, team membership, submitted project
            links, scores and judging notes.
          </p>
        </div>
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">
            2. How event organizers access registration data
          </h2>
          <p className="mt-2">
            The organizer of an event you register for can view and export your registration
            details, manage teams and submissions, and prepare participation certificates.
          </p>
        </div>
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">
            3. Data retention &amp; deletion
          </h2>
          <p className="mt-2">
            You may update your profile details anytime in Settings or request account deletion by
            writing to{' '}
            <strong className="font-semibold text-slate-900">hello@devlinkhub.dev</strong>.
          </p>
        </div>
      </div>
    </LegalShell>
  );
};

export const TermsPage: React.FC = () => {
  usePageMeta(
    'Terms of Service — DevLinkHub',
    'Terms governing participation and hosting on DevLinkHub.'
  );

  return (
    <LegalShell>
      <h1 className="text-[28px] font-semibold tracking-tight text-slate-900 sm:text-[32px]">
        Terms of Service
      </h1>
      <p className="mt-1.5 text-[13px] text-slate-500">Effective date: October 2026</p>

      <div className="mt-8 space-y-6 text-[14.5px] leading-relaxed text-slate-600">
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">
            1. Community &amp; Hackathon Conduct
          </h2>
          <p className="mt-2">
            Participants and organizers agree to maintain respectful collaboration, submit original
            work produced within stated event windows, and accurately attribute open source
            dependencies.
          </p>
        </div>
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">2. Intellectual Property</h2>
          <p className="mt-2">
            Developers retain ownership of the code and repositories they create during DevLinkHub
            hackathons unless governed by an explicit open-source license chosen by the squad.
          </p>
        </div>
        <div>
          <h2 className="text-[17px] font-semibold text-slate-900">
            3. Verification &amp; Certificates
          </h2>
          <p className="mt-2">
            Organizers are responsible for confirming participation before issuing a certificate.
            Contact the event organizer if you need to verify a certificate.
          </p>
        </div>
      </div>
    </LegalShell>
  );
};
