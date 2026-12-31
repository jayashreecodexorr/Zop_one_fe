import type { LucideIcon } from 'lucide-react';
import type { Permission } from '@/modules/auth';
import type { DataTableProps } from '@/shared/components/ui/data-table.types';
import type { SelectOption } from '@/shared/types/common.types';
import type { TableColumn } from '@/shared/types/table-column.types';

/** The lists whose columns the user can choose. */
export type ListKey = 'leads' | 'customers' | 'inventory' | 'appointments' | 'users';

/** Response of GET /views/columns. */
export interface ListColumns {
  /** Every column the list can show. */
  available: TableColumn[];
  /** Keys of the shown columns in order, the user's own choice. */
  selected: string[];
}

/** Body of PUT /views/columns. */
export interface SaveColumnsDto {
  list: ListKey;
  selected: string[];
}

/** What a custom column can hold. */
export type CustomColumnType = 'text' | 'number' | 'money' | 'date';

/** Body of POST /views/custom-columns. */
export interface CreateCustomColumnDto {
  list: ListKey;
  label: string;
  type: CustomColumnType;
}

/** PATCH /views/custom-columns/:key with `{ label }`; the type stays, because values depend on it. */
export interface RenameCustomColumnArgs {
  list: ListKey;
  key: string;
  label: string;
}

export type DeleteCustomColumnArgs = Omit<RenameCustomColumnArgs, 'label'>;

/** Response of GET /views/custom-values: by the id of the row, then by the key of the column. */
export type CustomValues = Record<string, Record<string, string>>;

/** The custom columns of one record, with what is saved in them by key. */
export interface CustomFields {
  columns: TableColumn[];
  values: Record<string, string>;
}

/** Body of PUT /views/custom-values. */
export interface SaveCustomValueDto {
  list: ListKey;
  row_id: string;
  key: string;
  /** A number as digits, a date as YYYY-MM-DD; empty clears the value. */
  value: string;
}

export interface TableMenuProps {
  list: ListKey;
}

export interface ManageColumnsDialogProps extends TableMenuProps {
  onClose: () => void;
}

export interface CustomColumnListProps {
  section: ColumnListOption;
}

/** The dialog open over the custom columns. */
export interface CustomColumnDialogState {
  kind: 'form' | 'delete';
  column?: TableColumn;
}

export interface CustomColumnFormProps extends ManageColumnsDialogProps {
  /** Undefined adds a new one. */
  column: TableColumn | undefined;
}

export interface DeleteCustomColumnProps extends ManageColumnsDialogProps {
  column: TableColumn;
}

export interface CustomCellProps {
  column: TableColumn;
  value: string;
  canEdit: boolean;
  onSave: (value: string) => void;
}

export type CustomTypeOption = SelectOption<CustomColumnType>;

export interface CustomColumnsDialogProps {
  onClose: () => void;
  /** Back to the settings it was opened from. */
  onBack?: (() => void) | undefined;
}

export interface ColumnSectionsProps {
  sections: readonly ColumnListOption[];
  openSection: ListKey;
  onOpen: (section: ListKey) => void;
}

export interface ColumnSwitchProps {
  column: TableColumn;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

/** One section of the CRM in the columns dialog. */
export interface ColumnListOption {
  value: ListKey;
  label: string;
  icon: LucideIcon;
  /** Who cannot open the list cannot choose its columns. */
  permission: Permission;
  /** Who may fill the custom columns in the table. */
  editPermission: Permission;
}

export interface ListTableProps<T, K extends string> extends Omit<
  DataTableProps<T, K>,
  'columns' | 'rows'
> {
  list: ListKey;
  /** Undefined shows grey rows while the page loads. */
  rows: readonly T[] | undefined;
  skeletonRows?: number;
}
