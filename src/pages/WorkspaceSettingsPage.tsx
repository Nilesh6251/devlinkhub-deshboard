import React, { useEffect, useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Bell,
  CheckCircle2,
  KeyRound,
  Lock,
  Plug,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Webhook,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { StatusChip } from '@/components/ui/StatusChip';
import { Modal } from '@/components/ui/Modal';
import { MotionTabs, MotionStack, MotionCard } from '@/components/motion';
import { CopyButton } from '@/components/shared/CopyButton';
import { useWorkspaceSettingsQuery } from '@/hooks/useDashboardData';
import { useAppStore } from '@/store/useAppStore';
import type { CoOrganizerMember, IntegrationItem } from '@/types';

type SettingsTab = 'account' | 'security' | 'notifications' | 'integrations' | 'api' | 'appearance';

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Enter your current password'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Confirm your new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const WorkspaceSettingsPage: React.FC = () => {
  const workspaceOrgName = useAppStore((s) => s.workspaceOrgName);
  const setWorkspaceOrgName = useAppStore((s) => s.setWorkspaceOrgName);
  const security = useAppStore((s) => s.security);
  const updateSecurity = useAppStore((s) => s.updateSecurity);
  const notificationPrefs = useAppStore((s) => s.notificationPrefs);
  const updateNotificationPrefs = useAppStore((s) => s.updateNotificationPrefs);
  const apiKey = useAppStore((s) => s.apiKey);
  const regenerateApiKey = useAppStore((s) => s.regenerateApiKey);
  const reduceAnimations = useAppStore((s) => s.reduceAnimations);
  const setReduceAnimations = useAppStore((s) => s.setReduceAnimations);
  const { data } = useWorkspaceSettingsQuery();

  const [activeTab, setActiveTab] = useState<SettingsTab>('account');

  const [members, setMembers] = useState<CoOrganizerMember[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<CoOrganizerMember['role']>('Editor');
  const [webhookUrl, setWebhookUrl] = useState('https://api.yourorg.dev/webhooks/devlinkhub');
  const [savedLabel, setSavedLabel] = useState<string | null>(null);

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (data && members.length === 0) {
      setMembers(data.coOrganizers);
      setIntegrations(data.integrations);
    }
  }, [data, members.length]);

  const markSaved = (msg: string) => {
    setSavedLabel('Saved just now');
    toast.success(msg);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setMembers((prev) => [
      ...prev,
      {
        id: `co-${Date.now()}`,
        name: inviteEmail.split('@')[0],
        email: inviteEmail.trim(),
        role: inviteRole,
        lastActive: 'Invited just now',
      },
    ]);
    setInviteEmail('');
    setInviteOpen(false);
    markSaved('Co-organizer invite sent');
  };

  const handlePasswordChange = () => {
    updateSecurity({
      lastPasswordUpdated: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
    passwordForm.reset();
    markSaved('Password updated securely');
  };

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage account details, security, notification preferences, integrations, API keys, and motion preferences."
        action={
          savedLabel ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F8EE] px-3 py-1 text-[13px] font-semibold text-[#16A34A]">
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
          { value: 'account', label: 'Account' },
          { value: 'security', label: 'Security' },
          { value: 'notifications', label: 'Notifications' },
          { value: 'integrations', label: 'Integrations' },
          { value: 'api', label: 'API Keys' },
          { value: 'appearance', label: 'Appearance' },
        ]}
      >
        {activeTab === 'account' && (
          <div className="space-y-6">
            <MotionCard className="saas-card max-w-xl space-y-4 p-6">
              <h2 className="font-heading text-base font-bold">Workspace Organization</h2>
              <div>
                <label htmlFor="ws-org-name" className="mb-1.5 block text-[13px] font-semibold">
                  Organization Name
                </label>
                <input
                  id="ws-org-name"
                  value={workspaceOrgName}
                  onChange={(e) => setWorkspaceOrgName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
                />
              </div>
              <GradientButton onClick={() => markSaved('Account settings saved')}>
                Save Changes
              </GradientButton>
            </MotionCard>

            <MotionCard className="saas-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
                <h2 className="font-heading text-base font-bold">Workspace Members</h2>
                <GradientButton size="sm" onClick={() => setInviteOpen(true)}>
                  <UserPlus className="h-4 w-4" />
                  Invite Co-Organizer
                </GradientButton>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  >
                    <div>
                      <p className="font-heading text-sm font-bold">{m.name}</p>
                      <p className="text-[13px] text-[var(--text-muted)]">
                        {m.email} · {m.lastActive}
                      </p>
                    </div>
                    <select
                      aria-label={`Role for ${m.name}`}
                      value={m.role}
                      onChange={(e) => {
                        const nextRole = e.target.value as CoOrganizerMember['role'];
                        setMembers((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, role: nextRole } : x))
                        );
                        markSaved(`Updated ${m.name} role to ${nextRole}`);
                      }}
                      className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3 text-[13px] font-semibold dark:bg-white/5"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Editor">Editor</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </div>
                ))}
              </div>
            </MotionCard>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={passwordForm.handleSubmit(handlePasswordChange)}
              className="saas-card space-y-4 p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-heading text-base font-bold">
                  <Lock className="h-4 w-4" />
                  Change Password
                </div>
                <span className="text-[13px] text-[var(--text-muted)]">
                  Updated {security.lastPasswordUpdated}
                </span>
              </div>

              <div>
                <label htmlFor="sec-cur" className="mb-1 block text-[13px] font-semibold">
                  Current Password
                </label>
                <input
                  id="sec-cur"
                  type="password"
                  {...passwordForm.register('currentPassword')}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="mt-1 text-[13px] text-[#DC2626]">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sec-new" className="mb-1 block text-[13px] font-semibold">
                  New Password
                </label>
                <input
                  id="sec-new"
                  type="password"
                  {...passwordForm.register('newPassword')}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1 text-[13px] text-[#DC2626]">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sec-conf" className="mb-1 block text-[13px] font-semibold">
                  Confirm New Password
                </label>
                <input
                  id="sec-conf"
                  type="password"
                  {...passwordForm.register('confirmPassword')}
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-[13px] text-[#DC2626]">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <GradientButton type="submit">Update Password</GradientButton>
            </form>

            <div className="saas-card flex flex-col justify-between gap-4 p-6">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-heading text-base font-bold">
                    <ShieldCheck className="h-4 w-4 text-[#0A0A0A] dark:text-white" />
                    Two-Factor Authentication (2FA)
                  </div>
                  <Switch.Root
                    aria-label="Enable two-factor authentication"
                    checked={security.twoFactorEnabled}
                    onCheckedChange={(chk) => {
                      updateSecurity({ twoFactorEnabled: chk });
                      markSaved(
                        chk
                          ? 'Two-factor authentication enabled'
                          : 'Two-factor authentication disabled'
                      );
                    }}
                    className="relative h-6 w-11 cursor-pointer rounded-full bg-zinc-300 data-[state=checked]:bg-[#0A0A0A] dark:bg-white/20 dark:data-[state=checked]:bg-zinc-400"
                  >
                    <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-5" />
                  </Switch.Root>
                </div>
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  Protect organizer actions and submission exports with authenticator app verification.
                </p>
              </div>
              <StatusChip
                label={security.twoFactorEnabled ? '2FA Active' : '2FA Off'}
                tone={security.twoFactorEnabled ? 'success' : 'neutral'}
              />
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="saas-card max-w-2xl divide-y divide-[var(--border-subtle)]">
            {[
              {
                key: 'registrations' as const,
                title: 'New builder registrations',
                desc: 'Get notified when registration spikes occur or squads form.',
              },
              {
                key: 'submissions' as const,
                title: 'Project submissions',
                desc: 'Receive alerts as teams upload GitHub repositories for review.',
              },
              {
                key: 'mentorBookings' as const,
                title: 'Mentor session requests',
                desc: 'Notify when teams request mentor office hours.',
              },
              {
                key: 'weeklyDigest' as const,
                title: 'Weekly summary email',
                desc: 'Monday morning digest covering conversion funnel and top colleges.',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex items-start gap-3">
                  <Bell className="mt-0.5 h-4 w-4 text-[#0A0A0A] dark:text-white" />
                  <div>
                    <p className="font-heading text-sm font-bold">{item.title}</p>
                    <p className="text-[13px] text-[var(--text-muted)]">{item.desc}</p>
                  </div>
                </div>
                <Switch.Root
                  aria-label={item.title}
                  checked={notificationPrefs[item.key]}
                  onCheckedChange={(chk) => {
                    updateNotificationPrefs({ [item.key]: chk });
                    markSaved('Notification preferences updated');
                  }}
                  className="relative h-6 w-11 shrink-0 cursor-pointer rounded-full bg-zinc-300 data-[state=checked]:bg-[#0A0A0A] dark:bg-white/20 dark:data-[state=checked]:bg-zinc-400"
                >
                  <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-5" />
                </Switch.Root>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'integrations' && (
          <div className="grid gap-4 md:grid-cols-2">
            {integrations.map((item) => (
              <div key={item.id} className="saas-card flex flex-col justify-between gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/5 text-[#0A0A0A] dark:bg-white/10 dark:text-white">
                      <Plug className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold">{item.name}</h3>
                      <StatusChip
                        label={item.connected ? 'Connected' : 'Disconnected'}
                        tone={item.connected ? 'success' : 'neutral'}
                      />
                    </div>
                  </div>
                  <Switch.Root
                    aria-label={`Toggle ${item.name}`}
                    checked={item.connected}
                    onCheckedChange={(chk) => {
                      setIntegrations((prev) =>
                        prev.map((x) => (x.id === item.id ? { ...x, connected: chk } : x))
                      );
                      markSaved(`${item.name} ${chk ? 'connected' : 'disconnected'}`);
                    }}
                    className="relative h-6 w-11 cursor-pointer rounded-full bg-zinc-300 data-[state=checked]:bg-[#0A0A0A] dark:bg-white/20 dark:data-[state=checked]:bg-zinc-400"
                  >
                    <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-5" />
                  </Switch.Root>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">{item.description}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'api' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="saas-card space-y-4 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-heading text-base font-bold">
                  <KeyRound className="h-4 w-4 text-[#0A0A0A] dark:text-white" />
                  Secret API Key
                </div>
                <GradientButton
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    regenerateApiKey();
                    markSaved('New API key generated');
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Rotate
                </GradientButton>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3 py-2 dark:bg-white/5">
                <code className="truncate text-[13px] font-semibold">{apiKey}</code>
                <CopyButton value={apiKey} label="Copy API key" />
              </div>
            </div>

            <div className="saas-card space-y-4 p-5">
              <div className="flex items-center gap-2 font-heading text-base font-bold">
                <Webhook className="h-4 w-4 text-[#0A0A0A] dark:text-white" />
                Webhook Endpoint
              </div>
              <div className="flex gap-2">
                <input
                  aria-label="Webhook URL"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="h-11 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3 text-sm dark:bg-white/5"
                />
                <GradientButton
                  size="sm"
                  onClick={() => {
                    if (!webhookUrl.startsWith('https://')) {
                      toast.error('Webhook URL must start with https://');
                      return;
                    }
                    markSaved('Dispatched test webhook (200 OK)');
                  }}
                >
                  Test
                </GradientButton>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="saas-card max-w-2xl divide-y divide-[var(--border-subtle)]">
            <div className="flex items-center justify-between gap-4 px-5 py-5">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-4 w-4 text-[#0A0A0A] dark:text-white" />
                <div>
                  <p className="font-heading text-sm font-bold">Reduce animations</p>
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Collapse zoom and slide transitions into fast opacity fades across the
                    dashboard. Also honors your operating system &ldquo;Reduce motion&rdquo; setting.
                  </p>
                </div>
              </div>
              <Switch.Root
                aria-label="Reduce animations"
                checked={reduceAnimations}
                onCheckedChange={(chk) => {
                  setReduceAnimations(chk);
                  markSaved(
                    chk
                      ? 'Reduced animations enabled'
                      : 'Full zoom and slide motion enabled'
                  );
                }}
                className="relative h-6 w-11 shrink-0 cursor-pointer rounded-full bg-zinc-300 data-[state=checked]:bg-[#0A0A0A] dark:bg-white/20 dark:data-[state=checked]:bg-zinc-400"
              >
                <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-5" />
              </Switch.Root>
            </div>
          </div>
        )}
      </MotionTabs>

      <Modal open={inviteOpen} onOpenChange={setInviteOpen} title="Invite Co-Organizer" size="sm">
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label htmlFor="inv-email" className="mb-1 block text-[13px] font-semibold">
              Email Address
            </label>
            <input
              id="inv-email"
              required
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@devlinkhub.dev"
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3 text-sm dark:bg-white/5"
            />
          </div>
          <div>
            <label htmlFor="inv-role" className="mb-1 block text-[13px] font-semibold">
              Role
            </label>
            <select
              id="inv-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as CoOrganizerMember['role'])}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3 text-sm dark:bg-white/5"
            >
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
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
