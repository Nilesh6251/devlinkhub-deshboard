import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { NotificationItem, OrganizerProfile, ThemeMode } from '@/types';
import type { Locale } from '@/lib/i18n';
import { DASHBOARD_CONFIG } from '@/data/config';
import { DEFAULT_NOTIFICATIONS } from '@/data/metadata';

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  lastPasswordUpdated: string;
}

export interface NotificationPrefs {
  registrations: boolean;
  submissions: boolean;
  mentorBookings: boolean;
  weeklyDigest: boolean;
}

interface AppState {
  isAuthenticated: boolean;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  commandPaletteOpen: boolean;
  copilotOpen: boolean;
  tourOpen: boolean;
  notificationsDrawerOpen: boolean;
  reduceAnimations: boolean;
  locale: Locale;
  organizer: OrganizerProfile;
  workspaceOrgName: string;
  security: SecuritySettings;
  notificationPrefs: NotificationPrefs;
  notifications: NotificationItem[];
  apiKey: string;
  loginSession: (email?: string) => void;
  logoutSession: () => void;
  setTheme: (theme: ThemeMode) => void;
  cycleTheme: () => void;
  toggleSidebar: () => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setCopilotOpen: (open: boolean) => void;
  setTourOpen: (open: boolean) => void;
  setNotificationsDrawerOpen: (open: boolean) => void;
  setReduceAnimations: (reduce: boolean) => void;
  setLocale: (locale: Locale) => void;
  updateOrganizer: (patch: Partial<OrganizerProfile>) => void;
  setWorkspaceOrgName: (name: string) => void;
  updateSecurity: (patch: Partial<SecuritySettings>) => void;
  updateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  regenerateApiKey: () => string;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      theme: 'light',
      sidebarCollapsed: false,
      mobileDrawerOpen: false,
      commandPaletteOpen: false,
      copilotOpen: false,
      tourOpen: false,
      notificationsDrawerOpen: false,
      reduceAnimations: false,
      locale: 'EN',
      organizer: {
        ...DASHBOARD_CONFIG.ORGANIZER,
        skills: [...DASHBOARD_CONFIG.ORGANIZER.skills],
      },
      workspaceOrgName: 'DevLinkHub Labs India',
      security: {
        twoFactorEnabled: false,
        lastPasswordUpdated: '14 Oct 2026',
      },
      notificationPrefs: {
        registrations: true,
        submissions: true,
        mentorBookings: true,
        weeklyDigest: false,
      },
      notifications: DEFAULT_NOTIFICATIONS,
      apiKey: 'dlh_live_98f4a21c7b9e301d8f4a',
      loginSession: (email) =>
        set((state) => ({
          isAuthenticated: true,
          organizer: email
            ? {
              ...state.organizer,
              email,
              name:
                email === DASHBOARD_CONFIG.ORGANIZER.email
                  ? DASHBOARD_CONFIG.ORGANIZER.name
                  : state.organizer.name,
            }
            : state.organizer,
        })),
      logoutSession: () =>
        set({
          isAuthenticated: false,
          commandPaletteOpen: false,
          copilotOpen: false,
          notificationsDrawerOpen: false,
        }),
      setTheme: (theme) => set({ theme }),
      cycleTheme: () =>
        set((state) => ({
          theme:
            state.theme === 'light'
              ? 'dark'
              : state.theme === 'dark'
                ? 'system'
                : 'light',
        })),
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setMobileDrawerOpen: (open) => set({ mobileDrawerOpen: open }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setCopilotOpen: (open) => set({ copilotOpen: open }),
      setTourOpen: (open) => set({ tourOpen: open }),
      setNotificationsDrawerOpen: (open) => set({ notificationsDrawerOpen: open }),
      setReduceAnimations: (reduceAnimations) => set({ reduceAnimations }),
      setLocale: (locale) => set({ locale }),
      updateOrganizer: (patch) =>
        set((state) => ({ organizer: { ...state.organizer, ...patch } })),
      setWorkspaceOrgName: (workspaceOrgName) => set({ workspaceOrgName }),
      updateSecurity: (patch) =>
        set((state) => ({ security: { ...state.security, ...patch } })),
      updateNotificationPrefs: (patch) =>
        set((state) => ({
          notificationPrefs: { ...state.notificationPrefs, ...patch },
        })),
      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, unread: false })),
        })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, unread: false } : n
          ),
        })),
      regenerateApiKey: () => {
        const next = `dlh_live_${Math.random().toString(36).slice(2, 12)}${Math.random().toString(36).slice(2, 12)}`;
        set({ apiKey: next });
        return next;
      },
    }),
    {
      name: 'devlinkhub-saas-store-v6',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        locale: state.locale,
        organizer: state.organizer,
        workspaceOrgName: state.workspaceOrgName,
        security: state.security,
        notificationPrefs: state.notificationPrefs,
        notifications: state.notifications,
        reduceAnimations: state.reduceAnimations,
        apiKey: state.apiKey,
      }),
    }
  )
);
