import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Mail,
  Shield,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { StatusChip } from '@/components/ui/StatusChip';
import { MotionCard, MotionStack } from '@/components/motion';

interface LockedPageProps {
  feature: 'Moderators' | 'Settings' | 'Guides';
}

const MODERATOR_ROLES = [
  {
    role: 'Campus Lead',
    scope: 'Approve local registrations and verify student IDs',
    areas: ['Builders', 'Squad Board'],
  },
  {
    role: 'Submission Reviewer',
    scope: 'Audit project repositories and validate round eligibility',
    areas: ['Squads', 'Demo Day'],
  },
  {
    role: 'Communications Host',
    scope: 'Send cohort announcements and manage mentor coordination',
    areas: ['Broadcast', 'Mentor Hub'],
  },
];

const ORGANIZER_GUIDES = [
  {
    title: 'Run-of-Show & Milestone Playbook',
    description:
      'Structure registration windows, team-formation cutoffs, mentor checkpoints, and final demo day schedules.',
    badge: 'Operations',
    actionLabel: 'Open Event Roadmap',
    to: '/app/timeline',
    icon: CalendarClock,
  },
  {
    title: 'Jury Calibration & Evaluation Guide',
    description:
      'Align evaluators on rubric weighting, assign balanced team queues, and review score progression cleanly.',
    badge: 'Judging',
    actionLabel: 'Open Judges',
    to: '/app/evaluators',
    icon: UserCheck,
  },
  {
    title: 'Squad Onboarding & Broadcast Templates',
    description:
      'Keep solo builders paired into squads early and schedule timely reminders ahead of submission deadlines.',
    badge: 'Engagement',
    actionLabel: 'Open Broadcast',
    to: '/app/communications',
    icon: Mail,
  },
  {
    title: 'Team Verification & Export Workflow',
    description:
      'Manage participant verification states, custom squad cohorts, and clean CSV/Excel exports for reporting.',
    badge: 'Data',
    actionLabel: 'Open Builders',
    to: '/app/data-center',
    icon: ClipboardList,
  },
];

export const LockedPage: React.FC<LockedPageProps> = ({ feature }) => {
  const navigate = useNavigate();

  if (feature === 'Guides') {
    return (
      <MotionStack className="space-y-5">
        <PageHeader
          title="Guides"
          subtitle="Organizer playbooks, operational checklists, and workflow references."
          badge={<StatusChip label="Available" tone="info" dot={false} />}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ORGANIZER_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <MotionCard
                key={guide.title}
                className="saas-card flex flex-col justify-between p-5"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--accent-primary)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <StatusChip label={guide.badge} tone="neutral" dot={false} />
                  </div>
                  <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    {guide.title}
                  </h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {guide.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--border-subtle)] pt-3.5">
                  <button
                    type="button"
                    onClick={() => navigate(guide.to)}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent-primary)] transition hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    {guide.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </MotionCard>
            );
          })}
        </div>
      </MotionStack>
    );
  }

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title={feature}
        subtitle="Organize workspace moderation scopes before assigning event moderators and campus leads."
        action={
          <GradientButton size="sm" onClick={() => navigate('/app/settings')}>
            <UserPlus className="h-3.5 w-3.5" />
            Manage Members
          </GradientButton>
        }
      />

      <MotionCard interactive={false} className="saas-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                No moderators assigned yet
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                Moderators invited from workspace settings will appear here alongside their assigned moderation scopes.
              </p>
            </div>
          </div>
          <GradientButton
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => navigate('/app/settings')}
          >
            Go to Settings
            <ArrowRight className="h-3.5 w-3.5" />
          </GradientButton>
        </div>
      </MotionCard>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {MODERATOR_ROLES.map((item) => (
          <MotionCard key={item.role} className="saas-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                {item.role}
              </h3>
              <StatusChip label="Scope" tone="brand" dot={false} />
            </div>
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {item.scope}
            </p>
            <div className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
              {item.areas.map((area) => (
                <div
                  key={area}
                  className="flex items-center gap-2 text-[12.5px] text-[var(--text-primary)]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>{area}</span>
                </div>
              ))}
            </div>
          </MotionCard>
        ))}
      </div>
    </MotionStack>
  );
};
