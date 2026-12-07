import React from 'react';
import { Award, Download, FileText, Printer, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { StatusChip } from '@/components/ui/StatusChip';
import { MotionCard, MotionStack } from '@/components/motion';
import { DASHBOARD_CONFIG, FIXED_INITIATIVE } from '@/data/config';
import { useTeamsQuery } from '@/hooks/useDashboardData';
import { DEFAULT_COLLEGE_SUMMARY } from '@/data/metadata';
import { downloadCSV, formatNumber } from '@/lib/utils';

export const EventReportPage: React.FC = () => {
  const { data: teams = [] } = useTeamsQuery(FIXED_INITIATIVE.id);
  const topSubmittedSquads = teams.filter((t) => t.submissionStatus === 'Completed').slice(0, 5);

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Event Report"
        subtitle="Executive post-event summary formatted for sponsors, partner colleges, and leadership."
        secondaryActions={
          <GradientButton
            variant="outline"
            onClick={async () => {
              await navigator.clipboard?.writeText('https://devlinkhub.dev/reports/dlh-2026');
              toast.success('Copied shareable report link');
            }}
          >
            <Share2 className="h-3.5 w-3.5" />
            Copy Report Link
          </GradientButton>
        }
        action={
          <GradientButton onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            Export PDF
          </GradientButton>
        }
      />

      <MotionCard interactive={false} className="saas-card space-y-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <StatusChip label="Executive Summary" tone="brand" />
            <h2 className="mt-3 text-[22px] font-semibold tracking-tight text-[var(--text-primary)]">
              {DASHBOARD_CONFIG.DEFAULT_INITIATIVE_NAME}
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
              {DASHBOARD_CONFIG.DEFAULT_INITIATIVE_TAGLINE}
            </p>
          </div>
          <GradientButton
            variant="outline"
            size="sm"
            onClick={() => {
              downloadCSV(
                'devlinkhub-event-report.csv',
                ['Metric', 'Value'],
                [
                  ['Registrations', DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS],
                  ['Teams Formed', DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED],
                  ['Submissions', DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS],
                  ['Page Visits', DASHBOARD_CONFIG.COUNTS.PAGE_VISITS],
                ]
              );
              toast.success('Exported report summary CSV');
            }}
          >
            <Download className="h-3.5 w-3.5" />
            CSV Summary
          </GradientButton>
        </div>

        {/* KPI Summary Grid */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            {
              label: 'Total Registrations',
              val: formatNumber(DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS),
            },
            { label: 'Squads Formed', val: formatNumber(DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED) },
            {
              label: 'Prototypes Submitted',
              val: formatNumber(DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS),
            },
            { label: 'Total Page Visits', val: formatNumber(DASHBOARD_CONFIG.COUNTS.PAGE_VISITS) },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-4"
            >
              <p className="text-[12px] font-medium text-[var(--text-muted)]">{k.label}</p>
              <p className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--text-primary)]">
                {k.val}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
              <Award className="h-4 w-4 text-[var(--accent-primary)]" />
              Top Submitted Squads
            </h3>
            <div className="space-y-2">
              {topSubmittedSquads.map((team, idx) => (
                <div
                  key={team.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 p-3 text-[13px]"
                >
                  <div className="min-w-0 pr-3">
                    <span className="font-semibold text-[var(--text-primary)]">
                      #{idx + 1} {team.name}
                    </span>
                    <p className="truncate text-[12px] text-[var(--text-muted)]">
                      {team.projectTitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold tabular-nums text-[var(--text-primary)]">
                    {team.teamSize} builders
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
              <FileText className="h-4 w-4 text-[var(--accent-cyan)]" />
              Top Participating Colleges
            </h3>
            <div className="space-y-2">
              {DEFAULT_COLLEGE_SUMMARY.slice(0, 5).map((col) => (
                <div
                  key={col.name}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 p-3 text-[13px]"
                >
                  <span className="font-medium text-[var(--text-primary)]">{col.name}</span>
                  <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                    {col.count} builders
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MotionCard>
    </MotionStack>
  );
};
