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
import { KpiSparkline } from '@/components/shared/KpiSparkline';
import { MotionCard, MotionItem, MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { Chip, Segmented, StickyNote } from '@/components/skeuo';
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
    () => heartbeats.filter((h) => h.status === 'Stalled').slice(0, 3),
    [heartbeats]
  );

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Build Pulse"
        subtitle="Live engineering telemetry across active hackathon repositories and squad velocity."
        nextStep="Nudge stalled squads before the prototype submission freeze."
        secondaryActions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Chip label={`Live · ${lastUpdated}`} tone="success" />
            <Segmented<RangeKey>
              value={range}
              onChange={setRange}
              options={[
                { value: '6h', label: 'Last 6h' },
                { value: '24h', label: '24h' },
                { value: '48h', label: '48h' },
                { value: 'All', label: 'All' },
              ]}
            />
          </div>
        }
      />

      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MotionListItem index={0}>
          <StatCard
            title="Commits (last hour)"
            value={148 + liveCommitsDelta}
            deltaPercent={16.2}
            deltaLabel="vs prev hour"
            icon={<GitCommitHorizontal className="h-5 w-5" />}
          />
        </MotionListItem>
        <MotionListItem index={1}>
          <StatCard
            title="Active squads now"
            value={heartbeats.filter((h) => h.status === 'Active').length * 36}
            deltaPercent={8.4}
            deltaLabel="last 60m"
            icon={<Users className="h-5 w-5" />}
          />
        </MotionListItem>
        <MotionListItem index={2}>
          <StatCard
            title="Stalled squads"
            value={stalledSquads.length * 14}
            deltaPercent={-4.5}
            deltaLabel="need nudge"
            icon={<AlertCircle className="h-5 w-5" />}
          />
        </MotionListItem>
        <MotionListItem index={3}>
          <StatCard
            title="Repos created"
            value={initialEvents.filter((e) => e.type === 'repo_created').length * 32}
            deltaPercent={11.0}
            deltaLabel="verified GitHub"
            icon={<GitBranch className="h-5 w-5" />}
          />
        </MotionListItem>
      </MotionList>

      <MotionItem>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <ChartCard
            className="lg:col-span-8"
            title="Commits per hour"
            subtitle="Actual repo commit velocity vs expected sprint pace"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pulseInkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0A0A0A" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#0A0A0A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D4D4D4" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B6B6B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B6B6B' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="expected"
                    name="Expected pace"
                    stroke="#6B6B6B"
                    strokeDasharray="4 4"
                    fill="transparent"
                    animationDuration={reduced ? 0 : 400}
                  />
                  <Area
                    type="monotone"
                    dataKey="commits"
                    name="Commits"
                    stroke="#0A0A0A"
                    strokeWidth={2.5}
                    fill="url(#pulseInkGrad)"
                    animationDuration={reduced ? 0 : 500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="lg:col-span-4">
            <StickyNote title="Needs a nudge" className="h-full">
              <div className="space-y-3">
                <p>No commits for 8+ hours on these squads:</p>
                <div className="space-y-2.5 font-sans">
                  {stalledSquads.map((sq) => (
                    <div
                      key={sq.id}
                      className="raised flex items-center justify-between gap-2 rounded-xl p-2.5 text-[13px]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[var(--ink)]">{sq.name}</p>
                        <p className="font-mono text-[11px] text-[var(--ink-3)]">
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
            </StickyNote>
          </div>
        </div>
      </MotionItem>

      <ChartCard
        title="Active squads per hour"
        subtitle="Unique squads pushing commits or updating prototypes"
      >
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D4D4D4" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B6B6B' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6B6B6B' }} />
              <Tooltip />
              <Bar
                dataKey="activeSquads"
                name="Active squads"
                fill="#0A0A0A"
                radius={[6, 6, 0, 0]}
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
            <h2 className="font-serif text-lg font-bold text-[var(--ink)]">Squad heartbeat</h2>
            <p className="text-[13px] text-[var(--ink-3)]">
              Click any squad tile to inspect its commit timeline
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
            description="Adjust the heartbeat status filter or search query."
          />
        ) : (
          <MotionList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHeartbeats.map((sq, idx) => (
              <MotionListItem key={sq.id} index={idx}>
                <button
                  type="button"
                  onClick={() => setSelectedSquad(sq)}
                  className="raised w-full p-4 text-left transition hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-serif text-base font-bold text-[var(--ink)]">
                        {sq.name}
                      </p>
                      <p className="truncate font-mono text-[12px] text-[var(--ink-3)]">
                        {sq.repo}
                      </p>
                    </div>
                    <Chip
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
                    <div className="text-[12px] text-[var(--ink-2)]">
                      <span className="font-bold tabular-nums">{sq.commits}</span> commits ·{' '}
                      <span>{sq.lastActivityLabel}</span>
                    </div>
                    <KpiSparkline data={sq.sparkline} stroke="#0A0A0A" />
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
            <div className="inset flex items-center justify-between p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                  Status
                </p>
                <p className="mt-1 font-serif text-lg font-bold text-[var(--ink)]">
                  {selectedSquad.status} · {selectedSquad.commits} commits
                </p>
              </div>
              <Activity className="h-5 w-5 text-[var(--ink)]" />
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                Squad Timeline
              </h3>
              {selectedSquad.timeline.map((step) => (
                <div
                  key={step.label}
                  className="flex items-center justify-between rounded-xl border border-black/10 p-3 text-[13px] dark:border-white/10"
                >
                  <span className="font-semibold text-[var(--ink)]">{step.label}</span>
                  <span className="font-mono text-[12px] text-[var(--ink-3)]">{step.time}</span>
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
              <Send className="h-4 w-4" />
              Nudge squad
            </GradientButton>
          </div>
        )}
      </Drawer>
    </MotionStack>
  );
};
