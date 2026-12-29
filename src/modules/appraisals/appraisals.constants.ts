import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  AccidentHistory,
  AppraisalStatus,
  AppraisalType,
  Condition,
  Drivetrain,
  FuelType,
  LienVerification,
  OfferResponse,
  OfferStage,
  OwnershipStatus,
  Transmission,
} from './appraisals.types';

/** Colours of page 19: grey, yellow, green and red. */
export const APPRAISAL_STATUSES: Readonly<Record<AppraisalStatus, LabelledTone>> = {
  new_request: { label: 'New Request', tone: 'neutral' },
  contacted: { label: 'Contacted', tone: 'warning' },
  appraised: { label: 'Appraised', tone: 'warning' },
  offer_given: { label: 'Offer Given', tone: 'warning' },
  negotiating: { label: 'Negotiating', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
  lost_price_low: { label: 'Lost (Price Low)', tone: 'danger' },
  lost_sold_elsewhere: { label: 'Lost (Sold elsewhere)', tone: 'danger' },
  no_response: { label: 'No Response', tone: 'danger' },
};

const STATUS_CODES: readonly AppraisalStatus[] = [
  'new_request',
  'contacted',
  'appraised',
  'offer_given',
  'negotiating',
  'accepted',
  'lost_price_low',
  'lost_sold_elsewhere',
  'no_response',
];

export const STATUS_OPTIONS: readonly SelectOption<AppraisalStatus>[] = STATUS_CODES.map(
  (value) => ({ value, label: APPRAISAL_STATUSES[value].label }),
);

export const TYPE_OPTIONS: readonly SelectOption<AppraisalType>[] = [
  { value: 'trade', label: 'Trade-in' },
  { value: 'only_sell', label: 'Only Sell' },
];

export const TRANSMISSION_OPTIONS: readonly SelectOption<Transmission>[] = [
  { value: 'automatic', label: 'Automatic' },
  { value: 'manual', label: 'Manual' },
  { value: 'cvt', label: 'CVT' },
  { value: 'dual_clutch', label: 'Dual-clutch' },
  { value: 'single_speed', label: 'Single-speed' },
  { value: 'other', label: 'Other' },
  { value: 'unknown', label: 'Unknown' },
];

export const DRIVETRAIN_OPTIONS: readonly SelectOption<Drivetrain>[] = [
  { value: 'fwd', label: 'FWD' },
  { value: 'rwd', label: 'RWD' },
  { value: 'awd', label: 'AWD' },
  { value: '4wd', label: '4WD' },
  { value: 'other', label: 'Other' },
  { value: 'unknown', label: 'Unknown' },
];

export const FUEL_OPTIONS: readonly SelectOption<FuelType>[] = [
  { value: 'gasoline', label: 'Gasoline' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'plug_in_hybrid', label: 'Plug-in hybrid' },
  { value: 'electric', label: 'Electric' },
  { value: 'other', label: 'Other' },
  { value: 'unknown', label: 'Unknown' },
];

export const CONDITION_OPTIONS: readonly SelectOption<Condition>[] = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'poor', label: 'Poor' },
  { value: 'uninspected', label: 'Uninspected' },
];

export const ACCIDENT_OPTIONS: readonly SelectOption<AccidentHistory>[] = [
  { value: 'unknown', label: 'Unknown' },
  { value: 'none_reported', label: 'None reported' },
  { value: 'reported', label: 'Accident reported' },
  { value: 'multiple_reported', label: 'Multiple accidents reported' },
];

export const OWNERSHIP: Readonly<Record<OwnershipStatus, string>> = {
  owned_outright: 'Owned outright',
  financed: 'Financed',
  leased: 'Leased',
  other: 'Other',
  unknown: 'Unknown',
};

export const LIEN_VERIFICATIONS: Readonly<Record<LienVerification, LabelledTone>> = {
  pending: { label: 'Lien pending', tone: 'warning' },
  verified: { label: 'Lien verified', tone: 'success' },
  disputed: { label: 'Lien disputed', tone: 'danger' },
  no_lien: { label: 'No lien', tone: 'success' },
};

export const OFFER_STAGES: Readonly<Record<OfferStage, string>> = {
  initial: 'Initial offer',
  revised: 'Revised offer',
  final: 'Final offer',
};

export const OFFER_STAGE_OPTIONS: readonly SelectOption<OfferStage>[] = [
  { value: 'initial', label: OFFER_STAGES.initial },
  { value: 'revised', label: OFFER_STAGES.revised },
  { value: 'final', label: OFFER_STAGES.final },
];

