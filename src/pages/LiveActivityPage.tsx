import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { FileCheck2, MailOpen, Pause, Play, UserPlus, Users } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Avatar } from '@/components/ui/Avatar';
import { StatusChip } from '@/components/ui/StatusChip';
import { EmptyState } from '@/components/ui/EmptyState';
import { MotionCard, MotionItem, MotionStack } from '@/components/motion';
import { useLiveActivityQuery } from '@/hooks/useDashboardData';
import { FIXED_INITIATIVE } from '@/data/config';
import { MOTION_DURATIONS, MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';
import type { LiveActivityEvent } from '@/types';
import { cn } from '@/lib/utils';

const SAMPLE_BUILDERS = [
  'Ananya Kulkarni',
  'Karthik Subramanian',
  'Rohan Malhotra',
  'Sneha Iyer',
  'Vikramaditya Rao',
  'Priya Nair',
  'Aditya Verma',
  'Neha Joshi',
  'Siddharth Menon',
  'Ishita Banerjee',
  'Arjun Reddy',
  'Meera Krishnan',
];
const SAMPLE_CITIES = [
  'Bengaluru',
  'Pune',
  'Hyderabad',
  'Chennai',
  'New Delhi',
  'Noida',
  'Kochi',
  'Ahmedabad',
];

const typeIcons = {
  registration: UserPlus,
  team: Users,
  submission: FileCheck2,
  email: MailOpen,
};

export const LiveActivityPage: React.FC = () => {
  const { reduced } = useMotionPrefs();
  const { data = [] } = useLiveActivityQuery(FIXED_INITIATIVE.id);

  const [events, setEvents] = useState<LiveActivityEvent[]>([]);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState<'all' | LiveActivityEvent['type']>('all');
  const [streamedCount, setStreamedCount] = useState(0);

  useEffect(() => {
    if (data.length > 0 && events.length === 0) {
      setEvents(data);
    }
  }, [data, events.length]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const types: LiveActivityEvent['type'][] = ['registration', 'team', 'submission', 'email'];
      const chosen = types[Math.floor(Math.random() * types.length)];
      const actor = SAMPLE_BUILDERS[Math.floor(Math.random() * SAMPLE_BUILDERS.length)];
      const city = SAMPLE_CITIES[Math.floor(Math.random() * SAMPLE_CITIES.length)];
      const newEvt: LiveActivityEvent = {
        id: `evt-${Date.now()}`,
        type: chosen,
        actor,
        detail:
          chosen === 'registration'
            ? `Completed verified signup from ${city}`
            : chosen === 'team'
              ? 'Joined a 3-member hackathon squad'
              : chosen === 'submission'
                ? 'Uploaded updated repository commit & demo URL'
                : 'Opened submission deadline reminder email',
        timestamp: 'Just now',
        secondsAgo: 1,
      };
      setEvents((prev) => [newEvt, ...prev].slice(0, 30));
      setStreamedCount((c) => c + 1);
    }, 3500);
    return () => clearInterval(id);
  }, [paused]);

  const filtered = useMemo(() => {
    if (filter === 'all') return events;
    return events.filter((e) => e.type === filter);
  }, [events, filter]);

  const submissionCount = useMemo(
    () => events.filter((e) => e.type === 'submission').length,
    [events]
  );

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Live Feed"
        subtitle="Real-time builder activity across registrations, squad formations, submissions, and email opens."
        badge={
          <StatusChip
            label={paused ? 'Stream Paused' : 'Live Stream'}
            tone={paused ? 'warning' : 'live'}
            dot={!paused}
          />
        }
        action={
          <GradientButton variant="outline" onClick={() => setPaused((p) => !p)}>
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? 'Resume Stream' : 'Pause Stream'}
          </GradientButton>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <MotionItem className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] p-1">
            {(['all', 'registration', 'team', 'submission', 'email'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  'min-h-[30px] rounded-lg px-3 text-[12.5px] font-medium capitalize transition',
                  filter === f
                    ? 'bg-[var(--surface-card)] font-semibold text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {f}
              </button>
            ))}
          </MotionItem>

          <MotionCard
            interactive={false}
            className="data-card divide-y divide-[var(--border-subtle)] overflow-hidden"
          >
            {filtered.length === 0 ? (
              <EmptyState
                title="No activity in this category yet"
                description="Events will appear here automatically as builders interact with the platform."
                className="border-none"
              />
            ) : (
              <AnimatePresence initial={false}>
                {filtered.map((evt, idx) => {
                  const Icon = typeIcons[evt.type];
                  return (
                    <m.div
                      key={evt.id}
                      initial={reduced || idx > 8 ? false : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: reduced ? 0.1 : MOTION_DURATIONS.fast,
                        ease: MOTION_EASINGS.enter,
                      }}
                      className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-[var(--surface-hover)]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={evt.actor} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                            {evt.actor}
                          </p>
                          <p className="truncate text-[13px] text-[var(--text-secondary)]">
                            {evt.detail}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--accent-primary)]">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-[12px] font-medium text-[var(--text-muted)]">
                          {evt.timestamp}
                        </span>
                      </div>
                    </m.div>
                  );
                })}
              </AnimatePresence>
            )}
          </MotionCard>
        </div>

        {/* Stream Summary Panel */}
        <aside className="space-y-4 lg:col-span-4">
          <MotionCard interactive={false} className="data-card p-5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Session Snapshot
            </h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-[#0B1120] p-4 text-white">
                <p className="text-[12px] font-medium text-slate-300">Buffered stream events</p>
                <p className="mt-1 text-[28px] font-semibold tabular-nums text-cyan-300">
                  {events.length}
                </p>
                <p className="mt-1 text-[11.5px] text-slate-400">
                  +{streamedCount} received since opening feed
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-4">
                <p className="text-[12px] font-medium text-[var(--text-muted)]">
                  Submissions in feed
                </p>
                <p className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {submissionCount}
                </p>
              </div>
            </div>
          </MotionCard>
        </aside>
      </div>
    </MotionStack>
  );
};
