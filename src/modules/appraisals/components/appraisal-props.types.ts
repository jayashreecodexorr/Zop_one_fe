import type {
  Appraisal,
  AppraisalLien,
  AppraisalType,
  Drivetrain,
  FuelType,
  LienVerification,
  OfferResponse,
  OfferStage,
  OwnershipStatus,
  Transmission,
} from '../appraisals.types';

export interface AppraisalsTabProps {
  leadId: string;
}

export interface AppraisalSectionProps {
  appraisal: Appraisal;
}

export interface AppraisalDialogProps {
  leadId: string;
  /** Missing creates a new appraisal. */
  appraisal?: Appraisal;
  onClose: (created?: Appraisal) => void;
}

export interface UploadDialogProps extends AppraisalSectionProps {
  onClose: () => void;
}

export interface OfferDialogProps extends AppraisalSectionProps {
  /** The answer to start with. */
  response: OfferResponse;
  onClose: () => void;
}

/** The text fields of the appraisal form; numbers are typed as text. */
export interface AppraisalForm {
  type_code: AppraisalType | '';
  source_id: string;
  feature_ids: string[];
  carfax_report: string;
  appraisal_date: string;
  vin: string;
  year: string;
  make: string;
  model: string;
  trim: string;
  odometer_km: string;
  exterior_colour: string;
  interior_colour: string;
  key_count: string;
  seats: string;
  transmission: Transmission | '';
  drivetrain: Drivetrain | '';
  fuel_type: FuelType | '';
  recon_estimate: string;
  expected_price: string;
  market_low: string;
  market_high: string;
  wholesale_value: string;
  retail_potential: string;
  approved_value: string;
  appraiser_id: string;
}

export interface OfferForm {
  stage: OfferStage;
  amount: string;
  expires_on: string;
  response: OfferResponse;
}

export interface AppraisalEditProps extends AppraisalSectionProps {
  onClose: () => void;
}

export type AppraisalEditor = 'liens' | 'condition';

export type ConditionForm = Pick<
  Appraisal,
  | 'mechanical_condition'
  | 'interior_condition'
  | 'exterior_condition'
  | 'accident_history'
  | 'tire_condition'
  | 'brake_condition'
  | 'warning_lights'
  | 'painted_repaired'
  | 'recon_items'
> & { recon_estimate: string };

/** One ownership or lien row; amounts are typed as text. */
export interface LienForm extends Pick<AppraisalLien, 'payoff_statement_id'> {
  /** Missing for a row that is not saved yet. */
  id?: string;
  ownership_status: OwnershipStatus;
  registered_owner: string;
  lender_name: string;
  loan_balance: string;
  payoff_amount: string;
  payoff_valid_until: string;
  verification_status: LienVerification;
}

export interface LienFieldsProps {
  appraisal: Appraisal;
  lien: LienForm;
  onChange: (patch: Partial<LienForm>) => void;
}

type AppraisalTextKey = Exclude<
  keyof AppraisalForm,
  | 'type_code'
  | 'source_id'
  | 'appraiser_id'
  | 'feature_ids'
  | 'transmission'
  | 'drivetrain'
  | 'fuel_type'
>;

/** One text field of the form: key, label and kind of input. */
export type AppraisalFieldSpec = readonly [
  AppraisalTextKey,
  string,
  'numeric' | 'decimal' | 'text' | 'date' | 'url',
];
