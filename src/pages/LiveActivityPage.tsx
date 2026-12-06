import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { FileCheck2, MailOpen, Pause, Play, UserPlus, Users } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Avatar } from '@/components/ui/Avatar';
import { StatusChip } from '@/components/ui/StatusChip';
import { MotionCard, MotionItem, MotionStack } from '@/components/motion';
import { useLiveActivityQuery } from '@/hooks/useDashboardData';
import { FIXED_INITIATIVE } from '@/data/config';
import { MOTION_DURATIONS, MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';
import type { LiveActivityEvent } from '@/types';
import { cn } from '@/lib/utils';

const SAMPLE_BUILDERS = [
  'Ananya Kulkarni', 'Karthik Subramanian', 'Rohan Malhotra', 'Sneha Iyer',
  'Vikramaditya Rao', 'Priya Nair', 'Aditya Verma', 'Neha Joshi',
  'Siddharth Menon', 'Ishita Banerjee', 'Arjun Reddy', 'Meera Krishnan',
];
const SAMPLE_CITIES = [
  'Bengaluru', 'Pune', 'Hyderabad', 'Chennai', 'New Delhi', 'Noida', 'Kochi', 'Ahmedabad',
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
  const [liveCount, setLiveCount] = useState(142);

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
      setLiveCount((c) => c + 1);
    }, 3500);
    return () => clearInterval(id);
  }, [paused]);

  const filtered = useMemo(() => {
    if (filter === 'all') return events;
    return events.filter((e) => e.type === filter);
  }, [events, filter]);

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Live Feed"
        subtitle="Real-time builder stream across registrations, squad formations, commits, and submissions."
        nextStep="Filter by event type or pause the live stream to inspect commits."
        secondaryActions={
          <StatusChip label={paused ? 'Stream Paused' : 'Live Stream'} tone={paused ? 'warning' : 'live'} dot={!paused} />
        }
        action={
          <GradientButton variant="outline" onClick={() => setPaused((p) => !p)}>
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            {paused ? 'Resume Stream' : 'Pause Stream'}
          </GradientButton>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <MotionItem className="flex flex-wrap gap-2">
            {(['all', 'registration', 'team', 'submission', 'email'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  'min-h-[38px] rounded-xl px-3.5 text-[13px] font-semibold capitalize transition',
                  filter === f
                    ? 'bg-gradient-to-r from-[#0A0A0A] to-[#52525B] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)]'
                )}
              >
                {f}
              </button>
            ))}
          </MotionItem>

          <MotionCard interactive={false} className="data-card divide-y divide-[var(--border-subtle)] overflow-hidden shadow-card-light dark:shadow-card-dark">
            <AnimatePresence initial={false}>
              {filtered.map((evt, idx) => {
                const Icon = typeIcons[evt.type];
                return (
                  <m.div
                    key={evt.id}
                    initial={reduced || idx > 8 ? false : { opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: reduced ? 0.1 : MOTION_DURATIONS.fast,
                      ease: MOTION_EASINGS.enter,
                    }}
                    className="flex items-center justify-between gap-4 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={evt.actor} size="md" />
                      <div>
                        <p className="font-heading text-sm font-bold text-[var(--text-primary)]">
                          {evt.actor}
                        </p>
                        <p className="text-[14px] text-[var(--text-muted)]">{evt.detail}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800/12 text-zinc-950 dark:text-zinc-600">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-[13px] font-medium text-[var(--text-muted)]">
                        {evt.timestamp}
                      </span>
                    </div>
                  </m.div>
                );
              })}
            </AnimatePresence>
          </MotionCard>
        </div>

        {/* Right Now Side Panel */}
        <aside className="space-y-4 lg:col-span-4">
          <MotionCard className="data-card p-5 shadow-card-light dark:shadow-card-dark">
            <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
              Right now
            </h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-[#070B1F] p-4 text-white">
                <p className="text-[13px] text-slate-300">Active users online</p>
                <p className="mt-1 font-heading text-3xl font-extrabold tabular-nums text-zinc-600">
                  {liveCount}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-4">
                <p className="text-[13px] text-[var(--text-muted)]">Submissions in last hour</p>
                <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                  19
                </p>
              </div>
            </div>
          </MotionCard>
        </aside>
      </div>
    </MotionStack>
  );
};
