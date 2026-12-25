import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  Percent,
  Printer,
  Share2,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { GradientButton } from '@/components/ui/GradientButton';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusChip } from '@/components/ui/StatusChip';
import { Modal } from '@/components/ui/Modal';
import { CardSkeleton, Skeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { FunnelChart } from '@/components/shared/FunnelChart';
import { InsightCard } from '@/components/shared/InsightCard';
import { HeatmapGrid } from '@/components/shared/HeatmapGrid';
import { CopyButton } from '@/components/shared/CopyButton';
import { ChartTooltip } from '@/components/shared/ChartTooltip';
import { MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { useAnalyticsQuery, useDebouncedValue } from '@/hooks/useDashboardData';
import { useAppStore } from '@/store/useAppStore';
import { useMotionPrefs } from '@/lib/motion';
import { FIXED_INITIATIVE } from '@/data/config';
import { cn, downloadCSV, formatNumber } from '@/lib/utils';

const IndiaStateMap = lazy(() =>
  import('@/components/shared/IndiaStateMap').then((m) => ({ default: m.IndiaStateMap }))
);

const SKILL_CLOUD = [
  { name: 'React', count: 490 },
  { name: 'TypeScript', count: 412 },
  { name: 'Python', count: 388 },
  { name: 'Node.js', count: 342 },
  { name: 'Tailwind CSS', count: 310 },
  { name: 'PostgreSQL', count: 265 },
  { name: 'FastAPI', count: 214 },
  { name: 'Docker', count: 185 },
  { name: 'Figma', count: 162 },
  { name: 'Go', count: 118 },
];

export const AnalyticsPage: React.FC = () => {
  const { reduced } = useMotionPrefs();
  const theme = useAppStore((s) => s.theme);
  const { data, isLoading, error, refetch, dataUpdatedAt } = useAnalyticsQuery(FIXED_INITIATIVE.id);

  const [preset, setPreset] = useState<'7D' | '30D' | 'All' | 'Custom'>('30D');
  const [startDate, setStartDate] = useState('2026-10-15');
  const [endDate, setEndDate] = useState('2026-11-20');
  const [comparePrev, setComparePrev] = useState(true);
  const [geoView, setGeoView] = useState<'Map' | 'List'>('Map');
  const [stateSearch, setStateSearch] = useState('');
  const debouncedStateSearch = useDebouncedValue(stateSearch, 200);
  const [selectedStateCode, setSelectedStateCode] = useState('KA');
  const [shareOpen, setShareOpen] = useState(false);

  const [chartsReady, setChartsReady] = useState(false);
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setChartsReady(true), { timeout: 220 });
      return () => win.cancelIdleCallback?.(id);
    }
    const tid = setTimeout(() => setChartsReady(true), 60);
    return () => clearTimeout(tid);
  }, []);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const filteredSeries = useMemo(() => {
    const list = data?.series ?? [];
    if (preset === '7D') return list.slice(-7);
    if (preset === 'Custom') {
      return list.filter((p) => p.date >= startDate && p.date <= endDate);
    }
    return list;
  }, [data?.series, preset, startDate, endDate]);

  const seriesDelta = useMemo(() => {
    const pts = data?.series ?? [];
    if (pts.length < 14) return undefined;
    const recent = pts.slice(-7).reduce((s, p) => s + p.registrations, 0);
    const prev = pts.slice(-14, -7).reduce((s, p) => s + p.registrations, 0);
    if (prev <= 0) return undefined;
    return Number((((recent - prev) / prev) * 100).toFixed(1));
  }, [data?.series]);

  const filteredStates = useMemo(() => {
    const q = debouncedStateSearch.trim().toLowerCase();
    const list = data?.states ?? [];
    if (!q) return list;
    return list.filter(
      (s) => s.name.toLowerCase().includes(q) || s.topCity.toLowerCase().includes(q)
    );
  }, [data?.states, debouncedStateSearch]);

  const shareUrl = `https://devlinkhub.dev/share/analytics/${FIXED_INITIATIVE.id}?token=dlh_ro_98a2f`;

  const syncedTimeLabel = dataUpdatedAt
    ? `Synced ${new Date(dataUpdatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : 'Synced';

  const handleExportCsv = () => {
    downloadCSV(
      'devlinkhub-analytics-timeseries.csv',
      ['Date', 'Label', 'Registrations', 'Previous Period'],
      filteredSeries.map((r) => [r.date, r.label, r.registrations, r.previousPeriod])
    );
    toast.success('Analytics time-series exported to CSV');
  };

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Insights"
        subtitle="Full-funnel conversion, India state geography, peak activity heatmap, and cohort breakdowns."
        badge={<StatusChip label={syncedTimeLabel} tone="success" />}
        action={
          <GradientButton onClick={() => setShareOpen(true)}>
            <Share2 className="h-3.5 w-3.5" />
            Share Read-Only Link
          </GradientButton>
        }
      />

      {/* Sticky Filter Bar */}
      <div className="saas-card sticky top-14 z-30 flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-[12.5px] font-medium text-[var(--text-primary)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {FIXED_INITIATIVE.name}
          </span>

          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onChange={(s, e) => {
              setStartDate(s);
              setEndDate(e);
              setPreset('Custom');
            }}
          />

          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-[12.5px] font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]">
            <input
              type="checkbox"
              checked={comparePrev}
              onChange={(e) => setComparePrev(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-[var(--accent-primary)]"
            />
            Compare previous period
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GradientButton variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </GradientButton>
          <GradientButton variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            Export PDF
          </GradientButton>
        </div>
      </div>

      {/* KPI Grid */}
      <MotionList className="kpi-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {error && !data ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <ErrorState
              title="Analytics could not be loaded"
              message="We couldn't sync your cohort metrics right now. Please try again."
              onRetry={() => refetch()}
            />
          </div>
        ) : isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <MotionListItem index={0}>
              <StatCard
                title="Registrations"
                value={data?.kpis.registrations ?? 0}
                deltaPercent={seriesDelta}
                contextText="Last 7d vs prior 7d signup volume"
                icon={<UserPlus className="h-4 w-4" />}
              />
            </MotionListItem>
            <MotionListItem index={1}>
              <StatCard
                title="Squads Formed"
                value={data?.kpis.teams ?? 0}
                contextText="Active multi-builder teams"
                icon={<Users className="h-4 w-4" />}
              />
            </MotionListItem>
            <MotionListItem index={2}>
              <StatCard
                title="Submissions"
                value={data?.kpis.submissions ?? 0}
                contextText="Completed prototype repositories"
                icon={<FileCheck2 className="h-4 w-4" />}
              />
            </MotionListItem>
            <MotionListItem index={3}>
              <StatCard
                title="Page Visits"
                value={data?.kpis.visits ?? 0}
                contextText="Unique initiative page visits"
                icon={<Eye className="h-4 w-4" />}
              />
            </MotionListItem>
            <MotionListItem index={4}>
              <StatCard
                title="Conversion Rate"
                value={data?.kpis.conversionRate ?? 0}
                suffix="%"
                precision={1}
                contextText="Visitors who completed registration"
                icon={<Percent className="h-4 w-4" />}
              />
            </MotionListItem>
            <MotionListItem index={5}>
              <StatCard
                title="Submission Rate"
                value={data?.kpis.submissionRate ?? 0}
                suffix="%"
                precision={1}
                contextText="Formed squads with live submission"
                icon={<CheckCircle2 className="h-4 w-4" />}
              />
            </MotionListItem>
          </>
        )}
      </MotionList>

      {/* Operational Insights */}
      {isLoading ? (
        <Skeleton className="h-[140px] w-full rounded-xl" />
      ) : (
        data?.insights && <InsightCard insights={data.insights} />
      )}

      {/* Funnel + Drop-off Diagnostics */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-8"
          title="Conversion Funnel"
          subtitle="Step-by-step drop-off from Page Visits to Finalists"
          loading={isLoading}
          skeletonClassName="h-[268px]"
          error={error && !data ? 'Failed to load funnel' : null}
          onRetry={() => refetch()}
        >
          {data?.funnel && <FunnelChart steps={data.funnel} />}
        </ChartCard>

        <ChartCard
          className="lg:col-span-4"
          title="Drop-off Diagnostics"
          subtitle="Primary friction signals across stages"
        >
          <ul className="space-y-3 text-[13px]">
            {[
              {
                stage: 'Visits → Registered',
                note: 'Mobile signup drop occurred before track selection.',
              },
              {
                stage: 'Registered → Team Formed',
                note: 'Solo builders benefited most from automated skill matching.',
              },
              {
                stage: 'Team → Submitted',
                note: '92 squads hold draft links awaiting final repository deployment.',
              },
            ].map((item) => (
              <li
                key={item.stage}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-3.5"
              >
                <p className="font-semibold text-[var(--text-primary)]">{item.stage}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  {item.note}
                </p>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      {/* Registrations Area Chart + Gender Donut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-8"
          title="Registrations Over Time"
          subtitle="Daily signup velocity with period comparison toggle"
          loading={isLoading}
          skeletonClassName="h-72"
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
          empty={filteredSeries.length === 0}
          emptyMessage="No registrations fall within this date range. Try expanding the window."
          toolbar={
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] p-1">
              {(['7D', '30D', 'All', 'Custom'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreset(p)}
                  className={cn(
                    'min-h-[28px] rounded-md px-2.5 text-[12px] font-medium transition',
                    preset === p
                      ? 'bg-[var(--surface-card)] font-semibold text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          }
        >
          <div className="h-72 w-full">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={filteredSeries}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="saasAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.26} />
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
                  {comparePrev && (
                    <Area
                      type="monotone"
                      dataKey="previousPeriod"
                      name="Previous Period"
                      stroke="var(--text-muted)"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      fill="transparent"
                      animationDuration={reduced ? 0 : 500}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    name="Registrations"
                    stroke="#4F46E5"
                    strokeWidth={2.25}
                    fill="url(#saasAreaGrad)"
                    animationDuration={reduced ? 0 : 550}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-4"
          title="Gender Breakdown"
          subtitle="Distinct participant cohort distribution"
          loading={isLoading}
          skeletonClassName="h-[340px]"
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="relative h-52 w-full">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.gender ?? []}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={3}
                    animationDuration={reduced ? 0 : 550}
                  >
                    {(data?.gender ?? []).map((entry) => (
                      <Cell key={entry.label} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11.5px] font-medium text-[var(--text-muted)]">Total</span>
              <span className="text-[20px] font-semibold tabular-nums text-[var(--text-primary)]">
                {formatNumber(data?.kpis.registrations ?? 0)}
              </span>
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            {(data?.gender ?? []).map((g) => (
              <div
                key={g.label}
                className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 px-3 py-2 text-[12.5px]"
              >
                <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                  {g.label}
                </span>
                <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                  {formatNumber(g.value)}{' '}
                  <span className="font-normal text-[var(--text-muted)]">({g.percentage}%)</span>
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* India State Geography + City Bar Chart */}
      <ChartCard
        title="Geography — India States & Top Cities"
        subtitle="State-wise distribution with interactive map and ranked city comparison"
        loading={isLoading}
        skeletonClassName="h-[360px]"
        error={error && !data ? 'Analytics could not be loaded.' : null}
        onRetry={() => refetch()}
        toolbar={
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] p-1">
            {(['Map', 'List'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setGeoView(mode)}
                className={cn(
                  'min-h-[28px] rounded-md px-3 text-[12px] font-medium transition',
                  geoView === mode
                    ? 'bg-[var(--surface-card)] font-semibold text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {mode === 'Map' ? 'India Map' : 'Top Cities'}
              </button>
            ))}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <SearchInput
              value={stateSearch}
              onChange={setStateSearch}
              placeholder="Search Indian state or city..."
            />
            <div className="max-h-[312px] space-y-2 overflow-y-auto pr-1">
              {filteredStates.length === 0 ? (
                <EmptyState
                  title="No matching locations"
                  description="Try another Indian state or city name."
                  className="px-4 py-8"
                />
              ) : (
                filteredStates.map((st) => {
                  const active = st.code === selectedStateCode;
                  return (
                    <button
                      key={st.code}
                      type="button"
                      onClick={() => setSelectedStateCode(st.code)}
                      className={cn(
                        'w-full rounded-xl border p-3 text-left transition',
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/50 hover:border-[var(--border-hover)]'
                      )}
                    >
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-medium text-[var(--text-primary)]">
                          <span className="mr-2 inline-block rounded bg-[var(--text-primary)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--surface-card)]">
                            {st.code}
                          </span>
                          {st.name}
                        </span>
                        <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                          {formatNumber(st.count)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500"
                          style={{ width: `${Math.min(100, st.percentage * 4)}%` }}
                        />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            {!chartsReady ? (
              <Skeleton className="h-[360px] w-full" />
            ) : geoView === 'Map' ? (
              <Suspense fallback={<Skeleton className="h-[360px] w-full" />}>
                <IndiaStateMap
                  states={data?.states ?? []}
                  selectedCode={selectedStateCode}
                  onSelectState={setSelectedStateCode}
                  isDark={isDark}
                />
              </Suspense>
            ) : (
              <div className="h-[360px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data?.cities ?? []}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 24, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="var(--border-subtle)"
                    />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="city"
                      width={96}
                      tick={{ fontSize: 12, fill: 'var(--text-secondary)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar
                      dataKey="count"
                      name="Builders"
                      fill="#4F46E5"
                      radius={[0, 6, 6, 0]}
                      animationDuration={reduced ? 0 : 500}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </ChartCard>

      {/* Peak Activity Heatmap + College Leaderboard */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-6"
          title="Peak Activity Heatmap"
          subtitle="Registrations by day of week and 3-hour IST window"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          {data?.heatmap && <HeatmapGrid rows={data.heatmap} />}
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title="College Leaderboard"
          subtitle="Top Indian institutions by verified participants"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {(data?.colleges ?? []).length === 0 ? (
              <EmptyState
                title="No institution data yet"
                description="Verified participant institutions will appear here once signups arrive."
                className="px-4 py-8"
              />
            ) : (
              (data?.colleges ?? []).map((col, idx) => (
                <div
                  key={col.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] font-mono text-[12px] font-semibold text-[var(--text-primary)]">
                      {col.initials}
                    </span>
                    <div className="min-w-0">
                      <p
                        title={col.name}
                        className="truncate text-[13px] font-semibold text-[var(--text-primary)]"
                      >
                        #{idx + 1} {col.name}
                      </p>
                      <p className="text-[12px] text-[var(--text-muted)]">{col.city}</p>
                    </div>
                  </div>
                  <span className="text-[14px] font-semibold tabular-nums text-[var(--text-primary)]">
                    {formatNumber(col.count)}
                  </span>
                </div>
              ))
            )}
          </div>
        </ChartCard>
      </div>

      {/* Demographics Row */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-4">
        <ChartCard
          title="Occupation"
          subtitle="Participant background"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="space-y-3">
            {(data?.occupations ?? []).map((occ) => (
              <div key={occ.label} className="space-y-1.5">
                <div className="flex justify-between text-[12.5px]">
                  <span className="font-medium text-[var(--text-primary)]">{occ.label}</span>
                  <span className="font-semibold tabular-nums text-[var(--text-secondary)]">
                    {occ.count} ({occ.percentage}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${occ.percentage}%`, backgroundColor: occ.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          title="Year & Branch"
          subtitle="Academic and engineering tracks"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="space-y-3">
            {(data?.branches ?? []).map((branch) => (
              <div key={branch.label} className="space-y-1.5">
                <div className="flex justify-between gap-2 text-[12.5px]">
                  <span className="font-medium text-[var(--text-primary)]">{branch.label}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-[var(--text-secondary)]">
                    {formatNumber(branch.count)} ({branch.percentage}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div
                    className="h-full rounded-full bg-cyan-600 dark:bg-cyan-400"
                    style={{ width: `${branch.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          title="Problem Statements"
          subtitle="Popular challenge tracks"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="space-y-3">
            {(data?.problemStats ?? []).map((ps) => (
              <div key={ps.label} className="space-y-1.5">
                <div className="flex justify-between gap-2 text-[12.5px]">
                  <span title={ps.label} className="line-clamp-1 font-medium text-[var(--text-primary)]">
                    {ps.label}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-[var(--text-secondary)]">
                    {ps.count}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500"
                    style={{ width: `${ps.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          title="Skills & Squad Sizes"
          subtitle="Top builder skills and team composition"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="mb-4 flex flex-wrap gap-1.5">
            {SKILL_CLOUD.map((sk) => (
              <span
                key={sk.name}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-primary)]"
              >
                {sk.name}{' '}
                <span className="tabular-nums text-[var(--text-muted)]">({sk.count})</span>
              </span>
            ))}
          </div>
          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            {(data?.teamSizes ?? []).map((ts) => (
              <div key={ts.label} className="flex justify-between text-[12.5px]">
                <span className="font-medium text-[var(--text-secondary)]">{ts.label}</span>
                <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                  {ts.count} squads ({ts.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Share Read-Only Modal */}
      <Modal
        open={shareOpen}
        onOpenChange={setShareOpen}
        title="Share Read-Only Insights"
        description="Anyone with this link can view live analytics without organizer permissions."
        size="sm"
      >
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] p-2.5">
          <input
            readOnly
            value={shareUrl}
            aria-label="Shareable read-only link"
            className="w-full bg-transparent font-mono text-[12px] text-[var(--text-primary)] focus:outline-none"
          />
          <CopyButton value={shareUrl} label="Copy share URL" />
        </div>
      </Modal>
    </MotionStack>
  );
};
