import React, { useEffect, useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Eye,
  EyeOff,
  FileImage,
  History,
  ImagePlus,
  LayoutGrid,
  LayoutList,
  Lock,
  Palette,
  Shield,
  SlidersHorizontal,
  UploadCloud,
  UserPlus,
  UsersRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { StatusChip } from '@/components/ui/StatusChip';
import { Modal } from '@/components/ui/Modal';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { SearchInput } from '@/components/ui/SearchInput';
import { EmptyState } from '@/components/ui/EmptyState';
import { MotionTabs, MotionStack, MotionCard } from '@/components/motion';
import { useWorkspaceSettingsQuery } from '@/hooks/useDashboardData';
import { useAppStore } from '@/store/useAppStore';
import { FIXED_INITIATIVE } from '@/data/config';
import { cn } from '@/lib/utils';
import type { CoOrganizerMember } from '@/types';

type SettingsTab = 'event' | 'logs';

type EventSectionId =
  | 'general'
  | 'branding'
  | 'schedule'
  | 'registration'
  | 'submissions'
  | 'access';

type InitiativeType = 'hackathon';
type EventMode = 'In Person' | 'Online' | 'Hybrid';
type TicketingType = 'Free' | 'Paid' | 'Invite Only';
type EventVisibility = 'Public' | 'Unlisted' | 'Private';
type PublicPageTheme = 'Match Visitor' | 'Light' | 'Dark';
type ScoringScale = '0–10 per criterion' | '0–100 composite' | 'Star Rating (1–5)';

interface CriterionWeight {
  id: string;
  label: string;
  weight: number;
}

interface EventSettingsConfig {
  // 01 General
  eventName: string;
  description: string;
  initiativeType: InitiativeType;
  organization: string;
  customUrl: string;
  mode: EventMode;
  // 02 Branding
  logoDataUrl: string | null;
  logoFileName: string;
  coverDataUrl: string | null;
  coverFileName: string;
  themeColor: string;
  publicTheme: PublicPageTheme;
  showParticipantCounter: boolean;
  showSponsorStrip: boolean;
  // 03 Schedule
  registrationStart: string;
  registrationEnd: string;
  eventStart: string;
  eventEnd: string;
  submissionDeadline: string;
  resultDate: string;
  // 04 Registration & Teams
  ticketingType: TicketingType;
  participantLimit: number;
  minTeamSize: number;
  maxTeamSize: number;
  allowSoloRegistrations: boolean;
  requireManualApproval: boolean;
  allowCrossCollegeTeams: boolean;
  // 05 Submissions & Evaluation
  submissionFormats: string[];
  lockAfterDeadline: boolean;
  requirePublicRepo: boolean;
  scoringScale: ScoringScale;
  criteria: CriterionWeight[];
  // 06 Access & Visibility
  visibility: EventVisibility;
  participantDashboardEnabled: boolean;
}

interface SettingsActivityLog {
  id: string;
  action: string;
  actor: string;
  area: 'General' | 'Branding' | 'Schedule' | 'Registration' | 'Submissions' | 'Access';
  detail: string;
  timestamp: string;
}

const EVENT_SETTINGS_STORAGE_KEY = 'devlinkhub-event-settings-v3';
const SETTINGS_LOGS_STORAGE_KEY = 'devlinkhub-settings-activity-logs-v3';

const EVENT_SECTIONS: {
  id: EventSectionId;
  num: string;
  title: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'general',
    num: '01',
    title: 'General',
    summary: 'Event name, description, type, organisation, URL and event mode.',
    icon: SlidersHorizontal,
  },
  {
    id: 'branding',
    num: '02',
    title: 'Branding',
    summary: 'Event logo, cover image, theme colours and public page appearance.',
    icon: Palette,
  },
  {
    id: 'schedule',
    num: '03',
    title: 'Schedule',
    summary: 'Registration dates, event dates, submission deadline and result date.',
    icon: CalendarClock,
  },
  {
    id: 'registration',
    num: '04',
    title: 'Registration & Teams',
    summary: 'Registration rules, participant limits, team size and approval settings.',
    icon: UsersRound,
  },
  {
    id: 'submissions',
    num: '05',
    title: 'Submissions & Evaluation',
    summary: 'Submission formats, deadlines, judging criteria and scoring.',
    icon: ClipboardCheck,
  },
  {
    id: 'access',
    num: '06',
    title: 'Access & Visibility',
    summary: 'Public/private event, participant dashboard and organiser permissions.',
    icon: Shield,
  },
];

const INITIATIVE_TYPES: {
  value: InitiativeType;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: 'hackathon',
    title: 'Hackathon',
    description: 'End-to-End Hackathon Execution',
    icon: Code2,
  },
];

const VISIBILITY_OPTIONS: {
  value: EventVisibility;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: 'Public',
    title: 'Public',
    description: 'Listed publicly on DevLinkHub directory',
    icon: Eye,
  },
  {
    value: 'Unlisted',
    title: 'Unlisted',
    description: 'Accessible by direct link only',
    icon: EyeOff,
  },
  {
    value: 'Private',
    title: 'Private',
    description: 'Only invited builders can join',
    icon: Lock,
  },
];

const THEME_SWATCHES = ['#4F46E5', '#0891B2', '#7C3AED', '#059669', '#0F172A'];
const FORMAT_OPTIONS = ['GitHub Repository', 'Live Demo URL', 'Pitch Deck (PDF)', 'Demo Video'];

