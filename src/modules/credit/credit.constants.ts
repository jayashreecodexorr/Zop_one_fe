import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  AddressType,
  ApplicantRole,
  CreditCondition,
  CreditStatus,
  DownPaymentStatus,
  EmploymentType,
  HousingStatus,
  MaritalStatus,
  Relationship,
} from './credit.types';

export const CREDIT_STATUSES: Readonly<Record<CreditStatus, LabelledTone>> = {
  draft: { label: 'Draft', tone: 'neutral' },
  requested: { label: 'Requested', tone: 'info' },
  received: { label: 'Received', tone: 'info' },
  in_review: { label: 'In review', tone: 'info' },
  missing_information: { label: 'Missing information', tone: 'warning' },
  pre_qualified: { label: 'Pre-qualified', tone: 'primary' },
  submitted: { label: 'Submitted', tone: 'primary' },
  conditional: { label: 'Conditional', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  declined: { label: 'Declined', tone: 'danger' },
  withdrawn: { label: 'Withdrawn', tone: 'neutral' },
  expired: { label: 'Expired', tone: 'neutral' },
};

const CREDIT_STATUS_CODES: readonly CreditStatus[] = [
  'draft',
  'requested',
  'received',
  'in_review',
  'missing_information',
  'pre_qualified',
  'submitted',
  'conditional',
  'approved',
  'declined',
  'withdrawn',
  'expired',
];

export const CREDIT_STATUS_OPTIONS: readonly SelectOption<CreditStatus>[] = CREDIT_STATUS_CODES.map(
  (value) => ({ value, label: CREDIT_STATUSES[value].label }),
);

export const DOWN_PAYMENT_STATUSES: Readonly<Record<DownPaymentStatus, LabelledTone>> = {
  unknown: { label: 'Unknown', tone: 'neutral' },
  not_required: { label: 'Not required', tone: 'neutral' },
  pending: { label: 'Pending', tone: 'warning' },
  partial: { label: 'Partial', tone: 'warning' },
  complete: { label: 'Complete', tone: 'success' },
};

export const ROLES: Readonly<Record<ApplicantRole, string>> = {
  primary: 'Primary',
  co_applicant: 'Co-applicant',
  co_signer: 'Co-signer',
};

export const ROLE_OPTIONS: readonly SelectOption<Exclude<ApplicantRole, 'primary'>>[] = [
  { value: 'co_applicant', label: ROLES.co_applicant },
  { value: 'co_signer', label: ROLES.co_signer },
];

export const RELATIONSHIP_OPTIONS: readonly SelectOption<Relationship>[] = [
  { value: 'spouse', label: 'Spouse' },
  { value: 'partner', label: 'Partner' },
  { value: 'parent', label: 'Parent' },
  { value: 'child', label: 'Child' },
  { value: 'sibling', label: 'Sibling' },
  { value: 'friend', label: 'Friend' },
  { value: 'other', label: 'Other' },
];

export const MARITAL_OPTIONS: readonly SelectOption<MaritalStatus>[] = [
  { value: 'single', label: 'Single' },
  { value: 'married', label: 'Married' },
  { value: 'common_law', label: 'Common-law' },
  { value: 'separated', label: 'Separated' },
  { value: 'divorced', label: 'Divorced' },
  { value: 'widowed', label: 'Widowed' },
  { value: 'other', label: 'Other' },
];

export const HOUSING_OPTIONS: readonly SelectOption<HousingStatus>[] = [
  { value: 'rent', label: 'Rent' },
  { value: 'own', label: 'Own' },
  { value: 'mortgage', label: 'Mortgage' },
  { value: 'live_with_family', label: 'Live with family' },
  { value: 'other', label: 'Other' },
];

export const ADDRESS_TYPES: Readonly<Record<AddressType, string>> = {
  current_home: 'Current address',
  previous_home: 'Previous address',
  employer: 'Employer address',
};

export const EMPLOYMENT_TYPES: Readonly<Record<EmploymentType, string>> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  seasonal: 'Seasonal',
  self_employed: 'Self-employed',
  retired: 'Retired',
  unemployed: 'Unemployed',
  other: 'Other',
};

