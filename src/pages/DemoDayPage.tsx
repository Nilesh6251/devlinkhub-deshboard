import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusChip } from '@/components/ui/StatusChip';
import { Skeleton } from '@/components/ui/Skeletons';
import { MotionCard, MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { CoinButton } from '@/components/skeuo';
import { FIXED_INITIATIVE } from '@/data/config';
import { useTeamsQuery } from '@/hooks/useDashboardData';
import { cn } from '@/lib/utils';

export const DemoDayPage: React.FC = () => {
  const { data: teams = [], isLoading } = useTeamsQuery(FIXED_INITIATIVE.id);
  const [queueIndex, setQueueIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [running, setRunning] = useState(false);

  const queue = teams.filter((t) => t.submissionStatus === 'Completed').slice(0, 12);
  const current = queue[queueIndex];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          toast.info('3-minute pitch timer finished');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleNextSquad = () => {
    if (!current) return;
    setCompletedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    setRunning(false);
    setSecondsLeft(180);
    setQueueIndex((i) => (i + 1 < queue.length ? i + 1 : 0));
    toast.success('Advanced stage to next squad');
  };

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Demo Day"
        subtitle="Stage presentation timer, live finalist queue, and instant repository and demo launch."
        badge={<StatusChip label={`${completedIds.length}/${queue.length} demoed`} tone="success" />}
      />

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : !current ? (
        <EmptyState
          title="No finalists queued yet"
          description="Submitted prototypes will appear in the Demo Day stage queue once teams submit."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Active Stage Spotlight */}
          <MotionCard interactive={false} className="saas-card space-y-5 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusChip label="On Stage Now" tone="live" />
              <span className="font-mono text-[12px] font-medium text-[var(--text-muted)]">
                Slot #{queueIndex + 1} of {queue.length}
              </span>
            </div>

            <div>
              <h2 className="text-[26px] font-semibold tracking-tight text-[var(--text-primary)]">
                {current.name}
              </h2>
              <p className="mt-1 text-[15px] font-medium text-[var(--text-secondary)]">
                {current.projectTitle}
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
                {current.summary}
              </p>
            </div>

            {/* Pitch Countdown */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/70 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <Timer className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Pitch Timer
                  </p>
                  <p className="text-[28px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
                    {mins}:{secs}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CoinButton
                  onClick={() => setRunning((r) => !r)}
                  aria-label={running ? 'Pause timer' : 'Start timer'}
                  title={running ? 'Pause timer' : 'Start timer'}
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </CoinButton>
                <CoinButton
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(180);
                  }}
                  aria-label="Reset timer"
                  title="Reset 3:00"
                >
                  <RotateCcw className="h-4 w-4" />
                </CoinButton>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-2">
                <GradientButton
                  variant="outline"
                  size="sm"
                  onClick={() => toast.info(current.repoUrl)}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  Open Repo
                </GradientButton>
                <GradientButton
                  variant="outline"
                  size="sm"
                  onClick={() => toast.info(current.demoUrl)}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Demo
                </GradientButton>
              </div>
              <GradientButton onClick={handleNextSquad}>
                Next Squad
                <ArrowRight className="h-3.5 w-3.5" />
              </GradientButton>
            </div>
          </MotionCard>

          {/* Stage Queue */}
          <MotionCard interactive={false} className="saas-card space-y-3 p-5 lg:col-span-5">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Stage Queue</h3>
            <MotionList className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {queue.map((sq, idx) => {
                const isActive = idx === queueIndex;
                const isDone = completedIds.includes(sq.id);
                return (
                  <MotionListItem key={sq.id} index={idx}>
                    <button
                      type="button"
                      onClick={() => {
                        setQueueIndex(idx);
                        setRunning(false);
                        setSecondsLeft(180);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition',
                        isActive
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/40 hover:border-[var(--border-hover)]'
                      )}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                          #{idx + 1} {sq.name}
                        </p>
                        <p className="truncate text-[12px] text-[var(--text-muted)]">
                          {sq.leaderName} · {sq.teamSize} builders
                        </p>
                      </div>
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : isActive ? (
                        <StatusChip label="Stage" tone="success" />
                      ) : (
                        <StatusChip label="Queued" tone="neutral" dot={false} />
                      )}
                    </button>
                  </MotionListItem>
                );
              })}
            </MotionList>
          </MotionCard>
        </div>
      )}
    </MotionStack>
  );
};
