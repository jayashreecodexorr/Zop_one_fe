import type { NoteItem, StoredFile } from '@/shared/types/common.types';

export type * from './lender.types';

/** Codes of the client's field dictionary (page 13); Draft is the default. */
export type CreditStatus =
  | 'draft'
  | 'requested'
  | 'received'
  | 'in_review'
  | 'missing_information'
  | 'pre_qualified'
  | 'submitted'
  | 'conditional'
  | 'approved'
  | 'declined'
  | 'withdrawn'
  | 'expired';

/** Worked out by the backend from the required amount and the verified receipts (page 13). */
export type DownPaymentStatus = 'unknown' | 'not_required' | 'pending' | 'partial' | 'complete';

export type ApplicantRole = 'primary' | 'co_applicant' | 'co_signer';
export type Relationship =
  'spouse' | 'partner' | 'parent' | 'child' | 'sibling' | 'friend' | 'other';
export type MaritalStatus =
  'single' | 'married' | 'common_law' | 'separated' | 'divorced' | 'widowed' | 'other';
export type HousingStatus = 'rent' | 'own' | 'mortgage' | 'live_with_family' | 'other';
export type HomeType = 'current_home' | 'previous_home';
export type AddressType = HomeType | 'employer';
export type EmploymentPeriod = 'current' | 'previous';
export type EmploymentType =
  | 'full_time'
  | 'part_time'
  | 'contract'
  | 'seasonal'
  | 'self_employed'
  | 'retired'
  | 'unemployed'
  | 'other';
type PaymentFrequency = 'weekly' | 'bi_weekly' | 'semi_monthly' | 'monthly';
export type PayFrequency = PaymentFrequency | 'annual' | 'irregular';
export type ResidencyStatus =
  'citizen' | 'permanent_resident' | 'work_permit' | 'study_permit' | 'other';
export type ConsentStatus = 'not_requested' | 'requested' | 'granted' | 'declined' | 'revoked';
export type PaystubsAvailable = 'yes' | 'no' | 'unknown';
/** Which field of the dictionary (page 11) a file belongs to. */
export type CreditFileCategory =
  | 'consent_evidence'
  | 'credit_reports'
  | 'income_proof'
  | 'job_letters'
  | 'bank_statements'
  | 'other_files';
export type IncomeVerification = 'unverified' | 'pending' | 'verified' | 'unable_to_verify';
export type CreditCondition =
  'down_payment' | 'proof_of_income' | 'job_letter' | 'statements' | 'co_signer' | 'other';
/** The two fields a user with credit.viewSensitive can show in full. */
export type SensitiveField = 'licence_number' | 'sin';

/** One home of the applicant, or the address of an employer. */
export interface ApplicantAddress {
  id: string;
  address_type: AddressType;
  /** Two letters; missing means Canada. */
  country_code?: string;
  street_address: string;
  unit_number: string | null;
  city: string;
  /** AB … YT for Canada; may be null in other countries. */
  province: string | null;
  /** A1A 1A1 for Canada. */
  postal_code: string | null;
  /** Years and months as total months. */
  duration_months: number;
  /** The housing fields are of homes only. */
  housing_status?: HousingStatus | null;
  landlord_name?: string | null;
  /** 0 is no payment, null is not known. */
  monthly_housing_payment?: number | null;
}

export interface Employment {
  id: string;
  period: EmploymentPeriod;
  /** Null for someone who works for nobody, for example retired. */
  employer_name: string | null;
  occupation: string | null;
  employment_type: EmploymentType;
  duration_months: number | null;
  employer_phone: string | null;
  /** The employer's row in `addresses`. */
  address_id?: string | null;
}

/** An address as it is saved; Canada needs a province and an A1A 1A1 postal code. */
export interface PlaceDto {
  country_code: string;
  street_address: string;
  unit_number: string | null;
  city: string;
  province: string | null;
  postal_code: string | null;
}

export interface HomeDto {
  address_type: HomeType;
  duration_months: number;
  /** Required for the current home. */
  housing_status: HousingStatus | null;
  landlord_name: string | null;
  monthly_housing_payment: number | null;
  place: PlaceDto;
}

export interface JobDto extends Omit<Employment, 'id' | 'address_id'> {
  employer_address: PlaceDto | null;
}

/** The fields of an applicant that Edit application changes. */
interface ApplicantFields {
  first_name: string;
  middle_name: string | null;
  last_name: string;
  /** YYYY-MM-DD, in the past. */
  date_of_birth: string | null;
  marital_status: MaritalStatus | null;
  licence_province: string | null;
  licence_expiry: string | null;
  gross_monthly_income: number | null;
  pay_frequency: PayFrequency | null;
  other_monthly_income: number | null;
  /** Needed when other income is above 0. */
  other_income_description: string | null;
  income_verification: IncomeVerification;
  /** Finance only. */
  income_comments: string | null;
  residency_status: ResidencyStatus | null;
  /** YYYY-MM-DD, of a time-limited permit. */
  permit_expiry: string | null;
  /** Total months. */
  months_in_country: number | null;
  consent_status: ConsentStatus;
  /** When consent was granted, declined or revoked; the earlier ones stay in the activity. */
  consent_at: string | null;
  /** The bureau fields are filled in only while consent is granted. */
  equifax_score: number | null;
  transunion_score: number | null;
  /** A code of the dealership's list. */
  credit_rating: string | null;
  /** YYYY-MM-DD, not in the future; required with a credit report. */
  report_date: string | null;
  /** Finance only, never on the sales timeline. */
  credit_comments: string | null;
  paystubs_available: PaystubsAvailable | null;
}

