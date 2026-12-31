import type { ImportPreview, ImportPreviewRow, ImportType } from '@/modules/imports';
import type { Vehicle } from '@/modules/inventory';
import type { ImportSample } from '../static.types';
import { INVENTORY } from './vehicles.data';

/** The message of a row by its result: errors have their own; a repeat names the first row. */
const resultOf = (
  result: string | undefined,
  error: string,
  firstRow: number,
): Pick<ImportPreviewRow, 'result' | 'message'> => {
  if (result === 'error') return { result, message: error };
  if (result === 'skip')
    return { result, message: `Same as row ${firstRow}; only the first one is used` };
  return { result: result === 'update' ? 'update' : 'new', message: null };
};

/** Files read by POST /imports/preview, kept until they are imported. */
export const PREVIEWS = new Map<string, ImportPreview>();

/** The same sample sheet of each type, whatever file is chosen. */
const SAMPLES: Readonly<Record<ImportType, ImportSample>> = {
  // 49 rows: 45 new, 2 update stock, 1 repeats row 2 and 1 has a short VIN
  inventory: {
    columns: [
      { source: 'Stock No', sample: 'C3101', field: 'stock_number' },
      { source: 'VIN Number', sample: '2HGFE2F59RH512345', field: 'vin' },
      { source: 'Yr', sample: '2024', field: 'year' },
      { source: 'Make', sample: 'Honda', field: 'make' },
      { source: 'Model / Trim', sample: 'Accord EX-L', field: 'model_trim' },
      { source: 'KMs', sample: '12,400', field: 'odometer_km' },
      { source: 'Retail $', sample: '34,995', field: 'advertised_price' },
      { source: 'Lot', sample: 'Brampton', field: 'location' },
      { source: 'Notes', sample: 'Winter tires incl.', field: 'skip' },
    ],
    rows: [
      ['C3101', '2024', 'Honda', 'Accord EX-L', '$34,995', 'new'],
      ['T3102', '2023', 'Toyota', 'Corolla LE', '$23,450', 'new'],
      ['C1045', '2024', 'Honda', 'Civic EX', '$27,495', 'update'],
      ['K3104', '2022', 'Kia', 'Sportage LX', '$26,900', 'new'],
      ['M24009', '2024', 'Mazda', 'CX-5 GS', '$35,250', 'update'],
      ['N3106', '2021', 'Nissan', 'Rogue SV', '$24,750', 'error'],
      ['C3101', '2024', 'Honda', 'Accord EX-L', '$34,995', 'skip'],
    ].map(([stockNumber, year, make, modelTrim, price, result], index) => ({
      row: index + 2,
      values: {
        stock_number: stockNumber,
        year,
        make,
        model_trim: modelTrim,
        advertised_price: price,
      },
      ...resultOf(result, 'VIN too short (11 characters)', 2),
    })),
    total_rows: 49,
    counts: { new: 45, update: 2, skip: 1, error: 1 },
    errors: [{ row: 7, message: 'VIN too short (11 characters)' }],
  },
  // 6 rows: 3 new, 1 matches an open lead by phone, 1 repeats row 2 and 1 has no phone or email
  leads: {
    columns: [
      { source: 'First', sample: 'Jordan', field: 'first_name' },
      { source: 'Last', sample: 'Lee', field: 'last_name' },
      { source: 'Mobile', sample: '+1 416 555 0123', field: 'phone' },
      { source: 'E-mail', sample: 'jordan.lee@example.com', field: 'email' },
      { source: 'Lead Source', sample: 'Website', field: 'source' },
      { source: 'Stock', sample: 'C1045', field: 'vehicle' },
      { source: 'Comments', sample: 'Wants a test drive', field: 'notes' },
    ],
    rows: [
      ['Jordan', 'Lee', '+1 416 555 0123', 'jordan.lee@example.com', 'Website', 'new'],
      ['Priya', 'Shah', '+1 647 555 0188', 'priya.shah@example.com', 'Meta Ads', 'new'],
      ['Marco', 'Rossi', '+1 905 555 0142', '', 'Walk-in', 'new'],
      ['Aisha', 'Khan', '+1 416 555 0101', 'aisha.khan@example.com', 'Website', 'update'],
      ['Sam', 'Chen', '', '', 'Google Ads', 'error'],
      ['Jordan', 'Lee', '+1 416 555 0123', '', 'Website', 'skip'],
    ].map(([firstName, lastName, phone, email, source, result], index) => ({
      row: index + 2,
      values: { first_name: firstName, last_name: lastName, phone, email, source },
      ...resultOf(result, 'A phone or an email is needed', 2),
    })),
    total_rows: 6,
    counts: { new: 3, update: 1, skip: 1, error: 1 },
    errors: [{ row: 6, message: 'A phone or an email is needed' }],
  },
  customers: {
    columns: [
      { source: 'First Name', sample: 'Jordan', field: 'first_name' },
      { source: 'Last Name', sample: 'Lee', field: 'last_name' },
      { source: 'Phone', sample: '+1 416 555 0123', field: 'phone' },
      { source: 'Email', sample: 'jordan.lee@example.com', field: 'email' },
    ],
    rows: [
      ['Jordan', 'Lee', '+1 416 555 0123', 'jordan.lee@example.com', 'new'],
      ['Aisha', 'Khan', '+1 416 555 0101', 'aisha.khan@example.com', 'update'],
    ].map(([firstName, lastName, phone, email, result], index) => ({
      row: index + 2,
      values: { first_name: firstName, last_name: lastName, phone, email },
      ...resultOf(result, '', 2),
    })),
    total_rows: 2,
    counts: { new: 1, update: 1, skip: 0, error: 0 },
    errors: [],
  },
};

export const importPreviewOf = (type: ImportType, fileName: string): ImportPreview => {
  const preview: ImportPreview = {
    file_id: `file_${crypto.randomUUID().slice(0, 8)}`,
    file_name: fileName,
    type,
    ...SAMPLES[type],
  };
  PREVIEWS.set(preview.file_id, preview);
  return preview;
};

/** The new vehicles of the sheet: copies of vehicles in stock with their own stock numbers. */
export const importedVehicles = (count: number): Vehicle[] =>
  INVENTORY.slice(0, count)
    .concat(INVENTORY)
    .slice(0, count)
    .map((base, index) => {
      const stockNumber = `I${String(3101 + index)}`;
      return {
        ...base,
        id: `veh_imp_${crypto.randomUUID().slice(0, 8)}`,
        stock_number: stockNumber,
        vin: `${base.vin.slice(0, 12)}${stockNumber}`.slice(0, 17),
      };
    });
