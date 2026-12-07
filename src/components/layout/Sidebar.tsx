import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import * as Tooltip from '@radix-ui/react-tooltip';
import { AnimatePresence, m } from 'framer-motion';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  ChevronRight,
  Database,
  FileText,
  Flame,
  HelpCircle,
  LayoutDashboard,
  Mail,
  Map,
  Presentation,
  Settings,
  Shield,
  UserCheck,
  Users,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { t, type TranslationKey } from '@/lib/i18n';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { Avatar } from '@/components/ui/Avatar';
import { MotionBackdrop, MotionDrawer } from '@/components/motion';
import { DRAWER_SPRING, useMotionPrefs } from '@/lib/motion';
import { prefetchRoute } from '@/lib/routePrefetch';

interface NavItem {
  key: TranslationKey;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { key: 'dashboard', to: '/app', icon: LayoutDashboard },
  { key: 'timeline', to: '/app/timeline', icon: CalendarClock },
  { key: 'pulse', to: '/app/pulse', icon: Flame },
  { key: 'evaluators', to: '/app/evaluators', icon: UserCheck },
  { key: 'dataCenter', to: '/app/data-center', icon: Database },
  { key: 'teams', to: '/app/teams', icon: UsersRound },
  { key: 'actionCenter', to: '/app/action-center', icon: Zap },
  { key: 'mentors', to: '/app/mentors', icon: Users },
  { key: 'communications', to: '/app/communications', icon: Mail },
  { key: 'analytics', to: '/app/analytics', icon: BarChart3 },
  { key: 'certificates', to: '/app/certificates', icon: Award },
  { key: 'eventReport', to: '/app/report', icon: FileText },
  { key: 'demoDay', to: '/app/demo-day', icon: Presentation },
  { key: 'moderators', to: '/app/moderators', icon: Shield },
  { key: 'settings', to: '/app/settings', icon: Settings },
  { key: 'guides', to: '/app/guides', icon: BookOpen },
];

const SidebarInner: React.FC<{
  collapsed?: boolean;
  onNavigate?: () => void;
  pillLayoutId?: string;
  hideBrandHeader?: boolean;
}> = ({
  collapsed = false,
  onNavigate,
  pillLayoutId = 'sidebar-active',
  hideBrandHeader = false,
}) => {
  const { reduced } = useMotionPrefs();
  const navigate = useNavigate();
  const { setTourOpen, locale, organizer } = useAppStore();

  return (
    <Tooltip.Provider delayDuration={180}>
      <div className="flex h-full flex-col overflow-hidden border-r border-[var(--border-subtle)] bg-[var(--surface-sidebar)] text-[var(--text-primary)]">
        {/* Brand Header */}
        {!hideBrandHeader && (
          <div
            className={cn(
              'flex h-14 shrink-0 items-center border-b border-[var(--border-subtle)]',
              collapsed ? 'justify-center px-2' : 'px-4'
            )}
          >
            <Link
              to="/app"
              aria-label="DevLinkHub Dashboard Home"
              onClick={onNavigate}
              className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              {collapsed ? (
                <DevLinkLogo variant="icon" className="h-8 w-8 rounded-lg" />
              ) : (
                <DevLinkLogo sizeClass="h-7" />
              )}
            </Link>
          </div>
        )}

        {/* Navigation List */}
        <div className="relative flex-1 overflow-hidden">
          <nav
            aria-label="Sidebar navigation"
            className="h-full space-y-0.5 overflow-y-auto px-2.5 py-3"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const label = t(locale, item.key);
              const linkNode = (
                <div key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/app'}
                    onClick={onNavigate}
                    onMouseEnter={() => prefetchRoute(item.to)}
                    onFocus={() => prefetchRoute(item.to)}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex min-h-[34px] items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
                        isActive
                          ? 'font-semibold text-[var(--sidebar-active-text)]'
                          : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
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
                                : { type: 'spring', stiffness: 420, damping: 36 }
                            }
                            className="absolute inset-0 rounded-lg bg-[var(--sidebar-active-bg)] ring-1 ring-[var(--sidebar-active-ring)]"
                          >
                            <span className="absolute bottom-1.5 left-0 top-1.5 w-[3px] rounded-full bg-[var(--accent-primary)]" />
                          </m.span>
                        )}
                        <Icon
                          className={cn(
                            'relative z-10 h-4 w-4 shrink-0 transition-colors',
                            isActive
                              ? 'text-[var(--sidebar-active-icon)]'
                              : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                          )}
                        />
                        {!collapsed && <span className="relative z-10 flex-1 truncate">{label}</span>}
                      </>
                    )}
                  </NavLink>
                </div>
              );

              if (collapsed) {
                return (
                  <Tooltip.Root key={item.to}>
                    <Tooltip.Trigger asChild>{linkNode}</Tooltip.Trigger>
                    <Tooltip.Portal>
                      <Tooltip.Content
                        side="right"
                        sideOffset={10}
                        className="z-50 max-w-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-[12.5px] text-[var(--text-primary)] shadow-xl"
                      >
                        <p className="font-semibold">{label}</p>
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                );
              }

              return linkNode;
            })}
          </nav>
        </div>

        {/* Bottom Utilities + User Profile */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] p-2.5">

          <div className={cn('grid gap-1', collapsed ? 'grid-cols-1' : 'grid-cols-2')}>
            <button
              type="button"
              onClick={() => {
                setTourOpen(true);
                onNavigate?.();
              }}
              title={t(locale, 'helpSupport')}
              aria-label={t(locale, 'helpSupport')}
              className={cn(
                'flex h-8 items-center gap-1.5 rounded-lg px-2 text-[11.5px] font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                collapsed && 'justify-center px-0'
              )}
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              {!collapsed && <span className="truncate">{t(locale, 'helpSupport')}</span>}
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
                'flex h-8 items-center gap-1.5 rounded-lg px-2 text-[11.5px] font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                collapsed && 'justify-center px-0'
              )}
            >
              <Map className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              {!collapsed && <span className="truncate">{t(locale, 'roadmap')}</span>}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              navigate('/app/profile');
              onNavigate?.();
            }}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)]/70 p-2 text-left transition hover:bg-[var(--surface-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
              collapsed && 'justify-center p-1.5'
            )}
          >
            <Avatar name={organizer.name} src={organizer.avatarUrl} size="sm" />
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-[var(--text-primary)]">
                    {organizer.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">{organizer.role}</p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              </>
            )}
          </button>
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
        initial={reduced ? { opacity: 0 } : { opacity: 0, x: -12 }}
        animate={{
          opacity: 1,
          x: 0,
          width: sidebarCollapsed ? 68 : 240,
          transition: reduced ? { duration: 0.1 } : DRAWER_SPRING,
        }}
        className="hidden shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen"
      >
        <SidebarInner collapsed={sidebarCollapsed} />
      </m.aside>

      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <MotionBackdrop
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-[4px]"
            />
            <MotionDrawer
              side="left"
              onClose={() => setMobileDrawerOpen(false)}
              className="fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col"
            >
              <div className="flex h-full flex-col overflow-hidden border-r border-[var(--border-subtle)] bg-[var(--surface-sidebar)] shadow-2xl">
                <div className="flex h-14 items-center justify-between border-b border-[var(--border-subtle)] px-4">
                  <DevLinkLogo sizeClass="h-7" />
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <SidebarInner
                    hideBrandHeader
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
