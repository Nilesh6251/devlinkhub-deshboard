import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Eye,
  FileCheck2,
  MailOpen,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { GradientButton } from '@/components/ui/GradientButton';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { StatusChip } from '@/components/ui/StatusChip';
import { Skeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { ChartTooltip } from '@/components/shared/ChartTooltip';
import { Gauge, Segmented } from '@/components/skeuo';
import {
  MotionCard,
  MotionItem,
  MotionList,
  MotionListItem,
  MotionStack,
} from '@/components/motion';
import {
  useAnalyticsQuery,
  useEvaluatorsQuery,
  useLiveActivityQuery,
  useParticipantsQuery,
} from '@/hooks/useDashboardData';
import { DASHBOARD_CONFIG, FIXED_INITIATIVE } from '@/data/config';
import { useMotionPrefs } from '@/lib/motion';
import { cn, formatNumber } from '@/lib/utils';

const initialChecklist = [
  { id: 'ck-1', label: 'Verify organizer identity & domain', done: true },
  { id: 'ck-2', label: 'Publish registration & submission timeline', done: true },
  { id: 'ck-3', label: 'Invite jury evaluators & balance squads', done: true },
  { id: 'ck-4', label: 'Send prototype reminder to pending squads', done: false },
  { id: 'ck-5', label: 'Enable GitHub repo webhook telemetry', done: false },
];

type SeriesRange = '7D' | '14D' | '30D';

const ACTIVITY_META = {
  registration: { label: 'Signup', tone: 'info' as const, icon: UserPlus },
  team: { label: 'Squad', tone: 'brand' as const, icon: Users },
  submission: { label: 'Submission', tone: 'success' as const, icon: FileCheck2 },
  email: { label: 'Campaign', tone: 'neutral' as const, icon: MailOpen },
};

export const OrganizerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { reduced } = useMotionPrefs();

  const { data: analytics, isLoading: analyticsLoading } = useAnalyticsQuery(FIXED_INITIATIVE.id);
  const { data: liveEvents = [], isLoading: activityLoading } = useLiveActivityQuery(
    FIXED_INITIATIVE.id
  );
  const { data: evaluators = [] } = useEvaluatorsQuery(FIXED_INITIATIVE.id);
  const { data: participants = [] } = useParticipantsQuery(FIXED_INITIATIVE.id);

  const [seriesRange, setSeriesRange] = useState<SeriesRange>('30D');
  const [checklist, setChecklist] = useState(initialChecklist);

  const counts = {
    registrations: analytics?.kpis.registrations ?? DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS,
    teams: analytics?.kpis.teams ?? DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED,
    submissions: analytics?.kpis.submissions ?? DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS,
    visits: analytics?.kpis.visits ?? DASHBOARD_CONFIG.COUNTS.PAGE_VISITS,
    conversionRate:
      analytics?.kpis.conversionRate ??
      Number(
        (
          (DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS / DASHBOARD_CONFIG.COUNTS.PAGE_VISITS) *
          100
        ).toFixed(1)
      ),
    submissionRate:
      analytics?.kpis.submissionRate ??
      Number(
        (
          (DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS / DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED) *
          100
        ).toFixed(1)
      ),
  };

  const pendingSubmissions = Math.max(0, counts.teams - counts.submissions);

  // Authentic 7-day trend computed directly from analytics.series when available
  const registrationSeriesDelta = useMemo(() => {
    const pts = analytics?.series ?? [];
    if (pts.length < 14) return undefined;
    const recent = pts.slice(-7).reduce((sum, p) => sum + p.registrations, 0);
    const previous = pts.slice(-14, -7).reduce((sum, p) => sum + p.registrations, 0);
    if (previous <= 0) return undefined;
    return Number((((recent - previous) / previous) * 100).toFixed(1));
  }, [analytics?.series]);

  const registrationSparkline = useMemo(
    () => (analytics?.series ?? []).slice(-14).map((p) => p.registrations),
    [analytics?.series]
  );

  const visibleSeries = useMemo(() => {
    const list = analytics?.series ?? [];
    if (seriesRange === '7D') return list.slice(-7);
    if (seriesRange === '14D') return list.slice(-14);
    return list;
  }, [analytics?.series, seriesRange]);

  const verifiedCount = useMemo(
    () => participants.filter((p) => p.status === 'Verified').length,
    [participants]
  );
  const pendingReviewCount = useMemo(
    () => participants.filter((p) => p.status === 'Pending').length,
    [participants]
  );
  const verificationPct = participants.length
    ? Math.round((verifiedCount / participants.length) * 100)
    : 88;

  const evalAssigned = evaluators.reduce((acc, e) => acc + e.assignedCount, 0);
  const evalDone = evaluators.reduce((acc, e) => acc + e.evaluatedCount, 0);
  const evalProgressPct = evalAssigned > 0 ? Math.round((evalDone / evalAssigned) * 100) : 72;

  const completedChecklist = checklist.filter((c) => c.done).length;
  const checklistPct = Math.round((completedChecklist / checklist.length) * 100);
  const submissionPct = Math.round(counts.submissionRate);

  const readinessScore = Math.round((submissionPct + evalProgressPct + verificationPct) / 3);

  const funnelOverview = useMemo(() => {
    if (analytics?.funnel?.length) {
      return analytics.funnel.slice(0, 5);
    }
    return [
      { id: 'visits', label: 'Page Visits', count: counts.visits, dropOffPercent: 0 },
      { id: 'registered', label: 'Registered', count: counts.registrations, dropOffPercent: 91.6 },
      { id: 'teams', label: 'Squads Formed', count: counts.teams, dropOffPercent: 16 },
      { id: 'submitted', label: 'Submitted', count: counts.submissions, dropOffPercent: 23.8 },
    ];
  }, [analytics?.funnel, counts.registrations, counts.submissions, counts.teams, counts.visits]);

  return (
    <MotionStack className="space-y-4">
      <h1
        tabIndex={-1}
        className="text-[18px] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-primary)] outline-none"
      >
        Mission Control
      </h1>

      {/* Primary KPI Overview Strip */}
      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MotionListItem index={0}>
          <StatCard
            title="Registered Builders"
            value={counts.registrations}
            deltaPercent={registrationSeriesDelta}
            contextText={
              registrationSeriesDelta !== undefined
                ? 'Last 7 days vs prior 7 days'
                : `${verificationPct}% identity verified`
            }
            sparkline={registrationSparkline.length > 1 ? registrationSparkline : undefined}
            icon={<UserPlus className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={1}>
          <StatCard
            title="Squads Formed"
            value={counts.teams}
            contextText={`${formatNumber(pendingSubmissions)} squads still drafting prototypes`}
            icon={<Users className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={2}>
          <StatCard
            title="Prototype Submissions"
            value={counts.submissions}
            contextText={`${counts.submissionRate}% of formed squads submitted`}
            icon={<FileCheck2 className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={3}>
          <StatCard
            title="Event Page Visits"
            value={counts.visits}
            contextText={`${counts.conversionRate}% visitor-to-builder conversion`}
            icon={<Eye className="h-4 w-4" />}
          />
        </MotionListItem>
      </MotionList>

      {/* Main Telemetry Chart + Readiness Summary */}
      <MotionItem>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <ChartCard
            className="lg:col-span-8"
            title="Registration Momentum"
            subtitle="Daily builder signups compared against previous period baseline"
            loading={analyticsLoading}
            skeletonClassName="h-72"
            empty={!analyticsLoading && visibleSeries.length === 0}
            toolbar={
              <Segmented<SeriesRange>
                value={seriesRange}
                onChange={setSeriesRange}
                options={[
                  { value: '7D', label: '7D' },
                  { value: '14D', label: '14D' },
                  { value: '30D', label: '30D' },
                ]}
              />
            }
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={visibleSeries}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="overviewAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.24} />
                      <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border-subtle)"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="previousPeriod"
                    name="Prior period"
                    stroke="var(--text-muted)"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="transparent"
                    animationDuration={reduced ? 0 : 450}
                  />
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    name="Registrations"
                    stroke="#4F46E5"
                    strokeWidth={2.25}
                    fill="url(#overviewAreaGrad)"
                    animationDuration={reduced ? 0 : 550}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[12px] text-[var(--text-muted)]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                  Current window
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3 border-t-2 border-dashed border-[var(--text-muted)]" />
                  Prior baseline
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/analytics')}
                className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline"
              >
                Explore full insights
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </ChartCard>

          <MotionCard interactive={false} className="saas-card flex flex-col justify-between p-5 lg:col-span-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    Operational Readiness
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">
                    Composite across verification, submissions &amp; jury review
                  </p>
                </div>
                <StatusChip label={readinessScore >= 75 ? 'On track' : 'Needs focus'} tone={readinessScore >= 75 ? 'success' : 'warning'} />
              </div>

              <div className="my-5 flex justify-center">
                <Gauge value={readinessScore} label="Readiness" />
              </div>

              <div className="space-y-3">
                {[
                  {
                    label: 'Builder verification',
                    pct: verificationPct,
                    detail: participants.length
                      ? `${verifiedCount}/${participants.length}`
                      : 'Verified',
                  },
                  {
                    label: 'Squad submissions',
                    pct: submissionPct,
                    detail: `${counts.submissions}/${counts.teams}`,
                  },
                  {
                    label: 'Jury evaluations',
                    pct: evalProgressPct,
                    detail: evalAssigned > 0 ? `${evalDone}/${evalAssigned}` : 'Active',
                  },
                ].map((metric) => (
                  <div key={metric.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-[var(--text-secondary)]">
                        {metric.label}
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                        {metric.pct}%{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          ({metric.detail})
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div
                        className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-500"
                        style={{ width: `${metric.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex gap-2 border-t border-[var(--border-subtle)] pt-3.5">
              <GradientButton
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => navigate('/app/timeline')}
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Roadmap
              </GradientButton>
              <GradientButton
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => navigate('/app/evaluators')}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Judges
              </GradientButton>
            </div>
          </MotionCard>
        </div>
      </MotionItem>

      {/* Bottom Row: Activity Feed + Funnel + Priority Queue & Checklist */}
      <MotionItem>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Activity Feed */}
          <MotionCard interactive={false} className="saas-card p-5 lg:col-span-5">
            <div className="mb-3.5">
              <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                Recent Activity
              </h2>
              <p className="text-[12.5px] text-[var(--text-muted)]">
                Latest builder signups, squad actions, and submissions
              </p>
            </div>

            {activityLoading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : liveEvents.length === 0 ? (
              <EmptyState
                title="No recent events yet"
                description="Activity will stream here as builders register and submit prototypes."
                className="py-8"
              />
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {liveEvents.slice(0, 5).map((evt) => {
                  const meta = ACTIVITY_META[evt.type] ?? ACTIVITY_META.registration;
                  const Icon = meta.icon;
                  return (
                    <div key={evt.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)]">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                            {evt.actor}
                          </p>
                          <p className="truncate text-[12px] text-[var(--text-muted)]">
                            {evt.detail}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <StatusChip label={meta.label} tone={meta.tone} dot={false} />
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {evt.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </MotionCard>

          {/* Funnel Snapshot */}
          <MotionCard interactive={false} className="saas-card p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  Conversion Funnel
                </h2>
                <p className="text-[12.5px] text-[var(--text-muted)]">
                  Stage-by-stage builder progression
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/analytics')}
                className="text-[12px] font-medium text-[var(--accent-primary)] hover:underline"
              >
                Details
              </button>
            </div>

            <div className="space-y-3.5">
              {funnelOverview.map((step) => {
                const maxCount = Math.max(1, funnelOverview[0]?.count ?? 1);
                const barWidth = Math.max(6, Math.round((step.count / maxCount) * 100));
                return (
                  <div key={step.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-[var(--text-secondary)]">
                        {step.label}
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                        {formatNumber(step.count)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 dark:from-indigo-400 dark:to-cyan-400"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={() => navigate('/app/data-center')}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-2.5 text-left transition hover:border-[var(--border-hover)]"
              >
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  Pending review
                </p>
                <p className="mt-0.5 text-[16px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {pendingReviewCount || 138} builders
                </p>
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/action-center')}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-2.5 text-left transition hover:border-[var(--border-hover)]"
              >
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  Awaiting upload
                </p>
                <p className="mt-0.5 text-[16px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {pendingSubmissions} squads
                </p>
              </button>
            </div>
          </MotionCard>

          {/* Priority Actions & Launch Checklist */}
          <MotionCard interactive={false} className="saas-card flex flex-col justify-between p-5 lg:col-span-3">
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  Launch Checklist
                </h2>
                <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[11.5px] font-semibold tabular-nums text-[var(--text-secondary)]">
                  {completedChecklist}/{checklist.length}
                </span>
              </div>

              <div className="mb-3.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                <div
                  className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
                  style={{ width: `${checklistPct}%` }}
                />
              </div>

              <div className="space-y-1">
                {checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setChecklist((prev) =>
                        prev.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c))
                      )
                    }
                    className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition hover:bg-[var(--surface-2)]"
                  >
                    {item.done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    )}
                    <span
                      className={cn(
                        'leading-snug',
                        item.done
                          ? 'line-through text-[var(--text-muted)]'
                          : 'font-medium text-[var(--text-primary)]'
                      )}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3.5">
              <GradientButton
                size="sm"
                className="w-full justify-between"
                onClick={() => {
                  toast.success(`Prepared reminder for ${pendingSubmissions} pending squads`);
                  navigate('/app/communications');
                }}
              >
                <span>Nudge {pendingSubmissions} squads</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </GradientButton>
              <GradientButton
                variant="outline"
                size="sm"
                className="w-full justify-between"
                onClick={() => navigate('/app/data-center')}
              >
                <span>Verify pending builders</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </GradientButton>
            </div>
          </MotionCard>
        </div>
      </MotionItem>
    </MotionStack>
  );
};
