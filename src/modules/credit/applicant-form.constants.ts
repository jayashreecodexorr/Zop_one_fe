import type { SelectOption } from '@/shared/types/common.types';
import type { EmploymentType, HomeType } from './credit.types';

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

/** The same limits as in the backend. */
export const APPLICANT_LIMITS = {
  ROWS: 10,
  LICENCE: 40,
  POSTAL_CODE: 7,
  YEARS_LENGTH: 2,
  SCORE_LENGTH: 3,
} as const;
/** Nine digits with a space or dash after each three. */
export const SIN_LENGTH = 11;

export const CREDIT_ERRORS = {
  BIRTH_DATE: 'The date of birth must be before today.',
  SIN: 'A SIN has 9 digits.',
  POSTAL_CODE: 'Enter a postal code such as L6P 1A2.',
  MONTHS: 'Enter 0 to 11 months.',
  SCORE: 'A score is between 300 and 900.',
  FUTURE_DATE: 'The date cannot be in the future.',
  EVIDENCE: 'Add the signed consent or its digital record.',
  CHECK: 'Check the fields marked in red.',
} as const;

export const SCORE_RANGE = { MIN: 300, MAX: 900 } as const;

export const ROW_ACTIONS = { EDIT: 'Edit', REMOVE: 'Remove' } as const;

export const APPLICANT_FORM_TEXT = {
  ADD_ADDRESS: 'Add address',
  EDIT_ADDRESS: 'Edit address',
  REMOVE_ADDRESS: 'Remove address',
  ADDRESS_TYPE: 'Current or previous',
  STREET: 'Street address',
  UNIT: 'Unit',
  CITY: 'City',
  COUNTRY: 'Country',
  PROVINCE: 'Province',
  REGION: 'State or region',
  POSTAL_CODE: 'Postal code',
  EMPLOYER_ADDRESS: 'Employer address',
  LANDLORD: 'Landlord name',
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
