import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { SelectOption } from '@/shared/types/common.types';
import type { ReportRange, ReportTab } from './reports.types';

export const REPORTS_TEXT = {
  TABS: 'Reports',
  RANGE: 'Date range',
  SALESPERSON: 'Salesperson',
  EXPORT: 'Export CSV',
  SOLD: 'Sold',
  LEADS: 'Leads',
  APPOINTMENTS: 'Appointments',
  SHOW_RATE: 'Show rate',
  CLOSE_RATE: 'Close rate',
  OF: 'of',
  SALES_VS_TARGET: 'Sales vs target',
  FUNNEL: 'Lead funnel',
  FROM_PREVIOUS: 'of the step before',
  SOURCES: 'Lead sources',
  ACTIVITY: 'Activity by salesperson',
  OWN_ONLY: 'You see your own numbers. Team reports need the Team reports permission.',
  EMPTY: 'No numbers for this filter yet',
} as const;

export const REPORT_TABS: readonly SelectOption<ReportTab>[] = [
  { value: 'sales', label: 'Sales' },
  { value: 'sources', label: 'Lead Sources' },
  { value: 'funnel', label: 'Funnel' },
  { value: 'activity', label: 'Activity' },
];

export const RANGE_OPTIONS: readonly SelectOption<ReportRange>[] = [
  { value: 'this_month', label: 'This month' },
  { value: 'last_month', label: 'Last month' },
];

export const SALES_HEADERS: readonly TableHeader<never>[] = [
  { label: 'Salesperson' },
  { label: 'Sold' },
  { label: 'Target' },
  { label: 'Progress', className: 'w-2/5' },
];

export const SOURCE_HEADERS: readonly TableHeader<never>[] = [
  { label: 'Source' },
  { label: 'Leads', className: 'text-right' },
  { label: 'Appointments', className: 'text-right' },
  { label: 'Sold', className: 'text-right' },
  { label: 'Close rate', className: 'text-right pr-3' },
];

export const ACTIVITY_HEADERS: readonly TableHeader<never>[] = [
  { label: 'Salesperson' },
  { label: 'Calls', className: 'text-right' },
  { label: 'SMS', className: 'text-right' },
  { label: 'Emails', className: 'text-right' },
  { label: 'Appointments', className: 'text-right pr-3' },
];