export const OFFER_RESPONSES: Readonly<Record<OfferResponse, LabelledTone>> = {
  pending: { label: 'Pending', tone: 'neutral' },
  countered: { label: 'Countered', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
  declined: { label: 'Declined', tone: 'danger' },
  no_response: { label: 'No response', tone: 'neutral' },
};

export const OFFER_RESPONSE_OPTIONS: readonly SelectOption<OfferResponse>[] = [
  { value: 'pending', label: OFFER_RESPONSES.pending.label },
  { value: 'countered', label: OFFER_RESPONSES.countered.label },
  { value: 'accepted', label: OFFER_RESPONSES.accepted.label },
  { value: 'declined', label: OFFER_RESPONSES.declined.label },
  { value: 'no_response', label: OFFER_RESPONSES.no_response.label },
];

export const APPRAISAL_TEXT = {
  TITLE: 'Appraisal',
  PICKER: 'Choose appraisal',
  NEW: 'New appraisal',
  CREATED: 'Appraisal created',
  EDIT: 'Edit appraisal',
  PRINT: 'Print',
  SAVE: 'Save',
  SAVED: 'Appraisal saved',
  EMPTY: 'No appraisal yet',
  EMPTY_HINT: 'Appraise the customer’s vehicle for a trade-in or a sale.',
  VIN: 'VIN',
  COPY_VIN: 'Copy VIN',
  COPIED: 'VIN copied',
  ODOMETER: 'Odometer',
  TRANSMISSION: 'Transmission',
  DRIVETRAIN: 'Drivetrain',
  EXTERIOR: 'Exterior',
  INTERIOR: 'Interior',
  FUEL: 'Fuel',
  KEYS: 'Keys',
  ADD_PHOTOS: 'Add photos',
  PHOTO_ADDED: 'Photo added',
  PHOTO_OF: 'Photo of the vehicle',
  OWNERSHIP_TITLE: 'Ownership & lien',
  OWNERSHIP: 'Ownership',
  LENDER: 'Lender',
  PAYOFF: 'Payoff',
  VALID_UNTIL: 'Valid until',
  CONDITION_TITLE: 'Vehicle condition',
  MECHANICAL: 'Mechanical',
  TIRES: 'Tires',
  ACCIDENTS: 'Accident history',
  RECON: 'Est. recon',
  VIEW_INSPECTION: 'View inspection',
  VIEW_CARFAX: 'View CARFAX',
  VALUATION_TITLE: 'Valuation & offer',
  EXPECTS: 'Customer expects',
  ACCEPTED_OFFER: 'Accepted offer',
  NET_EQUITY: 'Net equity',
  MARKET_RANGE: 'Market range',
  WHOLESALE: 'Wholesale value',
  RETAIL: 'Retail potential',
  STATUS_TITLE: 'Appraisal status',
  STATUS: 'Status of the appraisal',
  TYPE: 'Type',
  APPRAISED_BY: 'Appraised by',
  APPRAISAL_DATE: 'Appraisal date',
  OFFER_EXPIRY: 'Offer expiry',
  OFFERS_TITLE: 'Offer history',
  ADD_OFFER: 'Add offer',
  NO_VEHICLE: 'Vehicle details not added yet',
  OFFER_SAVED: 'Offer saved',
  NO_OFFERS: 'No offers yet.',
  STAGE: 'Stage',
  AMOUNT: 'Amount ($)',
  EXPIRES: 'Offer expiry',
  RESPONSE: 'Customer response',
  DOCUMENTS: 'Documents',
  UPLOAD: 'Upload',
  UPLOADED: 'Document uploaded',
  DELETED: 'Document removed',
  NO_DOCUMENTS: 'No documents yet.',
  NOTES: 'Appraisal notes',
  ADD_NOTE: 'Add note',
  NOTE_SAVED: 'Note added',
  NO_NOTES: 'No notes yet.',
  YEAR: 'Year',
  MAKE: 'Make',
  MODEL: 'Model',
  TRIM: 'Trim',
  KM: 'Odometer (km)',
  EXPECTED: 'Customer expects ($)',
  MARKET_LOW: 'Market low ($)',
  MARKET_HIGH: 'Market high ($)',
  RECON_AMOUNT: 'Est. recon ($)',
  WHOLESALE_AMOUNT: 'Wholesale value ($)',
  RETAIL_AMOUNT: 'Retail potential ($)',
} as const;
