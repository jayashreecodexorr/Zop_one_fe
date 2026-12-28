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
} as const;