export const CONDITION_OPTIONS: readonly SelectOption<CreditCondition>[] = [
  { value: 'down_payment', label: 'Down payment' },
  { value: 'proof_of_income', label: 'Proof of income' },
  { value: 'job_letter', label: 'Job letter' },
  { value: 'statements', label: 'Statements' },
  { value: 'co_signer', label: 'Co-signer' },
  { value: 'other', label: 'Other' },
];

/** Statuses that need the lender and the decision date. */
export const DECIDED: readonly CreditStatus[] = ['conditional', 'approved', 'declined'];

export const SENSITIVE_PERMISSION = 'credit.viewSensitive';

export const CREDIT_TEXT = {
  TITLE: 'Credit application',
  UPDATED: 'Updated',
  BY: 'by',
  EDIT: 'Edit application',
  EMPTY: 'No credit application yet',
  EMPTY_HINT: "One application per lead; the customer's name is filled in from the lead.",
  START: 'Start application',
  STARTED: 'Credit application started',
  APPLICANT: 'Applicant information',
  ADD_CO_APPLICANT: 'Add co-applicant',
  CO_APPLICANT_TITLE: 'Add co-applicant',
  EDIT_APPLICANT: 'Edit applicant',
  ADDRESSES: 'Address history',
  EMPLOYMENT: 'Employment',
  INCOME: 'Monthly income',
  STATUS_CARD: 'Credit application status',
  STATUS_LABEL: 'Status of the application',
  DOWN_PAYMENT: 'Down payment',
  DOCUMENTS: 'Documents',
  UPLOAD: 'Upload',
  UPLOADED: 'Document uploaded',
  NO_DOCUMENTS: 'No documents yet.',
  NOTES: 'Finance notes',
  ADD_NOTE: 'Add note',
  NOTE: 'Note',
  NOTE_SAVED: 'Note added',
  NO_NOTES: 'No finance notes yet.',
  SAVE: 'Save',
  SAVED: 'Credit application saved',
  DECISION_TITLE: 'Lender decision',
  SHOW: 'Show',
  HIDE: 'Hide',
  NO_ADDRESS: 'No address yet.',
  NO_EMPLOYMENT: 'No employment yet.',
  ROLE: 'Role',
  RELATIONSHIP: 'Relationship',
  FIRST_NAME: 'First name',
  LAST_NAME: 'Last name',
  DATE_OF_BIRTH: 'Date of birth',
  LICENCE: "Driver's licence",
  LICENCE_EXPIRY: 'Licence expiry',
  SIN: 'SIN',
  MARITAL: 'Marital status',
  RESIDENCE: 'Residence',
  MONTHLY_HOUSING: 'Monthly housing payment',
  MONTHLY_RENT: 'Monthly rent',
  GROSS_SHORT: 'Gross income',
  OTHER_SHORT: 'Other income',
  SOURCE_SHORT: 'Source',
  TOTAL_INCOME: 'Total income',
  CURRENT_EMPLOYER: 'Current employer',
  PREVIOUS_EMPLOYER: 'Previous employer',
  NONE: 'None',
  DOWNLOAD: 'Download',
  DELETE: 'Delete',
  DELETED: 'Document removed',
  DOCUMENT_MENU: 'Document actions',
  TERM_SHORT: 'Term',
  RATE_SHORT: 'Interest rate',
  GROSS: 'Gross monthly income',
  OTHER: 'Other monthly income',
  SOURCE: 'Source of other income',
  LENDER: 'Lender',
  ADD_LENDER: 'Add lender',
  NEW_LENDER: 'New lender',
  LENDER_ADDED: 'Lender added',
  NO_LENDERS: 'No lender yet. Ask your dealership admin to add one.',
  DECISION_NOTES: 'Decision notes',
  FINANCE_ONLY: 'Only finance staff can see the application',
  FINANCE_ONLY_HINT: 'You can follow its status and the down payment here.',
  DECISION_DATE: 'Decision date',
  APPROVED_AMOUNT: 'Approved amount',
  RATE: 'Interest rate (%)',
  TERM: 'Term (months)',
  CONDITIONS: 'Conditions',
  REQUIRED: 'Required',
  RECEIVED: 'Received',
  OUTSTANDING: 'Outstanding',
  REQUIRED_AMOUNT: 'Down payment required ($)',
  MONTHS: 'months',
  YEAR: 'year',
  YEARS: 'years',
  MONTH: 'month',
} as const;
