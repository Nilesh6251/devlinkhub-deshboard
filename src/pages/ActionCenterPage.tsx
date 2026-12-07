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
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { MotionCard, MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { AvatarStack } from '@/components/shared/AvatarStack';
import { CopyButton } from '@/components/shared/CopyButton';
import { useTeamsQuery } from '@/hooks/useDashboardData';
import { DEFAULT_BUCKETS } from '@/data/metadata';
import { FIXED_INITIATIVE } from '@/data/config';
import { REDUCED_FADE_VARIANTS, tabSlideZoom, useMotionPrefs } from '@/lib/motion';
import type { ActionBucket, TeamRecord } from '@/types';
import { cn } from '@/lib/utils';

const BUCKET_COLORS = ['#4F46E5', '#0891B2', '#D97706', '#16A34A', '#64748B'];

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
    toast.success(`Moved squad to "${bName}"`);
  };

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Squad Board"
        subtitle="Organize squads into cohort buckets, configure stage permissions, and manage Kanban progression."
        action={
          <GradientButton onClick={() => setNewBucketOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            New Bucket
          </GradientButton>
        }
      />

      {/* Bucket Summary Cards */}
      <MotionList className="grid grid-cols-1 gap-4 md:grid-cols-3">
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
                    'data-card flex h-full w-full flex-col justify-between p-4 text-left',
                    active && 'ring-2 ring-[var(--accent-primary)]'
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ backgroundColor: bkt.color }}
                      />
                      <StatusChip label={bkt.moduleAccess} tone="brand" dot={false} />
                    </div>
                    <h3 className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">
                      {bkt.name}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                      {bkt.description}
                    </p>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-[12.5px] font-semibold">
                      <span className="text-[var(--text-primary)]">{count} squads</span>
                      <span className="tabular-nums text-[var(--text-muted)]">{pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div
                        className="h-full origin-left rounded-full transition-transform duration-300"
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
      <MotionCard
        interactive={false}
        className="data-card flex flex-wrap items-center justify-between gap-3 p-3.5"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search team or leader..."
            className="w-full sm:w-64"
          />
          <div className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3">
            <Shield className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <select
              aria-label="Module Access Control"
              value={accessControl}
              onChange={(e) => {
                setAccessControl(e.target.value);
                toast.info(`Access rule set to ${e.target.value}`);
              }}
              className="bg-transparent text-[12.5px] font-medium text-[var(--text-primary)] focus:outline-none"
            >
              <option value="All Modules">All Modules</option>
              <option value="Submission Only">Submission Only</option>
              <option value="Finale Demo">Finale Demo</option>
            </select>
          </div>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] p-1">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={cn(
              'inline-flex min-h-[28px] items-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition',
              viewMode === 'table'
                ? 'bg-[var(--surface-card)] font-semibold text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            <List className="h-3.5 w-3.5" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={cn(
              'inline-flex min-h-[28px] items-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition',
              viewMode === 'kanban'
                ? 'bg-[var(--surface-card)] font-semibold text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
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
          className="data-card overflow-hidden"
        >
          {paginated.length === 0 ? (
            <EmptyState
              title="No squads in this bucket"
              description="Try clearing your search or selecting a different cohort bucket."
              className="border-none"
            />
          ) : (
            <>
              {/* Mobile Card List */}
              <div className="divide-y divide-[var(--border-subtle)] md:hidden">
                {paginated.map((team) => (
                  <div key={team.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{team.name}</p>
                        <p className="text-[12px] text-[var(--text-muted)]">
                          {team.leaderName} · {team.lastActivity}
                        </p>
                      </div>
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
                    </div>
                    <select
                      aria-label={`Change bucket for ${team.name}`}
                      value={team.bucketId}
                      onChange={(e) => moveTeamToBucket(team.id, e.target.value)}
                      className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 text-[12.5px] font-medium text-[var(--text-primary)]"
                    >
                      {buckets.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    <tr>
                      <th className="px-4 py-2.5">Team &amp; Leader</th>
                      <th className="px-4 py-2.5">Members</th>
                      <th className="px-4 py-2.5">Bucket</th>
                      <th className="px-4 py-2.5">Submission</th>
                      <th className="px-4 py-2.5">Last Activity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {paginated.map((team) => {
                      const bkt = buckets.find((b) => b.id === team.bucketId);
                      return (
                        <tr
                          key={team.id}
                          className="transition-colors hover:bg-[var(--surface-hover)]"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Avatar name={team.leaderName} size="sm" />
                              <div>
                                <p className="font-medium text-[var(--text-primary)]">{team.name}</p>
                                <div className="flex items-center gap-1 text-[12px] text-[var(--text-muted)]">
                                  <span>
                                    {team.leaderName} · {team.leaderEmail}
                                  </span>
                                  <CopyButton value={team.leaderEmail} />
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <AvatarStack names={team.members.map((m) => m.name)} />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Change bucket for ${team.name}`}
                              value={team.bucketId}
                              onChange={(e) => moveTeamToBucket(team.id, e.target.value)}
                              className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 text-[12.5px] font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                            >
                              {buckets.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.name}
                                </option>
                              ))}
                            </select>
                            {bkt && <span className="sr-only">{bkt.name}</span>}
                          </td>
                          <td className="px-4 py-3">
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
                          <td className="px-4 py-3 text-[12.5px] text-[var(--text-muted)] tabular-nums">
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
            </>
          )}
        </m.div>
      ) : (
        /* Kanban View */
        <m.div
          key="kanban"
          custom={1}
          variants={reduced ? REDUCED_FADE_VARIANTS : tabSlideZoom}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 gap-4 lg:grid-cols-3"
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
                  'data-card flex flex-col p-3.5 transition-colors',
                  dragOverBucketId === bkt.id &&
                    'ring-2 ring-[var(--accent-primary)]/40 bg-[var(--accent-soft)]'
                )}
              >
                <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: bkt.color }}
                    />
                    <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {bkt.name}
                    </h3>
                  </div>
                  <span className="rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-[12px] font-semibold tabular-nums text-[var(--text-secondary)]">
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
                                scale: isDragging ? 1.02 : 1,
                                opacity: isDragging ? 0.92 : 1,
                              }
                        }
                        whileHover={reduced ? undefined : { y: -1.5 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className={cn(
                          'cursor-grab rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-3 transition-colors hover:border-[var(--border-hover)]',
                          isDragging &&
                            'cursor-grabbing shadow-lg ring-2 ring-[var(--accent-primary)]/40'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                            {team.name}
                          </p>
                          <StatusChip
                            label={team.submissionStatus}
                            tone={team.submissionStatus === 'Completed' ? 'success' : 'warning'}
                          />
                        </div>
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                          {team.leaderName} · {team.teamSize} members
                        </p>
                        <div className="mt-2.5 flex items-center gap-1">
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
                                  'flex-1 rounded-md py-0.5 text-center text-[10px] font-semibold uppercase tracking-wider',
                                  filled
                                    ? 'bg-[var(--accent-primary)] text-white'
                                    : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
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
        description="Group squads for targeted judging tracks or communications."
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
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Bucket Name
            </label>
            <Input
              required
              value={bucketName}
              onChange={(e) => setBucketName(e.target.value)}
              placeholder="e.g., Jury Choice Wildcards"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Color Tag
            </label>
            <div className="flex gap-2">
              {BUCKET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBucketColor(c)}
                  aria-label={`Select color ${c}`}
                  className={cn(
                    'h-7 w-7 rounded-full border-2 transition',
                    bucketColor === c
                      ? 'scale-110 border-[var(--text-primary)]'
                      : 'border-transparent'
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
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
