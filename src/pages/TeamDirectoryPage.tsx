import React, { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { ExternalLink, GitBranch, Sparkles, UserPlus, UsersRound } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { DataTable } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Avatar } from '@/components/ui/Avatar';
import { Drawer } from '@/components/ui/Drawer';
import { StatusChip } from '@/components/ui/StatusChip';
import { GradientButton } from '@/components/ui/GradientButton';
import {
  MotionCard,
  MotionItem,
  MotionList,
  MotionListItem,
  MotionStack,
  MotionTabs,
} from '@/components/motion';
import { CopyButton } from '@/components/shared/CopyButton';
import { useDebouncedValue, useParticipantsQuery, useTeamsQuery } from '@/hooks/useDashboardData';
import { FIXED_INITIATIVE } from '@/data/config';
import type { TeamRecord } from '@/types';

type TeamTab = 'directory' | 'matching';

export const TeamDirectoryPage: React.FC = () => {
  const { data: teams = [], isLoading } = useTeamsQuery(FIXED_INITIATIVE.id);
  const { data: participants = [] } = useParticipantsQuery(FIXED_INITIATIVE.id);

  const [activeTab, setActiveTab] = useState<TeamTab>('directory');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 200);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerTeam, setDrawerTeam] = useState<TeamRecord | null>(null);
  const [drawerMode, setDrawerMode] = useState<'profile' | 'submission'>('submission');

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.leaderName.toLowerCase().includes(q) ||
        t.skills.some((s) => s.toLowerCase().includes(q))
    );
  }, [teams, debouncedSearch]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const soloSuggestions = useMemo(() => {
    const solos = participants.filter((p) => !p.teamId).slice(0, 8);
    return solos.map((p, idx) => ({
      participant: p,
      suggestedTeam: teams[idx % Math.max(1, teams.length)],
      matchPercent: 94 - idx * 3,
      missingRole: ['Frontend & UX', 'Backend API', 'ML & Python', 'DevOps'][idx % 4],
    }));
  }, [participants, teams]);

  const columns = useMemo<ColumnDef<TeamRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Squad',
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)]">
              <UsersRound className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-[var(--text-primary)]">{row.original.name}</p>
              <p className="font-mono text-[11.5px] text-[var(--text-muted)]">{row.original.id}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'leaderName',
        header: 'Squad Leader',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[var(--text-primary)]">{row.original.leaderName}</p>
            <div className="flex items-center gap-1 text-[12px] text-[var(--text-muted)]">
              <span>{row.original.leaderEmail}</span>
              <CopyButton value={row.original.leaderEmail} />
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'teamSize',
        header: 'Size',
        cell: ({ row }) => (
          <span className="font-medium tabular-nums text-[var(--text-secondary)]">
            {row.original.teamSize} members
          </span>
        ),
      },
      {
        id: 'skills',
        header: 'Stack',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.skills.map((s) => (
              <StatusChip key={s} label={s} tone="neutral" dot={false} />
            ))}
          </div>
        ),
      },
      {
        accessorKey: 'submissionStatus',
        header: 'Submission',
        cell: ({ row }) => (
          <StatusChip
            label={row.original.submissionStatus}
            tone={
              row.original.submissionStatus === 'Completed'
                ? 'success'
                : row.original.submissionStatus === 'In Review'
                  ? 'warning'
                  : 'neutral'
            }
          />
        ),
      },
      {
        id: 'actions',
        header: 'Inspect',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDrawerMode('profile');
                setDrawerTeam(row.original);
              }}
              className="text-[12.5px] font-medium text-[var(--accent-primary)] hover:underline"
            >
              Profile
            </button>
            <span className="text-[var(--text-muted)]">·</span>
            <button
              type="button"
              onClick={() => {
                setDrawerMode('submission');
                setDrawerTeam(row.original);
              }}
              className="text-[12.5px] font-medium text-[var(--accent-primary)] hover:underline"
            >
              Submission
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Squads"
        subtitle="Inspect squad rosters, linked repositories, submission readiness, and solo-builder matching."
      />

      <MotionTabs<TeamTab>
        value={activeTab}
        onChange={setActiveTab}
        layoutId="team-dir-tab-pill"
        items={[
          { value: 'directory', label: `All Teams (${teams.length})` },
          { value: 'matching', label: 'Team Matching' },
        ]}
      >
        {activeTab === 'directory' && (
          <div className="space-y-4">
            <MotionCard
              interactive={false}
              className="data-card flex flex-wrap items-center justify-between gap-3 p-3.5"
            >
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search team, leader, or skill..."
                className="w-full sm:w-80"
              />
              <span className="text-[12.5px] font-medium text-[var(--text-muted)] tabular-nums">
                Showing {filtered.length} squads
              </span>
            </MotionCard>

            <MotionItem>
              <DataTable
                data={paginated}
                columns={columns}
                loading={isLoading}
                emptyTitle="No matching squads"
                emptyDescription="Try searching by another squad name, leader, or skill tag."
                mobileCardRender={(t) => (
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{t.name}</p>
                        <p className="text-[12px] text-[var(--text-muted)]">
                          Led by {t.leaderName} · {t.teamSize} members
                        </p>
                      </div>
                      <StatusChip
                        label={t.submissionStatus}
                        tone={
                          t.submissionStatus === 'Completed'
                            ? 'success'
                            : t.submissionStatus === 'In Review'
                              ? 'warning'
                              : 'neutral'
                        }
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {t.skills.map((s) => (
                        <StatusChip key={s} label={s} tone="neutral" dot={false} />
                      ))}
                    </div>
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerMode('profile');
                          setDrawerTeam(t);
                        }}
                        className="text-[12.5px] font-medium text-[var(--accent-primary)] hover:underline"
                      >
                        View profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerMode('submission');
                          setDrawerTeam(t);
                        }}
                        className="text-[12.5px] font-medium text-[var(--accent-primary)] hover:underline"
                      >
                        View submission
                      </button>
                    </div>
                  </div>
                )}
                footer={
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
                }
              />
            </MotionItem>
          </div>
        )}

        {activeTab === 'matching' && (
          <MotionList className="grid gap-4 md:grid-cols-2">
            {soloSuggestions.map((item, idx) => (
              <MotionListItem key={item.participant.id} index={idx}>
                <MotionCard
                  hoverable
                  className="data-card flex flex-col justify-between gap-4 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={item.participant.fullName} size="md" />
                      <div>
                        <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                          {item.participant.fullName}
                        </p>
                        <p className="text-[12.5px] text-[var(--text-muted)]">
                          {item.participant.college} · {item.participant.city}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <Sparkles className="h-3 w-3" />
                      {item.matchPercent}% Match
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.participant.skills.map((sk) => (
                      <StatusChip key={sk} label={sk} tone="brand" dot={false} />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <span className="text-[12.5px] text-[var(--text-secondary)]">
                      Suggested for{' '}
                      <strong className="font-semibold text-[var(--text-primary)]">
                        {item.suggestedTeam?.name}
                      </strong>{' '}
                      <span className="text-[var(--text-muted)]">({item.missingRole})</span>
                    </span>
                    <GradientButton
                      size="sm"
                      onClick={() =>
                        toast.success(
                          `Invited ${item.participant.fullName} to join ${item.suggestedTeam?.name}`
                        )
                      }
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Invite to team
                    </GradientButton>
                  </div>
                </MotionCard>
              </MotionListItem>
            ))}
          </MotionList>
        )}
      </MotionTabs>

      <Drawer
        open={Boolean(drawerTeam)}
        onOpenChange={(o) => !o && setDrawerTeam(null)}
        title={
          drawerTeam
            ? `${drawerTeam.name} — ${drawerMode === 'profile' ? 'Profile' : 'Submission'}`
            : ''
        }
        subtitle={drawerTeam?.problemStatement}
      >
        {drawerTeam && (
          <div className="space-y-5">
            {drawerMode === 'submission' && (
              <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-4">
                <div className="flex items-center justify-between">
                  <StatusChip
                    label={drawerTeam.submissionStatus}
                    tone={drawerTeam.submissionStatus === 'Completed' ? 'success' : 'warning'}
                  />
                  <span className="text-[12px] text-[var(--text-muted)]">
                    {drawerTeam.submittedAt}
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {drawerTeam.projectTitle}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {drawerTeam.summary}
                  </p>
                </div>
                <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-mono font-medium text-[var(--text-primary)]">
                      main · {drawerTeam.lastActivity}
                    </span>
                    <StatusChip label="Verified Repo" tone="info" dot={false} />
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <span className="h-full bg-indigo-600" style={{ width: '58%' }} title="TypeScript 58%" />
                    <span className="h-full bg-cyan-600" style={{ width: '27%' }} title="Python 27%" />
                    <span className="h-full bg-slate-400" style={{ width: '15%' }} title="CSS 15%" />
                  </div>
                  <p className="text-[11.5px] text-[var(--text-muted)]">
                    TypeScript 58% · Python 27% · CSS 15%
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <GradientButton
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info(drawerTeam.repoUrl)}
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    GitHub Repo
                  </GradientButton>
                  <GradientButton size="sm" onClick={() => toast.info(drawerTeam.demoUrl)}>
                    <ExternalLink className="h-3.5 w-3.5" />
                    Live Demo
                  </GradientButton>
                </div>
              </div>
            )}

            <div>
              <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Squad Members ({drawerTeam.teamSize})
              </h4>
              <div className="space-y-2">
                {drawerTeam.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar name={m.name} size="sm" />
                      <div>
                        <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                          {m.name}
                        </p>
                        <p className="text-[12px] text-[var(--text-muted)]">{m.email}</p>
                      </div>
                    </div>
                    <StatusChip label={m.role} tone={m.role === 'Leader' ? 'brand' : 'neutral'} dot={false} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </MotionStack>
  );
};
