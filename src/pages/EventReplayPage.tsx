import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { StatusChip } from '@/components/ui/StatusChip';
import { ChartTooltip } from '@/components/shared/ChartTooltip';
import { MotionCard, MotionItem, MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { CoinButton, Segmented } from '@/components/skeuo';
import { getReplayFrames } from '@/data/stream';
import { useMotionPrefs } from '@/lib/motion';

type SpeedKey = '1x' | '2x' | '4x';

export const EventReplayPage: React.FC = () => {
  const { reduced } = useMotionPrefs();
  const frames = useMemo(() => getReplayFrames(), []);
  const [cursor, setCursor] = useState(frames.length - 1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedKey>('1x');

  useEffect(() => {
    if (!playing) return;
    const intervalMs = speed === '4x' ? 220 : speed === '2x' ? 420 : 800;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setCursor((c) => {
        if (c >= frames.length - 1) {
          setPlaying(false);
          return c;
        }
        return c + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, speed, frames.length]);

  const current = frames[cursor] ?? frames[0];
  const visibleSeries = frames.slice(0, cursor + 1);
  const milestones = frames.filter((f) => f.milestone && f.hour <= current.hour);

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Event Replay"
        subtitle="Scrub through the 48-hour hackathon timeline to replay signups, squads, and commit surges."
        badge={<StatusChip label={`${current.label} · Hour ${current.hour}`} tone="neutral" />}
        secondaryActions={
          <Segmented<SpeedKey>
            value={speed}
            onChange={setSpeed}
            options={[
              { value: '1x', label: '1x' },
              { value: '2x', label: '2x' },
              { value: '4x', label: '4x' },
            ]}
          />
        }
      />

      {/* Scrubber Control Deck */}
      <MotionCard interactive={false} className="saas-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CoinButton
              onClick={() => {
                if (cursor >= frames.length - 1) setCursor(0);
                setPlaying((p) => !p);
              }}
              aria-label={playing ? 'Pause replay' : 'Play replay'}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </CoinButton>
            <CoinButton
              onClick={() => {
                setPlaying(false);
                setCursor(0);
              }}
              aria-label="Reset replay"
            >
              <RotateCcw className="h-4 w-4" />
            </CoinButton>
            <div className="ml-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                Playback Cursor
              </p>
              <p className="text-[15px] font-semibold tabular-nums text-[var(--text-primary)]">
                {current.label} ({Math.round((cursor / (frames.length - 1)) * 100)}%)
              </p>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={frames.length - 1}
            value={cursor}
            aria-label="Event replay timeline scrubber"
            onChange={(e) => {
              setPlaying(false);
              setCursor(Number(e.target.value));
            }}
            className="w-full accent-[var(--accent-primary)] sm:w-80"
          />
        </div>
      </MotionCard>

      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MotionListItem index={0}>
          <StatCard
            title="Registrations"
            value={current.registrations}
            contextText={`Recorded at ${current.label}`}
            icon={<Flag className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={1}>
          <StatCard
            title="Squads Formed"
            value={current.squads}
            contextText={`Recorded at ${current.label}`}
            icon={<Flag className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={2}>
          <StatCard
            title="Total Commits"
            value={current.commits}
            contextText={`Recorded at ${current.label}`}
            icon={<Flag className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={3}>
          <StatCard
            title="Submissions"
            value={current.submissions}
            contextText={`Recorded at ${current.label}`}
            icon={<Flag className="h-4 w-4" />}
          />
        </MotionListItem>
      </MotionList>

      <MotionItem>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <ChartCard
            className="lg:col-span-8"
            title="48h Momentum Curve"
            subtitle="Cumulative commits and prototype submissions up to playback cursor"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visibleSeries}>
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
                    dataKey="commits"
                    name="Commits"
                    stroke="#4F46E5"
                    fill="#4F46E5"
                    fillOpacity={0.14}
                    animationDuration={reduced ? 0 : 250}
                  />
                  <Area
                    type="monotone"
                    dataKey="submissions"
                    name="Submissions"
                    stroke="#0891B2"
                    fill="#0891B2"
                    fillOpacity={0.12}
                    animationDuration={reduced ? 0 : 250}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <MotionCard interactive={false} className="saas-card space-y-3 p-5 lg:col-span-4">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Unlocked Milestones
            </h3>
            <div className="space-y-2">
              {milestones.map((m) => (
                <div
                  key={m.hour}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 px-3 py-2.5 text-[13px]"
                >
                  <span className="font-medium text-[var(--text-primary)]">{m.milestone}</span>
                  <span className="font-mono text-[11.5px] font-semibold text-[var(--accent-primary)]">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </MotionCard>
        </div>
      </MotionItem>
    </MotionStack>
  );
};
