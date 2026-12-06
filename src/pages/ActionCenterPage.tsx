import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Shield } from 'lucide-react';
import { m } from 'framer-motion';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { SearchInput } from '@/components/ui/SearchInput';
import { StatusChip } from '@/components/ui/StatusChip';
import { Avatar } from '@/components/ui/Avatar';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { MotionCard, MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { AvatarStack } from '@/components/shared/AvatarStack';
import { CopyButton } from '@/components/shared/CopyButton';
import { useTeamsQuery } from '@/hooks/useDashboardData';
import { DEFAULT_BUCKETS } from '@/data/metadata';
import { FIXED_INITIATIVE } from '@/data/config';
import { REDUCED_FADE_VARIANTS, tabSlideZoom, useMotionPrefs } from '@/lib/motion';
import type { ActionBucket, TeamRecord } from '@/types';
import { cn } from '@/lib/utils';

const BUCKET_COLORS = ['#0A0A0A', '#3A3A3A', '#525252', '#6B6B6B', '#A3A3A3'];

export const ActionCenterPage: React.FC = () => {
  const { reduced } = useMotionPrefs();
  const { data = [] } = useTeamsQuery(FIXED_INITIATIVE.id);

  const [teams, setTeams] = useState<TeamRecord[]>([]);
  useEffect(() => {
    if (data.length > 0 && teams.length === 0) setTeams(data);
  }, [data, teams.length]);

  const [buckets, setBuckets] = useState<ActionBucket[]>(DEFAULT_BUCKETS);
  const [activeBucketId, setActiveBucketId] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverBucketId, setDragOverBucketId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [newBucketOpen, setNewBucketOpen] = useState(false);
  const [bucketName, setBucketName] = useState('');
  const [bucketColor, setBucketColor] = useState(BUCKET_COLORS[0]);
  const [accessControl, setAccessControl] = useState('All Modules');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teams.filter((t) => {
      const inBkt = activeBucketId === 'ALL' || t.bucketId === activeBucketId;
      const matchesQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.leaderName.toLowerCase().includes(q) ||
        t.leaderEmail.toLowerCase().includes(q);
      return inBkt && matchesQ;
    });
  }, [teams, activeBucketId, search]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const moveTeamToBucket = (teamId: string, bucketId: string) => {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, bucketId } : t)));
    const bName = buckets.find((b) => b.id === bucketId)?.name ?? 'Bucket';
    toast.success(`Moved team to "${bName}"`);
  };

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Squad Board"
        subtitle="Organize squads into permission buckets and track progress across Kanban stages."
        nextStep="Drag squads between columns as repos hit Demo Ready."
        action={
          <GradientButton onClick={() => setNewBucketOpen(true)}>
            <Plus className={cn('h-4', 'w-4')} />
            New Bucket
          </GradientButton>
        }
      />

      {/* Bucket Cards */}
      <MotionList className={cn('grid', 'grid-cols-1', 'gap-4', 'md:grid-cols-3')}>
        {buckets.map((bkt, idx) => {
          const count = teams.filter((t) => t.bucketId === bkt.id).length;
          const pct = teams.length ? Math.round((count / teams.length) * 100) : 0;
          const active = activeBucketId === bkt.id;
          return (
            <MotionListItem key={bkt.id} index={idx}>
              <MotionCard hoverable className="h-full">
                <button
                  type="button"
                  onClick={() => {
                    setActiveBucketId(active ? 'ALL' : bkt.id);
                    setPage(1);
                  }}
                  className={cn(
                    'data-card h-full w-full p-3.5 text-left shadow-card-light dark:shadow-card-dark',
                    active && 'ring-2 ring-[#0A0A0A]'
                  )}
                >
                  <div className={cn('flex', 'items-center', 'justify-between', 'gap-2')}>
                    <span
                      className={cn('inline-block', 'h-3.5', 'w-3.5', 'rounded-full')}
                      style={{ backgroundColor: bkt.color }}
                    />
                    <StatusChip label={bkt.moduleAccess} tone="brand" />
                  </div>
                  <h3 className={cn('mt-3', 'font-heading', 'text-base', 'font-bold', 'text-[var(--text-primary)]')}>
                    {bkt.name}
                  </h3>
                  <p className={cn('mt-1', 'text-[13px]', 'text-[var(--text-muted)]')}>{bkt.description}</p>
                  <div className={cn('mt-4', 'space-y-1.5')}>
                    <div className={cn('flex', 'justify-between', 'text-[13px]', 'font-bold')}>
                      <span>{count} teams</span>
                      <span className="tabular-nums">{pct}%</span>
                    </div>
                    <div className={cn('h-2', 'overflow-hidden', 'rounded-full', 'bg-[var(--surface-2)]')}>
                      <div
                        className={cn('h-full', 'rounded-full', 'transition-transform', 'duration-300', 'origin-left')}
                        style={{
                          transform: `scaleX(${pct / 100})`,
                          backgroundColor: bkt.color,
                        }}
                      />
                    </div>
                  </div>
                </button>
              </MotionCard>
            </MotionListItem>
          );
        })}
      </MotionList>

      {/* Toolbar */}
      <MotionCard interactive={false} className={cn('data-card', 'flex', 'flex-wrap', 'items-center', 'justify-between', 'gap-3', 'p-3.5', 'shadow-card-light', 'dark:shadow-card-dark')}>
        <div className={cn('flex', 'flex-wrap', 'items-center', 'gap-2.5')}>
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search team or leader..."
            className={cn('w-full', 'sm:w-64')}
          />
          <div className={cn('inline-flex', 'h-10', 'items-center', 'gap-1.5', 'rounded-xl', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-2)]', 'px-3')}>
            <Shield className={cn('h-4', 'w-4', 'text-zinc-800')} />
            <select
              aria-label="Module Access Control"
              value={accessControl}
              onChange={(e) => {
                setAccessControl(e.target.value);
                toast.info(`Access rule set to ${e.target.value}`);
              }}
              className={cn('bg-transparent', 'text-[13px]', 'font-semibold', 'focus:outline-none')}
            >
              <option>All Modules</option>
              <option>Submission Only</option>
              <option>Finale Demo</option>
            </select>
          </div>
        </div>

        <div className={cn('inline-flex', 'rounded-xl', 'border', 'border-[var(--border-subtle)]', 'p-1')}>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={cn(
              'inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold',
              viewMode === 'table' ? 'bg-[#0A0A0A] text-white' : 'text-[var(--text-muted)]'
            )}
          >
            <List className={cn('h-4', 'w-4')} />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={cn(
              'inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold',
              viewMode === 'kanban' ? 'bg-[#0A0A0A] text-white' : 'text-[var(--text-muted)]'
            )}
          >
            <LayoutGrid className={cn('h-4', 'w-4')} />
            Kanban
          </button>
        </div>
      </MotionCard>

      {viewMode === 'table' ? (
        <m.div
          key="table"
          custom={-1}
          variants={reduced ? REDUCED_FADE_VARIANTS : tabSlideZoom}
          initial="initial"
          animate="animate"
          className={cn('data-card', 'overflow-hidden', 'shadow-card-light', 'dark:shadow-card-dark')}
        >
            <div className="overflow-x-auto">
              <table className={cn('w-full', 'border-collapse', 'text-left', 'text-[14px]')}>
                <thead className={cn('border-b', 'border-[var(--border-subtle)]', 'bg-[var(--surface-2)]', 'text-[13px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-[var(--text-muted)]')}>
                  <tr>
                    <th className={cn('px-4', 'py-3')}>Team & Leader</th>
                    <th className={cn('px-4', 'py-3')}>Members</th>
                    <th className={cn('px-4', 'py-3')}>Bucket</th>
                    <th className={cn('px-4', 'py-3')}>Submission</th>
                    <th className={cn('px-4', 'py-3')}>Last Activity</th>
                  </tr>
                </thead>
                <tbody className={cn('divide-y', 'divide-[var(--border-subtle)]')}>
                  {paginated.map((team) => {
                    const bkt = buckets.find((b) => b.id === team.bucketId);
                    return (
                      <tr key={team.id} className="hover:bg-zinc-800/[0.04]">
                        <td className={cn('px-4', 'py-3.5')}>
                          <div className={cn('flex', 'items-center', 'gap-3')}>
                            <Avatar name={team.leaderName} size="md" />
                            <div>
                              <p className={cn('font-heading', 'font-bold')}>{team.name}</p>
                              <div className={cn('flex', 'items-center', 'gap-1', 'text-[13px]', 'text-[var(--text-muted)]')}>
                                <span>
                                  {team.leaderName} · {team.leaderEmail}
                                </span>
                                <CopyButton value={team.leaderEmail} />
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={cn('px-4', 'py-3.5')}>
                          <AvatarStack names={team.members.map((m) => m.name)} />
                        </td>
                        <td className={cn('px-4', 'py-3.5')}>
                          <select
                            aria-label={`Change bucket for ${team.name}`}
                            value={team.bucketId}
                            onChange={(e) => moveTeamToBucket(team.id, e.target.value)}
                            className={cn('h-9', 'rounded-xl', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-2)]', 'px-2.5', 'text-[13px]', 'font-semibold')}
                          >
                            {buckets.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                          {bkt && <span className="sr-only">{bkt.name}</span>}
                        </td>
                        <td className={cn('px-4', 'py-3.5')}>
                          <StatusChip
                            label={team.submissionStatus}
                            tone={
                              team.submissionStatus === 'Completed'
                                ? 'success'
                                : team.submissionStatus === 'In Review'
                                  ? 'warning'
                                  : 'neutral'
                            }
                          />
                        </td>
                        <td className={cn('px-4', 'py-3.5', 'text-[13px]', 'text-[var(--text-muted)]')}>
                          {team.lastActivity} · {team.submittedAt}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={pageSize}
              totalItems={filtered.length}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </m.div>
        ) : (
          /* Kanban View with drag-and-drop */
          <m.div
            key="kanban"
            custom={1}
            variants={reduced ? REDUCED_FADE_VARIANTS : tabSlideZoom}
            initial="initial"
            animate="animate"
            className={cn('grid', 'grid-cols-1', 'gap-4', 'lg:grid-cols-3')}
          >
            {buckets.map((bkt) => {
              const colTeams = filtered.filter((t) => t.bucketId === bkt.id).slice(0, 12);
              return (
                <div
                  key={bkt.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverBucketId !== bkt.id) setDragOverBucketId(bkt.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverBucketId === bkt.id) setDragOverBucketId(null);
                  }}
                  onDrop={(e) => {
                    const teamId = e.dataTransfer.getData('text/plain');
                    setDraggingId(null);
                    setDragOverBucketId(null);
                    if (teamId) moveTeamToBucket(teamId, bkt.id);
                  }}
                  className={cn(
                    'data-card flex flex-col p-3 shadow-card-light transition-colors dark:shadow-card-dark',
                    dragOverBucketId === bkt.id && 'ring-2 ring-[#0A0A0A]/50 bg-black/[0.04] dark:ring-white/50 dark:bg-white/[0.06]'
                  )}
                >
                  <div className={cn('mb-3', 'flex', 'items-center', 'justify-between', 'border-b', 'border-[var(--border-subtle)]', 'pb-3')}>
                    <div className={cn('flex', 'items-center', 'gap-2')}>
                      <span
                        className={cn('h-3', 'w-3', 'rounded-full')}
                        style={{ backgroundColor: bkt.color }}
                      />
                      <h3 className={cn('font-heading', 'text-sm', 'font-bold')}>{bkt.name}</h3>
                    </div>
                    <span className={cn('rounded-lg', 'bg-[var(--surface-2)]', 'px-2', 'py-0.5', 'text-[13px]', 'font-bold')}>
                      {filtered.filter((t) => t.bucketId === bkt.id).length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {colTeams.map((team) => {
                      const isDragging = draggingId === team.id;
                      return (
                        <m.div
                          key={team.id}
                          layout={!reduced}
                          draggable
                          onDragStart={(e) => {
                            setDraggingId(team.id);
                            (e as unknown as React.DragEvent<HTMLDivElement>).dataTransfer?.setData(
                              'text/plain',
                              team.id
                            );
                          }}
                          onDragEnd={() => {
                            setDraggingId(null);
                            setDragOverBucketId(null);
                          }}
                          animate={
                            reduced
                              ? undefined
                              : {
                                scale: isDragging ? 1.03 : 1,
                                opacity: isDragging ? 0.92 : 1,
                              }
                          }
                          whileHover={reduced ? undefined : { y: -2 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className={cn(
                            'cursor-grab rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-3.5 transition-colors hover:border-zinc-800',
                            isDragging && 'shadow-saas-hover cursor-grabbing ring-2 ring-[#0A0A0A]/40 dark:ring-white/40'
                          )}
                        >
                          <div className={cn('flex', 'items-center', 'justify-between', 'gap-2')}>
                            <p className={cn('font-heading', 'text-sm', 'font-bold')}>{team.name}</p>
                            <StatusChip
                              label={team.submissionStatus}
                              tone={team.submissionStatus === 'Completed' ? 'success' : 'warning'}
                            />
                          </div>
                          <p className={cn('mt-1', 'text-[13px]', 'text-[var(--text-muted)]')}>
                            {team.leaderName} · {team.teamSize} members
                          </p>
                          <div className={cn('mt-2.5', 'flex', 'items-center', 'gap-1')}>
                            {(['Idea', 'Repo', 'Commit', 'Demo'] as const).map((stage, sIdx) => {
                              const filled =
                                team.submissionStatus === 'Completed'
                                  ? sIdx <= 3
                                  : team.submissionStatus === 'In Review'
                                    ? sIdx <= 2
                                    : sIdx <= 1;
                              return (
                                <span
                                  key={stage}
                                  className={cn(
                                    'flex-1 rounded-full py-0.5 text-center text-[10px] font-bold uppercase tracking-wider',
                                    filled
                                      ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]'
                                      : 'bg-black/5 text-[var(--ink-3)] dark:bg-white/10'
                                  )}
                                >
                                  {stage}
                                </span>
                              );
                            })}
                          </div>
                        </m.div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </m.div>
        )}

      {/* New Bucket Modal */}
      <Modal
        open={newBucketOpen}
        onOpenChange={setNewBucketOpen}
        title="Create Squad Bucket"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!bucketName.trim()) return;
            const created: ActionBucket = {
              id: `bkt-${Date.now()}`,
              name: bucketName.trim(),
              color: bucketColor,
              moduleAccess: 'All Modules',
              description: 'Custom organizer cohort bucket.',
            };
            setBuckets((prev) => [...prev, created]);
            setBucketName('');
            setNewBucketOpen(false);
            toast.success(`Bucket "${created.name}" created`);
          }}
          className="space-y-4"
        >
          <div>
            <label className={cn('mb-1', 'block', 'text-[13px]', 'font-semibold')}>Bucket Name</label>
            <input
              required
              value={bucketName}
              onChange={(e) => setBucketName(e.target.value)}
              placeholder="e.g., Jury Choice Wildcards"
              className={cn('h-11', 'w-full', 'rounded-xl', 'border', 'border-[var(--border-subtle)]', 'bg-[var(--surface-2)]', 'px-3', 'text-sm')}
            />
          </div>
          <div>
            <label className={cn('mb-1.5', 'block', 'text-[13px]', 'font-semibold')}>Color Tag</label>
            <div className={cn('flex', 'gap-2')}>
              {BUCKET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBucketColor(c)}
                  aria-label={`Select color ${c}`}
                  className={cn(
                    'h-8 w-8 rounded-full border-2',
                    bucketColor === c ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className={cn('flex', 'justify-end', 'gap-2')}>
            <GradientButton variant="outline" type="button" onClick={() => setNewBucketOpen(false)}>
              Cancel
            </GradientButton>
            <GradientButton type="submit">Create Bucket</GradientButton>
          </div>
        </form>
      </Modal>
    </MotionStack>
  );
};
