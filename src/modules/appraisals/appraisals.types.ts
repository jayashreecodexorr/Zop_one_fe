import type { NoteItem, StoredFile } from '@/shared/types/common.types';

/** Codes of the client's field dictionary (page 19); null is None. */
export type AppraisalStatus =
  | 'new_request'
  | 'contacted'
  | 'appraised'
  | 'offer_given'
  | 'negotiating'
  | 'accepted'
  | 'lost_price_low'
  | 'lost_sold_elsewhere'
  | 'no_response';

/** Trade goes into the purchase quote; Only Sell stays outside it. */
export type AppraisalType = 'trade' | 'only_sell';
export type Transmission =
  'automatic' | 'manual' | 'cvt' | 'dual_clutch' | 'single_speed' | 'other' | 'unknown';
export type Drivetrain = 'fwd' | 'rwd' | 'awd' | '4wd' | 'other' | 'unknown';
export type FuelType =
  'gasoline' | 'diesel' | 'hybrid' | 'plug_in_hybrid' | 'electric' | 'other' | 'unknown';
export type Condition = 'excellent' | 'good' | 'fair' | 'poor' | 'uninspected';
export type AccidentHistory = 'unknown' | 'none_reported' | 'reported' | 'multiple_reported';
export type OwnershipStatus = 'owned_outright' | 'financed' | 'leased' | 'other' | 'unknown';
export type LienVerification = 'pending' | 'verified' | 'disputed' | 'no_lien';
/** Which side of the vehicle a photo shows. */
export type PhotoView =
  'front' | 'driver_side' | 'passenger_side' | 'back' | 'dash' | 'interior' | 'damage';
export type OfferStage = 'initial' | 'revised' | 'final';
export type OfferResponse = 'pending' | 'countered' | 'accepted' | 'declined' | 'no_response';

/** One ownership or lien row; one owned-outright row confirms a clear title. */
export interface AppraisalLien {
  id: string;
  /** The name on the ownership document. */
  registered_owner: string | null;
  /** What the customer says is still owed; the payoff is the lender's own amount. */
  loan_balance: number | null;
  /** The lender's statement, one of `documents`; needed to verify the lien. */
  payoff_statement_id: string | null;
  /** An expired payoff no longer counts. */
  is_payoff_expired: boolean;
  ownership_status: OwnershipStatus;
  /** Required for financed or leased. */
  lender_name: string | null;
  payoff_amount: number | null;
  payoff_valid_until: string | null;
  verification_status: LienVerification;
}

interface AppraisalPhoto {
  id: string;
  view_code: PhotoView;
  position: number;
  url: string | null;
}

export interface AppraisalDocument extends StoredFile {
  /** vehicle_ownership, carfax_report, inspection_report, lien_payoff_statement or other. */
  category: string;
}

/** One amount presented to the customer; earlier amounts are kept. */
interface AppraisalOffer {
  id: string;
  stage: OfferStage;
  amount: number;
  expires_on: string | null;
  /** One accepted offer per appraisal. */
  response: OfferResponse;
  comments: string | null;
  offered_by: string;
  offered_at: string;
}

/** The fields Edit appraisal changes; all of them are optional in PATCH. */
export interface AppraisalFields {
  /** A code of the dealership's list of lead sources. */
  source_id: string | null;
  type_code: AppraisalType | null;
  appraisal_date: string | null;
  vin: string | null;
  year: number | null;
  make: string | null;
  model: string | null;
  trim: string | null;
  odometer_km: number | null;
  transmission: Transmission | null;
  drivetrain: Drivetrain | null;
  seats: number | null;
  fuel_type: FuelType | null;
  exterior_colour: string | null;
  interior_colour: string | null;
  key_count: number | null;
  /** Codes of the dealership's list of vehicle features. */
  feature_ids: string[];
  mechanical_condition: Condition | null;
  interior_condition: Condition | null;
  exterior_condition: Condition | null;
  /** A condition code, or free text of up to 10,000 characters. */
  tire_condition: string | null;
  brake_condition: string | null;
  warning_lights: string | null;
  /** Painted or repaired panels. */
  painted_repaired: string | null;
  accident_history: AccidentHistory | null;
  /** The work the reconditioning estimate pays for. */
  recon_items: string | null;
  /** Link to the CARFAX report, https only. */
  carfax_report: string | null;
  recon_estimate: number | null;
  expected_price: number | null;
  market_low: number | null;
  market_high: number | null;
  wholesale_value: number | null;
  retail_potential: number | null;
  /** What the dealership allows to pay; the offers to the customer are apart from it. */
  approved_value: number | null;
  /** Null is not chosen; a new appraisal starts with the user who makes it. */
  appraiser_id: string | null;
}

/** GET /leads/:id/appraisals: one per customer vehicle; a lead can have several. */
export interface Appraisal extends AppraisalFields {
  id: string;
  /** Short reference, for example AP-1042. */
  reference: string;
  lead_id: string;
  customer_id: string;
  status_code: AppraisalStatus | null;
  appraiser_name: string | null;
  /** The first photo is the main one. */
  photos: string[];
  /** The same photos with their side. */
  photo_items: AppraisalPhoto[];
  liens: AppraisalLien[];
  /** Link to the inspection report; null when none. */
  inspection_url: string | null;
  /** The accepted offer's amount; null while none is accepted. */
  accepted_value: number | null;
  /** Sum of the verified payoffs; 0 with no lien; null while any is unresolved. */
  total_payoff: number | null;
  /** Accepted value less total payoff; may be negative. */
  net_equity: number | null;
  /** Oldest first. */
  offers: AppraisalOffer[];
  documents: AppraisalDocument[];
  /** Newest first. */
  notes: NoteItem[];
}

/** Body of POST /leads/:id/appraisals: a new appraisal starts at New Request. */
export type CreateAppraisalDto = Partial<AppraisalFields>;

/** Body of PATCH /appraisals/:id; accepted needs an accepted offer (400). */
export interface UpdateAppraisalDto extends Partial<AppraisalFields> {
  status_code?: AppraisalStatus | null;
  /** The whole list; a row with its id is kept. */
  liens?: LienDto[];
}

export interface LienDto extends Omit<AppraisalLien, 'id' | 'is_payoff_expired'> {
  id?: string;
}

/** Body of POST /appraisals/:id/offers; accepting one sets the appraisal to accepted. */
export interface OfferDto {
  stage: OfferStage;
  amount: number;
  expires_on: string | null;
  response: OfferResponse;
}

export interface CreateAppraisalArgs {
  lead_id: string;
  body: CreateAppraisalDto;
}

interface AppraisalArgs {
  id: string;
}

export interface UpdateAppraisalArgs extends AppraisalArgs {
  body: UpdateAppraisalDto;
}

export interface OfferArgs extends AppraisalArgs {
  body: OfferDto;
}

export interface AppraisalFileArgs extends AppraisalArgs {
  file: File;
}

export interface AppraisalPhotoArgs extends AppraisalFileArgs {
  view_code: PhotoView;
}

export interface AppraisalUploadArgs extends AppraisalFileArgs {
  /** Missing is another document. */
  category?: string;
  /** The file of the same type that this one replaces. */
  previous_file_id?: string;
}

export interface AppraisalDocumentArgs extends AppraisalArgs {
  document_id: string;
}

export interface AppraisalNoteArgs extends AppraisalArgs {
  body: string;
}

/** Body of POST /appraisals/:id/notes. */
export interface AppraisalNoteDto {
  body: string;
}
