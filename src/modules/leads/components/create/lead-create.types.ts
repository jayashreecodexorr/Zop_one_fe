import type { InputHTMLAttributes, ReactNode } from 'react';
import type { Vehicle } from '@/modules/inventory';
import type { SelectOption } from '@/shared/types/common.types';
import type { FormField } from '@/shared/types/form.types';
import type { PaymentFrequency, ProfileAmountField, Timeframe } from '../../lead-profile.types';
import type { LeadDetail, JourneyStage, LeadSource, LeadType } from '../../leads.types';

/** Text fields of the Create Lead form; the vehicles and the customer are kept apart. */
export interface CreateLeadValues extends Record<ProfileAmountField['key'], string> {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  /** Empty uses the location chosen in the sidebar. */
  location_id: string;
  source: LeadSource;
  campaign: string;
  /** Empty means unassigned. */
  owner_id: string;
  /** Empty means no BDC agent. */
  bdc_agent_id: string;
  journey_stage: JourneyStage;
  type: LeadType;
  timeframe: Timeframe | '';
  /** Kept as saved; new leads give the payment goal per month. */
  payment_frequency: PaymentFrequency;
  tradeVehicle: string;
  tradeValue: string;
  tradePayoff: string;
  note: string;
}

/** The customer of a closed lead that a new lead starts from. */
export interface LinkedCustomer {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface LeadFormProps {
  /** Edits this lead; without it a new lead is created. */
  lead?: LeadDetail;
  /** A new lead for this known customer, linked and filled in. */
  customer?: LinkedCustomer;
  /** Values a new form starts with, for example the location and source of "Save and new". */
  defaults?: Partial<CreateLeadValues>;
  /** Opens an empty form after a new lead is saved, keeping these values. */
  onAddAnother?: (keep: Partial<CreateLeadValues>) => void;
}

export interface EditLeadPageProps {
  id: string;
}

/** A section of the form that reads and changes the values. */
interface LeadValuesProps {
  values: CreateLeadValues;
  field: (name: keyof CreateLeadValues) => FormField;
  onChange: (patch: Partial<CreateLeadValues>) => void;
}

export interface CustomerSectionProps extends Pick<LeadValuesProps, 'field'> {
  /** The customer of the closed lead it starts from; null lets the backend find or create one. */
  customer: LinkedCustomer | null;
  onUnlink: () => void;
  /** The customer of a saved lead is changed on its profile, not here. */
  isLocked: boolean;
}

/** One location per dealership: a new lead goes to the location of the account. */
export type LeadDetailsSectionProps = LeadValuesProps;

export interface BudgetTradeInSectionProps extends LeadValuesProps {
  hasTradeIn: boolean;
  onToggle: (hasTradeIn: boolean) => void;
}

export interface VehicleInterestSectionProps {
  vehicles: Vehicle[];
  primaryId: string | undefined;
  onAdd: (vehicle: Vehicle) => void;
  onRemove: (vehicleId: string) => void;
  onMakePrimary: (vehicleId: string) => void;
}

export interface NotesSectionProps {
  value: string;
  onChange: (note: string) => void;
}

export interface SectionCardProps {
  number: number;
  title: string;
  /** Small grey text or a control on the right of the title. */
  meta?: ReactNode;
  className?: string;
  children: ReactNode;
}

export interface FormFieldProps {
  label: string;
  isRequired?: boolean;
  error?: string | undefined;
  className?: string;
  children: ReactNode;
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
  /** Shown inside the box, before the value, for example an avatar. */
  icon?: ReactNode;
}

export interface ChipGroupProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export interface FormStickyBarProps {
  formId: string;
  cancelHref: string;
  isSaving: boolean;
  /** Edit lead saves changes; a new lead also offers "Save and new". */
  isEditing: boolean;
  /** Value of the "Save and new" button, read on submit. */
  anotherValue: string;
}
