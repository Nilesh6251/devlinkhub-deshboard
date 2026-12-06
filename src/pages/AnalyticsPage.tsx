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
import { Modal } from '@/components/ui/Modal';
import { CardSkeleton, Skeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { FunnelChart } from '@/components/shared/FunnelChart';
import { InsightCard } from '@/components/shared/InsightCard';
import { HeatmapGrid } from '@/components/shared/HeatmapGrid';
import { CopyButton } from '@/components/shared/CopyButton';
import { MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { useAnalyticsQuery, useDebouncedValue } from '@/hooks/useDashboardData';
import { useAppStore } from '@/store/useAppStore';
import { useMotionPrefs } from '@/lib/motion';
import { FIXED_INITIATIVE } from '@/data/config';
import { cn, downloadCSV, formatNumber } from '@/lib/utils';

const IndiaStateMap = lazy(() =>
  import('@/components/shared/IndiaStateMap').then((m) => ({ default: m.IndiaStateMap }))
);

/** Isolated leaf ticker so seconds-ago badge does not re-render heavy charts */
const LiveUpdatedBadge: React.FC = React.memo(() => {
  const [secondsAgo, setSecondsAgo] = useState(4);
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setSecondsAgo((s) => (s >= 10 ? 0 : s + 2));
    }, 3000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#16A34A]/25 bg-[#E8F8EE] px-3.5 text-[13px] font-bold text-[#16A34A]">
      <span className="h-2 w-2 rounded-full bg-[#16A34A] animate-pulse" />
      Live · Updated {secondsAgo}s ago
    </span>
  );
});
LiveUpdatedBadge.displayName = 'LiveUpdatedBadge';

