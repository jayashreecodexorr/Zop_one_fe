import { MessageSquare, Pencil, type LucideIcon } from 'lucide-react';

import type { TableHeader } from '@/shared/components/ui/ui.types';
import type {
  DirectAction,
  MemberAction,
  MemberDialogKind,
  MemberStatus,
  MemberStatusFilter,
  PermissionRow,
  ProfileField,
  TeamTabItem,
} from './settings.types';
import type { LabelledTone, SelectOption } from '@/shared/types/common.types';

export const SETTINGS_TEXT = {
  TITLE: 'Settings',
  TABS: 'Team sections',
  INVITE: 'Invite user',
  INVITE_TITLE: 'Invite a team member',
  INVITED: 'Invite sent',
  SAVED_MEMBER: 'Access saved',
  RESEND: 'Resend',
  RESENT: 'Invite sent again',
  EDIT: 'Edit',
  NAME: 'Full name',
  EMAIL: 'Email',
  ROLE: 'Role',
  TEAM: 'Team',
  INVITE_HINT: 'They get an email link to set a password and join this dealership.',
  ACTIONS: 'Member actions',
  YOU: 'You',
  NEVER: 'Never',
  DISABLE_TITLE: 'Deactivate this member?',
  DISABLE: 'Deactivate',
  DISABLE_TEXT:
    'They cannot sign in any more. Their notes and activity stay; enable them again any time.',
  DISABLED: 'Member deactivated',
  REASSIGN_TO: 'Reassign open leads to',
  LEAVE_UNASSIGNED: 'Leave unassigned',
  REASSIGN_TITLE: 'Reassign open leads',
  REASSIGN: 'Reassign',
  REASSIGNED: 'open leads moved',
  CHOOSE_MEMBER: 'Choose a member',
  CANCELLED: 'Invite cancelled',
  CANCEL_TITLE: 'Cancel this invite?',
  CANCEL_TEXT: 'The invite link stops working. You can invite them again later.',
  CANCEL_INVITE: 'Cancel invite',
  MORE: 'More actions for',
  OPEN_LEADS: 'open leads',
  SENT: 'Sent',
  EXPIRES_IN: (days: number) => `expires in ${days} day${days === 1 ? '' : 's'}`,
  EXPIRED: 'expired',
  MEMBER_COUNT: (count: number) => `${count} member${count === 1 ? '' : 's'}`,
  NO_MEMBERS: 'No members yet',
  NO_TEAM: 'No team',
  NO_MATCH: 'No members match these filters.',
  STATUS_FILTER: 'Member status',
  ALL_ROLES: 'Role',
  ALL_TEAMS: 'Team',
  TEAMS: 'Teams',
  TEAMS_MEMBERS: 'Members',
  NEW_TEAM: 'New team',
  EDIT_TEAM: 'Edit team',
  TEAM_NAME: 'Team name',
  TEAM_LEAD: 'Team lead',
  NO_LEAD: 'No team lead',
  TEAM_SAVED: 'Team saved',
  TEAM_REQUIRED: 'Enter a team name',
  LOCKED_ROLE: 'This member keeps the full-access role',
  ENABLED: 'Member enabled',
  REQUIRED: 'Fill in name, email and role',
  CHOOSE_ROLE: 'Choose a role',
  ROLES: 'Roles and permissions',
  CUSTOM: 'Custom',
  YES: 'Allowed',
  NO: 'Not allowed',
  REQUIRED_NAME: 'Enter a name',
  CUSTOM_ROLE: 'Custom role',
  CUSTOM_TITLE: 'New custom role',
  ROLE_NAME: 'Role name',
  ROLE_SAVED: 'Role added',
  ROLE_UPDATED: 'Role saved',
  EDIT_ROLE: 'Edit role',
  LOCKED: 'This role always has every permission and cannot change',
  ROLE_HINT: 'Pick what the role may do. You can change it later.',
  PERMISSION: 'Permission',
  SAVE: 'Save',
  PROFILE_TITLE: 'Dealership profile',
  PROFILE_NOTE: 'To change these details, write to Zop1 support.',
} as const;

export const TEAM_TABS: readonly TeamTabItem[] = [
  { value: 'members', label: 'Members', permission: 'users.invite' },
  { value: 'teams', label: 'Teams', permission: 'users.invite' },
  { value: 'roles', label: 'Roles and permissions', permission: 'roles.manage' },
];

