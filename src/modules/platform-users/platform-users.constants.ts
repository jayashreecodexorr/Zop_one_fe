import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone } from '@/shared/types/common.types';
import type { PlatformUserAction, PlatformUserStatus } from './platform-users.types';

export const PLATFORM_USER_COLUMNS: readonly TableHeader<never>[] = [
  { label: 'Name' },
  { label: 'Email' },
  { label: 'Status' },
  { label: 'Last login' },
  { label: 'Added' },
  { label: 'Actions', className: 'text-right pr-3' },
];

export const PLATFORM_USER_STATUSES: Readonly<Record<PlatformUserStatus, LabelledTone>> = {
  INVITED: { label: 'Invited', tone: 'info' },
  ACTIVE: { label: 'Active', tone: 'success' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
};

export const PLATFORM_USER_ACTIONS: Readonly<Record<PlatformUserStatus, PlatformUserAction[]>> = {
  INVITED: ['Resend invite', 'Deactivate'],
  ACTIVE: ['Deactivate'],
  INACTIVE: ['Activate'],
};

export const PLATFORM_USERS_TEXT = {
  SEARCH: 'Search super admins',
  SEARCH_PLACEHOLDER: 'Search by name or email',
  UNIT: 'super admins',
  ADD: 'Add Super Admin',
  NAME: 'Full name',
  EMAIL: 'Email',
  ADD_HINT: 'This person gets an email to set a password.',
  INVITE: 'Send invite',
  ADDED: 'Super admin invited by email.',
  ACTIONS: 'Actions for',
  NEVER: 'Never',
  DEACTIVATE: 'Deactivate',
  DEACTIVATE_TITLE: 'Deactivate super admin',
  DEACTIVATE_TEXT: 'can no longer log in to the Master Panel.',
  DEACTIVATED: 'Super admin deactivated.',
  ACTIVATED: 'Super admin activated.',
  INVITE_SENT: 'Invite sent again.',
  INVITE_NOT_SENT: 'The email could not be sent. Please resend the invite.',
} as const;

export const SETTINGS_PAGE_TEXT = {
  USERS: 'Platform users',
  MANAGE: 'Manage',
  NEVER: 'Never logged in',
  CITIES: 'Cities',
  CITIES_HINT:
    'Saved once and shared by every dealership. New cities are added from the location form.',
} as const;
