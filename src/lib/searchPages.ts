import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  Database,
  FileText,
  LayoutDashboard,
  Mail,
  Settings,
  Shield,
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
  { label: 'Moderators', path: '/app/moderators', icon: Shield },
  { label: 'My Profile', path: '/app/profile', icon: Users },
  { label: 'Settings', path: '/app/settings', icon: Settings },
  { label: 'Guides', path: '/app/guides', icon: BookOpen },
];
