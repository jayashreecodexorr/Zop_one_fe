export const ROUTES = {
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  ACCEPT_INVITE: '/invite/accept',
  ADD_ACCOUNT: '/add-account',
  TENANTS: '/tenants',
  PLATFORM_USERS: '/platform-users',
  DASHBOARD: '/dashboard',
  LEADS: '/leads',
  CONVERSATIONS: '/conversations',
  NEW_LEAD: '/leads/new',
  CUSTOMERS: '/customers',
  INVENTORY: '/inventory',
  INTEGRATIONS: '/integrations',
  SETTINGS: '/settings',
  /** All Opportunities for users who see all leads, else My Opportunities. */
  OPPORTUNITIES: '/opportunities',
  OPPORTUNITIES_MINE: '/opportunities/mine',
  OPPORTUNITIES_ALL: '/opportunities/all',
  OPPORTUNITIES_LOST: '/opportunities/lost',
  DEALS: '/deals',
  DEALS_DELIVERED: '/deals/delivered',
  DEALS_CANCELLED: '/deals/cancelled',
  APPOINTMENTS: '/appointments',
  CALENDAR: '/calendar',
  TASKS: '/tasks',
  TASKS_TEAM: '/tasks/team',
  BDC_QUEUE: '/bdc-queue',
  TEAM: '/team',
  TEAM_ROLES: '/team?tab=roles',
  TEAM_CHAT: '/team-chat',
  REPORTS: '/reports',
  CALLS: '/calls',
  AUDIT_LOG: '/audit-log',
  PLATFORM_SETTINGS: '/platform-settings',
  PROFILE: '/profile',
  PROFILE_PASSWORD: '/profile/password',
} as const;

export const leadPath = (id: string): string => `${ROUTES.LEADS}/${id}`;
export const customerPath = (id: string): string => `${ROUTES.CUSTOMERS}/${encodeURIComponent(id)}`;

/** A new lead for the customer of a closed lead. */
export const newLeadPath = (fromLeadId: string): string =>
  `${ROUTES.NEW_LEAD}?from=${encodeURIComponent(fromLeadId)}`;

/** The worksheet of a vehicle of the lead: the primary one and its newest version by default. */
export const quotePath = (id: string, vehicleId?: string, versionId?: string): string => {
  const query = new URLSearchParams({
    ...(vehicleId && { vehicle: vehicleId }),
    ...(versionId && { version: versionId }),
  }).toString();
  return `${leadPath(id)}/quote${query && `?${query}`}`;
};

export const editLeadPath = (id: string): string => `${leadPath(id)}/edit`;
