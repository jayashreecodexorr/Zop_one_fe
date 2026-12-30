import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  ImportField,
  ImportRowResult,
  ImportStep,
  ImportType,
  ImportTypeLook,
} from './imports.types';

/** CSV only for now; Excel comes when the backend reads it. */
export const IMPORT_ACCEPT = '.csv';

export const IMPORT_STEPS: readonly SelectOption<ImportStep>[] = [
  { value: 'upload', label: 'Upload' },
  { value: 'map', label: 'Map columns' },
  { value: 'preview', label: 'Preview' },
  { value: 'import', label: 'Import' },
];

const SKIP: SelectOption<ImportField> = { value: 'skip', label: "Don't import" };

const PERSON_FIELDS: readonly SelectOption<ImportField>[] = [
  { value: 'full_name', label: 'Full name' },
  { value: 'first_name', label: 'First name' },
  { value: 'last_name', label: 'Last name' },
  { value: 'phone', label: 'Phone' },
  { value: 'email', label: 'Email' },
];

const PERSON_PREVIEW = [
  { label: 'Name', fields: ['full_name', 'first_name', 'last_name'] },
  { label: 'Phone', fields: ['phone'] },
  { label: 'Email', fields: ['email'] },
] as const;

/** A person needs a phone or an email; the backend matches existing ones by them. */
const PERSON_REQUIRED: readonly (readonly ImportField[])[] = [
  ['first_name', 'full_name'],
  ['phone', 'email'],
];

export const IMPORT_TYPES: Readonly<Record<ImportType, ImportTypeLook>> = {
  leads: {
    title: 'Import leads',
    hint: 'One lead per row. A customer with the same phone or email gets their open lead updated, or a new lead when none is open.',
    unit: 'leads',
    fields: [
      ...PERSON_FIELDS,
      { value: 'source', label: 'Source' },
      { value: 'purchase_type', label: 'Purchase type' },
      { value: 'vehicle', label: 'Vehicle (stock # or VIN)' },
      { value: 'notes', label: 'Notes' },
      SKIP,
    ],
    required: PERSON_REQUIRED,
    preview: [...PERSON_PREVIEW, { label: 'Source', fields: ['source'] }],
  },
  customers: {
    title: 'Import customers',
    hint: 'One customer per row. A customer with the same phone or email is updated.',
    unit: 'customers',
    fields: [...PERSON_FIELDS, SKIP],
    required: PERSON_REQUIRED,
    preview: PERSON_PREVIEW,
  },
  inventory: {
    title: 'Import vehicles',
    hint: 'For stock that is not in the DMS. Vehicles with the same stock number or VIN are updated.',
    unit: 'vehicles',
    fields: [
      { value: 'stock_number', label: 'Stock number' },
      { value: 'vin', label: 'VIN' },
      { value: 'year', label: 'Year' },
      { value: 'make', label: 'Make' },
      { value: 'model_trim', label: 'Model and trim' },
      { value: 'model', label: 'Model' },
      { value: 'trim', label: 'Trim' },
      { value: 'exterior_colour', label: 'Colour' },
      { value: 'condition', label: 'Condition (new or used)' },
      { value: 'availability', label: 'Status' },
      { value: 'odometer_km', label: 'Kilometres' },
      { value: 'advertised_price', label: 'Price' },
      { value: 'special_price', label: 'Special price' },
      { value: 'odometer_unit', label: 'Odometer unit (km or miles)' },
      { value: 'stock_date', label: 'Stock date' },
      { value: 'sub_status', label: 'Sub status' },
      { value: 'interior_colour', label: 'Interior colour' },
      { value: 'body_style', label: 'Body' },
      { value: 'seats', label: 'Passengers' },
      { value: 'doors', label: 'Doors' },
      { value: 'engine', label: 'Engine' },
      { value: 'displacement', label: 'Displacement (litres)' },
      { value: 'transmission', label: 'Transmission' },
      { value: 'drivetrain', label: 'Drivetrain' },
      { value: 'fuel_type', label: 'Fuel type' },
      { value: 'photos', label: 'Photo links' },
      { value: 'description', label: 'Description' },
      { value: 'features', label: 'Features' },
      { value: 'location', label: 'Location (not used)' },
      SKIP,
    ],
    required: [
      ['stock_number'],
      ['vin'],
      ['year'],
      ['make'],
      ['model_trim', 'model'],
      ['advertised_price'],
    ],
    preview: [
      { label: 'Stock #', fields: ['stock_number'] },
      { label: 'Vehicle', fields: ['year', 'make', 'model_trim', 'model', 'trim'] },
      { label: 'Price', fields: ['advertised_price'], className: 'text-right' },
    ],
  },
};

export const IMPORT_RESULTS: Readonly<Record<ImportRowResult, LabelledTone>> = {
  new: { label: 'New', tone: 'success' },
  update: { label: 'Update', tone: 'info' },
  skip: { label: 'Repeat', tone: 'neutral' },
  error: { label: 'Error', tone: 'danger' },
};

export const MAPPING_HEADERS: readonly TableHeader<never>[] = [
  { label: 'Column in your file' },
  { label: 'Example' },
  { label: 'Goes to' },
];

export const IMPORT_TEXT = {
  CHOOSE: 'Choose a CSV file',
  FORMATS: 'CSV (comma, semicolon or tab; UTF-8), up to 5 MB',
  READING: 'Reading the file…',
  NEXT: 'Next',
  BACK: 'Back',
  MISSING: 'Map every needed field:',
  OR: 'or',
  ROW: 'Row',
  RESULT: 'Result',
  READY: 'ready',
  UPDATE: 'to update',
  REPEAT: 'repeated in the file, skipped',
  ERROR: 'with errors, skipped',
  CHECKING: 'Checking the rows…',
  OF: 'of',
  ROWS: 'rows',
  FAILED: 'failed',
  IMPORT: 'Import',
  DONE: 'Done',
  CREATED: 'added',
  UPDATED: 'updated',
  SKIPPED: 'repeats skipped',
} as const;