/** Isolated live KPI card so periodic ticks never re-render AnalyticsPage */
const LiveStatCard: React.FC<{
  title: string;
  baseValue: number;
  deltaPercent: number;
  multiplier?: number;
  icon: React.ReactNode;
}> = React.memo(({ title, baseValue, deltaPercent, multiplier = 1, icon }) => {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setOffset((v) => v + (Math.random() > 0.6 ? multiplier : 0));
    }, 3000);
    return () => clearInterval(id);
  }, [multiplier]);
  return <StatCard title={title} value={baseValue + offset} deltaPercent={deltaPercent} icon={icon} />;
});
LiveStatCard.displayName = 'LiveStatCard';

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
  const { data, isLoading, error, refetch } = useAnalyticsQuery(FIXED_INITIATIVE.id);

  const [preset, setPreset] = useState<'7D' | '30D' | 'All' | 'Custom'>('30D');
  const [startDate, setStartDate] = useState('2026-10-15');
  const [endDate, setEndDate] = useState('2026-11-20');
  const [comparePrev, setComparePrev] = useState(true);
  const [geoView, setGeoView] = useState<'Map' | 'List'>('Map');
  const [stateSearch, setStateSearch] = useState('');
  const debouncedStateSearch = useDebouncedValue(stateSearch, 200);
  const [selectedStateCode, setSelectedStateCode] = useState('KA');
  const [shareOpen, setShareOpen] = useState(false);

  // Defer heavy SVG charts & India map briefly so the route transition completes at 60fps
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

  const filteredStates = useMemo(() => {
    const q = debouncedStateSearch.trim().toLowerCase();
    const list = data?.states ?? [];
    if (!q) return list;
    return list.filter(
      (s) => s.name.toLowerCase().includes(q) || s.topCity.toLowerCase().includes(q)
    );
  }, [data?.states, debouncedStateSearch]);

  const shareUrl = `https://devlinkhub.dev/share/analytics/${FIXED_INITIATIVE.id}?token=dlh_ro_98a2f`;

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
        subtitle="Full-funnel conversion, India state geography, peak activity heatmap, and cohort insights."
        nextStep="Compare conversion drop-offs and export CSV/PDF for sponsors."
        secondaryActions={<LiveUpdatedBadge />}
        action={
          <GradientButton onClick={() => setShareOpen(true)}>
            <Share2 className="h-4 w-4" />
            Share Read-Only Link
          </GradientButton>
        }
      />

      {/* Sticky Filter Bar */}
      <div className="saas-card sticky top-[88px] z-30 flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inset inline-flex h-10 items-center gap-2 rounded-[10px] px-3 text-[13px] font-semibold text-[var(--text-primary)]">
            <span className="h-2 w-2 rounded-full bg-[#1F7A3D]" />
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

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] px-3 text-[13px] font-semibold text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={comparePrev}
              onChange={(e) => setComparePrev(e.target.checked)}
              className="h-4 w-4 accent-[#0A0A0A]"
            />
            Compare previous period
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GradientButton variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </GradientButton>
          <GradientButton variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Export PDF
          </GradientButton>
        </div>
      </div>

      {/* 6 White SaaS KPI Cards */}
      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {error && !data ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <ErrorState
              title="Analytics could not be loaded"
              message="Your analytics are temporarily unavailable. Retry to load the latest event data."
              onRetry={() => refetch()}
            />
          </div>
        ) : isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <MotionListItem index={0}>
              <LiveStatCard
                title="Registrations"
                baseValue={data?.kpis.registrations ?? 0}
                deltaPercent={14.2}
                multiplier={1}
                icon={<UserPlus className="h-5 w-5" />}
              />
            </MotionListItem>
            <MotionListItem index={1}>
              <StatCard
                title="Teams"
                value={data?.kpis.teams ?? 0}
                deltaPercent={9.8}
                icon={<Users className="h-5 w-5" />}
              />
            </MotionListItem>
            <MotionListItem index={2}>
              <StatCard
                title="Submissions"
                value={data?.kpis.submissions ?? 0}
                deltaPercent={18.4}
                icon={<FileCheck2 className="h-5 w-5" />}
              />
            </MotionListItem>
            <MotionListItem index={3}>
              <LiveStatCard
                title="Page Visits"
                baseValue={data?.kpis.visits ?? 0}
                deltaPercent={-2.1}
                multiplier={3}
                icon={<Eye className="h-5 w-5" />}
              />
            </MotionListItem>
            <MotionListItem index={4}>
              <StatCard
                title="Conversion Rate"
                value={data?.kpis.conversionRate ?? 0}
                suffix="%"
                precision={1}
                deltaPercent={1.8}
                icon={<Percent className="h-5 w-5" />}
              />
            </MotionListItem>
            <MotionListItem index={5}>
              <StatCard
                title="Submission Rate"
                value={data?.kpis.submissionRate ?? 0}
                suffix="%"
                precision={1}
                deltaPercent={5.4}
                icon={<CheckCircle2 className="h-5 w-5" />}
              />
            </MotionListItem>
          </>
        )}
      </MotionList>

      {/* AI Insights Card */}
      {isLoading ? (
        <Skeleton className="h-[116px] w-full rounded-2xl" />
      ) : (
        data?.insights && <InsightCard insights={data.insights} />
      )}

      {/* Funnel + Why Users Dropped */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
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
          <ul className="space-y-3 text-[14px]">
            {[
              { stage: 'Visits → Registered', note: 'Mobile signup drop occurred before track selection.' },
              { stage: 'Registered → Team Formed', note: 'Solo builders needed automated skill matching.' },
              { stage: 'Team → Submitted', note: '92 teams saved draft links awaiting final deployment.' },
            ].map((item) => (
              <li
                key={item.stage}
                className="rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] p-3.5 dark:bg-white/5"
              >
                <p className="font-heading text-sm font-bold text-[var(--text-primary)]">{item.stage}</p>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">{item.note}</p>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      {/* Registrations Area Chart + Gender Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-8"
          title="Registrations Over Time"
          subtitle="Daily signup velocity with comparison toggle"
          loading={isLoading}
          skeletonClassName="h-72"
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
          empty={filteredSeries.length === 0}
          emptyMessage="No registrations match this date range."
          toolbar={
            <div className="flex flex-wrap items-center gap-1.5">
              {(['7D', '30D', 'All', 'Custom'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreset(p)}
                  className={cn(
                    'min-h-[36px] rounded-[10px] px-3 text-[13px] font-semibold transition',
                    preset === p
                      ? 'bg-[#0A0A0A] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)]'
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
                <AreaChart data={filteredSeries} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="saasAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0A0A0A" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#52525B" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
                  <XAxis dataKey="label" tick={{ fontSize: 13, fill: '#3F3F46' }} />
                  <YAxis tick={{ fontSize: 13, fill: '#3F3F46' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E4E4E7',
                      borderRadius: '12px',
                      color: '#0A0A0A',
                      fontSize: '13px',
                    }}
                  />
                  {comparePrev && (
                    <Area
                      type="monotone"
                      dataKey="previousPeriod"
                      name="Previous Period"
                      stroke="#71717A"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      fill="transparent"
                      animationDuration={reduced ? 0 : 600}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    name="Registrations"
                    stroke="#0A0A0A"
                    strokeWidth={2.5}
                    fill="url(#saasAreaGrad)"
                    animationDuration={reduced ? 0 : 600}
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
                    outerRadius={84}
                    paddingAngle={4}
                    animationDuration={reduced ? 0 : 600}
                  >
                    {(data?.gender ?? []).map((entry) => (
                      <Cell key={entry.label} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[13px] font-medium text-[var(--text-muted)]">Total</span>
              <span className="font-heading text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {formatNumber(data?.kpis.registrations ?? 0)}
              </span>
            </div>
          </div>

          <div className="mt-2 space-y-2">
            {(data?.gender ?? []).map((g) => (
              <div
                key={g.label}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-[13px]"
              >
                <span className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: g.color }} />
                  {g.label}
                </span>
                <span className="font-bold tabular-nums text-[var(--text-primary)]">
                  {formatNumber(g.value)} ({g.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* India State Geography + City Bar Chart */}
      <ChartCard
        title="Geography — India States & Top Cities"
        subtitle="State-wise choropleth distribution across India with ranked city chart"
        loading={isLoading}
        skeletonClassName="h-[360px]"
        error={error && !data ? 'Analytics could not be loaded.' : null}
        onRetry={() => refetch()}
        toolbar={
          <div className="inline-flex rounded-[10px] border border-[var(--border-subtle)] p-1">
            {(['Map', 'List'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setGeoView(mode)}
                className={cn(
                  'min-h-[34px] rounded-lg px-3 text-[13px] font-semibold transition',
                  geoView === mode
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-[var(--text-secondary)]'
                )}
              >
                {mode === 'Map' ? 'India Map' : 'Top Cities'}
              </button>
            ))}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <SearchInput
              value={stateSearch}
              onChange={setStateSearch}
              placeholder="Search Indian state or city..."
            />
            <div className="max-h-[310px] space-y-2 overflow-y-auto pr-1">
              {filteredStates.length === 0 ? (
                <EmptyState
                  title="No locations found"
                  description="Try a different state or city name."
                  className="px-4 py-8"
                />
              ) : filteredStates.map((st) => {
                const active = st.code === selectedStateCode;
                return (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => setSelectedStateCode(st.code)}
                    className={cn(
                      'w-full rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-[#0A0A0A] bg-[#F4F4F5]'
                        : 'border-[var(--border-subtle)] bg-[#FAFAFA] hover:border-[#D4D4D8] dark:bg-white/5'
                    )}
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-[var(--text-primary)]">
                        <span className="mr-2 inline-block rounded bg-[#0A0A0A] px-1.5 py-0.5 text-[13px] font-bold text-white">
                          {st.code}
                        </span>
                        {st.name}
                      </span>
                      <span className="font-heading font-extrabold tabular-nums text-[var(--text-primary)]">
                        {formatNumber(st.count)}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0A0A0A] to-[#52525B]"
                        style={{ width: `${Math.min(100, st.percentage * 4)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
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
                    margin={{ top: 5, right: 20, left: 30, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
                    <XAxis type="number" tick={{ fontSize: 13, fill: '#3F3F46' }} />
                    <YAxis
                      type="category"
                      dataKey="city"
                      width={95}
                      tick={{ fontSize: 13, fill: '#3F3F46' }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      fill="#0A0A0A"
                      radius={[0, 8, 8, 0]}
                      animationDuration={reduced ? 0 : 600}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </ChartCard>

      {/* Peak Activity Heatmap + College Leaderboard */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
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
          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {(data?.colleges ?? []).length === 0 ? (
              <EmptyState
                title="No college data"
                description="Verified participant institutions will appear here."
                className="px-4 py-8"
              />
            ) : (data?.colleges ?? []).map((col, idx) => (
              <div
                key={col.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] font-heading text-[13px] font-bold text-[#0A0A0A]">
                    {col.initials}
                  </span>
                  <div className="min-w-0">
                    <p title={col.name} className="truncate font-semibold text-[var(--text-primary)]">
                      #{idx + 1} {col.name}
                    </p>
                    <p className="text-[13px] text-[var(--text-muted)]">{col.city}</p>
                  </div>
                </div>
                <span className="font-heading text-base font-extrabold tabular-nums text-[#0A0A0A]">
                  {col.count}
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Demographics Row */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-4">
        <ChartCard
          title="Occupation"
          subtitle="Participant background"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="space-y-3">
            {(data?.occupations ?? []).map((occ) => (
              <div key={occ.label} className="space-y-1">
                <div className="flex justify-between text-[13px] font-semibold">
                  <span>{occ.label}</span>
                  <span className="tabular-nums">
                    {occ.count} ({occ.percentage}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F4F6FB]">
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
          subtitle="Study and professional backgrounds"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="space-y-3">
            {(data?.branches ?? []).map((branch) => (
              <div key={branch.label} className="space-y-1">
                <div className="flex justify-between gap-2 text-[13px] font-semibold">
                  <span>{branch.label}</span>
                  <span className="shrink-0 tabular-nums">
                    {formatNumber(branch.count)} ({branch.percentage}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F4F6FB]">
                  <div
                    className="h-full rounded-full bg-[#52525B]"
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
              <div key={ps.label} className="space-y-1">
                <div className="flex justify-between gap-2 text-[13px] font-semibold">
                  <span title={ps.label} className="line-clamp-1">{ps.label}</span>
                  <span className="shrink-0 tabular-nums">{ps.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F4F6FB]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0A0A0A] to-[#52525B]"
                    style={{ width: `${ps.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          title="Skills & Team Composition"
          subtitle="Top builder skills & squad sizes"
          loading={isLoading}
          error={error && !data ? 'Analytics could not be loaded.' : null}
          onRetry={() => refetch()}
        >
          <div className="mb-4 flex flex-wrap gap-1.5">
            {SKILL_CLOUD.map((sk) => (
              <span
                key={sk.name}
                className="rounded-lg border border-[var(--border-subtle)] bg-[#FAFAFA] px-2.5 py-1 text-[13px] font-semibold text-[var(--text-primary)] dark:bg-white/5"
              >
                {sk.name} <span className="text-[#0A0A0A]">({sk.count})</span>
              </span>
            ))}
          </div>
          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            {(data?.teamSizes ?? []).map((ts) => (
              <div key={ts.label} className="flex justify-between text-[13px] font-semibold">
                <span>{ts.label}</span>
                <span className="tabular-nums text-[#0A0A0A]">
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
        title="Share Public Read-Only Dashboard"
        description="Anyone with this link can view live analytics without organizer permissions"
        size="sm"
      >
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] p-2.5 dark:bg-white/5">
          <input
            readOnly
            value={shareUrl}
            aria-label="Shareable read-only link"
            className="w-full bg-transparent text-[13px] font-medium text-[var(--text-primary)] focus:outline-none"
          />
          <CopyButton value={shareUrl} label="Copy share URL" />
        </div>
      </Modal>
    </MotionStack>
  );
};
