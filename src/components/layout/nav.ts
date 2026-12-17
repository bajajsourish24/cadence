import {
  CalendarDays,
  ChartColumn,
  LayoutDashboard,
  Settings,
  Tags,
  Timer,
  Trophy,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  shortcut?: string;
  mobile: boolean;
};

export const NAV: NavItem[] = [
  { to: '/', label: 'Today', icon: LayoutDashboard, shortcut: 'T', mobile: true },
  { to: '/focus', label: 'Focus', icon: Timer, shortcut: 'F', mobile: true },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, shortcut: 'C', mobile: true },
  { to: '/insights', label: 'Insights', icon: ChartColumn, shortcut: 'I', mobile: true },
  { to: '/progress', label: 'Progress', icon: Trophy, shortcut: 'P', mobile: true },
  { to: '/categories', label: 'Categories', icon: Tags, mobile: false },
  { to: '/settings', label: 'Settings', icon: Settings, mobile: false },
];
