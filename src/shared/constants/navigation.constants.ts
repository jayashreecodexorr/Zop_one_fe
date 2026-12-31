import {
  Blocks,
  Building2,
  CalendarCheck,
  CalendarDays,
  CarFront,
  ChartColumn,
  // Handshake, (Deals is hidden from the menu for now)
  // Headset, (BDC Queue is hidden from the menu for now)
  House,
  // ListChecks, (Tasks is hidden from the menu for now)
  MessageSquare,
  MessagesSquare,
  // PhoneCall, (Calls is hidden from the menu for now)
  ScrollText,
  Settings,
  Target,
  UserCog,
  UserRound,
  Users,
} from 'lucide-react';
import type { NavItem, PanelConfig } from '../components/layout/layout.types';
import type { PanelKey } from '../types/common.types';
import { ROUTES } from './routes.constants';

/**
 * Menu of the CRM, Phase 1 of the delivery plan. An item shows only when the user has its
 * permission. The count of leads is live; the others are fixed until the backend sends them.
 */
const MAIN_NAVIGATION: readonly NavItem[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    href: ROUTES.DASHBOARD,
    icon: House,
    permission: 'dashboard.view',
  },
  {
    key: 'leads',
    label: 'Leads',
    href: ROUTES.LEADS,
    icon: Users,
    permission: 'leads.view',
    badge: 'leads',
  },
  {
    key: 'conversations',
    label: 'Conversations',
    href: ROUTES.CONVERSATIONS,
    icon: MessageSquare,
    permission: 'conversations.view',
    badge: 12,
  },
  // Hidden from the menu for now; the Deals pages still open from their links
  // {
  //   label: 'Deals',
  //   href: ROUTES.DEALS,
  //   icon: Handshake,
  //   permission: 'deals.view',
  // },
  {
    key: 'customers',
    label: 'Customers',
    href: ROUTES.CUSTOMERS,
    icon: UserRound,
    permission: 'customers.view',
  },
  {
    key: 'inventory',
    label: 'Inventory',
    href: ROUTES.INVENTORY,
    icon: CarFront,
    permission: 'inventory.view',
  },
  {
    key: 'appointments',
    label: 'Appointments',
    href: ROUTES.APPOINTMENTS,
    icon: CalendarCheck,
    permission: 'appointments.view',
  },
  {
    key: 'calendar',
    label: 'Calendar',
    href: ROUTES.CALENDAR,
    icon: CalendarDays,
    permission: 'appointments.view',
  },
  {
    key: 'opportunities',
    label: 'Opportunities',
    href: ROUTES.OPPORTUNITIES,
    icon: Target,
    permission: 'opportunities.view',
  },
  // {
  //   label: 'Tasks',
  //   href: ROUTES.TASKS,
  //   icon: ListChecks,
  //   permission: 'tasks.view',
  //   badge: 19,
  // },
  // {
  //   label: 'BDC Queue',
  //   href: ROUTES.BDC_QUEUE,
  //   icon: Headset,
  //   permission: ['bdcQueue.view', 'bdcQueue.work'],
  //   badge: 9,
  // },

  // Hidden from the menu for now; the Calls page still opens from its link
  // { label: 'Calls', href: ROUTES.CALLS, icon: PhoneCall, permission: 'conversations.view' },
  {
    key: 'my_team',
    label: 'Users',
    href: ROUTES.TEAM,
    icon: Users,
    permission: ['users.invite', 'roles.manage'],
  },
  {
    key: 'team_chat',
    label: 'Team chat',
    href: ROUTES.TEAM_CHAT,
    icon: MessagesSquare,
    permission: 'teamChat.view',
    badge: 4,
  },
  {
    key: 'reports',
    label: 'Reports',
    href: ROUTES.REPORTS,
    icon: ChartColumn,
    permission: 'reports.view',
  },
  {
    key: 'integrations',
    label: 'Integrations',
    href: ROUTES.INTEGRATIONS,
    icon: Blocks,
    permission: 'integrations.manage',
  },
];

/** For everyone: the page shows only the cards the user may open. */
const SETTINGS_NAVIGATION: NavItem = {
  key: 'settings',
  label: 'Settings',
  href: ROUTES.SETTINGS,
  icon: Settings,
};

const ADMIN_NAVIGATION: readonly NavItem[] = [
  { key: 'dealerships', label: 'Dealerships', href: ROUTES.TENANTS, icon: Building2 },
  { key: 'platform_users', label: 'Platform users', href: ROUTES.PLATFORM_USERS, icon: UserCog },
  { key: 'audit_log', label: 'Audit log', href: ROUTES.AUDIT_LOG, icon: ScrollText },
];

/** `home` is the page that opens after the login; CRM users go to CRM_HOMES instead. */
export const PANELS: Readonly<Record<PanelKey, PanelConfig>> = {
  crm: { home: ROUTES.DASHBOARD, items: MAIN_NAVIGATION, footerItem: SETTINGS_NAVIGATION },
  admin: {
    home: ROUTES.TENANTS,
    label: 'Super admin',
    items: ADMIN_NAVIGATION,
    footerItem: {
      key: 'settings',
      label: 'Settings',
      href: ROUTES.PLATFORM_SETTINGS,
      icon: Settings,
    },
  },
};

/** The main screen of a CRM user: Home, or the BDC queue, or the appointments of the reception. */
export const CRM_HOMES = [
  { href: ROUTES.DASHBOARD, permission: 'dashboard.view' },
  { href: ROUTES.BDC_QUEUE, permission: 'bdcQueue.view' },
  { href: ROUTES.APPOINTMENTS, permission: 'appointments.view' },
] as const;
