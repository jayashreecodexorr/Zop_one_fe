import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { SelectOption } from '@/shared/types/common.types';

/** What a file holds; it picks the fields, the checks and where the rows go. */
export type ImportType = 'leads' | 'customers' | 'inventory';

export type ImportStep = 'upload' | 'map' | 'preview' | 'import';

/** full_name is split into first and last name. */
type CustomerField = 'full_name' | 'first_name' | 'last_name' | 'phone' | 'email';
type LeadField = CustomerField | 'source' | 'purchase_type' | 'vehicle' | 'notes';
type InventoryField =
  | 'stock_number'
  | 'vin'
  | 'year'
  | 'make'
  /** Split into model and trim; or map model and trim apart. */
  | 'model_trim'
  | 'model'
  | 'trim'
  | 'exterior_colour'
  | 'condition'
  | 'availability'
  | 'odometer_km'
  | 'advertised_price'
  | 'special_price'
  | 'odometer_unit'
  | 'stock_date'
  | 'sub_status'
  | 'interior_colour'
  | 'body_style'
  | 'seats'
  | 'doors'
  | 'engine'
  | 'displacement'
  | 'transmission'
  | 'drivetrain'
  | 'fuel_type'
  | 'photos'
  | 'description'
  | 'features'
  /** Read but not used: one location per dealership. */
  | 'location';

/** CRM fields a column of the file can fill; skip leaves the column out. */
export type ImportField = LeadField | InventoryField | 'skip';

/** A column of the uploaded file, with a sample value and the field the backend guessed. */
export interface ImportColumn {
  source: string;
  sample: string;
  field: ImportField;
}

/** skip: a repeat inside the file (the first row wins); error: the row cannot be saved. */
export type ImportRowResult = 'new' | 'update' | 'skip' | 'error';

/** A row that cannot be saved, and why. */
interface ImportRowError {
  row: number;
  message: string;
}

/** A row of the file as the backend read it with the guessed columns. */
export interface ImportPreviewRow {
  /** Starts at 2, below the header row. */
  row: number;
  /** The text of the file for each field it fills. */
  values: Partial<Record<ImportField, string>>;
  result: ImportRowResult;
  /** Why, when `result` is skip or error. */
  message: string | null;
}

/**
 * Response of POST /imports/preview and POST /imports/validate: the file is kept by the backend under
 * `fileId`. `rows` are the first rows; `counts` and `errors` cover the whole file.
 */
export interface ImportPreview {
  file_id: string;
  file_name: string;
  type: ImportType;
  columns: ImportColumn[];
  rows: ImportPreviewRow[];
  total_rows: number;
  counts: Record<ImportRowResult, number>;
  errors: ImportRowError[];
}

/** POST /imports/preview, multipart/form-data: `type` first, then `file` (CSV). */
export interface PreviewImportDto {
  type: ImportType;
  file: File;
}

/** Body of POST /imports/validate: checks the rows again with this mapping; nothing is saved. */
export interface ValidateImportDto {
  type: ImportType;
  file_id: string;
  mapping: Pick<ImportColumn, 'source' | 'field'>[];
}

/** Body of POST /imports: the same as the check, with the location of new leads. */
export interface ImportDto extends ValidateImportDto {
  /** Leads only; needed when the user has more than one location. */
  store_id?: string;
}

/** Response of POST /imports. */
export interface ImportResult {
  created: number;
  updated: number;
  /** Repeats inside the file. */
  skipped: number;
  /** Rows with an error. */
  failed: number;
  errors: ImportRowError[];
}

/** A preview column: the values of these fields, joined with spaces. */
interface PreviewColumn extends Omit<TableHeader<never>, 'sortKey'> {
  fields: readonly ImportField[];
}

/** What changes with the type of the file. */
export interface ImportTypeLook {
  title: string;
  hint: string;
  /** For example "vehicles", after the number on the Import button. */
  unit: string;
  fields: readonly SelectOption<ImportField>[];
  /** Each group needs at least one of its fields mapped. */
  required: readonly (readonly ImportField[])[];
  preview: readonly PreviewColumn[];
}

export interface ImportWizardProps {
  type: ImportType;
  onClose: () => void;
}

export interface ImportMappingProps {
  fields: readonly SelectOption<ImportField>[];
  columns: ImportColumn[];
  onChange: (source: string, field: ImportField) => void;
}

export interface ImportPreviewProps {
  preview: ImportPreview;
}
