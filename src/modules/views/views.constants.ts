import { CalendarCheck, Car, User, UserCog, Users } from 'lucide-react';
import type { ColumnListOption, CustomTypeOption } from './views.types';

export const COLUMN_LISTS: readonly ColumnListOption[] = [
  {
    value: 'leads',
    label: 'Leads',
    icon: Users,
    permission: 'leads.view',
    editPermission: 'leads.update',
  },
  {
    value: 'customers',
    label: 'Customers',
    icon: User,
    permission: 'customers.view',
    editPermission: 'leads.update',
  },
  {
    value: 'inventory',
    label: 'Inventory',
    icon: Car,
    permission: 'inventory.view',
    editPermission: 'integrations.manage',
  },
  {
    value: 'appointments',
    label: 'Appointments',
    icon: CalendarCheck,
    permission: 'appointments.view',
    editPermission: 'appointments.book',
  },
  {
    value: 'users',
    label: 'Users',
    icon: UserCog,
    permission: 'users.invite',
    editPermission: 'users.invite',
  },
];

export const CUSTOM_TYPES: readonly CustomTypeOption[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'money', label: 'Amount ($)' },
  { value: 'date', label: 'Date' },
];

export const CUSTOM_COLUMNS_TEXT = {
  TITLE: 'Customize columns',
  SUBTITLE:
    'Choose a section and turn its columns on or off. What you turn on is saved for you only.',
  SECTIONS: 'Sections',
  ADD: 'Add custom column',
  CUSTOM: 'Custom columns',
  EMPTY: 'No custom columns yet.',
  STANDARD: 'Standard columns',
  HINT: 'To change the order, open the three dots above the table and choose Manage columns.',
  EDIT_TITLE: 'Rename column',
  NAME: 'Column name',
  NAME_REQUIRED: 'Enter a column name',
  TYPE: 'Type',
  EDIT: 'Rename',
  DELETE: 'Delete',
  DELETE_TITLE: 'Delete this column',
  DELETE_HINT: 'and everything filled in it will be removed for the whole dealership.',
  ADDED: 'Column added',
  RENAMED: 'Column renamed',
  DELETED: 'Column deleted',
  SHOW: 'Show',
  FILL: 'Add',
  NOT_SAVED: 'The change could not be saved. Try again.',
} as const;

export const COLUMNS_TEXT = {
  TITLE: 'Manage columns',
  SUBTITLE: 'Drag the active columns into your order. Saved for you only.',
  MENU: 'Table options',
  SHOWN: 'Active columns',
  ALWAYS_SHOWN: 'Always shown',
  RESET: 'Reset to default',
  SAVED: 'Columns saved',
} as const;
