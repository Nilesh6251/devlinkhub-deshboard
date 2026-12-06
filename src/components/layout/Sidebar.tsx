import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import * as Tooltip from '@radix-ui/react-tooltip';
import { AnimatePresence, m } from 'framer-motion';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  Database,
  FileText,
  Flame,
  HelpCircle,
  History,
  LayoutDashboard,
  Lock,
  Mail,
  Map,
  Presentation,
  Settings,
  ShieldAlert,
  Trophy,
  UserCheck,
  Users,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { DASHBOARD_CONFIG, FIXED_INITIATIVE } from '@/data/config';
import { t, type TranslationKey } from '@/lib/i18n';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { MotionBackdrop, MotionDrawer } from '@/components/motion';
import { DRAWER_SPRING, useMotionPrefs } from '@/lib/motion';
import { prefetchRoute } from '@/lib/routePrefetch';

interface NavItem {
  key: TranslationKey;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  lockedReason?: string;
}

const navGroups: { labelKey?: TranslationKey; items: NavItem[] }[] = [
  {
    items: [{ key: 'dashboard', to: '/app', icon: LayoutDashboard }],
  },
  {
    labelKey: 'build',
    items: [
      { key: 'timeline', to: '/app/timeline', icon: CalendarClock },
      { key: 'pulse', to: '/app/pulse', icon: Flame },
      { key: 'evaluators', to: '/app/evaluators', icon: UserCheck },
    ],
  },
  {
    labelKey: 'connect',
    items: [
      { key: 'dataCenter', to: '/app/data-center', icon: Database },
      { key: 'teams', to: '/app/teams', icon: UsersRound },
      { key: 'actionCenter', to: '/app/action-center', icon: Zap },
      { key: 'mentors', to: '/app/mentors', icon: Users },
      { key: 'communications', to: '/app/communications', icon: Mail },
    ],
  },
  {
    labelKey: 'grow',
    items: [
      { key: 'analytics', to: '/app/analytics', icon: BarChart3 },
      { key: 'certificates', to: '/app/certificates', icon: Award },
      { key: 'eventReport', to: '/app/report', icon: FileText },
      { key: 'replay', to: '/app/replay', icon: History },
    ],
  },
  {
    labelKey: 'system',
    items: [
      { key: 'liveActivity', to: '/app/live-activity', icon: Activity },
      { key: 'demoDay', to: '/app/demo-day', icon: Presentation },
      {
        key: 'moderators',
        to: '/app/moderators',
        icon: ShieldAlert,
        lockedReason: 'Available to workspace admins and verified campus leads.',
      },
      { key: 'settings', to: '/app/settings', icon: Settings },
      {
        key: 'guides',
        to: '/app/guides',
        icon: BookOpen,
        lockedReason: 'Coming soon — curated hackathon playbooks are rolling out shortly.',
      },
    ],
  },
];

