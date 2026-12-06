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
import { MotionCard, MotionItem, MotionList, MotionListItem, MotionStack, MotionTabs } from '@/components/motion';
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

  // Solo builders suggested into matched teams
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
        header: 'Team',
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-800/12 text-zinc-950 dark:text-zinc-600">
              <UsersRound className="h-4 w-4" />
            </div>
            <div>
              <p className="font-heading font-bold">{row.original.name}</p>
              <p className="text-[13px] text-[var(--text-muted)]">{row.original.id}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'leaderName',
        header: 'Team Leader',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold">{row.original.leaderName}</p>
            <div className="flex items-center gap-1 text-[13px] text-[var(--text-muted)]">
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
          <span className="font-semibold tabular-nums">{row.original.teamSize} members</span>
        ),
      },
      {
        id: 'skills',
        header: 'Skills',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.skills.map((s) => (
              <StatusChip key={s} label={s} tone="neutral" />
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
              className="text-[13px] font-semibold text-zinc-950 hover:underline dark:text-zinc-600"
            >
              View profile
            </button>
            <span className="text-[var(--text-muted)]">·</span>
            <button
              type="button"
              onClick={() => {
                setDrawerMode('submission');
                setDrawerTeam(row.original);
              }}
              className="text-[13px] font-semibold text-zinc-950 hover:underline dark:text-zinc-600"
            >
              View submission
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Squads"
        subtitle="Inspect squad rosters, GitHub repos, commit activity, and match solo builders."
        nextStep="Open any squad submission to inspect repo languages and commits."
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
            <MotionCard interactive={false} className="data-card flex flex-wrap items-center justify-between gap-3 p-3.5 shadow-card-light dark:shadow-card-dark">
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search team, leader, or skill..."
                className="w-full sm:w-80"
              />
              <span className="text-[13px] font-semibold text-[var(--text-muted)]">
                Showing {filtered.length} squads
              </span>
            </MotionCard>

            <MotionItem>
              <DataTable
                data={paginated}
                columns={columns}
                loading={isLoading}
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
                  className="data-card flex flex-col justify-between gap-4 p-5 shadow-card-light dark:shadow-card-dark"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={item.participant.fullName} size="md" />
                      <div>
                        <p className="font-heading text-sm font-bold">
                          {item.participant.fullName}
                        </p>
                        <p className="text-[13px] text-[var(--text-muted)]">
                          {item.participant.college} · {item.participant.city}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[13px] font-bold text-emerald-700 dark:text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      {item.matchPercent}% Match
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.participant.skills.map((sk) => (
                      <StatusChip key={sk} label={sk} tone="brand" />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <span className="text-[13px] text-[var(--text-muted)]">
                      Suggested for <strong>{item.suggestedTeam?.name}</strong> ({item.missingRole})
                    </span>
                    <GradientButton
                      size="sm"
                      onClick={() =>
                        toast.success(
                          `Invited ${item.participant.fullName} to join ${item.suggestedTeam?.name}`
                        )
                      }
                    >
                      <UserPlus className="h-4 w-4" />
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
          <div className="space-y-6">
            {drawerMode === 'submission' && (
              <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-4">
                <div className="flex items-center justify-between">
                  <StatusChip label={drawerTeam.submissionStatus} tone="success" />
                  <span className="text-[13px] text-[var(--text-muted)]">
                    {drawerTeam.submittedAt}
                  </span>
                </div>
                <h3 className="font-heading text-base font-bold">{drawerTeam.projectTitle}</h3>
                <p className="text-sm text-[var(--text-muted)]">{drawerTeam.summary}</p>
                <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-mono font-semibold text-[var(--ink)]">
                      main · 42 commits · 2h ago
                    </span>
                    <StatusChip label="96% Original" tone="success" />
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-black/10">
                    <span className="h-full bg-[#0A0A0A]" style={{ width: '58%' }} title="TypeScript 58%" />
                    <span className="h-full bg-[#525252]" style={{ width: '27%' }} title="Python 27%" />
                    <span className="h-full bg-[#A3A3A3]" style={{ width: '15%' }} title="CSS 15%" />
                  </div>
                  <p className="text-[11px] font-medium text-[var(--ink-3)]">
                    TypeScript 58% · Python 27% · CSS 15%
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <GradientButton
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info(drawerTeam.repoUrl)}
                  >
                    <GitBranch className="h-4 w-4" />
                    GitHub Repo
                  </GradientButton>
                  <GradientButton size="sm" onClick={() => toast.info(drawerTeam.demoUrl)}>
                    <ExternalLink className="h-4 w-4" />
                    Live Demo
                  </GradientButton>
                </div>
              </div>
            )}

            <div>
              <h4 className="mb-2.5 text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Squad Members ({drawerTeam.teamSize})
              </h4>
              <div className="space-y-2">
                {drawerTeam.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar name={m.name} size="sm" />
                      <div>
                        <p className="text-sm font-bold">{m.name}</p>
                        <p className="text-[13px] text-[var(--text-muted)]">{m.email}</p>
                      </div>
                    </div>
                    <StatusChip label={m.role} tone={m.role === 'Leader' ? 'brand' : 'neutral'} />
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
