import {
  Activity,
  Award,
  BarChart3,
  CalendarClock,
  Database,
  FileText,
  LayoutDashboard,
  Mail,
  Settings,
  Sparkles,
  UserCheck,
  Users,
  UsersRound,
  Zap,
} from 'lucide-react';
import type React from 'react';

export interface SearchablePage {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SEARCHABLE_PAGES: SearchablePage[] = [
  { label: 'Mission Control', path: '/app', icon: LayoutDashboard },
  { label: 'Insights', path: '/app/analytics', icon: BarChart3 },
  { label: 'Live Feed', path: '/app/live-activity', icon: Activity },
  { label: 'Event Roadmap', path: '/app/timeline', icon: CalendarClock },
  { label: 'Builders', path: '/app/data-center', icon: Database },
  { label: 'Squad Board', path: '/app/action-center', icon: Zap },
  { label: 'Squads', path: '/app/teams', icon: UsersRound },
  { label: 'Judges', path: '/app/evaluators', icon: UserCheck },
  { label: 'Mentor Hub', path: '/app/mentors', icon: Users },
  { label: 'Broadcast', path: '/app/communications', icon: Mail },
  { label: 'Certificates', path: '/app/certificates', icon: Award },
  { label: 'Event Report', path: '/app/report', icon: FileText },
  { label: 'Build Pulse', path: '/app/pulse', icon: Activity },
  { label: 'Demo Day', path: '/app/demo-day', icon: Sparkles },
  { label: 'Event Replay', path: '/app/replay', icon: CalendarClock },
  { label: 'My Profile', path: '/app/profile', icon: Users },
  { label: 'Settings', path: '/app/settings', icon: Settings },
];
