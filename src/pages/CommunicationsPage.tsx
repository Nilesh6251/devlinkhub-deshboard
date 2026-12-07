import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Eye,
  Monitor,
  MousePointerClick,
  Plus,
  Send,
  Smartphone,
  Sparkles,
  UserMinus,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Modal } from '@/components/ui/Modal';
import { Drawer } from '@/components/ui/Drawer';
import { Pagination } from '@/components/ui/Pagination';
import { StatusChip } from '@/components/ui/StatusChip';
import { Input, Select } from '@/components/ui/Input';
import { MotionCard, MotionList, MotionListItem, MotionStack } from '@/components/motion';
import { TooltipText } from '@/components/shared/TooltipText';
import { useCommunicationsQuery } from '@/hooks/useDashboardData';
import { DASHBOARD_CONFIG, FIXED_INITIATIVE } from '@/data/config';
import type { EmailCampaignLog } from '@/types';
import { cn, formatNumber } from '@/lib/utils';

const TiptapEditor = React.lazy(() =>
  import('@/components/ui/TiptapEditor').then((m) => ({ default: m.TiptapEditor }))
);

const SMART_SEGMENTS = [
  {
    id: 'seg-1',
    label: 'Registered but not submitted',
    count: DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED - DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS,
  },
  { id: 'seg-2', label: 'Verified but no team', count: 148 },
  { id: 'seg-3', label: 'Solo participants', count: 84 },
  { id: 'seg-4', label: 'Shortlisted Top Performers', count: DASHBOARD_CONFIG.COUNTS.SHORTLISTED_TEAMS },
  { id: 'seg-5', label: 'All Verified Participants', count: DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS },
];

const TEMPLATES = [
  {
    name: 'Submission Deadline Reminder',
    subject: 'Final 48 Hours: Submit Your {team} Prototype on DevLinkHub',
    body: '<p>Hi {name},</p><p>Your squad <strong>{team}</strong> is just one step away from completing <strong>DevLinkHub Hackathon 2026</strong>. Upload your GitHub repository and live deployment URL before 20 Nov, 11:59 PM IST.</p>',
  },
  {
    name: 'Team Formation Nudge',
    subject: '{name}, Find Your Hackathon Teammates Today',
    body: '<p>Hi {name},</p><p>We matched 80+ solo builders looking for teammates in React, Python, and UI Design. Visit Team Matching to lock your squad.</p>',
  },
];