function loadStoredEventSettings(defaultOrg: string): EventSettingsConfig {
  const fallback: EventSettingsConfig = {
    eventName: FIXED_INITIATIVE.name,
    description:
      'National builder cohort bringing engineers, designers, and AI practitioners together to ship working prototypes.',
    initiativeType: 'hackathon',
    organization: defaultOrg || 'DevLinkHub',
    customUrl: FIXED_INITIATIVE.id,
    mode: 'In Person',
    logoDataUrl: '/devlink-logo.jpg',
    logoFileName: 'devlinkhub-logo.jpg',
    coverDataUrl: null,
    coverFileName: '',
    themeColor: '#4F46E5',
    publicTheme: 'Match Visitor',
    showParticipantCounter: true,
    showSponsorStrip: true,
    registrationStart: '2026-10-15T09:00',
    registrationEnd: '2026-11-18T23:59',
    eventStart: '2026-11-19T10:00',
    eventEnd: '2026-11-21T18:00',
    submissionDeadline: '2026-11-20T22:00',
    resultDate: '2026-11-24T17:00',
    ticketingType: 'Free',
    participantLimit: 1500,
    minTeamSize: 2,
    maxTeamSize: 4,
    allowSoloRegistrations: true,
    requireManualApproval: false,
    allowCrossCollegeTeams: true,
    submissionFormats: ['GitHub Repository', 'Live Demo URL', 'Pitch Deck (PDF)'],
    lockAfterDeadline: true,
    requirePublicRepo: true,
    scoringScale: '0–10 per criterion',
    criteria: [
      { id: 'cr-1', label: 'Technical Execution', weight: 35 },
      { id: 'cr-2', label: 'Innovation & Design', weight: 25 },
      { id: 'cr-3', label: 'Real-World Impact', weight: 25 },
      { id: 'cr-4', label: 'Demo & Presentation', weight: 15 },
    ],
    visibility: 'Public',
    participantDashboardEnabled: true,
  };
  try {
    const raw = localStorage.getItem(EVENT_SETTINGS_STORAGE_KEY);
    if (!raw) return fallback;
    return {
      ...fallback,
      ...(JSON.parse(raw) as Partial<EventSettingsConfig>),
      initiativeType: 'hackathon',
    };
  } catch {
    return fallback;
  }
}

