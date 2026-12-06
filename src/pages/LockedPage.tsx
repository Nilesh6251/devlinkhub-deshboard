import React from 'react';
import { ArrowUpRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { MotionCard, MotionStack } from '@/components/motion';

interface LockedPageProps {
  feature: 'Moderators' | 'Settings' | 'Guides';
}

const featureDetails: Record<
  LockedPageProps['feature'],
  { subtitle: string; unlockRule: string; perks: string[] }
> = {
  Moderators: {
    subtitle:
      'Delegate role-based moderation permissions to campus leads, chapter co-hosts, and compliance reviewers.',
    unlockRule: 'Available to workspace admins',
    perks: [
      'Granular RBAC permissions for Builders & Squad Board',
      'Full audit trail of builder approvals and flags',
      'Dedicated moderator invite links with role assignment',
    ],
  },
  Settings: {
    subtitle:
      'Customize white-label domain mapping, webhook integrations, and API credentials for your workspace.',
    unlockRule: 'Available to workspace admins',
    perks: [
      'Custom subdomain (hack.yourbrand.com) with automatic TLS',
      'Real-time webhooks for registrations & submission events',
      'Export retention controls and audit compliance logs',
    ],
  },
  Guides: {
    subtitle:
      'Access curated organizer playbooks, event timelines, and jury calibration kits.',
    unlockRule: 'Coming soon',
    perks: [
      'Step-by-step hackathon operations & run-of-show checklists',
      'Pre-built evaluation rubric packs for Cloud, Systems, and Civic Tech',
      'Community chapter starter templates',
    ],
  },
};

export const LockedPage: React.FC<LockedPageProps> = ({ feature }) => {
  const info = featureDetails[feature];

  return (
    <MotionStack className="space-y-6">
      <PageHeader title={feature} subtitle={info.subtitle} />

      <MotionCard className="data-card relative overflow-hidden p-8 shadow-card-light dark:shadow-card-dark sm:p-12">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A0A0A] to-[#52525B] text-white shadow-brand-glow">
            <Lock className="h-7 w-7" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/12 px-3.5 py-1 text-[13px] font-bold text-amber-700 dark:text-amber-300">
            <ShieldCheck className="h-4 w-4" />
            {info.unlockRule}
          </span>

          <h2 className="mt-4 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
            Unlock {feature}
          </h2>
          <p className="mt-2 text-[15px] text-[var(--text-muted)]">{info.subtitle}</p>

          <div className="mt-6 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-5 text-left">
            {info.perks.map((perk) => (
              <div key={perk} className="flex items-start gap-2.5 text-[14px] text-[var(--text-primary)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-800" />
                <span>{perk}</span>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <GradientButton
              size="lg"
              onClick={() =>
                toast.success(`Access request submitted for "${feature}"`)
              }
            >
              Request Unlock Access
              <ArrowUpRight className="h-4 w-4" />
            </GradientButton>
          </div>
        </div>
      </MotionCard>
    </MotionStack>
  );
};
