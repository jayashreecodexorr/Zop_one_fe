import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  ContactChannel,
  ContactChoice,
  CustomerFilter,
  CustomerSort,
} from './customers.types';

export const CUSTOMER_FILTERS: readonly SelectOption<CustomerFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'open_lead', label: 'With open lead' },
  { value: 'no_open_lead', label: 'No open lead' },
  { value: 'new_this_month', label: 'New this month' },
];

export const CUSTOMER_SORTS: readonly SelectOption<CustomerSort>[] = [
  { value: 'last_activity', label: 'Last activity' },
  { value: 'name', label: 'Name' },
  { value: 'since', label: 'Customer since' },
];

export const CONTACT_CHANNELS: readonly SelectOption<ContactChannel>[] = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
  { value: 'phone', label: 'Phone' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

export const CONTACT_CHOICES: Readonly<Record<ContactChoice, LabelledTone>> = {
  unknown: { label: 'Unknown', tone: 'neutral' },
  opted_in: { label: 'Opted in', tone: 'success' },
  opted_out: { label: 'Opted out', tone: 'danger' },
};

export const EVIDENCE_MAX = 255;

export const PREFERENCE_TEXT = {
  TITLE: 'Contact preferences',
  ADD: 'Record a change',
  CHANNEL: 'Channel',
  PREFERENCE: 'Preference',
  EFFECTIVE_AT: 'Effective time',
  EVIDENCE: 'Source or evidence',
  EVIDENCE_HINT: 'For example the form, message or import',
  HISTORY: 'History',
  SAVE: 'Save',
  SAVED: 'Contact preference saved',
} as const;

export const CUSTOMERS_TEXT = {
  TITLE: 'Customers',
  FILTERS: 'Customer filters',
  SORT: 'Sort by',
  OPEN: 'open',
  TOTAL: 'total',
  EMPTY: 'No customers found',
  EMPTY_HINT: 'Choose another filter to see more customers.',
  UNIT: 'customers',
  LEADS: 'Leads',
  NO_LEADS: 'No leads yet.',
  SINCE: 'Customer since',
  LAST_ACTIVITY: 'Last activity',
  NO_VEHICLE: 'No vehicle named',
  NOBODY: 'Not assigned',
  NEW_LEAD: 'New lead',
  EDIT: 'Edit',
  EDIT_TITLE: 'Edit customer',
  EDIT_HINT: 'The change shows on every lead of this customer.',
  SAVE: 'Save',
  SAVED: 'Customer saved',
  FIRST_NAME: 'First name',
  LAST_NAME: 'Last name',
  PHONE: 'Phone',
  MOBILE: 'Mobile',
  EMAIL: 'Email',
  PREFERRED: 'Preferred contact',
  LANGUAGE: 'Language',
  NOT_KNOWN: 'Not known',
  EMAIL_OPT_OUT: 'No marketing emails',
  SMS_OPT_OUT: 'No marketing SMS',
  NEEDS_CONTACT: 'Enter a phone or an email',
  PHONE_SHORT: 'Enter at least 10 digits',
} as const;