function loadStoredLogs(actorName: string): SettingsActivityLog[] {
  const fallback: SettingsActivityLog[] = [
    {
      id: 'log-init-1',
      action: 'Published schedule milestones',
      actor: actorName,
      area: 'Schedule',
      detail: 'Submission cutoff locked for 20 Nov 2026 · 10:00 PM IST.',
      timestamp: 'Today · 10:15 AM',
    },
    {
      id: 'log-init-2',
      action: 'Updated judging criteria weights',
      actor: actorName,
      area: 'Submissions',
      detail: 'Total evaluation scale calibrated at 100% across 4 rubric criteria.',
      timestamp: 'Yesterday · 06:40 PM',
    },
    {
      id: 'log-init-3',
      action: 'Configured team size boundaries',
      actor: actorName,
      area: 'Registration',
      detail: 'Squad size set to 2–4 builders with solo builder matching enabled.',
      timestamp: '2 days ago · 04:12 PM',
    },
  ];
  try {
    const raw = localStorage.getItem(SETTINGS_LOGS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as SettingsActivityLog[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

interface RadioOptionCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  selected: boolean;
  onSelect: () => void;
}

const RadioOptionCard: React.FC<RadioOptionCardProps> = ({
  title,
  description,
  icon: Icon,
  selected,
  onSelect,
}) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    onClick={onSelect}
    className={cn(
      'flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
      selected
        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 ring-1 ring-[var(--accent-primary)]/20'
        : 'border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]'
    )}
  >
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors',
          selected
            ? 'border-indigo-500/25 bg-[var(--surface-card)] text-[var(--accent-primary)]'
            : 'border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)]'
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">{title}</p>
        <p className="truncate text-[12px] text-[var(--text-muted)]">{description}</p>
      </div>
    </div>
    <span
      aria-hidden="true"
      className={cn(
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors',
        selected ? 'border-[var(--accent-primary)]' : 'border-[var(--border-strong)]'
      )}
    >
      {selected && <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />}
    </span>
  </button>
);

interface SettingToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

const SettingToggleRow: React.FC<SettingToggleRowProps> = ({
  title,
  description,
  checked,
  onCheckedChange,
}) => (
  <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 px-4 py-3.5">
    <div className="min-w-0">
      <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">{title}</p>
      <p className="text-[12px] text-[var(--text-muted)]">{description}</p>
    </div>
    <Switch.Root
      aria-label={title}
      checked={checked}
      onCheckedChange={onCheckedChange}
      className="relative h-6 w-11 shrink-0 cursor-pointer rounded-full bg-[var(--border-strong)] transition-colors data-[state=checked]:bg-[var(--accent-primary)]"
    >
      <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5" />
    </Switch.Root>
  </div>
);

export const WorkspaceSettingsPage: React.FC = () => {
  const organizer = useAppStore((s) => s.organizer);
  const workspaceOrgName = useAppStore((s) => s.workspaceOrgName);
  const setWorkspaceOrgName = useAppStore((s) => s.setWorkspaceOrgName);
  const { data } = useWorkspaceSettingsQuery();

  const [activeTab, setActiveTab] = useState<SettingsTab>('event');
  const [activeSection, setActiveSection] = useState<EventSectionId>('general');
  const [savedConfig, setSavedConfig] = useState<EventSettingsConfig>(() =>
    loadStoredEventSettings(workspaceOrgName)
  );
  const [draftConfig, setDraftConfig] = useState<EventSettingsConfig>(() =>
    loadStoredEventSettings(workspaceOrgName)
  );
  const [dragOverTarget, setDragOverTarget] = useState<'logo' | 'cover' | null>(null);

  const [logs, setLogs] = useState<SettingsActivityLog[]>(() => loadStoredLogs(organizer.name));
  const [logSearch, setLogSearch] = useState('');
  const [logAreaFilter, setLogAreaFilter] = useState<'All' | SettingsActivityLog['area']>('All');

  const [members, setMembers] = useState<CoOrganizerMember[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<CoOrganizerMember['role']>('Editor');
  const [savedLabel, setSavedLabel] = useState<string | null>(null);

  useEffect(() => {
    if (data && members.length === 0) {
      setMembers(data.coOrganizers);
    }
  }, [data, members.length]);

  const appendLog = (area: SettingsActivityLog['area'], action: string, detail: string) => {
    const nowLabel = `Today · ${new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    setLogs((prev) => {
      const next = [
        {
          id: `log-${Date.now()}`,
          action,
          actor: organizer.name,
          area,
          detail,
          timestamp: nowLabel,
        },
        ...prev,
      ].slice(0, 60);
      try {
        localStorage.setItem(SETTINGS_LOGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors in restricted browsers
      }
      return next;
    });
  };

  const markSaved = (msg: string, area?: SettingsActivityLog['area'], detail?: string) => {
    setSavedLabel('Saved just now');
    if (area) {
      appendLog(area, msg, detail ?? msg);
    }
    toast.success(msg);
  };

  const isDirty = JSON.stringify(draftConfig) !== JSON.stringify(savedConfig);
  const criteriaWeightTotal = draftConfig.criteria.reduce((sum, c) => sum + c.weight, 0);
  const activeSectionMeta =
    EVENT_SECTIONS.find((s) => s.id === activeSection) ?? EVENT_SECTIONS[0];

  const handleImageUpload = (file: File | undefined, kind: 'logo' | 'cover') => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, SVG, or WebP).');
      return;
    }
    const maxBytes = kind === 'logo' ? 1024 * 1024 : 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(
        kind === 'logo' ? 'Logo image must be 1 MB or smaller.' : 'Cover image must be 2 MB or smaller.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) return;
      setDraftConfig((prev) =>
        kind === 'logo'
          ? { ...prev, logoDataUrl: result, logoFileName: file.name }
          : { ...prev, coverDataUrl: result, coverFileName: file.name }
      );
    };
    reader.readAsDataURL(file);
  };

  const openImagePicker = (kind: 'logo' | 'cover') => {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/*';
    picker.onchange = () => handleImageUpload(picker.files?.[0], kind);
    picker.click();
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftConfig.eventName.trim()) {
      toast.error('Please enter an event name.');
      setActiveSection('general');
      return;
    }
    const cleanedSlug = draftConfig.customUrl
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);

    if (cleanedSlug.length < 3) {
      toast.error('Unique custom URL must be at least 3 characters.');
      setActiveSection('general');
      return;
    }
    if (!draftConfig.organization.trim()) {
      toast.error('Please enter the conducting organisation.');
      setActiveSection('general');
      return;
    }
    if (draftConfig.minTeamSize > draftConfig.maxTeamSize) {
      toast.error('Minimum team size cannot exceed maximum team size.');
      setActiveSection('registration');
      return;
    }

    const nextConfig: EventSettingsConfig = {
      ...draftConfig,
      eventName: draftConfig.eventName.trim(),
      customUrl: cleanedSlug,
      organization: draftConfig.organization.trim(),
    };

    try {
      localStorage.setItem(EVENT_SETTINGS_STORAGE_KEY, JSON.stringify(nextConfig));
    } catch {
      // Ignore storage quota overflow from base64 covers
    }

    setSavedConfig(nextConfig);
    setDraftConfig(nextConfig);
    setWorkspaceOrgName(nextConfig.organization);

    const logAreaMap: Record<EventSectionId, SettingsActivityLog['area']> = {
      general: 'General',
      branding: 'Branding',
      schedule: 'Schedule',
      registration: 'Registration',
      submissions: 'Submissions',
      access: 'Access',
    };

    markSaved(
      `Saved ${activeSectionMeta.title} settings`,
      logAreaMap[activeSection],
      `${nextConfig.eventName} · /${nextConfig.customUrl} · ${nextConfig.mode} · ${nextConfig.visibility}`
    );
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const email = inviteEmail.trim();
    setMembers((prev) => [
      ...prev,
      {
        id: `co-${Date.now()}`,
        name: email.split('@')[0],
        email,
        role: inviteRole,
        lastActive: 'Invited just now',
      },
    ]);
    setInviteEmail('');
    setInviteOpen(false);
    markSaved('Organiser invite sent', 'Access', `Invited ${email} with ${inviteRole} access.`);
  };

  const visibleLogs = logs.filter((entry) => {
    if (logAreaFilter !== 'All' && entry.area !== logAreaFilter) return false;
    const q = logSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.action.toLowerCase().includes(q) ||
      entry.detail.toLowerCase().includes(q) ||
      entry.area.toLowerCase().includes(q) ||
      entry.actor.toLowerCase().includes(q)
    );
  });

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Configure event settings across General, Branding, Schedule, Teams, Submissions, Visibility, and Activity Logs."
        action={
          savedLabel ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[12.5px] font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {savedLabel}
            </span>
          ) : undefined
        }
      />

      <MotionTabs<SettingsTab>
        value={activeTab}
        onChange={setActiveTab}
        layoutId="settings-tab-pill"
        items={[
          { value: 'event', label: 'Event Settings' },
          { value: 'logs', label: 'Activity Logs' },
        ]}
      >
        {activeTab === 'event' && (
          <form onSubmit={handleSaveSettings} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Section Index (01 - 06) */}
            <aside className="lg:col-span-4 xl:col-span-3">
              <div className="saas-card sticky top-20 space-y-1 p-2">
                {EVENT_SECTIONS.map((sec) => {
                  const active = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setActiveSection(sec.id)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
                        active
                          ? 'bg-[var(--sidebar-active-bg)] ring-1 ring-[var(--sidebar-active-ring)]'
                          : 'hover:bg-[var(--surface-hover)]'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-semibold',
                          active
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                        )}
                      >
                        {sec.num}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'text-[13.5px] font-semibold leading-tight',
                            active
                              ? 'text-[var(--sidebar-active-text)]'
                              : 'text-[var(--text-primary)]'
                          )}
                        >
                          {sec.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-[var(--text-muted)]">
                          {sec.summary}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Active Section Details */}
            <div className="min-w-0 space-y-5 lg:col-span-8 xl:col-span-9">
              <MotionCard interactive={false} className="saas-card p-5 sm:p-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-[var(--accent-soft)] font-mono text-[12px] font-semibold text-[var(--accent-primary)]">
                      {activeSectionMeta.num}
                    </span>
                    <div>
                      <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                        {activeSectionMeta.title}
                      </h2>
                      <p className="text-[12.5px] text-[var(--text-muted)]">
                        {activeSectionMeta.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 01 · General */}
                {activeSection === 'general' && (
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="gen-event-name"
                        className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                      >
                        Event Name <span className="text-rose-500">*</span>
                      </label>
                      <Input
                        id="gen-event-name"
                        value={draftConfig.eventName}
                        onChange={(e) =>
                          setDraftConfig((prev) => ({ ...prev, eventName: e.target.value }))
                        }
                        placeholder="Enter event name"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="gen-event-desc"
                        className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                      >
                        Description
                      </label>
                      <Textarea
                        id="gen-event-desc"
                        value={draftConfig.description}
                        onChange={(e) =>
                          setDraftConfig((prev) => ({ ...prev, description: e.target.value }))
                        }
                        placeholder="Summarize event tracks, goals, and eligible builders..."
                      />
                    </div>

                    <div>
                      <p className="mb-2.5 text-[13px] font-semibold text-[var(--text-primary)]">
                        Initiative Type <span className="text-rose-500">*</span>
                      </p>
                      <div
                        role="radiogroup"
                        aria-label="Initiative Type"
                        className="grid grid-cols-1 gap-3 md:grid-cols-2"
                      >
                        {INITIATIVE_TYPES.map((opt) => (
                          <RadioOptionCard
                            key={opt.value}
                            title={opt.title}
                            description={opt.description}
                            icon={opt.icon}
                            selected={draftConfig.initiativeType === opt.value}
                            onSelect={() =>
                              setDraftConfig((prev) => ({ ...prev, initiativeType: opt.value }))
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="gen-org-name"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Organisation <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <Input
                            id="gen-org-name"
                            value={draftConfig.organization}
                            onChange={(e) =>
                              setDraftConfig((prev) => ({ ...prev, organization: e.target.value }))
                            }
                            placeholder="Conducting organisation"
                            className="pr-9"
                          />
                          {draftConfig.organization && (
                            <button
                              type="button"
                              aria-label="Clear organisation name"
                              onClick={() =>
                                setDraftConfig((prev) => ({ ...prev, organization: '' }))
                              }
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="gen-event-mode"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Event Mode <span className="text-rose-500">*</span>
                        </label>
                        <Select
                          id="gen-event-mode"
                          value={draftConfig.mode}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              mode: e.target.value as EventMode,
                            }))
                          }
                        >
                          <option value="In Person">In Person</option>
                          <option value="Online">Online</option>
                          <option value="Hybrid">Hybrid</option>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="gen-custom-url"
                        className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                      >
                        Unique Custom URL <span className="text-rose-500">*</span>
                      </label>
                      <Input
                        id="gen-custom-url"
                        maxLength={32}
                        value={draftConfig.customUrl}
                        onChange={(e) =>
                          setDraftConfig((prev) => ({ ...prev, customUrl: e.target.value }))
                        }
                        placeholder="custom-event-slug"
                        className="font-mono text-[13px]"
                      />
                      <div className="mt-1 flex items-center justify-between text-[11.5px] text-[var(--text-muted)]">
                        <span className="truncate font-mono">
                          devlinkhub.dev/events/{draftConfig.customUrl || 'your-event'}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {draftConfig.customUrl.length}/32
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 02 · Branding */}
                {activeSection === 'branding' && (
                  <div className="space-y-6">
                    <div>
                      <p className="mb-3 text-[13px] font-semibold text-[var(--text-primary)]">
                        Event Logo <span className="text-rose-500">*</span>
                      </p>
                      <div className="flex flex-wrap items-start gap-4">
                        <div className="flex h-[88px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#0B1120] shadow-sm">
                          {draftConfig.logoDataUrl ? (
                            <img
                              src={draftConfig.logoDataUrl}
                              alt="Event logo preview"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FileImage className="h-6 w-6 text-slate-400" />
                          )}
                        </div>
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverTarget('logo');
                          }}
                          onDragLeave={() => setDragOverTarget(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragOverTarget(null);
                            handleImageUpload(e.dataTransfer.files?.[0], 'logo');
                          }}
                          onClick={() => openImagePicker('logo')}
                          role="button"
                          tabIndex={0}
                          aria-label="Browse event logo file"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openImagePicker('logo');
                            }
                          }}
                          className={cn(
                            'flex min-w-[240px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-4 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] sm:max-w-sm',
                            dragOverTarget === 'logo'
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-strong)] bg-[var(--surface-2)]/50 hover:border-[var(--accent-primary)] hover:bg-[var(--surface-hover)]'
                          )}
                        >
                          <UploadCloud className="mb-1 h-4 w-4 text-[var(--accent-primary)]" />
                          <p className="text-[12.5px] font-medium text-[var(--text-primary)]">
                            Drop your image here or{' '}
                            <span className="font-semibold text-[var(--accent-primary)] underline-offset-2 hover:underline">
                              browse
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            Supports image files up to 1 MB · Aspect Ratio 1:1
                          </p>
                        </div>
                      </div>
                      {draftConfig.logoFileName && (
                        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-1 text-[12px] font-medium text-[var(--text-primary)]">
                          <FileImage className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          <span className="max-w-[220px] truncate">{draftConfig.logoFileName}</span>
                          <button
                            type="button"
                            aria-label="Remove logo"
                            onClick={() =>
                              setDraftConfig((prev) => ({
                                ...prev,
                                logoDataUrl: null,
                                logoFileName: '',
                              }))
                            }
                            className="rounded-full p-0.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="mb-2.5 text-[13px] font-semibold text-[var(--text-primary)]">
                        Cover Image (16:9 Public Banner)
                      </p>
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverTarget('cover');
                        }}
                        onDragLeave={() => setDragOverTarget(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOverTarget(null);
                          handleImageUpload(e.dataTransfer.files?.[0], 'cover');
                        }}
                        onClick={() => openImagePicker('cover')}
                        role="button"
                        tabIndex={0}
                        aria-label="Upload cover banner image"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openImagePicker('cover');
                          }
                        }}
                        className={cn(
                          'relative flex h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
                          dragOverTarget === 'cover'
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-strong)] bg-[var(--surface-2)]/50 hover:border-[var(--accent-primary)] hover:bg-[var(--surface-hover)]'
                        )}
                      >
                        {draftConfig.coverDataUrl ? (
                          <img
                            src={draftConfig.coverDataUrl}
                            alt="Event cover preview"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="px-4">
                            <ImagePlus className="mx-auto mb-1.5 h-5 w-5 text-[var(--accent-primary)]" />
                            <p className="text-[13px] font-medium text-[var(--text-primary)]">
                              Drop a wide 16:9 cover image or browse
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                              Recommended 1600×900 · PNG, JPG, or WebP up to 2 MB
                            </p>
                          </div>
                        )}
                      </div>
                      {draftConfig.coverFileName && (
                        <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-1 text-[12px] font-medium text-[var(--text-primary)]">
                          <FileImage className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          <span className="max-w-[220px] truncate">{draftConfig.coverFileName}</span>
                          <button
                            type="button"
                            aria-label="Remove cover image"
                            onClick={() =>
                              setDraftConfig((prev) => ({
                                ...prev,
                                coverDataUrl: null,
                                coverFileName: '',
                              }))
                            }
                            className="rounded-full p-0.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <p className="mb-2 text-[13px] font-semibold text-[var(--text-primary)]">
                          Theme Accent Colour
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5">
                          {THEME_SWATCHES.map((hex) => {
                            const active = draftConfig.themeColor.toUpperCase() === hex;
                            return (
                              <button
                                key={hex}
                                type="button"
                                aria-label={`Select colour ${hex}`}
                                onClick={() =>
                                  setDraftConfig((prev) => ({ ...prev, themeColor: hex }))
                                }
                                className={cn(
                                  'h-8 w-8 rounded-lg border transition-transform hover:scale-105',
                                  active
                                    ? 'border-[var(--text-primary)] ring-2 ring-[var(--accent-primary)] ring-offset-2 ring-offset-[var(--surface-card)]'
                                    : 'border-[var(--border-subtle)]'
                                )}
                                style={{ backgroundColor: hex }}
                              />
                            );
                          })}
                          <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 font-mono text-[12px] text-[var(--text-primary)]">
                            <input
                              type="color"
                              aria-label="Custom theme colour picker"
                              value={draftConfig.themeColor}
                              onChange={(e) =>
                                setDraftConfig((prev) => ({
                                  ...prev,
                                  themeColor: e.target.value.toUpperCase(),
                                }))
                              }
                              className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                            />
                            <span>{draftConfig.themeColor}</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="brand-public-theme"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Public Page Appearance
                        </label>
                        <Select
                          id="brand-public-theme"
                          value={draftConfig.publicTheme}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              publicTheme: e.target.value as PublicPageTheme,
                            }))
                          }
                        >
                          <option value="Match Visitor">Match Visitor System Theme</option>
                          <option value="Light">Light Surface</option>
                          <option value="Dark">Midnight Dark Surface</option>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <SettingToggleRow
                        title="Show live registration counter"
                        description="Display real verified builder counts on the public event landing page."
                        checked={draftConfig.showParticipantCounter}
                        onCheckedChange={(chk) =>
                          setDraftConfig((prev) => ({ ...prev, showParticipantCounter: chk }))
                        }
                      />
                      <SettingToggleRow
                        title="Show partner & sponsor strip"
                        description="Render community partners and prize track sponsors below the overview hero."
                        checked={draftConfig.showSponsorStrip}
                        onCheckedChange={(chk) =>
                          setDraftConfig((prev) => ({ ...prev, showSponsorStrip: chk }))
                        }
                      />
                    </div>
                  </div>
                )}

                {/* 03 · Schedule */}
                {activeSection === 'schedule' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="sch-reg-start"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Registration Opens
                        </label>
                        <Input
                          id="sch-reg-start"
                          type="datetime-local"
                          value={draftConfig.registrationStart}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              registrationStart: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="sch-reg-end"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Registration Closes
                        </label>
                        <Input
                          id="sch-reg-end"
                          type="datetime-local"
                          value={draftConfig.registrationEnd}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              registrationEnd: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="sch-evt-start"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Event Start Date
                        </label>
                        <Input
                          id="sch-evt-start"
                          type="datetime-local"
                          value={draftConfig.eventStart}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({ ...prev, eventStart: e.target.value }))
                          }
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="sch-evt-end"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Event End Date
                        </label>
                        <Input
                          id="sch-evt-end"
                          type="datetime-local"
                          value={draftConfig.eventEnd}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({ ...prev, eventEnd: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="sch-sub-deadline"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Submission Deadline
                        </label>
                        <Input
                          id="sch-sub-deadline"
                          type="datetime-local"
                          value={draftConfig.submissionDeadline}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              submissionDeadline: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="sch-result-date"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Result Announcement Date
                        </label>
                        <Input
                          id="sch-result-date"
                          type="datetime-local"
                          value={draftConfig.resultDate}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({ ...prev, resultDate: e.target.value }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 04 · Registration & Teams */}
                {activeSection === 'registration' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="reg-ticketing"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Ticketing Type
                        </label>
                        <Select
                          id="reg-ticketing"
                          value={draftConfig.ticketingType}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              ticketingType: e.target.value as TicketingType,
                            }))
                          }
                        >
                          <option value="Free">Free</option>
                          <option value="Paid">Paid</option>
                          <option value="Invite Only">Invite Only</option>
                        </Select>
                      </div>

                      <div>
                        <label
                          htmlFor="reg-limit"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Participant Limit
                        </label>
                        <Input
                          id="reg-limit"
                          type="number"
                          min={10}
                          max={50000}
                          value={draftConfig.participantLimit}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              participantLimit: Number(e.target.value) || 0,
                            }))
                          }
                          className="tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="reg-min-team"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Minimum Team Size
                        </label>
                        <Select
                          id="reg-min-team"
                          value={String(draftConfig.minTeamSize)}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              minTeamSize: Number(e.target.value),
                            }))
                          }
                        >
                          {[1, 2, 3, 4].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'builder' : 'builders'}
                            </option>
                          ))}
                        </Select>
                      </div>

                      <div>
                        <label
                          htmlFor="reg-max-team"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Maximum Team Size
                        </label>
                        <Select
                          id="reg-max-team"
                          value={String(draftConfig.maxTeamSize)}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              maxTeamSize: Number(e.target.value),
                            }))
                          }
                        >
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'builder' : 'builders'}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <SettingToggleRow
                        title="Allow solo builder registrations"
                        description="Permit individual signups before participants join or form squads."
                        checked={draftConfig.allowSoloRegistrations}
                        onCheckedChange={(chk) =>
                          setDraftConfig((prev) => ({ ...prev, allowSoloRegistrations: chk }))
                        }
                      />
                      <SettingToggleRow
                        title="Require organizer verification approval"
                        description="New signups remain in Pending Review until approved in Builders."
                        checked={draftConfig.requireManualApproval}
                        onCheckedChange={(chk) =>
                          setDraftConfig((prev) => ({ ...prev, requireManualApproval: chk }))
                        }
                      />
                      <SettingToggleRow
                        title="Allow cross-college teams"
                        description="Builders from different campuses can merge into a single squad."
                        checked={draftConfig.allowCrossCollegeTeams}
                        onCheckedChange={(chk) =>
                          setDraftConfig((prev) => ({ ...prev, allowCrossCollegeTeams: chk }))
                        }
                      />
                    </div>
                  </div>
                )}

                {/* 05 · Submissions & Evaluation */}
                {activeSection === 'submissions' && (
                  <div className="space-y-6">
                    <div>
                      <p className="mb-2.5 text-[13px] font-semibold text-[var(--text-primary)]">
                        Accepted Submission Formats
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {FORMAT_OPTIONS.map((fmt) => {
                          const enabled = draftConfig.submissionFormats.includes(fmt);
                          return (
                            <button
                              key={fmt}
                              type="button"
                              onClick={() =>
                                setDraftConfig((prev) => ({
                                  ...prev,
                                  submissionFormats: enabled
                                    ? prev.submissionFormats.filter((x) => x !== fmt)
                                    : [...prev.submissionFormats, fmt],
                                }))
                              }
                              className={cn(
                                'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-[12.5px] font-medium transition-colors',
                                enabled
                                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                              )}
                            >
                              {enabled && <CheckCircle2 className="h-3.5 w-3.5" />}
                              <span>{fmt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="sub-scale"
                          className="mb-1.5 block text-[13px] font-semibold text-[var(--text-primary)]"
                        >
                          Scoring Scale
                        </label>
                        <Select
                          id="sub-scale"
                          value={draftConfig.scoringScale}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              scoringScale: e.target.value as ScoringScale,
                            }))
                          }
                        >
                          <option value="0–10 per criterion">0–10 per criterion</option>
                          <option value="0–100 composite">0–100 composite</option>
                          <option value="Star Rating (1–5)">Star Rating (1–5)</option>
                        </Select>
                      </div>

                      <div className="flex items-end">
                        <div className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50 px-4 py-2.5 text-[12.5px]">
                          <span className="text-[var(--text-muted)]">Submission Cutoff: </span>
                          <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                            {draftConfig.submissionDeadline.replace('T', ' · ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="mb-2.5 flex items-center justify-between">
                        <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                          Judging Criteria &amp; Weightage
                        </p>
                        <StatusChip
                          label={`Total: ${criteriaWeightTotal}%`}
                          tone={criteriaWeightTotal === 100 ? 'success' : 'warning'}
                          dot={false}
                        />
                      </div>
                      <div className="space-y-2.5">
                        {draftConfig.criteria.map((cr) => (
                          <div
                            key={cr.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 px-4 py-2.5"
                          >
                            <Input
                              aria-label={`Criterion name ${cr.label}`}
                              value={cr.label}
                              onChange={(e) =>
                                setDraftConfig((prev) => ({
                                  ...prev,
                                  criteria: prev.criteria.map((x) =>
                                    x.id === cr.id ? { ...x, label: e.target.value } : x
                                  ),
                                }))
                              }
                              className="h-9 flex-1 sm:max-w-xs"
                            />
                            <div className="flex items-center gap-2">
                              <Input
                                aria-label={`Weight percentage for ${cr.label}`}
                                type="number"
                                min={0}
                                max={100}
                                value={cr.weight}
                                onChange={(e) =>
                                  setDraftConfig((prev) => ({
                                    ...prev,
                                    criteria: prev.criteria.map((x) =>
                                      x.id === cr.id
                                        ? { ...x, weight: Number(e.target.value) || 0 }
                                        : x
                                    ),
                                  }))
                                }
                                className="h-9 w-20 text-center tabular-nums"
                              />
                              <span className="text-[12.5px] font-medium text-[var(--text-muted)]">
                                %
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <SettingToggleRow
                        title="Lock project edits after submission deadline"
                        description="Prevent squad edits once the submission window closes."
                        checked={draftConfig.lockAfterDeadline}
                        onCheckedChange={(chk) =>
                          setDraftConfig((prev) => ({ ...prev, lockAfterDeadline: chk }))
                        }
                      />
                      <SettingToggleRow
                        title="Require accessible GitHub repository"
                        description="Validate repository URL availability when teams submit prototypes."
                        checked={draftConfig.requirePublicRepo}
                        onCheckedChange={(chk) =>
                          setDraftConfig((prev) => ({ ...prev, requirePublicRepo: chk }))
                        }
                      />
                    </div>
                  </div>
                )}

                {/* 06 · Access & Visibility */}
                {activeSection === 'access' && (
                  <div className="space-y-6">
                    <div>
                      <p className="mb-2.5 text-[13px] font-semibold text-[var(--text-primary)]">
                        Event Visibility <span className="text-rose-500">*</span>
                      </p>
                      <div
                        role="radiogroup"
                        aria-label="Event Visibility"
                        className="grid grid-cols-1 gap-3 md:grid-cols-2"
                      >
                        {VISIBILITY_OPTIONS.map((opt) => (
                          <RadioOptionCard
                            key={opt.value}
                            title={opt.title}
                            description={opt.description}
                            icon={opt.icon}
                            selected={draftConfig.visibility === opt.value}
                            onSelect={() =>
                              setDraftConfig((prev) => ({ ...prev, visibility: opt.value }))
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2.5 text-[13px] font-semibold text-[var(--text-primary)]">
                        Participant Dashboard <span className="text-rose-500">*</span>
                      </p>
                      <div
                        role="radiogroup"
                        aria-label="Participant dashboard setting"
                        className="grid grid-cols-1 gap-3 md:grid-cols-2"
                      >
                        <RadioOptionCard
                          title="Enable Dashboard"
                          description="Redirect signed-in builders to squad portal"
                          icon={LayoutGrid}
                          selected={draftConfig.participantDashboardEnabled}
                          onSelect={() =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              participantDashboardEnabled: true,
                            }))
                          }
                        />
                        <RadioOptionCard
                          title="Disable Dashboard"
                          description="Redirect visitors to public event landing page"
                          icon={LayoutList}
                          selected={!draftConfig.participantDashboardEnabled}
                          onSelect={() =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              participantDashboardEnabled: false,
                            }))
                          }
                        />
                      </div>
                    </div>

                    {/* Organiser Permissions */}
                    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
                        <div>
                          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                            Organiser Permissions
                          </h3>
                          <p className="text-[12px] text-[var(--text-muted)]">
                            Manage workspace admins, editors, and read-only reviewers.
                          </p>
                        </div>
                        <GradientButton size="sm" type="button" onClick={() => setInviteOpen(true)}>
                          <UserPlus className="h-3.5 w-3.5" />
                          Invite Co-Organizer
                        </GradientButton>
                      </div>
                      <div className="divide-y divide-[var(--border-subtle)]">
                        {members.map((m) => (
                          <div
                            key={m.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                          >
                            <div>
                              <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                                {m.name}
                              </p>
                              <p className="text-[12px] text-[var(--text-muted)]">
                                {m.email} · {m.lastActive}
                              </p>
                            </div>
                            <Select
                              aria-label={`Role for ${m.name}`}
                              value={m.role}
                              onChange={(e) => {
                                const nextRole = e.target.value as CoOrganizerMember['role'];
                                setMembers((prev) =>
                                  prev.map((x) => (x.id === m.id ? { ...x, role: nextRole } : x))
                                );
                                markSaved(
                                  `Updated ${m.name} role to ${nextRole}`,
                                  'Access',
                                  `Changed ${m.email} permission level to ${nextRole}.`
                                );
                              }}
                              className="h-9 w-auto"
                            >
                              <option value="Admin">Admin</option>
                              <option value="Editor">Editor</option>
                              <option value="Viewer">Viewer</option>
                            </Select>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </MotionCard>

              {/* Sticky Footer Action Bar */}
              <div className="saas-card sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <p className="text-[12.5px] text-[var(--text-muted)]">
                  {isDirty
                    ? 'You have unsaved configuration changes.'
                    : 'All event settings are saved.'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {isDirty && (
                    <GradientButton
                      type="button"
                      variant="outline"
                      onClick={() => setDraftConfig(savedConfig)}
                    >
                      Discard
                    </GradientButton>
                  )}
                  <GradientButton type="submit" disabled={!isDirty}>
                    Update Settings
                  </GradientButton>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Separate Activity Logs Tab */}
        {activeTab === 'logs' && (
          <div className="space-y-4">
            <div className="saas-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput
                  value={logSearch}
                  onChange={setLogSearch}
                  placeholder="Search settings activity logs..."
                  className="w-full sm:w-72"
                />
                <Select
                  aria-label="Filter logs by section"
                  value={logAreaFilter}
                  onChange={(e) =>
                    setLogAreaFilter(e.target.value as 'All' | SettingsActivityLog['area'])
                  }
                  className="h-9 w-auto"
                >
                  <option value="All">All Sections</option>
                  <option value="General">General</option>
                  <option value="Branding">Branding</option>
                  <option value="Schedule">Schedule</option>
                  <option value="Registration">Registration</option>
                  <option value="Submissions">Submissions</option>
                  <option value="Access">Access</option>
                </Select>
              </div>
              <span className="text-[12.5px] font-medium tabular-nums text-[var(--text-muted)]">
                {visibleLogs.length} {visibleLogs.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            {visibleLogs.length === 0 ? (
              <EmptyState
                title="No activity logs match your filter"
                description="Changes made across General, Branding, Schedule, Registration, Submissions, and Access are audited here."
                action={
                  <GradientButton
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLogSearch('');
                      setLogAreaFilter('All');
                    }}
                  >
                    Reset filters
                  </GradientButton>
                }
              />
            ) : (
              <div className="saas-card divide-y divide-[var(--border-subtle)] overflow-hidden">
                {visibleLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--accent-primary)]">
                        <History className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                            {entry.action}
                          </p>
                          <StatusChip label={entry.area} tone="info" dot={false} />
                        </div>
                        <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                          {entry.detail}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-left sm:text-right">
                      <p className="text-[12px] font-medium text-[var(--text-primary)]">
                        {entry.actor}
                      </p>
                      <p className="text-[11.5px] tabular-nums text-[var(--text-muted)]">
                        {entry.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </MotionTabs>

      <Modal open={inviteOpen} onOpenChange={setInviteOpen} title="Invite Co-Organizer" size="sm">
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label
              htmlFor="inv-email"
              className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]"
            >
              Email Address
            </label>
            <Input
              id="inv-email"
              required
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@devlinkhub.dev"
            />
          </div>
          <div>
            <label
              htmlFor="inv-role"
              className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]"
            >
              Role
            </label>
            <Select
              id="inv-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as CoOrganizerMember['role'])}
            >
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <GradientButton variant="outline" type="button" onClick={() => setInviteOpen(false)}>
              Cancel
            </GradientButton>
            <GradientButton type="submit">Send Invite</GradientButton>
          </div>
        </form>
      </Modal>
    </MotionStack>
  );
};
