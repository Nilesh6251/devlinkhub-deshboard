import React from 'react';
import { NavLink } from 'react-router-dom';
import { BarChart3, Database, LayoutDashboard, Mail, UsersRound } from 'lucide-react';
import { cn } from '@/lib/utils';

const mobileTabs = [
  { label: 'Overview', to: '/app', icon: LayoutDashboard },
  { label: 'Insights', to: '/app/analytics', icon: BarChart3 },
  { label: 'Builders', to: '/app/data-center', icon: Database },
  { label: 'Squads', to: '/app/teams', icon: UsersRound },
  { label: 'Broadcast', to: '/app/communications', icon: Mail },
];

export const MobileBottomNav: React.FC = () => {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--surface-header)] backdrop-blur-md lg:hidden"
    >
      {mobileTabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/app'}
            className={({ isActive }) =>
              cn(
                'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
                isActive
                  ? 'font-semibold text-[var(--accent-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              )
            }
          >
            <Icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