const SidebarInner: React.FC<{
  collapsed?: boolean;
  onNavigate?: () => void;
  pillLayoutId?: string;
}> = ({ collapsed = false, onNavigate, pillLayoutId = 'sidebar-active' }) => {
  const { reduced } = useMotionPrefs();
  const navigate = useNavigate();
  const { setTourOpen, locale } = useAppStore();
  const goalPct = Math.min(
    100,
    Math.round(
      (DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS / DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED) * 100
    )
  );

  return (
    <Tooltip.Provider delayDuration={180}>
      <div className="skeuo-leather skeuo-leather-stitch flex h-full flex-col overflow-hidden rounded-[18px] text-[#F2F2F2]">
        {/* Brand + Static Fixed Event Header */}
        <div className="border-b border-white/10 p-3">
          <Link
            to="/app"
            aria-label="DevLinkHub Dashboard Home"
            className={cn(
              'flex items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60',
              collapsed ? 'justify-center' : 'px-0.5'
            )}
          >
            {collapsed ? (
              <DevLinkLogo variant="icon" className="h-8 w-8 rounded-lg" />
            ) : (
              <DevLinkLogo surface="dark" sizeClass="h-8" />
            )}
          </Link>

          {!collapsed && (
            <div className="mt-2.5 rounded-[11px] border border-white/10 bg-white/[0.04] p-2.5">
              <div className="flex items-start gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 font-serif text-[11px] font-bold text-white">
                  {FIXED_INITIATIVE.code}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[12.5px] font-bold leading-snug text-white">
                    {FIXED_INITIATIVE.name}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1F7A3D] ring-2 ring-[#1F7A3D]/30 animate-pulse" />
                    {FIXED_INITIATIVE.status}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Groups */}
        <div className="relative flex-1 overflow-hidden">
          <nav
            aria-label="Sidebar navigation"
            className="h-full space-y-3.5 overflow-y-auto px-2.5 py-3 pb-6"
          >
            {navGroups.map((group, gIdx) => (
              <div key={group.labelKey ?? `top-${gIdx}`}>
                {!collapsed && group.labelKey && (
                  <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#9A9A9A]">
                    {t(locale, group.labelKey)}
                  </p>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const label = t(locale, item.key);
                    const linkNode = (
                      <m.div
                        key={item.to}
                        whileHover={reduced ? undefined : { y: -1 }}
                        whileTap={reduced ? undefined : { scale: 0.98 }}
                        transition={{ duration: 0.12 }}
                      >
                        <NavLink
                          to={item.to}
                          end={item.to === '/app'}
                          onClick={onNavigate}
                          onMouseEnter={() => prefetchRoute(item.to)}
                          onFocus={() => prefetchRoute(item.to)}
                          className={({ isActive }) =>
                            cn(
                              'group relative flex min-h-[34px] items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium transition-colors duration-150',
                              isActive
                                ? 'font-semibold text-[#0A0A0A]'
                                : 'text-[#E5E5E5] hover:bg-white/[0.07] hover:text-white',
                              collapsed && 'justify-center px-0'
                            )
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <m.span
                                  layoutId={pillLayoutId}
                                  transition={
                                    reduced
                                      ? { duration: 0.1 }
                                      : { type: 'spring', stiffness: 380, damping: 34 }
                                  }
                                  className="raised absolute inset-0 rounded-[10px]"
                                />
                              )}
                              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                              {!collapsed && (
                                <>
                                  <m.span
                                    initial={false}
                                    animate={{ opacity: 1 }}
                                    className="relative z-10 flex-1"
                                  >
                                    {label}
                                  </m.span>
                                  {item.lockedReason && (
                                    <Lock
                                      className={cn(
                                        'relative z-10 h-3.5 w-3.5 shrink-0',
                                        isActive ? 'text-[#6B6B6B]' : 'text-[#9A9A9A]'
                                      )}
                                    />
                                  )}
                                </>
                              )}
                            </>
                          )}
                        </NavLink>
                      </m.div>
                    );

                    if (collapsed || item.lockedReason) {
                      return (
                        <Tooltip.Root key={item.to}>
                          <Tooltip.Trigger asChild>{linkNode}</Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              side="right"
                              sideOffset={10}
                              className="z-50 max-w-xs rounded-xl border border-white/15 bg-[#111113] px-3 py-2 text-[13px] text-white shadow-xl"
                            >
                              <p className="font-semibold">{label}</p>
                              {item.lockedReason && (
                                <p className="mt-0.5 text-zinc-300">{item.lockedReason}</p>
                              )}
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      );
                    }

                    return linkNode;
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Event Goal Mini-Card & Quick Utilities */}
        <div className="border-t border-white/10 p-2.5">
          <div className="raised rounded-[12px] p-2.5 text-[#0A0A0A]">
            {!collapsed && (
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#6B6B6B]">
                    Event Goal {goalPct}%
                  </p>
                  <p className="font-serif text-[13px] font-bold tabular-nums text-[#0A0A0A]">
                    {DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS} / {DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED} squads
                  </p>
                </div>
                <span className="coin inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full">
                  <Trophy className="h-3 w-3 text-[#0A0A0A]" />
                </span>
              </div>
            )}

            <div className="grid gap-1">
              <button
                type="button"
                onClick={() => {
                  setTourOpen(true);
                  onNavigate?.();
                }}
                title={t(locale, 'helpSupport')}
                aria-label={t(locale, 'helpSupport')}
                className={cn(
                  'inset flex min-h-[28px] items-center gap-2 rounded-[8px] px-2 text-[11px] font-semibold text-[#0A0A0A] transition hover:brightness-95',
                  collapsed && 'justify-center px-0'
                )}
              >
                <HelpCircle className="h-3 w-3 shrink-0" />
                {!collapsed && <span>{t(locale, 'helpSupport')}</span>}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('/app/timeline');
                  onNavigate?.();
                  toast.success('Opened event roadmap');
                }}
                title={t(locale, 'roadmap')}
                aria-label={t(locale, 'roadmap')}
                className={cn(
                  'inset flex min-h-[28px] items-center gap-2 rounded-[8px] px-2 text-[11px] font-semibold text-[#0A0A0A] transition hover:brightness-95',
                  collapsed && 'justify-center px-0'
                )}
              >
                <Map className="h-3 w-3 shrink-0" />
                {!collapsed && <span>{t(locale, 'roadmap')}</span>}
              </button>
            </div>
          </div>

          {!collapsed && (
            <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A8A8A]">
              Build · Connect · Grow
            </p>
          )}
        </div>
      </div>
    </Tooltip.Provider>
  );
};

export const Sidebar: React.FC = () => {
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const mobileDrawerOpen = useAppStore((s) => s.mobileDrawerOpen);
  const setMobileDrawerOpen = useAppStore((s) => s.setMobileDrawerOpen);
  const { reduced } = useMotionPrefs();

  return (
    <>
      <m.aside
        initial={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
        animate={{
          opacity: 1,
          x: 0,
          width: sidebarCollapsed ? 68 : 224,
          transition: reduced ? { duration: 0.1 } : DRAWER_SPRING,
        }}
        className="hidden shrink-0 lg:sticky lg:top-2.5 lg:my-2.5 lg:ml-2.5 lg:block lg:h-[calc(100vh-1.25rem)]"
      >
        <SidebarInner collapsed={sidebarCollapsed} />
      </m.aside>

      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <MotionBackdrop
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-[6px]"
            />
            <MotionDrawer
              side="left"
              onClose={() => setMobileDrawerOpen(false)}
              className="fixed inset-y-2 left-2 z-50 flex w-[236px] flex-col"
            >
              <div className="skeuo-leather skeuo-leather-stitch flex h-full flex-col overflow-hidden rounded-[18px]">
                <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
                  <DevLinkLogo surface="pill" />
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="coin inline-flex h-8 w-8 items-center justify-center rounded-full"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <SidebarInner
                    pillLayoutId="sidebar-active-mobile"
                    onNavigate={() => setMobileDrawerOpen(false)}
                  />
                </div>
              </div>
            </MotionDrawer>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
