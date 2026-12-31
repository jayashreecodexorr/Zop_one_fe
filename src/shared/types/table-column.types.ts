/** How a value is shown; "custom" has a cell of its own in the module of the list. */
export type ColumnType = 'text' | 'number' | 'date' | 'money' | 'badge' | 'custom';

/** One column of a list, as the backend describes it. */
export interface TableColumn {
  key: string;
  label: string;
  type: ColumnType;
  sortable: boolean;
  /** Always shown; it can still be moved. */
  is_required: boolean;
  /** Shown until the user chooses columns. */
  is_default: boolean;
  /** Added by the dealership; its values are filled in the table itself. */
  is_custom: boolean;
}
