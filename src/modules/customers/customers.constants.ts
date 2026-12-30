import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { SelectOption } from '@/shared/types/common.types';
import type { CustomerFilter, CustomerSort } from './customers.types';

export const CUSTOMER_COLUMNS: readonly TableHeader<never>[] = [
  { label: 'Customer' },
  { label: 'Phone' },
  { label: 'Email' },
  { label: 'Leads' },
  { label: 'Last activity' },
  { label: 'Customer since', className: 'pr-3' },
];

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