/** The permission matrix by part of the CRM; a menu shows only with its view permission. */
export const PERMISSION_ROWS: readonly PermissionRow[] = [
  { group: 'Leads', label: 'View all leads', needs: ['leads.viewAll'] },
  { group: 'Leads', label: 'View own leads only', needs: ['leads.view'], without: 'leads.viewAll' },
  { group: 'Leads', label: 'Create and import leads', needs: ['leads.create'] },
  {
    group: 'Leads',
    label: 'Edit and work leads (also moves the stage back)',
    needs: ['leads.update'],
  },
  { group: 'Leads', label: 'Assign leads', needs: ['leads.assign'] },
  { group: 'Leads', label: 'Mark as Sold', needs: ['leads.markSold'] },
  { group: 'Leads', label: 'See full SIN and licence (credit)', needs: ['credit.viewSensitive'] },
  { group: 'Sales', label: 'Dashboard', needs: ['dashboard.view'] },
  { group: 'Sales', label: 'Opportunities', needs: ['opportunities.view'] },
  { group: 'Sales', label: 'View all deals', needs: ['deals.view', 'leads.viewAll'] },
  { group: 'Sales', label: 'Customers', needs: ['customers.view'] },
  { group: 'Sales', label: 'Inventory', needs: ['inventory.view'] },
  { group: 'Work', label: 'Conversations', needs: ['conversations.view'] },
  { group: 'Work', label: 'Appointments', needs: ['appointments.view'] },
  { group: 'Work', label: 'Book appointments', needs: ['appointments.book'] },
  { group: 'Work', label: 'Showroom check-in', needs: ['showroom.manage'] },
  { group: 'Work', label: 'Tasks', needs: ['tasks.view'] },
  { group: 'Work', label: 'Team chat', needs: ['teamChat.view'] },
  { group: 'Reports', label: 'Own performance', needs: ['reports.view'] },
  { group: 'Reports', label: 'Team reports', needs: ['reports.team'] },
  { group: 'Admin', label: 'Invite and manage team', needs: ['users.invite'] },
  { group: 'Admin', label: 'Roles and permissions', needs: ['roles.manage'] },
  { group: 'Admin', label: 'Integrations', needs: ['integrations.manage'] },
  { group: 'Admin', label: 'Dealership settings', needs: ['dealership.manage'] },
];

export const MEMBER_STATUSES: Readonly<Record<MemberStatus, LabelledTone>> = {
  active: { label: 'Active', tone: 'success' },
  invited: { label: 'Invited', tone: 'warning' },
  disabled: { label: 'Deactivated', tone: 'neutral' },
};

export const MEMBER_STATUS_FILTERS: readonly SelectOption<MemberStatusFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'invited', label: 'Invited' },
  { value: 'disabled', label: 'Deactivated' },
];

/** Shown as icons on the row; the other actions are in its menu. */
export const MEMBER_ACTION_ICONS: Readonly<Record<DirectAction, LucideIcon>> = {
  Edit: Pencil,
  Message: MessageSquare,
};

export const DIALOG_OF: Readonly<Partial<Record<MemberAction, MemberDialogKind>>> = {
  Edit: 'edit',
  'Change role': 'edit',
  'Change team': 'edit',
  Deactivate: 'deactivate',
  'Reassign open leads': 'reassign',
  'Cancel invite': 'cancel',
};

export const TEAM_HEADERS: readonly TableHeader<never>[] = [
  { label: 'Member', className: 'pl-3' },
  { label: 'Role' },
  { label: 'Team(s)' },
  { label: 'Status' },
  { label: 'Open leads' },
  { label: 'Last active' },
  { label: 'Actions' },
];

export const PROFILE_FIELDS: readonly ProfileField[] = [
  { key: 'name', label: 'Dealership' },
  { key: 'legal_name', label: 'Legal name' },
  { key: 'owner_name', label: 'Owner' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'website', label: 'Website' },
  { key: 'address', label: 'Head office' },
  { key: 'timezone', label: 'Timezone' },
  { key: 'currency', label: 'Currency' },
  { key: 'tax_rate', label: 'Sales tax' },
];
