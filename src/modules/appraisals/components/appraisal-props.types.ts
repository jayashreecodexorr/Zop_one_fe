import type { Appraisal, AppraisalType, OfferResponse, OfferStage } from '../appraisals.types';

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

export interface OfferDialogProps extends AppraisalSectionProps {
  /** The answer to start with. */
  response: OfferResponse;
  onClose: () => void;
}

/** The text fields of the appraisal form; numbers are typed as text. */
export interface AppraisalForm {
  type_code: AppraisalType | '';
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
  recon_estimate: string;
  expected_price: string;
  market_low: string;
  market_high: string;
  wholesale_value: string;
  retail_potential: string;
}

export interface OfferForm {
  stage: OfferStage;
  amount: string;
  expires_on: string;
  response: OfferResponse;
}

type AppraisalTextKey = Exclude<keyof AppraisalForm, 'type_code'>;

/** One text field of the form: key, label and kind of input. */
export type AppraisalFieldSpec = readonly [AppraisalTextKey, string, 'numeric' | 'text' | 'date'];
