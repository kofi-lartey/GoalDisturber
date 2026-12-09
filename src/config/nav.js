import {
  LayoutDashboard, CalendarCheck, Earth, Network,
  UserRound, Timer, Bell, CalendarDays, Plus, ClipboardCheck, MessageCircle, BookOpen, Target,
} from 'lucide-react'

export const NAV_ROUTES = {
  dashboard:    { href: '/dashboard',   label: 'Dashboard',       icon: LayoutDashboard, group: 'primary' },
  goals:        { href: '/goals',       label: 'Goals',           icon: Target,         group: 'primary' },
  today:        { href: '/today',       label: 'Today',           icon: CalendarCheck,  group: 'primary' },
  wall:         { href: '/wall',        label: 'Goal Wall',       icon: Earth,          group: 'primary' },
  integrations: { href: '/integrations',label: 'Integrations',    icon: Network,        group: 'primary' },
  newGoal:      { href: '/describe',    label: 'New goal',        icon: Plus,           group: 'create' },
  curriculum:   { href: '/curriculum',  label: 'Curriculum',      icon: BookOpen,      group: 'plan' },
  calendar:     { href: '/calendar',    label: 'Monthly calendar', icon: CalendarDays,  group: 'plan' },
  nudges:       { href: '/nudges',      label: 'Active nudges',    icon: Timer,          group: 'disturb', hasBadge: true },
  alerts:       { href: '/alerts',      label: 'Disturbance alerts', icon: Bell,         group: 'disturb' },
  accountability:{ href: '/profile',    label: 'Accountability',  icon: UserRound,      group: 'social' },
  feed:         { href: '/wall',        label: 'Goal Wall feed',   icon: MessageCircle,  group: 'social' },
}

/* Every clean URL route → the nav item that should be highlighted */
const ROUTE_TO_NAV = {
  dashboard: 'dashboard',
  account:   'dashboard',
  goals:     'goals',
  today:     'today',
  wall:      'wall',
  integrations: 'integrations',
  describe:  'newGoal',
  import:    'newGoal',
  parse:     'checklists',
  checklists:'checklists',
  curriculum:'curriculum',
  'curriculum-month':'curriculum',
  'curriculum-checklist':'curriculum',
  calendar:  'calendar',
  nudges:    'nudges',
  alerts:    'alerts',
  profile:   'accountability',
}

export function resolveActiveHref(routeName) {
  const key = ROUTE_TO_NAV[routeName] ?? 'dashboard'
  return NAV_ROUTES[key]?.href ?? '/dashboard'
}

/* Extract the route name from a URL pathname */
export function routeNameFromPath(pathname) {
  // Remove leading/trailing slashes
  const clean = pathname.replace(/^\/+/, '').replace(/\/+$/, '')
  if (!clean || clean === '') return 'dashboard'
  return clean
}

/* Group order for the sidebar rail */
export const SIDEBAR_ORDER = [
  'dashboard', 'goals', 'today', 'curriculum', 'calendar', 'wall',
  'nudges', 'alerts', 'accountability', 'newGoal',
]
