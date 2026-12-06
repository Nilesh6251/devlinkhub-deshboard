import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  Mail,
  Terminal,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import { GradientButton } from '@/components/ui/GradientButton';
import { StatCard } from '@/components/ui/StatCard';
import { StatusChip } from '@/components/ui/StatusChip';
import { Modal } from '@/components/ui/Modal';
import { Gauge, StickyNote } from '@/components/skeuo';
import {
  MotionCard,
  MotionItem,
  MotionList,
  MotionListItem,
  MotionStack,
} from '@/components/motion';
import { useLiveActivityQuery } from '@/hooks/useDashboardData';
import { useAppStore } from '@/store/useAppStore';
import { DASHBOARD_CONFIG, FIXED_INITIATIVE } from '@/data/config';
import { downloadCSV, formatNumber, getGreeting } from '@/lib/utils';

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  city: z.string().min(2, 'City is required'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const initialChecklist = [
  { id: 'ck-1', label: 'Verify organizer identity & domain', done: true },
  { id: 'ck-2', label: 'Publish registration & submission timeline', done: true },
  { id: 'ck-3', label: 'Invite jury evaluators & auto-balance squads', done: true },
  { id: 'ck-4', label: 'Send prototype reminder to pending squads', done: false },
  { id: 'ck-5', label: 'Enable GitHub repo webhook telemetry', done: false },
];

const FUNNEL_STEPS = [
  { label: 'Page Visits', count: DASHBOARD_CONFIG.COUNTS.PAGE_VISITS, pct: 100 },
  { label: 'Registered Builders', count: DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS, pct: 74 },
  { label: 'Squads Formed', count: DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED, pct: 58 },
  { label: 'Submitted Repos', count: DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS, pct: 46 },
];

export const OrganizerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const organizer = useAppStore((s) => s.organizer);
  const updateOrganizer = useAppStore((s) => s.updateOrganizer);
  const setTourOpen = useAppStore((s) => s.setTourOpen);
  const { data: liveEvents = [] } = useLiveActivityQuery(FIXED_INITIATIVE.id);

  const [checklist, setChecklist] = useState(initialChecklist);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [countdownMins, setCountdownMins] = useState(4 * 24 * 60 + 18 * 60 + 42);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdownMins((m) => (m > 0 ? m - 1 : 0));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const days = Math.floor(countdownMins / (24 * 60));
  const hours = Math.floor((countdownMins % (24 * 60)) / 60);
  const mins = countdownMins % 60;

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: organizer.name,
      email: organizer.email,
      city: organizer.city,
    },
  });

  useEffect(() => {
    if (editProfileOpen) {
      form.reset({
        name: organizer.name,
        email: organizer.email,
        city: organizer.city,
      });
    }
  }, [editProfileOpen, form, organizer.city, organizer.email, organizer.name]);

  const completedChecklist = checklist.filter((c) => c.done).length;
  const checklistPct = Math.round((completedChecklist / checklist.length) * 100);
  const pendingCount =
    DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED - DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS;
  const firstName = organizer.name.split(' ')[0] || 'Organizer';

  const regPace = 88;
  const subRate = Math.round(
    (DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS / DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED) * 100
  );
  const mentorCoverage = 92;
  const healthScore = Math.round((regPace + subRate + mentorCoverage) / 3);

  const handleExportReport = () => {
    downloadCSV(
      'devlinkhub-mission-control-summary.csv',
      ['Metric', 'Value'],
      [
        ['Event', FIXED_INITIATIVE.name],
        ['Registrations', DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS],
        ['Squads Formed', DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED],
        ['Submissions', DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS],
        ['Page Visits', DASHBOARD_CONFIG.COUNTS.PAGE_VISITS],
        ['Health Score', `${healthScore}/100`],
      ]
    );
    toast.success('Exported Mission Control summary CSV');
  };

  return (
    <MotionStack className="space-y-4">
      {/* Greeting Header & Quick Actions */}
      <MotionCard screws className="saas-card p-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip label={FIXED_INITIATIVE.status} tone="live" dot />
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                {format(new Date(), 'EEEE, dd MMM yyyy')} · Mission Control
              </span>
            </div>
            <h1
              tabIndex={-1}
              className="mt-1.5 font-serif text-[24px] font-extrabold leading-tight text-[var(--ink)] outline-none sm:text-[26px]"
            >
              {getGreeting()}, <em className="italic font-bold">{firstName}</em>
            </h1>
            <p className="mt-1 text-[13px] text-[var(--ink-2)]">
              3 deadlines this week, {pendingCount} squads haven&apos;t submitted yet.
            </p>
          </div>

          {/* Organizer Card */}
          <div className="inset flex flex-wrap items-center gap-3 p-3">
            <Avatar name={organizer.name} src={organizer.avatarUrl} size="md" />
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="font-serif text-sm font-bold text-[var(--ink)]">
                  {organizer.name}
                </p>
                <StatusChip label={organizer.role} tone="brand" />
                <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[var(--paper)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink)] dark:border-white/10">
                  <Award className="h-3 w-3" />
                  {organizer.level}
                </span>
              </div>
              <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">
                {organizer.email} · {organizer.city}
              </p>
            </div>
            <div className="flex gap-1.5">
              <GradientButton variant="outline" size="sm" onClick={() => setEditProfileOpen(true)}>
                Edit Profile
              </GradientButton>
              <GradientButton size="sm" onClick={() => setTourOpen(true)}>
                Product Tour
              </GradientButton>
            </div>
          </div>
        </div>

        {/* Quick Actions Row */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-black/5 pt-3 dark:border-white/10">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            Quick actions:
          </span>
          <GradientButton size="sm" onClick={() => navigate('/app/communications')}>
            <Mail className="h-3.5 w-3.5" />
            Broadcast
          </GradientButton>
          <GradientButton variant="outline" size="sm" onClick={() => navigate('/app/evaluators')}>
            <UserCheck className="h-3.5 w-3.5" />
            Add judge
          </GradientButton>
          <GradientButton variant="outline" size="sm" onClick={() => navigate('/app/mentors')}>
            <Users className="h-3.5 w-3.5" />
            Add mentor
          </GradientButton>
          <GradientButton variant="outline" size="sm" onClick={handleExportReport}>
            <FileText className="h-3.5 w-3.5" />
            Export report
          </GradientButton>
        </div>
      </MotionCard>

      {/* 4 KPI StatCards */}
      <MotionList className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MotionListItem index={0}>
          <StatCard
            title="Total Registrations"
            value={DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS}
            deltaPercent={14.2}
            icon={<UserPlus className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={1}>
          <StatCard
            title="Squads Formed"
            value={DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED}
            deltaPercent={9.8}
            icon={<Users className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={2}>
          <StatCard
            title="Submissions"
            value={DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS}
            deltaPercent={18.4}
            icon={<FileCheck2 className="h-4 w-4" />}
          />
        </MotionListItem>
        <MotionListItem index={3}>
          <StatCard
            title="Page Visits"
            value={DASHBOARD_CONFIG.COUNTS.PAGE_VISITS}
            deltaPercent={6.4}
            icon={<Eye className="h-4 w-4" />}
          />
        </MotionListItem>
      </MotionList>

      {/* Health Gauge + Next Deadline + Mini Funnel */}
      <MotionItem>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <MotionCard interactive={false} className="saas-card p-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                  Telemetry Composite
                </p>
                <h2 className="font-serif text-base font-bold text-[var(--ink)]">
                  Event Health Score
                </h2>
              </div>
              <StatusChip label="Calibrated" tone="success" />
            </div>

            <div className="mt-2.5 flex flex-col items-center gap-4 sm:flex-row">
              <Gauge value={healthScore} label="Health" />
              <div className="w-full flex-1 space-y-2">
                {[
                  { label: 'Registration pace', pct: regPace },
                  { label: 'Submission rate', pct: subRate },
                  { label: 'Mentor coverage', pct: mentorCoverage },
                ].map((factor) => (
                  <div key={factor.label} className="space-y-1">
                    <div className="flex justify-between text-[11.5px] font-semibold text-[var(--ink-2)]">
                      <span>{factor.label}</span>
                      <span className="tabular-nums font-bold text-[var(--ink)]">{factor.pct}%</span>
                    </div>
                    <div className="inset h-1.5 overflow-hidden rounded-full p-0">
                      <div
                        className="h-full rounded-full bg-[var(--ink)]"
                        style={{ width: `${factor.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </MotionCard>

          <MotionCard interactive={false} className="saas-card p-4 lg:col-span-3">
            <div className="flex items-center gap-1.5 text-[var(--ink-3)]">
              <Clock className="h-3.5 w-3.5" />
              <p className="text-[10px] font-bold uppercase tracking-[0.08em]">Next Deadline</p>
            </div>
            <h2 className="mt-1 font-serif text-base font-bold text-[var(--ink)]">
              Prototype Submission
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">Closes 20 Nov · 11:59 PM IST</p>

            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              {[
                { label: 'Days', val: String(days).padStart(2, '0') },
                { label: 'Hours', val: String(hours).padStart(2, '0') },
                { label: 'Mins', val: String(mins).padStart(2, '0') },
              ].map((unit) => (
                <div key={unit.label} className="inset px-1.5 py-2">
                  <p className="font-serif text-xl font-extrabold tabular-nums text-[var(--ink)]">
                    {unit.val}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>

            <GradientButton
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={() => navigate('/app/timeline')}
            >
              Open Event Roadmap
              <ArrowRight className="h-3.5 w-3.5" />
            </GradientButton>
          </MotionCard>

          <MotionCard interactive={false} className="saas-card p-4 lg:col-span-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                  Conversion
                </p>
                <h2 className="font-serif text-base font-bold text-[var(--ink)]">Mini Funnel</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/analytics')}
                className="text-[11.5px] font-semibold text-[var(--ink)] hover:underline"
              >
                Full insights →
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {FUNNEL_STEPS.map((st) => (
                <div key={st.label} className="space-y-1">
                  <div className="flex justify-between text-[12px]">
                    <span className="font-semibold text-[var(--ink-2)]">{st.label}</span>
                    <span className="font-bold tabular-nums text-[var(--ink)]">
                      {formatNumber(st.count)}
                    </span>
                  </div>
                  <div className="inset h-1.5 overflow-hidden rounded-full p-0">
                    <div
                      className="h-full rounded-full bg-[var(--ink)]"
                      style={{ width: `${st.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </MotionCard>
        </div>
      </MotionItem>

      {/* Live Terminal Feed + Needs Attention Sticky Note + Legal-Pad Checklist */}
      <MotionItem>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Terminal-style Live Feed Strip */}
          <MotionCard interactive={false} className="saas-card p-4 lg:col-span-5">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-[var(--ink)]" />
                <h2 className="font-serif text-sm font-bold text-[var(--ink)]">Live Feed</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/live-activity')}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] hover:underline"
              >
                <Activity className="h-3.5 w-3.5" />
                Open stream
              </button>
            </div>

            <div className="inset space-y-1.5 p-2.5 font-mono text-[11px]">
              {(liveEvents.length > 0
                ? liveEvents.slice(0, 6)
                : [
                    {
                      id: 'lf-1',
                      actor: 'rahul_k',
                      detail: 'submitted a repo',
                      timestamp: '2 min ago',
                    },
                    {
                      id: 'lf-2',
                      actor: 'ananya_dev',
                      detail: 'formed squad ByteCraft',
                      timestamp: '5 min ago',
                    },
                    {
                      id: 'lf-3',
                      actor: 'karthik_s',
                      detail: 'pushed 4 commits to main',
                      timestamp: '9 min ago',
                    },
                    {
                      id: 'lf-4',
                      actor: 'priya_nair',
                      detail: 'booked mentor office hour',
                      timestamp: '14 min ago',
                    },
                  ]
              ).map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-2 border-b border-black/5 pb-1 last:border-none last:pb-0 dark:border-white/5"
                >
                  <p className="truncate text-[var(--ink)]">
                    <span className="text-[var(--ink-3)]">$</span>{' '}
                    <span className="font-semibold">{evt.actor}</span> {evt.detail}
                  </p>
                  <span className="shrink-0 text-[10px] text-[var(--ink-3)]">{evt.timestamp}</span>
                </div>
              ))}
            </div>
          </MotionCard>

          {/* Sticky Note: Needs Your Attention */}
          <div className="lg:col-span-3">
            <StickyNote title="Needs your attention" className="h-full">
              <div className="space-y-2.5">
                <p>{pendingCount} squads still in draft before Friday cutoff.</p>
                <div className="space-y-1.5 pt-1 font-sans">
                  <GradientButton
                    size="sm"
                    className="w-full justify-between"
                    onClick={() => {
                      toast.success(`Prepared reminder for ${pendingCount} pending squads`);
                      navigate('/app/communications');
                    }}
                  >
                    <span>Send reminder</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </GradientButton>
                  <GradientButton
                    variant="outline"
                    size="sm"
                    className="w-full justify-between"
                    onClick={() => navigate('/app/evaluators')}
                  >
                    <span>Assign judge</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </GradientButton>
                  <GradientButton
                    variant="outline"
                    size="sm"
                    className="w-full justify-between"
                    onClick={() => navigate('/app/data-center')}
                  >
                    <span>Approve builder</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </GradientButton>
                </div>
              </div>
            </StickyNote>
          </div>

          {/* Legal-Pad Setup Checklist */}
          <MotionCard
            interactive={false}
            className="saas-card skeuo-legal-pad p-4 lg:col-span-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-sm font-bold text-[var(--ink)]">Launch Checklist</h2>
              <span className="text-[12px] font-bold tabular-nums text-[var(--ink)]">
                {completedChecklist}/{checklist.length} ({checklistPct}%)
              </span>
            </div>
            <div className="inset mt-2 h-1.5 overflow-hidden rounded-full p-0">
              <div
                className="h-full rounded-full bg-[var(--ink)] transition-all"
                style={{ width: `${checklistPct}%` }}
              />
            </div>

            <div className="mt-2.5 space-y-1 font-hand text-[18px]">
              {checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setChecklist((prev) =>
                      prev.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c))
                    )
                  }
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left transition hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1F7A3D]" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-[var(--ink-3)]" />
                  )}
                  <span
                    className={
                      item.done
                        ? 'line-through text-[var(--ink-3)]'
                        : 'text-[var(--ink)]'
                    }
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </MotionCard>
        </div>
      </MotionItem>

      {/* Edit Profile Modal */}
      <Modal
        open={editProfileOpen}
        onOpenChange={setEditProfileOpen}
        title="Edit Organizer Profile"
        size="sm"
      >
        <form
          onSubmit={form.handleSubmit((vals) => {
            updateOrganizer(vals);
            setEditProfileOpen(false);
            toast.success('Profile saved');
          })}
          className="space-y-3"
        >
          <div>
            <label className="mb-1 block text-[12px] font-semibold">Full Name</label>
            <input
              {...form.register('name')}
              className="inset h-9 w-full px-3 text-[13px]"
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-[11px] font-medium text-[#B42318]">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold">Email</label>
            <input
              {...form.register('email')}
              className="inset h-9 w-full px-3 text-[13px]"
            />
            {form.formState.errors.email && (
              <p className="mt-1 text-[11px] font-medium text-[#B42318]">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold">City</label>
            <input
              {...form.register('city')}
              className="inset h-9 w-full px-3 text-[13px]"
            />
            {form.formState.errors.city && (
              <p className="mt-1 text-[11px] font-medium text-[#B42318]">
                {form.formState.errors.city.message}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <GradientButton variant="outline" size="sm" type="button" onClick={() => setEditProfileOpen(false)}>
              Cancel
            </GradientButton>
            <GradientButton size="sm" type="submit">
              Save
            </GradientButton>
          </div>
        </form>
      </Modal>
    </MotionStack>
  );
};