export const CommunicationsPage: React.FC = () => {
  const { data } = useCommunicationsQuery(FIXED_INITIATIVE.id);

  const [logs, setLogs] = useState<EmailCampaignLog[]>([]);
  useEffect(() => {
    if (data?.campaigns && logs.length === 0) setLogs(data.campaigns);
  }, [data?.campaigns, logs.length]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [composerOpen, setComposerOpen] = useState(false);
  const [reportLog, setReportLog] = useState<EmailCampaignLog | null>(null);

  const [channel, setChannel] = useState<'Email' | 'WhatsApp' | 'In-app'>('Email');
  const [segment, setSegment] = useState(SMART_SEGMENTS[0].label);
  const [subject, setSubject] = useState('');
  const [bodyHtml, setBodyHtml] = useState(TEMPLATES[0].body);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [scheduleTime, setScheduleTime] = useState('2026-11-18T18:00');

  const sendingLimitTotal = data?.sendingLimitTotal ?? DASHBOARD_CONFIG.COUNTS.EMAIL_SENDING_LIMIT_TOTAL;
  const sendingLimitUsed = data?.sendingLimitUsed ?? DASHBOARD_CONFIG.COUNTS.EMAIL_SENDING_LIMIT_USED;
  const sendingRemaining = sendingLimitTotal - sendingLimitUsed;
  const sendingPct = Math.round((sendingRemaining / sendingLimitTotal) * 100);
  const radius = 22;
  const circ = 2 * Math.PI * radius;

  const activeAudienceCount =
    SMART_SEGMENTS.find((s) => s.label === segment)?.count ?? 120;

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return logs.slice(start, start + pageSize);
  }, [logs, page, pageSize]);

  const handleImproveCopy = () => {
    setSubject(
      subject
        ? `${subject} — Action Required Before 11:59 PM IST`
        : 'Final Call: Ship Your Prototype for DevLinkHub Hackathon 2026'
    );
    toast.success('Refined subject line for higher open rates');
  };

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    const created: EmailCampaignLog = {
      id: `cmp-${Date.now()}`,
      title: subject.trim() || 'DevLinkHub Organizer Update',
      channel,
      audience: `${segment} (${activeAudienceCount})`,
      delivered: activeAudienceCount,
      opens: 0,
      clicks: 0,
      timestamp: scheduleTime ? `Scheduled: ${scheduleTime.replace('T', ' ')}` : 'Just now',
      status: scheduleTime ? 'Scheduled' : 'Sent',
    };
    setLogs((prev) => [created, ...prev]);
    setComposerOpen(false);
    setSubject('');
    toast.success(`Campaign "${created.title}" queued for ${activeAudienceCount} recipients`);
  };

  const kpis = [
    { label: 'Delivered', value: '2,466', icon: CheckCircle2, tone: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Open Rate', value: '74.2%', icon: Eye, tone: 'text-[var(--accent-primary)]' },
    { label: 'Click Rate', value: '38.6%', icon: MousePointerClick, tone: 'text-[var(--accent-cyan)]' },
    { label: 'Unsubscribed', value: '14', icon: UserMinus, tone: 'text-amber-600 dark:text-amber-400' },
    { label: 'Spam Reports', value: '2', icon: AlertOctagon, tone: 'text-rose-600 dark:text-rose-400' },
  ];

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Broadcast"
        subtitle="Target smart builder segments, compose multi-channel updates, and inspect delivery engagement."
        action={
          <GradientButton onClick={() => setComposerOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            New Campaign
          </GradientButton>
        }
      />

      {/* Delivery Summary Cards */}
      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MotionListItem index={0}>
          <MotionCard interactive={false} className="data-card flex min-h-[108px] items-center justify-between p-5">
            <div>
              <p className="text-[12px] font-medium text-[var(--text-muted)]">
                Monthly Quota Remaining
              </p>
              <p className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--text-primary)]">
                {formatNumber(sendingRemaining)}{' '}
                <span className="text-[13px] font-normal text-[var(--text-muted)]">
                  / {formatNumber(sendingLimitTotal)}
                </span>
              </p>
            </div>
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60">
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-[var(--surface-2)]"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="5"
                  strokeDasharray={circ}
                  strokeDashoffset={circ - (sendingPct / 100) * circ}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[11.5px] font-semibold tabular-nums text-[var(--text-primary)]">
                {sendingPct}%
              </span>
            </div>
          </MotionCard>
        </MotionListItem>

        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <MotionListItem key={item.label} index={idx + 1}>
              <MotionCard
                interactive={false}
                className="data-card flex min-h-[108px] items-center justify-between p-5"
              >
                <div>
                  <p className="text-[12px] font-medium text-[var(--text-muted)]">{item.label}</p>
                  <p className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--text-primary)]">
                    {item.value}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                  <Icon className={cn('h-5 w-5', item.tone)} />
                </div>
              </MotionCard>
            </MotionListItem>
          );
        })}
      </MotionList>

      {/* Smart Segments */}
      <MotionCard interactive={false} className="data-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Smart Segments</h2>
          <span className="text-[12px] text-[var(--text-muted)]">Click a cohort to compose</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SMART_SEGMENTS.map((seg) => (
            <button
              key={seg.id}
              type="button"
              onClick={() => {
                setSegment(seg.label);
                setComposerOpen(true);
              }}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)]/70 px-3 text-[12.5px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
            >
              <span>{seg.label}</span>
              <span className="rounded-md bg-[var(--surface-card)] px-1.5 py-0.5 text-[11.5px] font-semibold tabular-nums text-[var(--text-secondary)]">
                {formatNumber(seg.count)}
              </span>
            </button>
          ))}
        </div>
      </MotionCard>

      {/* Campaign Log Table */}
      <MotionCard interactive={false} className="data-card overflow-hidden">
        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Campaign Log</h2>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-[var(--border-subtle)] md:hidden">
          {paginated.map((log) => (
            <button
              key={log.id}
              type="button"
              onClick={() => setReportLog(log)}
              className="w-full space-y-2 p-4 text-left transition hover:bg-[var(--surface-hover)]"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-[var(--text-primary)]">{log.title}</p>
                <StatusChip label={log.status} tone={log.status === 'Sent' ? 'success' : 'info'} />
              </div>
              <p className="text-[12px] text-[var(--text-muted)]">
                {log.channel} · {log.audience}
              </p>
              <div className="flex gap-4 text-[12px] tabular-nums text-[var(--text-secondary)]">
                <span>Delivered: {formatNumber(log.delivered)}</span>
                <span>Opens: {formatNumber(log.opens)}</span>
                <span>Clicks: {formatNumber(log.clicks)}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-2.5">Campaign Title</th>
                <th className="px-4 py-2.5">Channel</th>
                <th className="px-4 py-2.5">Audience</th>
                <th className="px-4 py-2.5">Delivered</th>
                <th className="px-4 py-2.5">Opens</th>
                <th className="px-4 py-2.5">Clicks</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {paginated.map((log) => (
                <tr
                  key={log.id}
                  onClick={() => setReportLog(log)}
                  className="cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
                >
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                    <TooltipText text={log.title} className="max-w-[260px]" />
                  </td>
                  <td className="px-4 py-3">
                    <StatusChip label={log.channel} tone="brand" dot={false} />
                  </td>
                  <td className="px-4 py-3 text-[12.5px] text-[var(--text-muted)]">{log.audience}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums text-[var(--text-primary)]">
                    {formatNumber(log.delivered)}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums text-[var(--text-primary)]">
                    {formatNumber(log.opens)}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums text-[var(--text-primary)]">
                    {formatNumber(log.clicks)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusChip label={log.status} tone={log.status === 'Sent' ? 'success' : 'info'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={logs.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          pageSizeOptions={[5, 10]}
        />
      </MotionCard>

      {/* Campaign Composer Modal */}
      <Modal
        open={composerOpen}
        onOpenChange={setComposerOpen}
        title="New Campaign Composer"
        description={`Targeting "${segment}" · ${formatNumber(activeAudienceCount)} recipients`}
        size="full"
      >
        <form onSubmit={handleDispatch} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                  Channel
                </label>
                <Select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as typeof channel)}
                >
                  <option value="Email">Email</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="In-app">In-app</option>
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                  Audience Segment
                </label>
                <Select value={segment} onChange={(e) => setSegment(e.target.value)}>
                  {SMART_SEGMENTS.map((s) => (
                    <option key={s.id} value={s.label}>
                      {s.label} ({s.count})
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                  Schedule (IST)
                </label>
                <Input
                  type="datetime-local"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] font-medium text-[var(--text-muted)]">Templates:</span>
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => {
                    setSubject(tpl.subject);
                    setBodyHtml(tpl.body);
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-hover)]"
                >
                  {tpl.name}
                </button>
              ))}
              <GradientButton variant="outline" size="sm" type="button" onClick={handleImproveCopy}>
                <Sparkles className="h-3.5 w-3.5" />
                Improve Copy
              </GradientButton>
            </div>

            <div>
              <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
                Subject (Supports {'{name}'}, {'{team}'})
              </label>
              <Input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter campaign subject..."
              />
            </div>

            <React.Suspense
              fallback={<div className="h-44 animate-pulse rounded-xl bg-[var(--surface-2)]" />}
            >
              <TiptapEditor value={bodyHtml} onChange={setBodyHtml} />
            </React.Suspense>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <GradientButton
                variant="outline"
                type="button"
                onClick={() =>
                  toast.success(`Sent test message to ${DASHBOARD_CONFIG.ORGANIZER.email}`)
                }
              >
                Send Test Email
              </GradientButton>
              <GradientButton type="submit">
                <Send className="h-3.5 w-3.5" />
                Confirm &amp; Dispatch ({formatNumber(activeAudienceCount)})
              </GradientButton>
            </div>
          </div>

          {/* Device Preview */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-4 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Device Preview
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  aria-label="Desktop preview"
                  className={cn(
                    'rounded-lg p-1.5 transition',
                    previewDevice === 'desktop'
                      ? 'bg-[var(--text-primary)] text-[var(--surface-card)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  aria-label="Mobile preview"
                  className={cn(
                    'rounded-lg p-1.5 transition',
                    previewDevice === 'mobile'
                      ? 'bg-[var(--text-primary)] text-[var(--surface-card)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className={cn(
                'mx-auto overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm transition-all',
                previewDevice === 'mobile' ? 'max-w-[320px]' : 'w-full'
              )}
            >
              <div className="bg-[#0B1120] p-4 text-white">
                <p className="text-[11.5px] font-medium text-indigo-300">
                  DevLinkHub · {channel}
                </p>
                <h3 className="mt-1 text-[15px] font-semibold">
                  {subject || 'Subject preview'}
                </h3>
              </div>
              <div
                className="p-4 text-[13.5px] leading-relaxed text-[var(--text-primary)]"
                dangerouslySetInnerHTML={{
                  __html: bodyHtml
                    .replace(/\{name\}/g, 'Aarav')
                    .replace(/\{team\}/g, 'BuildForge'),
                }}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Campaign Report Drawer */}
      <Drawer
        open={Boolean(reportLog)}
        onOpenChange={(o) => !o && setReportLog(null)}
        title={reportLog?.title ?? ''}
        subtitle={reportLog ? `${reportLog.channel} · ${reportLog.timestamp}` : ''}
      >
        {reportLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-3 text-center">
                <p className="text-[12px] text-[var(--text-muted)]">Delivered</p>
                <p className="mt-1 text-[20px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {reportLog.delivered}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-3 text-center">
                <p className="text-[12px] text-[var(--text-muted)]">Opens</p>
                <p className="mt-1 text-[20px] font-semibold tabular-nums text-[var(--accent-primary)]">
                  {reportLog.opens}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 p-3 text-center">
                <p className="text-[12px] text-[var(--text-muted)]">Clicks</p>
                <p className="mt-1 text-[20px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {reportLog.clicks}
                </p>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </MotionStack>
  );
};
