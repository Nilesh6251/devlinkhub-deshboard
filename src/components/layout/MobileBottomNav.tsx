import React from 'react';
import { NavLink } from 'react-router-dom';
import { BarChart3, Database, LayoutDashboard, Mail, UsersRound } from 'lucide-react';
import { cn } from '@/lib/utils';

const mobileTabs = [
  { label: 'Mission', to: '/app', icon: LayoutDashboard },
  { label: 'Insights', to: '/app/analytics', icon: BarChart3 },
  { label: 'Builders', to: '/app/data-center', icon: Database },
  { label: 'Squads', to: '/app/teams', icon: UsersRound },
  { label: 'Broadcast', to: '/app/communications', icon: Mail },
];

export const MobileBottomNav: React.FC = () => {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/95 backdrop-blur-md lg:hidden"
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
                'flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[13px] font-semibold transition',
                isActive ? 'text-[#0A0A0A] dark:text-white' : 'text-[var(--text-muted)]'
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
