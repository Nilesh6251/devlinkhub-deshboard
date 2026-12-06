import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { AnimatePresence, m } from 'framer-motion';
import { Drawer } from 'vaul';
import {
  Bell,
  ChevronDown,
  Globe,
  HelpCircle,
  Layers,
  LogOut,
  Mail,
  Menu,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { Avatar } from '@/components/ui/Avatar';
import { GradientButton } from '@/components/ui/GradientButton';
import { Modal } from '@/components/ui/Modal';
import { MotionDropdown, MotionList, MotionListItem, MotionSheet } from '@/components/motion';
import {
  MOTION_DURATIONS,
  MOTION_EASINGS,
  REDUCED_FADE_VARIANTS,
  useMotionPrefs,
  zoomPop,
} from '@/lib/motion';
import { useAppStore } from '@/store/useAppStore';
import { FIXED_INITIATIVE } from '@/data/config';
import { useParticipantsQuery, useTeamsQuery } from '@/hooks/useDashboardData';
import { SEARCHABLE_PAGES } from '@/lib/searchPages';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ThemeMode } from '@/types';

export const TopNavbar: React.FC = () => {
  const navigate = useNavigate();
  const { reduced } = useMotionPrefs();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const setMobileDrawerOpen = useAppStore((s) => s.setMobileDrawerOpen);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setCopilotOpen = useAppStore((s) => s.setCopilotOpen);
  const setTourOpen = useAppStore((s) => s.setTourOpen);
  const notificationsDrawerOpen = useAppStore((s) => s.notificationsDrawerOpen);
  const setNotificationsDrawerOpen = useAppStore((s) => s.setNotificationsDrawerOpen);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);
  const organizer = useAppStore((s) => s.organizer);
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const logoutSession = useAppStore((s) => s.logoutSession);

  const [notifTab, setNotifTab] = useState<'All' | 'Mentions' | 'System'>('All');
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const avatarTriggerRef = useRef<HTMLButtonElement | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const searchEnabled = navSearch.trim().length > 0;
  const { data: teams = [] } = useTeamsQuery(FIXED_INITIATIVE.id, searchEnabled);
  const { data: participants = [] } = useParticipantsQuery(FIXED_INITIATIVE.id, searchEnabled);

  const searchResults = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    const pages = SEARCHABLE_PAGES.filter(
      (p) => !q || p.label.toLowerCase().includes(q) || p.path.toLowerCase().includes(q)
    )
      .slice(0, q ? 5 : 4)
      .map((p) => ({
        id: `page-${p.path}`,
        label: p.label,
        meta: 'Page',
        path: p.path,
        icon: p.icon,
      }));

    if (!q) return pages;

    const matchedTeams = teams
      .filter(
        (tm) =>
          tm.name.toLowerCase().includes(q) || tm.leaderName.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((tm) => ({
        id: `team-${tm.id}`,
        label: tm.name,
        meta: `Squad · ${tm.leaderName}`,
        path: '/app/teams',
        icon: Users,
      }));

    const matchedBuilders = participants
      .filter(
        (pt) =>
          pt.fullName.toLowerCase().includes(q) ||
          pt.city.toLowerCase().includes(q) ||
          pt.college.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((pt) => ({
        id: `builder-${pt.id}`,
        label: pt.fullName,
        meta: `Builder · ${pt.city}`,
        path: '/app/data-center',
        icon: User,
      }));

    return [...pages, ...matchedTeams, ...matchedBuilders];
  }, [navSearch, teams, participants]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [navSearch]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const selectSearchResult = (path: string) => {
    setSearchFocused(false);
    setNavSearch('');
    navigate(path);
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (inInput) return;
      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const visibleNotifs = notifications.filter(
    (n) => notifTab === 'All' || n.category === notifTab
  );

  const closeMenus = () => {
    setProfileMenuOpen(false);
    setMobileSheetOpen(false);
  };

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    closeMenus();
    logoutSession();
    toast.success('Signed out of DevLinkHub');
    navigate('/login');
  };

  const handleNav = (path: string) => {
    closeMenus();
    navigate(path);
  };

  return (
    <>
      <m.header
        initial={reduced ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: MOTION_DURATIONS.base, ease: MOTION_EASINGS.enter }}
        className="raised sticky top-2.5 z-40 mx-2.5 mt-2.5 h-12 rounded-[14px]"
      >
        <div className="flex h-full items-center justify-between gap-2.5 px-3 lg:px-4">
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="coin inline-flex h-8 w-8 items-center justify-center rounded-full lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="coin hidden h-8 w-8 items-center justify-center rounded-full lg:inline-flex"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftClose className="h-3.5 w-3.5" />
              )}
            </button>

            <Link
              to="/app"
              aria-label="DevLinkHub Dashboard Home"
              className="inline-flex shrink-0 items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
            >
              <DevLinkLogo sizeClass="h-8" />
            </Link>
          </div>

          <div ref={searchWrapRef} className="relative hidden max-w-md flex-1 md:block">
            <div className="flex h-9 w-full items-center gap-2 rounded-xl border border-black/15 bg-white px-3 text-[13px] shadow-sm transition focus-within:border-[#0A0A0A] focus-within:ring-2 focus-within:ring-black/10 dark:border-white/15 dark:bg-[#141416] dark:focus-within:border-white/40 dark:focus-within:ring-white/15">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-3)]" />
              <input
                ref={searchInputRef}
                type="search"
                value={navSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setNavSearch(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchFocused(false);
                    searchInputRef.current?.blur();
                    return;
                  }
                  if (!searchResults.length) return;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setHighlightIdx((i) => (i + 1) % searchResults.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setHighlightIdx((i) => (i - 1 + searchResults.length) % searchResults.length);
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    const picked = searchResults[highlightIdx] ?? searchResults[0];
                    if (picked) selectSearchResult(picked.path);
                  }
                }}
                placeholder={t(locale, 'searchPlaceholder')}
                aria-label="Search pages, squads, builders"
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {navSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setNavSearch('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[var(--ink-3)] hover:bg-black/5 hover:text-[var(--ink)] dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {searchFocused && navSearch.trim().length > 0 && (
              <div
                role="listbox"
                aria-label="Search results"
                className="raised absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-80 overflow-y-auto p-1.5"
              >
                {searchResults.length === 0 ? (
                  <p className="px-3 py-5 text-center text-[12.5px] text-[var(--ink-3)]">
                    No matching pages, squads, or builders.
                  </p>
                ) : (
                  searchResults.map((res, idx) => {
                    const Icon = res.icon;
                    const active = idx === highlightIdx;
                    return (
                      <button
                        key={res.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setHighlightIdx(idx)}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          selectSearchResult(res.path);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] transition-colors',
                          active
                            ? 'bg-black/[0.06] font-semibold text-[var(--ink)] dark:bg-white/10'
                            : 'text-[var(--ink-2)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0 text-[var(--ink-3)]" />
                          <span className="truncate">{res.label}</span>
                        </span>
                        <span className="shrink-0 text-[11px] text-[var(--ink-3)]">{res.meta}</span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Search"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] md:hidden"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            <DropdownMenu.Root open={createMenuOpen} onOpenChange={setCreateMenuOpen}>
              <DropdownMenu.Trigger asChild>
                <GradientButton size="sm" className="hidden sm:inline-flex">
                  <Plus className="h-4 w-4" />
                  Create
                  <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                </GradientButton>
              </DropdownMenu.Trigger>
              <AnimatePresence>
                {createMenuOpen && (
                  <DropdownMenu.Portal forceMount>
                    <DropdownMenu.Content align="end" sideOffset={8} asChild>
                      <MotionDropdown className="z-50 w-56 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-saas-hover">
                        <DropdownMenu.Item
                          onSelect={() => {
                            navigate('/app/timeline');
                            toast.info('Opened event roadmap');
                          }}
                          className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-medium text-[var(--text-primary)] outline-none hover:bg-[#F4F4F5] dark:hover:bg-white/10"
                        >
                          <Layers className="h-4 w-4" />
                          Add roadmap module
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          onSelect={() => navigate('/app/communications')}
                          className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-medium text-[var(--text-primary)] outline-none hover:bg-[#F4F4F5] dark:hover:bg-white/10"
                        >
                          <Mail className="h-4 w-4" />
                          New campaign
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          onSelect={() => navigate('/app/mentors')}
                          className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-medium text-[var(--text-primary)] outline-none hover:bg-[#F4F4F5] dark:hover:bg-white/10"
                        >
                          <Users className="h-4 w-4" />
                          Add mentor
                        </DropdownMenu.Item>
                      </MotionDropdown>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                )}
              </AnimatePresence>
            </DropdownMenu.Root>

            <button
              type="button"
              onClick={() => setCopilotOpen(true)}
              aria-label="Open Ask DevLink AI"
              title="Ask DevLink AI (Ctrl+J)"
              className="hidden h-8 items-center gap-1 rounded-[9px] border border-[var(--border-subtle)] bg-[#F4F4F5] px-2.5 text-[12px] font-semibold text-[#0A0A0A] transition hover:bg-[#E4E4E7] dark:bg-white/10 dark:text-white lg:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI</span>
            </button>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help & Support"
              title="Help & Support"
              className="hidden h-8 w-8 items-center justify-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition hover:bg-[#F4F4F5] hover:text-[var(--text-primary)] sm:inline-flex"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>

            {/* Notifications Dropdown */}
            <DropdownMenu.Root
              open={notificationsDrawerOpen}
              onOpenChange={setNotificationsDrawerOpen}
            >
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label="Notifications"
                  title="Notifications"
                  className="relative inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:bg-[#F4F4F5]"
                >
                  <Bell className="h-4 w-4" />
                  <AnimatePresence mode="wait">
                    {unreadCount > 0 && (
                      <m.span
                        key={unreadCount}
                        variants={reduced ? REDUCED_FADE_VARIANTS : zoomPop}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#0A0A0A] ring-2 ring-white dark:bg-white dark:ring-[#111113]"
                      />
                    )}
                  </AnimatePresence>
                </button>
              </DropdownMenu.Trigger>
              <AnimatePresence>
                {notificationsDrawerOpen && (
                  <DropdownMenu.Portal forceMount>
                    <DropdownMenu.Content side="bottom" align="end" sideOffset={8} asChild>
                      <MotionDropdown className="z-50 w-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 shadow-saas-hover sm:w-96">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-heading text-sm font-bold text-[var(--text-primary)]">
                            Notifications ({unreadCount})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              markAllNotificationsRead();
                              toast.success('All notifications marked read');
                            }}
                            className="text-[13px] font-semibold text-[#0A0A0A] hover:underline dark:text-white"
                          >
                            Mark all read
                          </button>
                        </div>

                        <div
                          role="tablist"
                          className="mb-2.5 grid grid-cols-3 gap-1 rounded-xl bg-[#F4F4F5] p-1 dark:bg-white/5"
                        >
                          {(['All', 'Mentions', 'System'] as const).map((tab) => {
                            const active = notifTab === tab;
                            return (
                              <button
                                key={tab}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setNotifTab(tab)}
                                className={cn(
                                  'relative rounded-lg py-1.5 text-[13px] font-semibold transition-colors',
                                  active
                                    ? 'text-[var(--text-primary)]'
                                    : 'text-[var(--text-secondary)]'
                                )}
                              >
                                {active && (
                                  <m.span
                                    layoutId="notif-tab-pill"
                                    transition={
                                      reduced
                                        ? { duration: 0.1 }
                                        : { type: 'spring', stiffness: 380, damping: 30 }
                                    }
                                    className="absolute inset-0 rounded-lg bg-[var(--surface-card)] shadow-sm"
                                  />
                                )}
                                <span className="relative z-10">{tab}</span>
                              </button>
                            );
                          })}
                        </div>

                        <MotionList className="max-h-72 space-y-2 overflow-y-auto">
                          {visibleNotifs.map((n, idx) => (
                            <MotionListItem key={n.id} index={idx}>
                              <button
                                type="button"
                                onClick={() => markNotificationRead(n.id)}
                                className={cn(
                                  'w-full rounded-xl border p-3 text-left text-[13px] transition',
                                  n.unread
                                    ? 'border-[#0A0A0A]/25 bg-black/[0.04] dark:border-white/25 dark:bg-white/10'
                                    : 'border-[var(--border-subtle)] bg-[var(--surface-card)]'
                                )}
                              >
                                <p className="font-semibold text-[var(--text-primary)]">{n.title}</p>
                                <p className="mt-0.5 text-[var(--text-secondary)]">{n.description}</p>
                                <p className="mt-1 text-[13px] text-[var(--text-muted)]">{n.time}</p>
                              </button>
                            </MotionListItem>
                          ))}
                        </MotionList>
                      </MotionDropdown>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                )}
              </AnimatePresence>
            </DropdownMenu.Root>

            {/* Profile Menu: Desktop Radix Portal Dropdown (>=768px) */}
            <div className="hidden md:block">
              <DropdownMenu.Root open={profileMenuOpen} onOpenChange={setProfileMenuOpen}>
                <DropdownMenu.Trigger asChild>
                  <button
                    ref={avatarTriggerRef}
                    type="button"
                    aria-label="User menu"
                    aria-haspopup="menu"
                    aria-expanded={profileMenuOpen}
                    className="flex h-8 items-center gap-1.5 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-card)] pl-1 pr-2 text-left transition hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] dark:hover:bg-white/10"
                  >
                    <Avatar name={organizer.name} src={organizer.avatarUrl} size="sm" />
                    <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                      {organizer.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </button>
                </DropdownMenu.Trigger>

              <AnimatePresence>
                {profileMenuOpen && (
                  <DropdownMenu.Portal forceMount>
                    <DropdownMenu.Content
                      side="bottom"
                      align="end"
                      sideOffset={8}
                      onCloseAutoFocus={(e) => {
                        e.preventDefault();
                        avatarTriggerRef.current?.focus();
                      }}
                      asChild
                    >
                      <MotionDropdown className="z-50 w-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2 shadow-saas-hover">
                  {/* Profile Header */}
                  <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-2.5 pb-3 pt-1.5">
                    <Avatar name={organizer.name} src={organizer.avatarUrl} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-sm font-bold text-[var(--text-primary)]">
                        {organizer.name}
                      </p>
                      <p className="truncate text-[13px] text-[var(--text-muted)]">
                        {organizer.email}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-[#0A0A0A] dark:bg-white/10 dark:text-white">
                        {organizer.role}
                      </span>
                    </div>
                  </div>

                  {/* Navigation Links */}
                  <div className="mt-1.5 space-y-0.5">
                    <DropdownMenu.Item
                      onSelect={() => handleNav('/app/profile')}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[14px] font-medium text-[var(--text-primary)] outline-none hover:bg-[#F4F4F5] focus:bg-[#F4F4F5] dark:hover:bg-white/10"
                    >
                      <User className="h-4 w-4 text-[var(--text-secondary)]" />
                      My Profile
                    </DropdownMenu.Item>

                    <DropdownMenu.Item
                      onSelect={() => handleNav('/app/settings')}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[14px] font-medium text-[var(--text-primary)] outline-none hover:bg-[#F4F4F5] focus:bg-[#F4F4F5] dark:hover:bg-white/10"
                    >
                      <Settings className="h-4 w-4 text-[var(--text-secondary)]" />
                      Account Settings
                    </DropdownMenu.Item>

                    <DropdownMenu.Item
                      onSelect={() => {
                        closeMenus();
                        setNotificationsDrawerOpen(true);
                      }}
                      className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-[14px] font-medium text-[var(--text-primary)] outline-none hover:bg-[#F4F4F5] focus:bg-[#F4F4F5] dark:hover:bg-white/10"
                    >
                      <span className="flex items-center gap-2.5">
                        <Bell className="h-4 w-4 text-[var(--text-secondary)]" />
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-black/5 px-2 py-0.5 text-[12px] font-bold text-[#0A0A0A] dark:bg-white/10 dark:text-white">
                          {unreadCount}
                        </span>
                      )}
                    </DropdownMenu.Item>

                    <DropdownMenu.Item
                      onSelect={() => {
                        closeMenus();
                        setHelpOpen(true);
                      }}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[14px] font-medium text-[var(--text-primary)] outline-none hover:bg-[#F4F4F5] focus:bg-[#F4F4F5] dark:hover:bg-white/10"
                    >
                      <HelpCircle className="h-4 w-4 text-[var(--text-secondary)]" />
                      Help &amp; Support
                    </DropdownMenu.Item>
                  </div>

                  {/* Theme & Language Controls */}
                  <div className="my-1.5 border-y border-[var(--border-subtle)] px-2 py-2 space-y-2.5">
                    <div>
                      <p className="mb-1 text-[12px] font-semibold text-[var(--text-muted)]">
                        Theme
                      </p>
                      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--surface-2)] p-1">
                        {(
                          [
                            { id: 'light', label: 'Light', icon: Sun },
                            { id: 'dark', label: 'Dark', icon: Moon },
                            { id: 'system', label: 'System', icon: Monitor },
                          ] as { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
                        ).map((opt) => {
                          const Icon = opt.icon;
                          const active = theme === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setTheme(opt.id)}
                              className={cn(
                                'flex items-center justify-center gap-1 rounded-lg py-1.5 text-[12px] font-semibold transition',
                                active
                                  ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                              )}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-secondary)]">
                        <Globe className="h-3.5 w-3.5" />
                        Language
                      </span>
                      <div className="inline-flex rounded-lg bg-[var(--surface-2)] p-0.5">
                        {(['EN', 'HI'] as const).map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => {
                              setLocale(lang);
                              toast.success(
                                lang === 'HI' ? 'भाषा हिन्दी में बदली गई' : 'Language set to English'
                              );
                            }}
                            className={cn(
                              'rounded-md px-2.5 py-1 text-[12px] font-bold transition',
                              locale === lang
                                ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm'
                                : 'text-[var(--text-muted)]'
                            )}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Log out */}
                  <DropdownMenu.Item
                    onSelect={() => {
                      closeMenus();
                      setLogoutConfirmOpen(true);
                    }}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-[#DC2626] outline-none hover:bg-[#FEF2F2] focus:bg-[#FEF2F2]"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </DropdownMenu.Item>
                      </MotionDropdown>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                )}
              </AnimatePresence>
              </DropdownMenu.Root>
            </div>

            {/* Mobile Profile Sheet Trigger (<768px) */}
            <button
              type="button"
              aria-label="User menu"
              aria-expanded={mobileSheetOpen}
              onClick={() => setMobileSheetOpen(true)}
              className="flex h-8 items-center gap-1.5 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-card)] pl-1 pr-1.5 text-left transition hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] md:hidden"
            >
              <Avatar name={organizer.name} src={organizer.avatarUrl} size="sm" />
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </button>
          </div>
        </div>
      </m.header>

      {/* Mobile Vaul Bottom Sheet for Profile Menu */}
      <Drawer.Root open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm" />
          <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-t border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 pb-8 outline-none">
            <MotionSheet>
            <Drawer.Title className="sr-only">Account menu</Drawer.Title>
            <Drawer.Description className="sr-only">
              Profile, settings, notifications, and sign out options
            </Drawer.Description>
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-zinc-300" />
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-3">
              <Avatar name={organizer.name} src={organizer.avatarUrl} size="md" />
              <div className="min-w-0">
                <p className="truncate font-heading text-base font-bold text-[var(--text-primary)]">
                  {organizer.name}
                </p>
                <p className="truncate text-[13px] text-[var(--text-muted)]">{organizer.email}</p>
              </div>
            </div>

            <div className="mt-3 space-y-1">
              {[
                { label: 'My Profile', icon: User, action: () => handleNav('/app/profile') },
                { label: 'Account Settings', icon: Settings, action: () => handleNav('/app/settings') },
                {
                  label: `Notifications (${unreadCount})`,
                  icon: Bell,
                  action: () => {
                    closeMenus();
                    setNotificationsDrawerOpen(true);
                  },
                },
                {
                  label: 'Help & Support',
                  icon: HelpCircle,
                  action: () => {
                    closeMenus();
                    setHelpOpen(true);
                  },
                },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <button
                    key={row.label}
                    type="button"
                    onClick={row.action}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span>{row.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  setLogoutConfirmOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Log out</span>
              </button>
            </div>
            </MotionSheet>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* Help & Support Modal */}
      <Modal
        open={helpOpen}
        onOpenChange={setHelpOpen}
        title="Help & Support"
        description="Get around DevLinkHub quickly or launch the workspace walkthrough."
        size="sm"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-4 text-sm text-[var(--text-secondary)]">
            Need assistance with registrations, GitHub evaluation rubrics, or certificates? Reach
            our community team or run the interactive tour.
          </div>
          <div className="grid gap-2">
            <GradientButton
              type="button"
              variant="outline"
              onClick={() => {
                setHelpOpen(false);
                setShortcutsOpen(true);
              }}
            >
              Keyboard Shortcuts (?)
            </GradientButton>
            <GradientButton
              type="button"
              onClick={() => {
                setHelpOpen(false);
                setTourOpen(true);
              }}
            >
              Launch Workspace Tour
            </GradientButton>
          </div>
        </div>
      </Modal>

      {/* Keyboard Shortcuts Modal */}
      <Modal
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
        title="Keyboard Shortcuts"
        description="Navigate DevLinkHub rapidly without leaving the keyboard."
        size="sm"
      >
        <div className="space-y-2.5 text-[13px]">
          {[
            { keys: 'Ctrl / Cmd + K', action: 'Open Command Palette' },
            { keys: 'Ctrl / Cmd + J', action: 'Toggle DevLink AI Copilot' },
            { keys: 'G then D', action: 'Jump to Mission Control' },
            { keys: 'G then A', action: 'Jump to Insights' },
            { keys: '/', action: 'Quick focus Command Palette' },
            { keys: '?', action: 'Toggle this shortcuts guide' },
          ].map((row) => (
            <div
              key={row.keys}
              className="flex items-center justify-between rounded-xl border border-black/10 bg-[var(--paper-2)] px-3 py-2 dark:border-white/10"
            >
              <span className="font-medium text-[var(--ink-2)]">{row.action}</span>
              <kbd className="raised rounded-lg px-2 py-0.5 font-mono text-[12px] font-bold text-[var(--ink)]">
                {row.keys}
              </kbd>
            </div>
          ))}
        </div>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title="Log out of DevLinkHub?"
        description="You will be redirected to the login page. Your local workspace changes remain saved."
        size="sm"
      >
        <div className="flex justify-end gap-2 pt-2">
          <GradientButton variant="outline" onClick={() => setLogoutConfirmOpen(false)}>
            Cancel
          </GradientButton>
          <GradientButton variant="danger" onClick={handleConfirmLogout}>
            <LogOut className="h-4 w-4" />
            Log out
          </GradientButton>
        </div>
      </Modal>
    </>
  );
};
