import type { ListKey } from '@/modules/views';
import type { TableColumn } from '@/shared/types/table-column.types';

const column = (
  key: string,
  label: string,
  type: TableColumn['type'] = 'text',
  sortable = false,
): TableColumn => ({
  key,
  label,
  type,
  sortable,
  is_required: false,
  is_default: true,
  is_custom: false,
});

const required = (item: TableColumn): TableColumn => ({ ...item, is_required: true });
/** Not shown until the user adds it. */
const extra = (item: TableColumn): TableColumn => ({ ...item, is_default: false });

/** Every column of each list, as the backend would send them. Required ones come first. */
export const COLUMNS: Readonly<Record<ListKey, readonly TableColumn[]>> = {
  leads: [
    required(column('customer', 'Customer', 'custom', true)),
    column('source', 'Source', 'custom'),
    column('status', 'Status', 'custom'),
    column('assigned_to', 'Assigned to', 'custom', true),
    column('contact', 'Contact', 'custom'),
    column('vehicle_interest', 'Vehicle interest', 'custom'),
    column('next_action', 'Next action', 'custom'),
    column('last_activity', 'Last activity', 'custom', true),
    column('created_at', 'Created at', 'custom', true),
    column('updated_at', 'Updated at', 'custom', true),
    extra(column('appointment', 'Appointment', 'custom')),
    extra(column('lead_type', 'Lead type', 'custom')),
    extra(column('campaign', 'Campaign', 'custom')),
    extra(column('store_name', 'Location')),
    extra(column('budget', 'Budget', 'custom')),
    extra(column('email', 'Email')),
    extra(column('mobile', 'Additional phone')),
    extra(column('bdc', 'BDC agent', 'custom')),
  ],
  customers: [
    required(column('customer', 'Customer', 'custom')),
    column('phone', 'Phone', 'custom'),
    column('email', 'Email'),
    column('leads', 'Leads', 'custom'),
    column('last_activity_at', 'Last activity', 'date'),
    column('created_at', 'Customer since', 'date'),
    extra(column('mobile', 'Mobile')),
    extra(column('preferred_channel', 'Preferred contact', 'custom')),
    extra(column('language_code', 'Preferred language', 'custom')),
  ],
  inventory: [
    required(column('photo', 'Photo', 'custom')),
    required(column('vehicle', 'Year make model trim · VIN · Stock #', 'custom', true)),
    column('readiness', 'Progress', 'custom'),
    column('availability', 'Status', 'custom'),
    column('days_in_stock', 'DIS', 'custom', true),
    column('odometer_km', 'Odometer', 'custom', true),
    column('advertised_price', 'Price', 'custom', true),
    column('lead_count', 'Leads', 'custom'),
    column('website', 'Web', 'custom'),
    column('created_at', 'Created at', 'custom', true),
    column('updated_at', 'Updated at', 'custom', true),
    extra(column('condition', 'Condition', 'badge')),
    extra(column('exterior_colour', 'Exterior colour')),
    extra(column('body_style', 'Body style', 'custom')),
    extra(column('transmission', 'Transmission', 'custom')),
    extra(column('drivetrain', 'Drivetrain', 'custom')),
    extra(column('fuel_type', 'Fuel type', 'custom')),
  ],
  appointments: [
    required(column('customer', 'Customer', 'custom')),
    column('starts_at', 'When', 'custom'),
    column('type', 'Type', 'custom'),
    column('vehicle', 'Vehicle'),
    column('owner', 'Salesperson', 'custom'),
    column('state', 'Status', 'custom'),
    extra(column('duration_minutes', 'Minutes')),
  ],
  users: [
    required(column('user', 'User', 'custom')),
    column('role_name', 'Role', 'custom'),
    column('teams', 'Team(s)', 'custom'),
    column('status', 'Status', 'custom'),
    column('open_leads_count', 'Open leads'),
    column('last_active_at', 'Last active', 'custom'),
    extra(column('email', 'Email')),
    extra(column('invite_sent_at', 'Invite sent', 'custom')),
  ],
};

export const isListKey = (value: unknown): value is ListKey =>
  typeof value === 'string' && value in COLUMNS;

export const defaultKeysOf = (columns: readonly TableColumn[]): string[] =>
  columns.filter((item) => item.is_default).map(({ key }) => key);

/** Known keys once each, in the order of the user; a missing required column comes first. */
export const cleanSelection = (
  columns: readonly TableColumn[],
  keys: readonly string[],
): string[] => {
  const locked = columns.filter((item) => item.is_required).map(({ key }) => key);
  const known = keys.filter((key) => columns.some((item) => item.key === key));
  return [...new Set([...locked.filter((key) => !known.includes(key)), ...known])];
};