export interface CreditApplicant extends ApplicantFields {
  id: string;
  role: ApplicantRole;
  /** Null for the primary applicant. */
  relationship: Relationship | null;
  customer_id: string | null;
  /** Masked by the backend, for example "•••• 1234"; null when not given. */
  licence_number: string | null;
  sin: string | null;
  /** Gross plus other income; null while gross is not known. */
  total_monthly_income: number | null;
  /** Full months until the permit ends, at least 0; null while the expiry is not known. */
  permit_remaining_months: number | null;
  /** Current home first. */
  addresses: ApplicantAddress[];
  /** Current job first. */
  employment: Employment[];
}

export interface CreditDocument extends StoredFile {
  category: CreditFileCategory;
  applicant_id: string;
}

/** Finance notes: only finance staff see them; never on the sales timeline. */
type FinanceNote = NoteItem;

/** The lender's answer; all null until there is one. */
interface CreditDecision {
  lender_id: string | null;
  lender_name: string | null;
  decision_date: string | null;
  /** Required on approval. */
  approved_amount: number | null;
  interest_rate_pct: number | null;
  term_months: number | null;
  estimated_payment: number | null;
  payment_frequency: PaymentFrequency | null;
  /** Required when the status is conditional. */
  conditions: CreditCondition[];
  decision_notes: string | null;
  approval_expiry: string | null;
}

/** GET /leads/:id/credit-application: one application per lead, with any co-applicant on it. */
export interface CreditApplication extends CreditDecision {
  id: string;
  lead_id: string;
  status: CreditStatus;
  /** Set when the form is received; kept on later edits. */
  application_date: string | null;
  updated_at: string;
  updated_by: string;
  /** The primary applicant first. */
  applicants: CreditApplicant[];
  /** A Down payment condition needs a positive amount; 0 is waived, null is no decision yet. */
  down_payment_required: number | null;
  /** Verified receipts less refunds. */
  down_payment_received: number;
  down_payment_status: DownPaymentStatus;
  /** Required less received, at least 0; null while required is null. */
  down_payment_outstanding: number | null;
  documents: CreditDocument[];
  /** Newest first. */
  notes: FinanceNote[];
  /** False without credit.viewSensitive: only the status, decision and down payment are sent. */
  can_see_details: boolean;
}

/** Body of PATCH /leads/:id/credit-application: send only what changes. */
export interface UpdateCreditDto extends Partial<Omit<CreditDecision, 'lender_name'>> {
  status?: CreditStatus;
  down_payment_required?: number | null;
}

/** Body of POST .../applicants (a co-applicant or co-signer) and PATCH .../applicants/:applicant_id. */
export interface ApplicantDto extends Partial<ApplicantFields> {
  role?: Exclude<ApplicantRole, 'primary'>;
  relationship?: Relationship;
  /** Sent only when typed: the full number replaces the saved one. */
  licence_number?: string;
  /** Nine digits. */
  sin?: string;
  /** The whole list; it replaces the saved homes. */
  addresses?: HomeDto[];
  /** The whole list; it replaces the saved jobs with their addresses. */
  employment?: JobDto[];
}

export interface CreditArgs {
  lead_id: string;
}

export interface UpdateCreditArgs extends CreditArgs {
  body: UpdateCreditDto;
}

export interface ApplicantArgs extends CreditArgs {
  /** Missing adds a co-applicant. */
  applicant_id?: string;
  body: ApplicantDto;
}

export interface RevealArgs extends CreditArgs {
  applicant_id: string;
  field: SensitiveField;
}

/** Body of POST .../applicants/:applicant_id/reveal; needs credit.viewSensitive. */
export interface RevealDto {
  field: SensitiveField;
}

/** Body of POST .../notes: 1 to 1000 characters. */
export interface FinanceNoteDto {
  body: string;
}

/** Response of POST .../applicants/:applicant_id/reveal; logged by the backend. */
export interface RevealedValue {
  value: string;
}

/** Multipart body of POST .../documents. */
export interface UploadCreditArgs extends CreditArgs {
  applicant_id: string;
  category: CreditFileCategory;
  file: File;
  /** The file of this applicant and type that this one replaces. */
  previous_file_id?: string;
}

export interface DocumentArgs extends CreditArgs {
  document_id: string;
}

export interface FinanceNoteArgs extends CreditArgs {
  body: string;
}
