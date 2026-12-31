import type { ReactNode } from 'react';
import type {
  ApplicantRole,
  CreditApplicant,
  CreditArgs,
  EmploymentPeriod,
  EmploymentType,
  HomeType,
  HousingStatus,
  MaritalStatus,
  PlaceDto,
  Relationship,
} from '../credit.types';

/** How long, typed as years and months. */
export interface DurationForm {
  years: string;
  months: string;
}

export interface FormRow {
  /** Id of the saved row, or a new one. */
  key: string;
}

export interface AddressForm extends DurationForm, FormRow {
  address_type: HomeType;
  /** Kept as saved; a new address is in Canada. */
  country_code: string;
  street_address: string;
  unit_number: string;
  city: string;
  province: string;
  postal_code: string;
  housing_status: HousingStatus | '';
  landlord_name: string;
  monthly_housing_payment: string;
}

export interface JobForm extends DurationForm, FormRow {
  period: EmploymentPeriod;
  employment_type: EmploymentType | '';
  employer_name: string;
  occupation: string;
  employer_phone: string;
  /** Not on the form; sent back as saved, because a save replaces every job. */
  employer_address: PlaceDto | null;
}

/** The fields of the applicant form; amounts are typed as text. */
export interface ApplicantForm {
  role: Exclude<ApplicantRole, 'primary'>;
  relationship: Relationship | '';
  first_name: string;
  last_name: string;
  date_of_birth: string;
  marital_status: MaritalStatus | '';
  /** Empty keeps the saved number, which the backend only sends masked. */
  licence_number: string;
  licence_province: string;
  licence_expiry: string;
  sin: string;
  gross_monthly_income: string;
  other_monthly_income: string;
  other_income_description: string;
}

/** Messages by field name. */
export type ApplicantErrors = Partial<Record<string, string>>;

export interface ApplicantFieldsProps {
  form: ApplicantForm;
  /** Empty until the first try to save. */
  errors: ApplicantErrors;
  onChange: (patch: Partial<ApplicantForm>) => void;
}

export interface PersonalFieldsProps extends ApplicantFieldsProps {
  applicant: CreditApplicant | undefined;
}

export interface DurationFieldsProps {
  value: DurationForm;
  errors: ApplicantErrors;
  isRequired?: boolean;
  onChange: (patch: Partial<DurationForm>) => void;
}

export interface FormSectionProps {
  title: string;
  children: ReactNode;
}

export interface SelectErrorProps {
  message: string | undefined;
  children: ReactNode;
}

export interface RowSectionProps extends CreditArgs {
  applicant: CreditApplicant;
}

/** What the 3-dot menu or the Add button of a section opens. */
export interface RowDialogState<T> {
  type: 'form' | 'remove';
  row: T;
}

export interface RowDialogProps<T> {
  /** A saved row, or a blank one to add. */
  row: T;
  isNew: boolean;
  isLoading: boolean;
  error: { message?: string } | undefined;
  onSave: (row: T) => void;
  onClose: () => void;
}

export interface RowMenuProps {
  label: string;
  onEdit: () => void;
  onRemove: () => void;
}

export interface RemoveRowDialogProps {
  title: string;
  /** What is removed, for example the street or the employer. */
  name: string;
  isLoading: boolean;
  error: string | undefined;
  onConfirm: () => void;
  onClose: () => void;
}
