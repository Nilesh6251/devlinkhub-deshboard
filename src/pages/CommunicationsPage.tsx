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
  { id: 'seg-1', label: 'Registered but not submitted', count: DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED - DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS },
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
  const radius = 24;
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
    toast.success('Refined subject & clarity for higher open rates');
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
    { label: 'Delivered', value: '2,466', accent: 'border-l-emerald-600', icon: CheckCircle2 },
    { label: 'Open Rate', value: '74.2%', accent: 'border-l-[#27272A]', icon: Eye },
    { label: 'Click Rate', value: '38.6%', accent: 'border-l-[#52525B]', icon: MousePointerClick },
    { label: 'Unsubscribed', value: '14', accent: 'border-l-amber-600', icon: UserMinus },
    { label: 'Spam Reports', value: '2', accent: 'border-l-rose-600', icon: AlertOctagon },
  ];

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Broadcast"
        subtitle="Smart builder segments, multi-channel campaign composer, and delivery analytics."
        nextStep="Pick a smart segment below to launch a deadline nudge."
        action={
          <GradientButton onClick={() => setComposerOpen(true)}>
            <Plus className="h-4 w-4" />
            New Campaign
          </GradientButton>
        }
      />

      {/* 6 Equal-Height KPI Cards */}
      <MotionList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MotionListItem index={0}>
          <MotionCard interactive={false} className="data-card flex min-h-[118px] items-center justify-between border-l-4 border-l-[#0A0A0A] p-5 shadow-card-light dark:shadow-card-dark">
            <div>
              <p className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Sending Limit
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">
                {formatNumber(sendingRemaining)}{' '}
                <span className="text-sm font-medium text-[var(--text-muted)]">
                  / {formatNumber(sendingLimitTotal)}
                </span>
              </p>
            </div>
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r={radius} fill="none" stroke="currentColor" strokeWidth="6" className="text-[var(--surface-2)]" />
                <circle
                  cx="30"
                  cy="30"
                  r={radius}
                  fill="none"
                  stroke="#0A0A0A"
                  strokeWidth="6"
                  strokeDasharray={circ}
                  strokeDashoffset={circ - (sendingPct / 100) * circ}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[13px] font-bold tabular-nums">{sendingPct}%</span>
            </div>
          </MotionCard>
        </MotionListItem>

        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <MotionListItem key={item.label} index={idx + 1}>
              <MotionCard
                interactive={false}
                className={cn(
                  'data-card flex min-h-[118px] items-center justify-between border-l-4 p-5 shadow-card-light dark:shadow-card-dark',
                  item.accent
                )}
              >
                <div>
                  <p className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {item.label}
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">{item.value}</p>
                </div>
                <Icon className="h-6 w-6 text-zinc-800" />
              </MotionCard>
            </MotionListItem>
          );
        })}
      </MotionList>

      {/* Smart Segments Bar */}
      <MotionCard interactive={false} className="data-card p-5 shadow-card-light dark:shadow-card-dark">
        <h2 className="mb-3 font-heading text-base font-bold">Smart Segments</h2>
        <div className="flex flex-wrap gap-2.5">
          {SMART_SEGMENTS.map((seg) => (
            <button
              key={seg.id}
              type="button"
              onClick={() => {
                setSegment(seg.label);
                setComposerOpen(true);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 px-3.5 text-[13px] font-semibold transition hover:border-zinc-800"
            >
              <span>{seg.label}</span>
              <span className="rounded-lg bg-[#0A0A0A] px-2 py-0.5 text-[13px] font-bold text-white tabular-nums">
                {formatNumber(seg.count)}
              </span>
            </button>
          ))}
        </div>
      </MotionCard>

      {/* Campaign Log Table */}
      <MotionCard interactive={false} className="data-card overflow-hidden shadow-card-light dark:shadow-card-dark">
        <div className="border-b border-[var(--border-subtle)] px-5 py-4">
          <h2 className="font-heading text-base font-bold">Campaign Log</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Campaign Title</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Audience</th>
                <th className="px-4 py-3">Delivered</th>
                <th className="px-4 py-3">Opens</th>
                <th className="px-4 py-3">Clicks</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {paginated.map((log) => (
                <tr
                  key={log.id}
                  onClick={() => setReportLog(log)}
                  className="cursor-pointer hover:bg-zinc-800/[0.04]"
                >
                  <td className="px-4 py-3.5 font-semibold">
                    <TooltipText text={log.title} className="max-w-[260px]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusChip label={log.channel} tone="brand" />
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-[var(--text-muted)]">{log.audience}</td>
                  <td className="px-4 py-3.5 font-bold tabular-nums">{formatNumber(log.delivered)}</td>
                  <td className="px-4 py-3.5 font-bold tabular-nums text-zinc-950 dark:text-zinc-600">
                    {formatNumber(log.opens)}
                  </td>
                  <td className="px-4 py-3.5 font-bold tabular-nums">{formatNumber(log.clicks)}</td>
                  <td className="px-4 py-3.5">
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

      {/* Full-Screen Campaign Composer */}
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
                <label className="mb-1 block text-[13px] font-semibold">Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as typeof channel)}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
                >
                  <option value="Email">Email</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="In-app">In-app</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold">Audience Segment</label>
                <select
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
                >
                  {SMART_SEGMENTS.map((s) => (
                    <option key={s.id} value={s.label}>
                      {s.label} ({s.count})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold">
                  Schedule (Best: 6:00 PM IST)
                </label>
                <input
                  type="datetime-local"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold text-[var(--text-muted)]">Templates:</span>
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => {
                    setSubject(tpl.subject);
                    setBodyHtml(tpl.body);
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-[13px] font-semibold hover:border-zinc-800"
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
              <label className="mb-1 block text-[13px] font-semibold">
                Subject (Supports {'{name}'}, {'{team}'})
              </label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter campaign subject..."
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-sm"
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
                onClick={() => toast.success(`Sent test message to ${DASHBOARD_CONFIG.ORGANIZER.email}`)}
              >
                Send Test Email
              </GradientButton>
              <GradientButton type="submit">
                <Send className="h-4 w-4" />
                Confirm & Dispatch ({formatNumber(activeAudienceCount)})
              </GradientButton>
            </div>
          </div>

          {/* Device Preview */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-4 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Device Preview
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  aria-label="Desktop preview"
                  className={cn(
                    'rounded-lg p-1.5',
                    previewDevice === 'desktop' ? 'bg-[#0A0A0A] text-white' : 'text-[var(--text-muted)]'
                  )}
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  aria-label="Mobile preview"
                  className={cn(
                    'rounded-lg p-1.5',
                    previewDevice === 'mobile' ? 'bg-[#0A0A0A] text-white' : 'text-[var(--text-muted)]'
                  )}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className={cn(
                'mx-auto overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm transition-all',
                previewDevice === 'mobile' ? 'max-w-[320px]' : 'w-full'
              )}
            >
              <div className="bg-gradient-to-r from-[#0A0A0A] to-[#52525B] p-4 text-white">
                <p className="text-[13px] font-semibold opacity-90">DevLinkHub · {channel}</p>
                <h3 className="mt-1 font-heading text-base font-bold">
                  {subject || 'Subject preview'}
                </h3>
              </div>
              <div
                className="p-4 text-[14px] leading-relaxed"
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
              <div className="rounded-xl border border-[var(--border-subtle)] p-3 text-center">
                <p className="text-[13px] text-[var(--text-muted)]">Delivered</p>
                <p className="font-heading text-xl font-extrabold tabular-nums">{reportLog.delivered}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3 text-center">
                <p className="text-[13px] text-[var(--text-muted)]">Opens</p>
                <p className="font-heading text-xl font-extrabold tabular-nums text-zinc-950">
                  {reportLog.opens}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3 text-center">
                <p className="text-[13px] text-[var(--text-muted)]">Clicks</p>
                <p className="font-heading text-xl font-extrabold tabular-nums text-emerald-600">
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
