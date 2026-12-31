import type { Permission } from '@/modules/auth';
import type { CreateCustomColumnDto, CustomValues, ListKey } from '@/modules/views';
import type { TableColumn } from '@/shared/types/table-column.types';
import { isRecord } from '@/shared/utils/is-record';
import type { MockCustomColumn } from '../mocks.types';
import { readDemo, saveDemo } from '../demo-store';
import { COLUMNS, isListKey } from './columns.data';

/** One set of custom columns for the whole dealership. */
const STORE_KEY = 'custom-columns';
const TYPES: readonly unknown[] = ['text', 'number', 'money', 'date'];

/** Who may fill the custom columns of a list. */
export const FILL_PERMISSIONS: Readonly<Record<ListKey, Permission>> = {
  leads: 'leads.update',
  customers: 'leads.update',
  inventory: 'integrations.manage',
  appointments: 'appointments.book',
  users: 'users.invite',
};

export const isCustomType = (value: unknown): value is CreateCustomColumnDto['type'] =>
  TYPES.includes(value);

const isCustomColumn = (value: unknown): value is MockCustomColumn =>
  isRecord(value) &&
  isListKey(value.list) &&
  typeof value.key === 'string' &&
  typeof value.label === 'string' &&
  isCustomType(value.type);

export const readCustomColumns = (): MockCustomColumn[] => {
  const saved = readDemo(STORE_KEY);
  return Array.isArray(saved) ? saved.filter(isCustomColumn) : [];
};

export const saveCustomColumns = (columns: MockCustomColumn[]): void =>
  saveDemo(STORE_KEY, columns);

export const toTableColumn = ({ key, label, type }: MockCustomColumn): TableColumn => ({
  key,
  label,
  type,
  sortable: false,
  is_required: false,
  is_default: true,
  is_custom: true,
});

/** The standard columns, then what the dealership added. */
export const columnsOfList = (list: ListKey): TableColumn[] => [
  ...COLUMNS[list],
  ...readCustomColumns()
    .filter((column) => column.list === list)
    .map(toTableColumn),
];

const isRowValues = (value: unknown): value is Record<string, string> =>
  isRecord(value) && Object.values(value).every((item) => typeof item === 'string');

export const readCustomValues = (list: ListKey): CustomValues => {
  const saved = readDemo(`custom-values:${list}`);
  if (!isRecord(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved).flatMap(([id, values]) => (isRowValues(values) ? [[id, values]] : [])),
  );
};

export const saveCustomValues = (list: ListKey, values: CustomValues): void =>
  saveDemo(`custom-values:${list}`, values);

const VALUE_MAX = 100;

export const isCustomValue = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= VALUE_MAX;

/** Saves the custom values of the lead form; a column deleted meanwhile is left out. */
export const saveLeadValues = (
  leadId: string,
  changes: Readonly<Record<string, string>> = {},
  isNew = false,
): void => {
  const all = readCustomValues('leads');
  const columns = readCustomColumns().filter(({ list }) => list === 'leads');
  const known = Object.entries(changes).filter(([key]) => columns.some((item) => item.key === key));
  // The ids of demo leads start again after a refresh: a new lead takes nothing from an older one
  const saved = isNew ? {} : all[leadId];
  saveCustomValues('leads', { ...all, [leadId]: { ...saved, ...Object.fromEntries(known) } });
};
