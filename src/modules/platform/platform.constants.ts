import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  ConfirmCopy,
  DmsStatus,
  ConfirmedAction,
  TenantAction,
  TenantStatus,
} from './platform.types';

export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;

export const TENANT_COLUMNS: readonly TableHeader<never>[] = [
  // Starts where the name starts, after the logo
  { label: 'Dealership', className: 'pl-12!' },
  { label: 'Owner' },
  { label: 'Location' },
  { label: 'Users', className: 'text-center' },
  { label: 'ZOP' },
  { label: 'Status' },
  { label: 'Created' },
  { label: 'Actions', className: 'text-right pr-3' },
];

export const TENANT_STATUSES: Readonly<Record<TenantStatus, LabelledTone>> = {
  INVITED: { label: 'Invited', tone: 'info' },
  ACTIVE: { label: 'Active', tone: 'success' },
  SUSPENDED: { label: 'Suspended', tone: 'danger' },
};

export const DMS_STATUSES: Readonly<Record<DmsStatus, LabelledTone>> = {
  connected: { label: 'Connected', tone: 'success' },
  reconnect: { label: 'Reconnect', tone: 'warning' },
  not_connected: { label: 'Not connected', tone: 'neutral' },
  paused: { label: 'Paused', tone: 'danger' },
};

export const STATUS_OPTIONS: readonly SelectOption<TenantStatus>[] = [
  { value: 'INVITED', label: 'Invited' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

/** The row menu of each status. */
export const ACTIONS_OF: Readonly<Record<TenantStatus, readonly TenantAction[]>> = {
  INVITED: ['View details', 'Edit', 'Resend invite', 'Delete'],
  ACTIVE: ['View details', 'Edit', 'Suspend', 'Delete'],
  SUSPENDED: ['View details', 'Edit', 'Activate', 'Delete'],
};

export const CONFIRM_COPY: Readonly<Record<ConfirmedAction, ConfirmCopy>> = {
  Suspend: {
    title: 'Suspend dealership',
    text: 'is suspended. Its users cannot log in until it is activated again.',
    done: 'Dealership suspended.',
  },
  Activate: {
    title: 'Activate dealership',
    text: 'is activated. Its users can log in again.',
    done: 'Dealership activated.',
  },
  Delete: {
    title: 'Delete dealership',
    text: 'is deleted with its location. Its users can no longer open it.',
    done: 'Dealership deleted.',
  },
};

export const PLATFORM_TEXT = {
  TITLE: 'Dealerships',
  STAT_TOTAL: 'Dealerships',
  STAT_ACTIVE: 'Active',
  STAT_INVITED: 'Invited',
  STAT_SUSPENDED: 'Suspended',
  SEARCH: 'Search dealerships',
  SEARCH_PLACEHOLDER: 'Search by dealership, owner, email or phone',
  STATUS: 'Status',
  UNIT: 'dealerships',
  EMPTY: 'No dealerships found',
  EMPTY_HINT: 'Try another search or filter, or add a dealership.',
  ADD: 'Add Dealership',
  UPLOAD_LOGO: 'Upload logo (optional, PNG, JPG or WebP up to 2 MB)',
  CHANGE_LOGO: 'Change logo',
  REMOVE_LOGO: 'Remove logo',
  LOGO_INVALID: 'Choose a PNG, JPG or WebP image up to 2 MB.',
  EDIT: 'Edit Dealership',
  ACTIONS: 'Actions for',
  NAME: 'Dealership name',
  OWNER: 'Owner',
  OWNER_NAME: 'Name of the person',
  EMAIL: 'Email',
  PHONE: 'Phone number',
  INVITE_HINT: 'The owner gets an email to accept the invite. Use an email that has no login yet.',
  LOCATION: 'Location',
  LOCATION_NAME: 'Location name',
  CITY: 'City',
  CREATE: 'Create and invite',
  SAVE: 'Save',
  CREATED: 'Dealership created. The owner was invited by email.',
  SAVED: 'Dealership saved.',
  INVITE_SENT: 'Invite sent again.',
  INVITE_NOT_SENT: 'The email could not be sent. Please resend the invite.',
  CREATED_ON: 'Created',
  OWNER_EMAIL: 'Owner email',
  OWNER_PHONE: 'Owner phone',
} as const;
