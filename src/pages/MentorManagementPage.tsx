import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Clock, Plus, Star, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { StatusChip } from '@/components/ui/StatusChip';
import { EmptyState } from '@/components/ui/EmptyState';
import { MotionCard, MotionList, MotionListItem, MotionStack, MotionTabs } from '@/components/motion';
import { CopyButton } from '@/components/shared/CopyButton';
import { useMentorsQuery } from '@/hooks/useDashboardData';
import { FIXED_INITIATIVE } from '@/data/config';
import type { MentorRecord, MentorRequest, MentorSlot } from '@/types';
import { cn } from '@/lib/utils';

type MentorTab = 'mentors' | 'slots' | 'requests';

const mentorSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  organization: z.string().min(2),
  expertise: z.string().min(2),
});

export const MentorManagementPage: React.FC = () => {
  const { data } = useMentorsQuery(FIXED_INITIATIVE.id);

  const [mentors, setMentors] = useState<MentorRecord[]>([]);
  const [slots, setSlots] = useState<MentorSlot[]>([]);
  const [requests, setRequests] = useState<MentorRequest[]>([]);

  useEffect(() => {
    if (data && mentors.length === 0) {
      setMentors(data.mentors);
      setSlots(data.slots);
      setRequests(data.requests);
    }
  }, [data, mentors.length]);

  const [activeTab, setActiveTab] = useState<MentorTab>('mentors');
  const [addOpen, setAddOpen] = useState(false);
  const form = useForm<z.infer<typeof mentorSchema>>({
    resolver: zodResolver(mentorSchema),
  });

  const toggleSlotStatus = (id: string) => {
    const target = slots.find((s) => s.id === id);
    if (!target) return;
    if (target.status === 'Booked') {
      setSlots((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: 'Free', bookedByTeam: undefined } : s))
      );
      toast.info(`Released slot from ${target.bookedByTeam ?? 'booked squad'}`);
      return;
    }
    const nextStatus = target.status === 'Free' ? 'Blocked' : 'Free';
    setSlots((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s))
    );
    toast.success(`Slot marked ${nextStatus}`);
  };

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Mentor Hub"
        subtitle="Curate technical mentors, manage IST office-hour calendar slots, and approve session requests."
        nextStep="Approve pending squad office-hour requests."
        action={
          <GradientButton onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Mentor
          </GradientButton>
        }
      />

      <MotionTabs<MentorTab>
        value={activeTab}
        onChange={setActiveTab}
        layoutId="mentor-tab-pill"
        items={[
          { value: 'mentors', label: 'Manage Mentors' },
          { value: 'slots', label: 'Manage Slots' },
          { value: 'requests', label: 'Requests' },
        ]}
      >
        {activeTab === 'mentors' &&
          (mentors.length === 0 ? (
            <EmptyState
              title="No mentors yet"
              description="Onboard engineers and product mentors to host 1:1 hackathon office hours."
              icon={<Users className="h-8 w-8 text-zinc-800" />}
              action={
                <GradientButton onClick={() => setAddOpen(true)}>
                  Add your first mentor
                </GradientButton>
              }
            />
          ) : (
            <MotionList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mentors.map((m, idx) => (
                <MotionListItem key={m.id} index={idx}>
                  <MotionCard
                    hoverable
                    className="data-card p-5 shadow-card-light dark:shadow-card-dark"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={m.name} size="md" />
                        <div>
                          <p className="font-heading text-sm font-bold">{m.name}</p>
                          <p className="text-[13px] text-[var(--text-muted)]">{m.organization}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/12 px-2 py-1 text-[13px] font-bold text-amber-700 dark:text-amber-300">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {m.rating}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[13px] text-[var(--text-muted)]">
                      <span className="truncate">{m.email}</span>
                      <CopyButton value={m.email} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.expertise.map((ex) => (
                        <StatusChip key={ex} label={ex} tone="brand" />
                      ))}
                    </div>
                  </MotionCard>
                </MotionListItem>
              ))}
            </MotionList>
          ))}

        {activeTab === 'slots' && (
          <MotionCard interactive={false} className="data-card p-5 shadow-card-light dark:shadow-card-dark">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="font-heading text-base font-bold">Weekly Office Hours Grid</p>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-zinc-950 dark:text-zinc-600">
                <Calendar className="h-4 w-4" />
                Timezone: Asia/Kolkata (IST)
              </span>
            </div>
            <MotionList className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {slots.map((slot, idx) => (
                <MotionListItem key={slot.id} index={idx}>
                  <button
                    type="button"
                    onClick={() => toggleSlotStatus(slot.id)}
                    className={cn(
                      'w-full rounded-2xl border p-4 text-left transition',
                      slot.status === 'Free'
                        ? 'border-emerald-500/35 bg-emerald-500/[0.06]'
                        : slot.status === 'Booked'
                          ? 'border-zinc-800/40 bg-zinc-800/[0.08]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/50'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-sm font-bold">{slot.day}</span>
                      <StatusChip
                        label={slot.status}
                        tone={
                          slot.status === 'Free'
                            ? 'success'
                            : slot.status === 'Booked'
                              ? 'brand'
                              : 'neutral'
                        }
                      />
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
                      <Clock className="h-3.5 w-3.5" />
                      {slot.timeRange}
                    </p>
                    <p className="mt-1 text-[13px] font-medium">{slot.mentorName}</p>
                    {slot.bookedByTeam && (
                      <p className="mt-1 text-[13px] font-semibold text-zinc-950 dark:text-zinc-600">
                        Booked by {slot.bookedByTeam}
                      </p>
                    )}
                  </button>
                </MotionListItem>
              ))}
            </MotionList>
          </MotionCard>
        )}

        {activeTab === 'requests' && (
          <MotionList className="space-y-3">
            {requests.map((req, idx) => (
              <MotionListItem
                key={req.id}
                index={idx}
                className="data-card flex flex-wrap items-center justify-between gap-4 p-4 shadow-card-light dark:shadow-card-dark"
              >
                <div>
                  <p className="font-heading text-sm font-bold">{req.teamName}</p>
                  <p className="text-[13px] text-[var(--text-muted)]">
                    {req.topic} · {req.preferredTime}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusChip
                    label={req.status}
                    tone={req.status === 'Approved' ? 'success' : 'warning'}
                  />
                  {req.status === 'Pending' && (
                    <GradientButton
                      size="sm"
                      onClick={() => {
                        setRequests((prev) =>
                          prev.map((r) => (r.id === req.id ? { ...r, status: 'Approved' } : r))
                        );
                        toast.success(`Approved mentor request for ${req.teamName}`);
                      }}
                    >
                      Approve
                    </GradientButton>
                  )}
                </div>
              </MotionListItem>
            ))}
          </MotionList>
        )}
      </MotionTabs>

      <Modal open={addOpen} onOpenChange={setAddOpen} title="Add Mentor" size="sm">
        <form
          onSubmit={form.handleSubmit((vals) => {
            const created: MentorRecord = {
              id: `mnt-${Date.now()}`,
              name: vals.name,
              email: vals.email,
              organization: vals.organization,
              expertise: vals.expertise.split(',').map((s) => s.trim()),
              rating: 5.0,
              sessionsCompleted: 0,
            };
            setMentors((prev) => [created, ...prev]);
            form.reset();
            setAddOpen(false);
            toast.success(`Added mentor ${created.name}`);
          })}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-[13px] font-semibold">Full Name</label>
            <input
              {...form.register('name')}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-[11px] font-medium text-[#B42318]">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold">Email</label>
            <input
              {...form.register('email')}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
            />
            {form.formState.errors.email && (
              <p className="mt-1 text-[11px] font-medium text-[#B42318]">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold">Organization</label>
            <input
              {...form.register('organization')}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
            />
            {form.formState.errors.organization && (
              <p className="mt-1 text-[11px] font-medium text-[#B42318]">
                {form.formState.errors.organization.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold">Expertise</label>
            <input
              {...form.register('expertise')}
              placeholder="React, FastAPI, System Design"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
            />
            {form.formState.errors.expertise && (
              <p className="mt-1 text-[11px] font-medium text-[#B42318]">
                {form.formState.errors.expertise.message}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <GradientButton variant="outline" type="button" onClick={() => setAddOpen(false)}>
              Cancel
            </GradientButton>
            <GradientButton type="submit">Save Mentor</GradientButton>
          </div>
        </form>
      </Modal>
    </MotionStack>
  );
};
