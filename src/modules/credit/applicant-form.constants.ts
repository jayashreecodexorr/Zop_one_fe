import type { SelectOption } from '@/shared/types/common.types';
import { EMPLOYMENT_TYPES } from './credit.constants';
import type { EmploymentPeriod, EmploymentType, HomeType } from './credit.types';

const EMPLOYMENT_CODES: readonly EmploymentType[] = [
  'full_time',
  'part_time',
  'contract',
  'seasonal',
  'self_employed',
  'retired',
  'unemployed',
  'other',
];

export const EMPLOYMENT_OPTIONS: readonly SelectOption<EmploymentType>[] = EMPLOYMENT_CODES.map(
  (value) => ({ value, label: EMPLOYMENT_TYPES[value] }),
);

/** People of these types may have no employer, so its name is not needed. */
export const NO_EMPLOYER: readonly EmploymentType[] = [
  'self_employed',
  'retired',
  'unemployed',
  'other',
];

export const HOME_OPTIONS: readonly SelectOption<HomeType>[] = [
  { value: 'current_home', label: 'Current' },
  { value: 'previous_home', label: 'Previous' },
];

export const PERIOD_OPTIONS: readonly SelectOption<EmploymentPeriod>[] = [
  { value: 'current', label: 'Current' },
  { value: 'previous', label: 'Previous' },
];

/** The provinces and territories the backend knows. */
export const PROVINCE_OPTIONS: readonly SelectOption<string>[] = [
  { value: 'AB', label: 'Alberta' },
  { value: 'BC', label: 'British Columbia' },
  { value: 'MB', label: 'Manitoba' },
  { value: 'NB', label: 'New Brunswick' },
  { value: 'NL', label: 'Newfoundland and Labrador' },
  { value: 'NS', label: 'Nova Scotia' },
  { value: 'NT', label: 'Northwest Territories' },
  { value: 'NU', label: 'Nunavut' },
  { value: 'ON', label: 'Ontario' },
  { value: 'PE', label: 'Prince Edward Island' },
  { value: 'QC', label: 'Quebec' },
  { value: 'SK', label: 'Saskatchewan' },
  { value: 'YT', label: 'Yukon' },
];

/** The same limits as in the backend. */
export const APPLICANT_LIMITS = { ROWS: 10, LICENCE: 40, POSTAL_CODE: 7, YEARS_LENGTH: 2 } as const;
/** Nine digits with a space or dash after each three. */
export const SIN_LENGTH = 11;

export const CREDIT_ERRORS = {
  BIRTH_DATE: 'The date of birth must be before today.',
  SIN: 'A SIN has 9 digits.',
  POSTAL_CODE: 'Enter a postal code such as L6P 1A2.',
  MONTHS: 'Enter 0 to 11 months.',
  CHECK: 'Check the fields marked in red.',
} as const;

export const ROW_ACTIONS = { EDIT: 'Edit', REMOVE: 'Remove' } as const;

export const APPLICANT_FORM_TEXT = {
  ADD_ADDRESS: 'Add address',
  EDIT_ADDRESS: 'Edit address',
  REMOVE_ADDRESS: 'Remove address',
  ADDRESS_TYPE: 'Current or previous',
  STREET: 'Street address',
  UNIT: 'Unit',
  CITY: 'City',
  PROVINCE: 'Province',
  POSTAL_CODE: 'Postal code',
  ADD_JOB: 'Add employment',
  EDIT_JOB: 'Edit employment',
  REMOVE_JOB: 'Remove employment',
  EMPLOYMENT_TYPE: 'Employment type',
  EMPLOYER: 'Employer name',
  OCCUPATION: 'Occupation',
  EMPLOYER_PHONE: 'Employer phone',
  YEARS: 'Years',
  MONTHS: 'Months',
  LICENCE_PROVINCE: 'Licence province',
  SAVED: 'Saved:',
  KEEP: 'Leave it empty to keep it.',
  ACTIONS: 'Actions for',
  REMOVED_PREFIX: 'This removes',
  REMOVED_SUFFIX: 'from the credit application.',
} as const;
