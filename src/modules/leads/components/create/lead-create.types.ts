import type { InputHTMLAttributes, ReactNode } from 'react';
import type { Vehicle } from '@/modules/inventory';
import type { SelectOption } from '@/shared/types/common.types';
import type { Pipeline } from '@/modules/pipelines';
import type { SearchSelectProps } from '@/shared/components/ui/dropdown.types';
import type { FormField } from '@/shared/types/form.types';
import type { TableColumn } from '@/shared/types/table-column.types';
import type { PaymentFrequency, ProfileAmountField, Timeframe } from '../../lead-profile.types';
import type {
  LeadDetail,
  LeadSource,
  LeadStatus,
  LeadType,
  PreferredChannel,
  PurchaseType,
  YesNo,
} from '../../leads.types';

/** A checkbox, kept as text like every value of the form. */
type Ticked = 'yes' | '';

/** Text fields of the Create Lead form; the vehicles, BDC agents and customer are kept apart. */
export interface CreateLeadValues extends Record<ProfileAmountField['key'], string> {
  first_name: string;
  last_name: string;
  phone: string;
  mobile: string;
  email: string;
  preferred_channel: PreferredChannel | '';
  language_code: string;
  email_opt_out: Ticked;
  sms_opt_out: Ticked;
  status_code: LeadStatus;
  /** Empty uses the location chosen in the sidebar. */
  location_id: string;
  /** Empty uses the pipeline of the purchase type. */
  pipeline_id: string;
  /** Empty uses the first stage of the pipeline. */
  stage_id: string;
  owner_id: string;
  finance_advisor_id: string;
  source_id: LeadSource;
  subsource_id: string;
  campaign_id: string;
  lead_type: LeadType | '';
  purchase_type: PurchaseType;
  timeframe: Timeframe | '';
  payment_frequency: PaymentFrequency | '';
  max_biweekly_budget: string;
  cosigner_available: YesNo | '';
  store_visit_date: string;
  /** The vehicle of the customer is asked only for yes. */
  has_trade: YesNo | '';
  tradeVehicle: string;
  tradeValue: string;
  tradePayoff: string;
  note: string;
}

/** The part of the form that is saved on the customer. */
export type CustomerValues = Pick<
  CreateLeadValues,
  | 'first_name'
  | 'last_name'
  | 'phone'
  | 'mobile'
  | 'email'
  | 'preferred_channel'
  | 'language_code'
  | 'email_opt_out'
  | 'sms_opt_out'
>;

/** The customer of a closed lead that a new lead starts from. */
export interface LinkedCustomer {
  id: string;
  name: string;
  values: CustomerValues;
}

export interface LeadFormProps {
  /** Edits this lead; without it a new lead is created. */
  lead?: LeadDetail;
  /** A new lead for this known customer, linked and filled in. */
  customer?: LinkedCustomer;
  /** Values a new form starts with, for example the location and pipeline of "Save and new". */
  defaults?: Partial<CreateLeadValues>;
  /** Opens an empty form after a new lead is saved, keeping these values. */
  onAddAnother?: (keep: Partial<CreateLeadValues>) => void;
}

export interface EditLeadPageProps {
  id: string;
}

/** A section of the form that reads and changes the values. */
export interface LeadValuesProps {
  values: CreateLeadValues;
  field: (name: keyof CreateLeadValues) => FormField;
  onChange: (patch: Partial<CreateLeadValues>) => void;
}

export interface CustomerSectionProps extends LeadValuesProps {
  /** The customer of the closed lead it starts from; null lets the backend find or create one. */
  customer: LinkedCustomer | null;
  onUnlink: () => void;
  isNew: boolean;
  /** A demo lead, whose customer cannot be changed. */
  isLocked: boolean;
}

export interface LeadPeopleRowsProps extends LeadValuesProps {
  bdcIds: readonly string[];
  onBdcChange: (ids: string[]) => void;
  /** The saved lead; missing for a new one. */
  lead: LeadDetail | undefined;
}

export interface LeadDetailsSectionProps extends LeadPeopleRowsProps {
  pipelines: readonly Pipeline[];
  /** The chosen one. */
  pipeline: Pipeline | undefined;
}

export interface PossibleMatchProps {
  phone: string;
  email: string;
}

export interface VehiclePickerProps {
  vehicles: Vehicle[];
  primaryId: string | undefined;
  onAdd: (vehicle: Vehicle) => void;
  onRemove: (vehicleId: string) => void;
}

export interface CustomFieldsSectionProps {
  /** The columns the dealership added to the leads table. */
  columns: readonly TableColumn[];
  values: Readonly<Record<string, string>>;
  onChange: (key: string, value: string) => void;
}

export interface NotesSectionProps {
  value: string;
  onChange: (note: string) => void;
}

export interface FormSectionProps {
  title: string;
  /** On the right of the title. */
  meta?: ReactNode;
  /** One column, for a section that stands next to another. */
  isHalf?: boolean;
  children: ReactNode;
}

export interface FormFieldProps {
  label: string;
  children: ReactNode;
}

export interface FormRowProps extends FormFieldProps {
  error?: string | undefined;
  /** A red asterisk after the label. */
  isRequired?: boolean | undefined;
  /** Takes both columns. */
  isWide?: boolean;
}

export interface FormSearchProps extends Omit<SearchSelectProps, 'className'> {
  isRequired?: boolean;
}

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  isRequired?: boolean;
  error?: string | undefined;
  /** Grey text inside the box, before the value, for example the country code. */
  prefix?: string;
}

export interface FormSelectProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T | '';
  onChange: (value: T | '') => void;
  isRequired?: boolean;
  /** First row of the list; picking it empties the field. */
  placeholder?: string;
  error?: string | undefined;
}

export interface SegmentedProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T | '';
  onChange: (value: T | '') => void;
}

export interface FormTopBarProps {
  formId: string;
  /** Where the arrow and Cancel go. */
  back: { label: string; href: string };
  title: string;
  isSaving: boolean;
  /** A new lead also offers "Save and new". */
  isEditing: boolean;
  /** Value of the "Save and new" button, read on submit. */
  anotherValue: string;
}
