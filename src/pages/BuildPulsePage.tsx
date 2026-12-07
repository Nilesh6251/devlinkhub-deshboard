import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertCircle, GitBranch, GitCommitHorizontal, Send, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { SearchInput } from '@/components/ui/SearchInput';
import { GradientButton } from '@/components/ui/GradientButton';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusChip } from '@/components/ui/StatusChip';
import { KpiSparkline } from '@/components/shared/KpiSparkline';
import { ChartTooltip } from '@/components/shared/ChartTooltip';
import { MotionCard, MotionItem, MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { Segmented } from '@/components/skeuo';
import {
  getCommitsPerHour,
  getSquadHeartbeats,
  getStream,
  subscribe,
  type SquadHeartbeat,
} from '@/data/stream';
import { useMotionPrefs } from '@/lib/motion';

type RangeKey = '6h' | '24h' | '48h' | 'All';
type HeartbeatFilter = 'All' | 'Active' | 'Slowing' | 'Stalled';

export const BuildPulsePage: React.FC = () => {
  const navigate = useNavigate();
  const { reduced } = useMotionPrefs();
  const [range, setRange] = useState<RangeKey>('24h');
  const [statusFilter, setStatusFilter] = useState<HeartbeatFilter>('All');
  const [search, setSearch] = useState('');
  const [liveCommitsDelta, setLiveCommitsDelta] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  const [selectedSquad, setSelectedSquad] = useState<SquadHeartbeat | null>(null);

  const heartbeats = useMemo(() => getSquadHeartbeats(), []);
  const initialEvents = useMemo(() => getStream(), []);

  useEffect(() => {
    const unsub = subscribe((evt) => {
      if (evt.type === 'commit' || evt.type === 'submission') {
        setLiveCommitsDelta((c) => c + 1);
      }
      setLastUpdated(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    });
    return unsub;
  }, []);

  const chartData = useMemo(() => {
    const hrs = range === '6h' ? 6 : range === '24h' ? 24 : 48;
    return getCommitsPerHour(hrs);
  }, [range]);

  const filteredHeartbeats = useMemo(() => {
    const q = search.trim().toLowerCase();
    return heartbeats.filter((sq) => {
      const matchStatus = statusFilter === 'All' || sq.status === statusFilter;
      const matchQuery =
        !q || sq.name.toLowerCase().includes(q) || sq.repo.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [heartbeats, statusFilter, search]);

  const stalledSquads = useMemo(
    () => heartbeats.filter((h) => h.status === 'Stalled'),
    [heartbeats]
  );

  const activeSquadsCount = heartbeats.filter((h) => h.status === 'Active').length;
  const repoEventsCount = initialEvents.filter((e) => e.type === 'repo_created').length;

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Build Pulse"
        subtitle="Repository commit telemetry, active squad cadence, and stalled-team alerts."
        badge={<StatusChip label={`Live · ${lastUpdated}`} tone="live" />}
        secondaryActions={
          <Segmented<RangeKey>
            value={range}
            onChange={setRange}
            options={[
              { value: '6h', label: '6h' },
              { value: '24h', label: '24h' },
              { value: '48h', label: '48h' },
              { value: 'All', label: 'All' },
            ]}
          />
        }
      />

      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MotionListItem index={0}>
          <StatCard
            title="Commits (streamed)"
            value={148 + liveCommitsDelta}
            contextText="Git commits observed across monitored repos"
            icon={<GitCommitHorizontal className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={1}>
          <StatCard
            title="Active Squads"
            value={activeSquadsCount}
            contextText={`Out of ${heartbeats.length} monitored finalist repos`}
            icon={<Users className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={2}>
          <StatCard
            title="Stalled Squads"
            value={stalledSquads.length}
            contextText="8+ hours since last repository commit"
            icon={<AlertCircle className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={3}>
          <StatCard
            title="Repos Initialized"
            value={repoEventsCount}
            contextText="Verified starter repositories tracked"
            icon={<GitBranch className="h-4 w-4" />}
          />
        </MotionListItem>
      </MotionList>

      <MotionItem>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <ChartCard
            className="lg:col-span-8"
            title="Commits per hour"
            subtitle="Actual repository commit velocity vs expected sprint baseline"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pulseInkGrad" x1="0" y1="0" x2="0" y2="1">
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
                  <Area
                    type="monotone"
                    dataKey="expected"
                    name="Expected pace"
                    stroke="var(--text-muted)"
                    strokeDasharray="4 4"
                    fill="transparent"
                    animationDuration={reduced ? 0 : 400}
                  />
                  <Area
                    type="monotone"
                    dataKey="commits"
                    name="Commits"
                    stroke="#4F46E5"
                    strokeWidth={2.25}
                    fill="url(#pulseInkGrad)"
                    animationDuration={reduced ? 0 : 500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <MotionCard interactive={false} className="saas-card flex flex-col justify-between p-5 lg:col-span-4">
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Needs Attention
                  </h2>
                  <p className="text-[12.5px] text-[var(--text-muted)]">
                    No commits in 8+ hours
                  </p>
                </div>
                <StatusChip label={`${stalledSquads.length} stalled`} tone="warning" />
              </div>

              <div className="space-y-2.5">
                {stalledSquads.slice(0, 3).map((sq) => (
                  <div
                    key={sq.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-3 text-[13px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--text-primary)]">{sq.name}</p>
                      <p className="font-mono text-[11.5px] text-[var(--text-muted)]">
                        Last active {sq.lastActivityLabel}
                      </p>
                    </div>
                    <GradientButton
                      size="sm"
                      variant="outline"
                      onClick={() => toast.success(`Sent reminder to ${sq.name}`)}
                    >
                      <Send className="h-3 w-3" />
                      Remind
                    </GradientButton>
                  </div>
                ))}
              </div>
            </div>
          </MotionCard>
        </div>
      </MotionItem>

      <ChartCard
        title="Active squads per hour"
        subtitle="Unique squads pushing commits or updating prototypes"
      >
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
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
              <Bar
                dataKey="activeSquads"
                name="Active squads"
                fill="#0891B2"
                radius={[4, 4, 0, 0]}
                animationDuration={reduced ? 0 : 500}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Squad Heartbeat Grid */}
      <MotionCard interactive={false} className="saas-card space-y-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              Squad Heartbeat
            </h2>
            <p className="text-[12.5px] text-[var(--text-muted)]">
              Select a squad to inspect its repository commit timeline
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search squad or repo..."
              className="w-full sm:w-56"
            />
            <Segmented<HeartbeatFilter>
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'All', label: 'All' },
                { value: 'Active', label: 'Active' },
                { value: 'Slowing', label: 'Slowing' },
                { value: 'Stalled', label: 'Stalled' },
              ]}
            />
          </div>
        </div>

        {filteredHeartbeats.length === 0 ? (
          <EmptyState
            title="No matching squads"
            description="Adjust the heartbeat status filter or search query to see tracked repositories."
          />
        ) : (
          <MotionList className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHeartbeats.map((sq, idx) => (
              <MotionListItem key={sq.id} index={idx}>
                <button
                  type="button"
                  onClick={() => setSelectedSquad(sq)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 p-4 text-left transition hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[14.5px] font-semibold text-[var(--text-primary)]">
                        {sq.name}
                      </p>
                      <p className="truncate font-mono text-[11.5px] text-[var(--text-muted)]">
                        {sq.repo}
                      </p>
                    </div>
                    <StatusChip
                      label={sq.status}
                      tone={
                        sq.status === 'Active'
                          ? 'success'
                          : sq.status === 'Slowing'
                            ? 'warning'
                            : 'danger'
                      }
                    />
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div className="text-[12px] text-[var(--text-secondary)]">
                      <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                        {sq.commits}
                      </span>{' '}
                      commits · <span>{sq.lastActivityLabel}</span>
                    </div>
                    <KpiSparkline data={sq.sparkline} stroke="var(--accent-primary)" />
                  </div>
                </button>
              </MotionListItem>
            ))}
          </MotionList>
        )}
      </MotionCard>

      <Drawer
        open={Boolean(selectedSquad)}
        onOpenChange={(o) => !o && setSelectedSquad(null)}
        title={selectedSquad ? `${selectedSquad.name} — Heartbeat` : ''}
        subtitle={selectedSquad?.repo}
      >
        {selectedSquad && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Status
                </p>
                <p className="mt-1 text-[17px] font-semibold text-[var(--text-primary)]">
                  {selectedSquad.status} · {selectedSquad.commits} commits
                </p>
              </div>
              <Activity className="h-5 w-5 text-[var(--accent-primary)]" />
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Squad Timeline
              </h3>
              {selectedSquad.timeline.map((step) => (
                <div
                  key={step.label}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 text-[13px]"
                >
                  <span className="font-medium text-[var(--text-primary)]">{step.label}</span>
                  <span className="font-mono text-[12px] text-[var(--text-muted)]">
                    {step.time}
                  </span>
                </div>
              ))}
            </div>

            <GradientButton
              className="w-full"
              onClick={() => {
                setSelectedSquad(null);
                toast.success(`Opened Broadcast composer for ${selectedSquad.name}`);
                navigate('/app/communications');
              }}
            >
              <Send className="h-3.5 w-3.5" />
              Nudge squad
            </GradientButton>
          </div>
        )}
      </Drawer>
    </MotionStack>
  );
};
