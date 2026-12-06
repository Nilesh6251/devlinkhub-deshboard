import React from 'react';
import { Link } from 'react-router-dom';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { MotionPage, MotionStack } from '@/components/motion';
import { usePageMeta } from '@/hooks/usePageMeta';

const LegalShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen flex-col justify-between bg-white text-[#0A0A0A]">
    <header className="border-b border-[#E8EAF2] px-6 py-5 lg:px-10">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          aria-label="DevLinkHub"
          className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2"
        >
          <DevLinkLogo sizeClass="h-10" />
        </Link>
      </div>
    </header>

    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <MotionPage>
        <MotionStack>{children}</MotionStack>
      </MotionPage>
    </main>

    <footer className="border-t border-[#E8EAF2] px-6 py-6 text-[13px] font-medium text-[#3F4558] lg:px-10">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
        <span>© 2026 DevLinkHub</span>
        <div className="flex items-center gap-5">
          <Link to="/privacy" className="hover:underline">
            Privacy
          </Link>
          <Link to="/terms" className="hover:underline">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  </div>
);

export const PrivacyPage: React.FC = () => {
  usePageMeta('Privacy Policy — DevLinkHub', 'How DevLinkHub handles developer and organizer data.');

  return (
    <LegalShell>
      <h1 className="font-heading text-4xl font-extrabold text-[#0A0A0A]">Privacy Policy</h1>
      <p className="mt-2 text-sm text-[#3F4558]">Effective date: October 2026</p>

      <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#3F4558]">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0A0A0A]">
            1. Information we collect
          </h2>
          <p className="mt-2">
            When you join an initiative or create a profile, DevLinkHub stores the details you
            provide (name, email, college or organization, skills, and repository links) to support
            team matching, submissions, and certificates.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0A0A0A]">
            2. How event organizers access registration data
          </h2>
          <p className="mt-2">
            Organizers of hackathons you explicitly register for can view participant roster details
            needed to verify eligibility, match squads, coordinate mentor slots, and issue
            certificates.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0A0A0A]">
            3. Data retention &amp; deletion
          </h2>
          <p className="mt-2">
            You may update your profile details anytime in Settings or request account deletion by
            writing to <strong className="text-[#0A0A0A]">hello@devlinkhub.dev</strong>.
          </p>
        </div>
      </div>
    </LegalShell>
  );
};

export const TermsPage: React.FC = () => {
  usePageMeta('Terms of Service — DevLinkHub', 'Terms governing participation and hosting on DevLinkHub.');

  return (
    <LegalShell>
      <h1 className="font-heading text-4xl font-extrabold text-[#0A0A0A]">Terms of Service</h1>
      <p className="mt-2 text-sm text-[#3F4558]">Effective date: October 2026</p>

      <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#3F4558]">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0A0A0A]">
            1. Community &amp; Hackathon Conduct
          </h2>
          <p className="mt-2">
            Participants and organizers agree to maintain respectful collaboration, submit original
            work produced within stated event windows, and accurately attribute open source
            dependencies.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0A0A0A]">
            2. Intellectual Property
          </h2>
          <p className="mt-2">
            Developers retain ownership of the code and repositories they create during DevLinkHub
            hackathons unless governed by an explicit open-source license chosen by the squad.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0A0A0A]">
            3. Verification &amp; Certificates
          </h2>
          <p className="mt-2">
            QR-verified certificates reflect recorded participation or award status for a given
            initiative and may be revoked if submissions violate event rules.
          </p>
        </div>
      </div>
    </LegalShell>
  );
};
