import { Eye, Mail, Pencil, Power, PowerOff, Trash2, type LucideIcon } from 'lucide-react';
import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  ConfirmCopy,
  ConfirmedAction,
  TenantAction,
  TenantStatus,
  TenantStatusDto,
} from './tenants.types';

export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;

export const TENANT_COLUMNS: readonly TableHeader<never>[] = [
  // Starts where the name starts, after the logo
  { label: 'Dealership', className: 'pl-12!' },
  { label: 'Owner' },
  { label: 'Location' },
  { label: 'Users', className: 'text-center' },
  { label: 'Status' },
  { label: 'Created' },
  { label: 'Actions', className: 'text-right pr-3' },
];

export const TENANT_STATUSES: Readonly<Record<TenantStatus, LabelledTone>> = {
  INVITED: { label: 'Invited', tone: 'info' },
  ACTIVE: { label: 'Active', tone: 'success' },
  SUSPENDED: { label: 'Deactivated', tone: 'danger' },
};

export const STATUS_OPTIONS: readonly SelectOption<TenantStatus>[] = [
  { value: 'INVITED', label: 'Invited' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Deactivated' },
];

/** The row icons of each status. An active dealership is deactivated before it can be deleted. */
export const ACTIONS_OF: Readonly<Record<TenantStatus, readonly TenantAction[]>> = {
  INVITED: ['View in CRM', 'Edit', 'Resend invite', 'Delete'],
  ACTIVE: ['View in CRM', 'Edit', 'Deactivate', 'Delete'],
  SUSPENDED: ['View in CRM', 'Edit', 'Activate', 'Delete'],
};

export const ACTION_ICONS: Readonly<Record<TenantAction, LucideIcon>> = {
  'View in CRM': Eye,
  Edit: Pencil,
  'Resend invite': Mail,
  Deactivate: PowerOff,
  Activate: Power,
  Delete: Trash2,
};

/** What each confirmed action sends to the API. */
export const STATUS_ACTIONS: Readonly<Record<ConfirmedAction, TenantStatusDto['action']>> = {
  Deactivate: 'deactivate',
  Activate: 'activate',
  Delete: 'delete',
};

export const CONFIRM_COPY: Readonly<Record<ConfirmedAction, ConfirmCopy>> = {
  Deactivate: {
    title: 'Deactivate dealership',
    text: 'will be deactivated. Its users cannot log in until it is activated again. No data is lost.',
    done: 'Dealership deactivated.',
  },
  Activate: {
    title: 'Activate dealership',
    text: 'will be activated. Its users can log in again.',
    done: 'Dealership activated.',
  },
  Delete: {
    title: 'Delete dealership',
    text: 'will be deleted forever with all its data: users, leads, customers and files. You cannot undo this.',
    done: 'Dealership deleted.',
  },
};

export const TENANTS_TEXT = {
  TITLE: 'Dealerships',
  STAT_TOTAL: 'Dealerships',
  STAT_ACTIVE: 'Active',
  STAT_INVITED: 'Invited',
  STAT_DEACTIVATED: 'Deactivated',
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
  DELETE_LOCKED: 'Deactivate the dealership before you delete it',
  NAME: 'Dealership name',
  OWNER: 'Owner',
  OWNER_NAME: 'Name of the person',
  EMAIL: 'Email',
  PHONE: 'Phone number',
  INVITE_HINT: '',
  LOCATION: 'Location',
  LOCATION_NAME: 'Location name',
  STREET_ADDRESS: 'Street address',
  CITY: 'City',
  COUNTRY: 'Country',
  POSTAL_CODE: 'Postal code',
  CREATE: 'Create and invite',
  CREATE_ONLY: 'Create',
  CREATING: 'Creating...',
  SAVE: 'Save',
  SAVING: 'Saving...',
  CREATED: 'Dealership created. Invitation link sent to',
  CREATED_LOGIN: 'Dealership created. Login:',
  SAVED: 'Dealership saved.',
  INVITE_SENT: 'Invite sent again.',
  INVITE_NOT_SENT: 'The email could not be sent. Please resend the invite.',
} as const;
