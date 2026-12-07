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
import { Input } from '@/components/ui/Input';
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
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  organization: z.string().min(2, 'Organization is required'),
  expertise: z.string().min(2, 'Enter at least one skill area'),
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
    <MotionStack className="space-y-5">
      <PageHeader
        title="Mentor Hub"
        subtitle="Curate technical mentors, manage IST office-hour calendar slots, and approve session requests."
        action={
          <GradientButton onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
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
              title="No mentors added yet"
              description="Onboard engineers and product mentors to host 1:1 hackathon office hours."
              icon={<Users className="h-5 w-5" />}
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
                  <MotionCard hoverable className="data-card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={m.name} size="md" />
                        <div>
                          <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                            {m.name}
                          </p>
                          <p className="text-[12.5px] text-[var(--text-muted)]">{m.organization}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[12px] font-semibold text-amber-700 dark:text-amber-300">
                        <Star className="h-3 w-3 fill-current" />
                        {m.rating}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[12.5px] text-[var(--text-secondary)]">
                      <span className="truncate">{m.email}</span>
                      <CopyButton value={m.email} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.expertise.map((ex) => (
                        <StatusChip key={ex} label={ex} tone="brand" dot={false} />
                      ))}
                    </div>
                  </MotionCard>
                </MotionListItem>
              ))}
            </MotionList>
          ))}

        {activeTab === 'slots' && (
          <MotionCard interactive={false} className="data-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                Weekly Office Hours Grid
              </p>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
                <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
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
                      'w-full rounded-xl border p-4 text-left transition',
                      slot.status === 'Free'
                        ? 'border-emerald-500/25 bg-emerald-500/[0.06] hover:border-emerald-500/45'
                        : slot.status === 'Booked'
                          ? 'border-[var(--accent-primary)]/30 bg-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/50 hover:border-[var(--border-hover)]'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                        {slot.day}
                      </span>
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
                    <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-[var(--text-muted)]">
                      <Clock className="h-3.5 w-3.5" />
                      {slot.timeRange}
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-[var(--text-primary)]">
                      {slot.mentorName}
                    </p>
                    {slot.bookedByTeam && (
                      <p className="mt-1 text-[12px] font-medium text-[var(--accent-primary)]">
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
            {requests.length === 0 ? (
              <EmptyState
                title="No pending mentor requests"
                description="Squad session requests will show up here when teams request office hours."
              />
            ) : (
              requests.map((req, idx) => (
                <MotionListItem
                  key={req.id}
                  index={idx}
                  className="data-card flex flex-wrap items-center justify-between gap-4 p-4"
                >
                  <div>
                    <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                      {req.teamName}
                    </p>
                    <p className="text-[13px] text-[var(--text-muted)]">
                      {req.topic} · {req.preferredTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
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
              ))
            )}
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
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Full Name
            </label>
            <Input {...form.register('name')} placeholder="e.g. Rohan Kulkarni" />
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
            <Input {...form.register('email')} placeholder="mentor@company.com" />
            {form.formState.errors.email && (
              <p className="mt-1 text-[12px] font-medium text-[var(--danger)]">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Organization
            </label>
            <Input {...form.register('organization')} placeholder="e.g. DevLinkHub Bengaluru Chapter" />
            {form.formState.errors.organization && (
              <p className="mt-1 text-[12px] font-medium text-[var(--danger)]">
                {form.formState.errors.organization.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Expertise
            </label>
            <Input {...form.register('expertise')} placeholder="React, FastAPI, System Design" />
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
            <GradientButton type="submit">Save Mentor</GradientButton>
          </div>
        </form>
      </Modal>
    </MotionStack>
  );
};
