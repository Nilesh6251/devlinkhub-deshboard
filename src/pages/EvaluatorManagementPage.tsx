import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, Check, Plus, RefreshCw, Scale } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { StatusChip } from '@/components/ui/StatusChip';
import { MotionCard, MotionList, MotionListItem, MotionStack, MotionTabs } from '@/components/motion';
import { CopyButton } from '@/components/shared/CopyButton';
import { useEvaluatorsQuery, useTeamsQuery } from '@/hooks/useDashboardData';
import { FIXED_INITIATIVE } from '@/data/config';
import type { EvaluatorRecord } from '@/types';
import { cn } from '@/lib/utils';

type EvalTab = 'manage' | 'allot' | 'scores';

const evalSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  collegeOrOrg: z.string().min(2, 'Organization is required'),
  expertise: z.string().min(2, 'Expertise required'),
});

type EvalForm = z.infer<typeof evalSchema>;

export const EvaluatorManagementPage: React.FC = () => {
  const { data: initialEvals = [] } = useEvaluatorsQuery(FIXED_INITIATIVE.id);
  const { data: teams = [] } = useTeamsQuery(FIXED_INITIATIVE.id);

  const [evaluators, setEvaluators] = useState<EvaluatorRecord[]>([]);
  useEffect(() => {
    if (initialEvals.length > 0 && evaluators.length === 0) setEvaluators(initialEvals);
  }, [initialEvals, evaluators.length]);

  const [activeTab, setActiveTab] = useState<EvalTab>('manage');
  const [addOpen, setAddOpen] = useState(false);
  const [selectedEvalId, setSelectedEvalId] = useState('');
  useEffect(() => {
    if (!selectedEvalId && evaluators.length > 0) setSelectedEvalId(evaluators[0].id);
  }, [evaluators, selectedEvalId]);

  const form = useForm<EvalForm>({
    resolver: zodResolver(evalSchema),
  });

  const activeEval = evaluators.find((e) => e.id === selectedEvalId) || evaluators[0];
  const totalAssigned = evaluators.reduce((acc, e) => acc + e.assignedCount, 0);
  const totalEvaluated = evaluators.reduce((acc, e) => acc + e.evaluatedCount, 0);
  const completionPct = totalAssigned ? Math.round((totalEvaluated / totalAssigned) * 100) : 0;
  const meanScore = evaluators.length
    ? (
        evaluators.reduce((acc, e) => acc + e.avgScoreGiven, 0) / evaluators.length
      ).toFixed(1)
    : '0.0';

  const handleToggleTeamAssign = (teamId: string) => {
    if (!activeEval) return;
    setEvaluators((prev) =>
      prev.map((ev) => {
        if (ev.id !== activeEval.id) return ev;
        const exists = ev.assignedTeamIds.includes(teamId);
        const nextIds = exists
          ? ev.assignedTeamIds.filter((id) => id !== teamId)
          : [...ev.assignedTeamIds, teamId];
        return { ...ev, assignedTeamIds: nextIds, assignedCount: nextIds.length };
      })
    );
  };

  const handleAutoBalance = () => {
    if (evaluators.length === 0) return;
    const pool = teams.slice(0, evaluators.length * 10);
    setEvaluators((prev) =>
      prev.map((ev, idx) => {
        const slice = pool.filter((_, tIdx) => tIdx % prev.length === idx).map((t) => t.id);
        return { ...ev, assignedTeamIds: slice, assignedCount: slice.length };
      })
    );
    toast.success('Auto-balanced team assignments across all evaluators');
  };

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Judges & Evaluators"
        subtitle="Manage jury panelists, balance evaluation workloads, and detect institutional conflicts."
        action={
          <GradientButton onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add Evaluator
          </GradientButton>
        }
      />

      {/* Jury Summary Strip */}
      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MotionListItem index={0}>
          <MotionCard interactive={false} className="data-card p-4">
            <p className="text-[12px] font-medium text-[var(--text-muted)]">Jury Panelists</p>
            <p className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--text-primary)]">
              {evaluators.length}
            </p>
            <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
              {evaluators.filter((e) => e.inviteStatus === 'Accepted').length} accepted invites
            </p>
          </MotionCard>
        </MotionListItem>
        <MotionListItem index={1}>
          <MotionCard interactive={false} className="data-card p-4">
            <p className="text-[12px] font-medium text-[var(--text-muted)]">Evaluation Progress</p>
            <p className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--text-primary)]">
              {completionPct}%
            </p>
            <p className="mt-0.5 text-[12px] tabular-nums text-[var(--text-secondary)]">
              {totalEvaluated} of {totalAssigned} reviews submitted
            </p>
          </MotionCard>
        </MotionListItem>
        <MotionListItem index={2}>
          <MotionCard interactive={false} className="data-card p-4">
            <p className="text-[12px] font-medium text-[var(--text-muted)]">Mean Jury Score</p>
            <p className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--text-primary)]">
              {meanScore} / 100
            </p>
            <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
              Calibrated across active panelists
            </p>
          </MotionCard>
        </MotionListItem>
      </MotionList>

      <MotionTabs<EvalTab>
        value={activeTab}
        onChange={setActiveTab}
        layoutId="eval-tab-pill"
        items={[
          { value: 'manage', label: 'Manage Evaluators' },
          { value: 'allot', label: 'Allot Teams' },
          { value: 'scores', label: 'View Scores' },
        ]}
      >
        {activeTab === 'manage' && (
          <MotionCard interactive={false} className="data-card overflow-hidden">
            {/* Mobile View */}
            <div className="divide-y divide-[var(--border-subtle)] md:hidden">
              {evaluators.map((ev) => {
                const pct = ev.assignedCount
                  ? Math.round((ev.evaluatedCount / ev.assignedCount) * 100)
                  : 0;
                return (
                  <div key={ev.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={ev.name} size="sm" />
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">{ev.name}</p>
                          <p className="text-[12px] text-[var(--text-muted)]">{ev.collegeOrOrg}</p>
                        </div>
                      </div>
                      <StatusChip
                        label={ev.inviteStatus}
                        tone={ev.inviteStatus === 'Accepted' ? 'success' : 'warning'}
                      />
                    </div>
                    <p className="text-[12.5px] text-[var(--text-secondary)]">{ev.email}</p>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="tabular-nums text-[var(--text-muted)]">
                        {ev.evaluatedCount}/{ev.assignedCount} reviewed ({pct}%)
                      </span>
                      <GradientButton
                        variant="outline"
                        size="sm"
                        onClick={() => toast.success(`Resent invite to ${ev.email}`)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Resend
                      </GradientButton>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-2.5">Evaluator</th>
                    <th className="px-4 py-2.5">Email</th>
                    <th className="px-4 py-2.5">Workload</th>
                    <th className="px-4 py-2.5">Invite Status</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {evaluators.map((ev) => {
                    const pct = ev.assignedCount
                      ? Math.round((ev.evaluatedCount / ev.assignedCount) * 100)
                      : 0;
                    return (
                      <tr key={ev.id} className="transition-colors hover:bg-[var(--surface-hover)]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={ev.name} size="sm" />
                            <div>
                              <p className="font-medium text-[var(--text-primary)]">{ev.name}</p>
                              <p className="text-[12px] text-[var(--text-muted)]">
                                {ev.collegeOrOrg}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <span className="text-[var(--text-secondary)]">{ev.email}</span>
                            <CopyButton value={ev.email} />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="w-40 space-y-1">
                            <div className="flex justify-between text-[12px] font-medium tabular-nums">
                              <span className="text-[var(--text-secondary)]">
                                {ev.evaluatedCount}/{ev.assignedCount} done
                              </span>
                              <span className="text-[var(--text-primary)]">{pct}%</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                              <div
                                className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusChip
                            label={ev.inviteStatus}
                            tone={ev.inviteStatus === 'Accepted' ? 'success' : 'warning'}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <GradientButton
                            variant="outline"
                            size="sm"
                            onClick={() => toast.success(`Resent invite to ${ev.email}`)}
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Resend Invite
                          </GradientButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </MotionCard>
        )}

        {activeTab === 'allot' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <MotionCard interactive={false} className="data-card p-5 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Select Evaluator
                </h3>
                <GradientButton variant="outline" size="sm" onClick={handleAutoBalance}>
                  <Scale className="h-3.5 w-3.5" />
                  Auto-Balance
                </GradientButton>
              </div>
              <div className="space-y-2">
                {evaluators.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvalId(ev.id)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl border p-3 text-left transition',
                      activeEval?.id === ev.id
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/40 hover:border-[var(--border-hover)]'
                    )}
                  >
                    <div>
                      <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                        {ev.name}
                      </p>
                      <p className="text-[12px] text-[var(--text-muted)]">{ev.collegeOrOrg}</p>
                    </div>
                    <span className="text-[13px] font-semibold tabular-nums text-[var(--accent-primary)]">
                      {ev.assignedCount} teams
                    </span>
                  </button>
                ))}
              </div>
            </MotionCard>

            <MotionCard interactive={false} className="data-card p-5 lg:col-span-7">
              <h3 className="mb-3 text-[14px] font-semibold text-[var(--text-primary)]">
                Assign Squads to {activeEval?.name}
              </h3>
              <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {teams.slice(0, 20).map((team) => {
                  const assigned = activeEval?.assignedTeamIds.includes(team.id);
                  const conflict =
                    activeEval &&
                    team.leaderCollege.toLowerCase().includes(
                      activeEval.collegeOrOrg.split(' ')[0].toLowerCase()
                    );
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => handleToggleTeamAssign(team.id)}
                      className={cn(
                        'flex items-center justify-between rounded-xl border p-3 text-left text-[12.5px] transition',
                        assigned
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] font-medium'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/40 hover:border-[var(--border-hover)]'
                      )}
                    >
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{team.name}</p>
                        <p className="text-[12px] text-[var(--text-muted)]">{team.leaderCollege}</p>
                        {conflict && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-amber-600 dark:text-amber-400">
                            <AlertTriangle className="h-3 w-3" />
                            Same org conflict
                          </span>
                        )}
                      </div>
                      {assigned && <Check className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />}
                    </button>
                  );
                })}
              </div>
            </MotionCard>
          </div>
        )}

        {activeTab === 'scores' && (
          <MotionList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {evaluators.map((ev, idx) => (
              <MotionListItem key={ev.id} index={idx}>
                <MotionCard hoverable className="data-card p-5">
                  <div className="flex items-center gap-3">
                    <Avatar name={ev.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                        {ev.name}
                      </p>
                      <p className="truncate text-[12px] text-[var(--text-muted)]">
                        {ev.collegeOrOrg}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-[22px] font-semibold tabular-nums text-[var(--text-primary)]">
                    Avg Score: {ev.avgScoreGiven}{' '}
                    <span className="text-[14px] font-normal text-[var(--text-muted)]">/ 100</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ev.expertise.slice(0, 3).map((ex) => (
                      <StatusChip key={ex} label={ex} tone="neutral" dot={false} />
                    ))}
                  </div>
                </MotionCard>
              </MotionListItem>
            ))}
          </MotionList>
        )}
      </MotionTabs>

      <Modal open={addOpen} onOpenChange={setAddOpen} title="Invite New Evaluator" size="sm">
        <form
          onSubmit={form.handleSubmit((vals) => {
            const created: EvaluatorRecord = {
              id: `ev-${Date.now()}`,
              name: vals.name,
              email: vals.email,
              collegeOrOrg: vals.collegeOrOrg,
              expertise: vals.expertise.split(',').map((s) => s.trim()),
              evaluatedCount: 0,
              assignedCount: 0,
              assignedTeamIds: [],
              inviteStatus: 'Pending',
              avgScoreGiven: 0,
            };
            setEvaluators((prev) => [created, ...prev]);
            form.reset();
            setAddOpen(false);
            toast.success(`Invited evaluator ${created.name}`);
          })}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Full Name
            </label>
            <Input {...form.register('name')} placeholder="e.g. Meera Iyer" />
            {form.formState.errors.name && (
              <p className="mt-1 text-[12px] font-medium text-[var(--danger)]">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Email
            </label>
            <Input {...form.register('email')} placeholder="judge@org.dev" />
            {form.formState.errors.email && (
              <p className="mt-1 text-[12px] font-medium text-[var(--danger)]">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              College / Organization
            </label>
            <Input {...form.register('collegeOrOrg')} placeholder="e.g. DevLinkHub Council" />
            {form.formState.errors.collegeOrOrg && (
              <p className="mt-1 text-[12px] font-medium text-[var(--danger)]">
                {form.formState.errors.collegeOrOrg.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Expertise (comma separated)
            </label>
            <Input {...form.register('expertise')} placeholder="React, Systems, Cloud" />
            {form.formState.errors.expertise && (
              <p className="mt-1 text-[12px] font-medium text-[var(--danger)]">
                {form.formState.errors.expertise.message}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <GradientButton variant="outline" type="button" onClick={() => setAddOpen(false)}>
              Cancel
            </GradientButton>
            <GradientButton type="submit">Send Invite</GradientButton>
          </div>
        </form>
      </Modal>
    </MotionStack>
  );
};
