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
    <MotionStack className="space-y-6">
      <PageHeader
        title="Event Report"
        subtitle="Auto-generated executive post-event summary ready for sponsors, colleges, and leadership."
        nextStep="Export PDF or share the read-only sponsor link."
        secondaryActions={
          <GradientButton
            variant="outline"
            onClick={async () => {
              await navigator.clipboard?.writeText('https://devlinkhub.dev/reports/dlh-2026');
              toast.success('Copied shareable report link');
            }}
          >
            <Share2 className="h-4 w-4" />
            Copy Report Link
          </GradientButton>
        }
        action={
          <GradientButton onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Export PDF
          </GradientButton>
        }
      />

      <MotionCard className="saas-card space-y-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <StatusChip label="Executive Summary" tone="brand" />
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {DASHBOARD_CONFIG.DEFAULT_INITIATIVE_NAME}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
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
            <Download className="h-4 w-4" />
            CSV Summary
          </GradientButton>
        </div>

        {/* KPI Summary Grid */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Total Registrations', val: formatNumber(DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS) },
            { label: 'Squads Formed', val: formatNumber(DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED) },
            { label: 'Prototypes Submitted', val: formatNumber(DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS) },
            { label: 'Total Page Visits', val: formatNumber(DASHBOARD_CONFIG.COUNTS.PAGE_VISITS) },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[#FAFAFA] p-4 dark:bg-white/5">
              <p className="text-[13px] font-semibold text-[var(--text-muted)]">{k.label}</p>
              <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">{k.val}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-heading text-base font-bold">
              <Award className="h-4 w-4 text-[#0A0A0A] dark:text-white" />
              Top Submitted Squads
            </h3>
            <div className="space-y-2">
              {topSubmittedSquads.map((team, idx) => (
                <div
                  key={team.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3 text-sm"
                >
                  <div className="min-w-0 pr-3">
                    <span className="font-semibold">
                      #{idx + 1} {team.name}
                    </span>
                    <p className="truncate text-[12px] text-[var(--text-muted)]">
                      {team.projectTitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-heading font-bold text-[var(--text-primary)] tabular-nums">
                    {team.teamSize} builders
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 font-heading text-base font-bold">
              <FileText className="h-4 w-4 text-[#0A0A0A]" />
              Top Participating Colleges
            </h3>
            <div className="space-y-2">
              {DEFAULT_COLLEGE_SUMMARY.slice(0, 5).map((col) => (
                <div
                  key={col.name}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3 text-sm"
                >
                  <span className="font-semibold">{col.name}</span>
                  <span className="font-heading font-bold tabular-nums">{col.count} builders</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MotionCard>
    </MotionStack>
  );
};
