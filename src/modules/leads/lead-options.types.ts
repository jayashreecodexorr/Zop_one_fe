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
  PhotoView,
  Transmission,
} from '@/modules/appraisals';
import type {
  ApplicantRole,
  CreditCondition,
  CreditStatus,
  EmploymentPeriod,
  EmploymentType,
  HousingStatus,
  MaritalStatus,
  ReceiptKind,
  ReceiptStatus,
  Relationship,
  ConsentStatus,
  CreditFileCategory,
  IncomeVerification,
  PayFrequency,
  PaystubsAvailable,
  ResidencyStatus,
} from '@/modules/credit';
import type { VehicleStatus } from '@/modules/inventory';
import type { ProductCategory, TaxCode, TermsSource } from '@/modules/quote';
import type { TaskType } from '@/modules/tasks';
import type {
  InstallmentFrequency,
  InterestLevel,
  InterestStatus,
} from '@/modules/vehicle-interest';
import type { UserSummary } from '@/shared/types/user.types';
import type { AppointmentType } from './lead-appointment.types';
import type { PreferredChannel, YesNo } from './lead-contact.types';
import type { PaymentFrequency, RequestedStatus, Timeframe } from './lead-profile.types';
import type { JourneyStage, LeadDetail, LeadType, PurchaseType } from './leads.types';

/** Lists of the dealership that its users add to; the codes are its own. */
export type AddableKind =
  | 'lead_source'
  | 'lead_subsource'
  | 'campaign'
  | 'vehicle_feature'
  | 'inquiry_type'
  | 'lost_reason'
  | 'junk_reason'
  | 'document_type'
  | 'vehicle_make'
  | 'vehicle_model'
  | 'product';

/** The codes of each list. The lists below the first are the same for every dealership. */
interface OptionCodes extends Record<AddableKind, string> {
  lead_type: LeadType;
  purchase_type: PurchaseType;
  timeframe: Timeframe;
  journey_stage: JourneyStage;
  payment_frequency: PaymentFrequency;
  vehicle_status: InterestStatus;
  interest_level: InterestLevel;
  credit_status: CreditStatus;
  credit_condition: CreditCondition;
  co_applicant_role: Exclude<ApplicantRole, 'primary'>;
  relationship: Relationship;
  marital_status: MaritalStatus;
  housing_status: HousingStatus;
  employment_type: EmploymentType;
  employment_period: EmploymentPeriod;
  province: string;
  country: string;
  residency_status: ResidencyStatus;
  pay_frequency: PayFrequency;
  income_verification: IncomeVerification;
  paystubs_available: PaystubsAvailable;
  consent_status: ConsentStatus;
  credit_rating: string;
  credit_file_category: CreditFileCategory;
  appraisal_status: AppraisalStatus;
  appraisal_type: AppraisalType;
  transmission: Transmission;
  drivetrain: Drivetrain;
  fuel_type: FuelType;
  vehicle_condition: Condition;
  accident_history: AccidentHistory;
  ownership_status: OwnershipStatus;
  offer_stage: OfferStage;
  offer_response: OfferResponse;
  yes_no: YesNo;
  preferred_channel: PreferredChannel;
  language: string;
  task_type: TaskType;
  appointment_type: AppointmentType;
  requested_item_status: RequestedStatus;
  body_style: string;
  availability: VehicleStatus;
  lien_status: LienVerification;
  photo_view: PhotoView;
  receipt_kind: ReceiptKind;
  receipt_status: ReceiptStatus;
  product_category: ProductCategory;
  tax_code: TaxCode;
  terms_source: TermsSource;
  installment_frequency: InstallmentFrequency;
}

export type LeadOptionKind = keyof OptionCodes;

/** The code of one entry, by the name of its list. */
export type OptionCode<K extends LeadOptionKind> = OptionCodes[K];

export interface LeadOption<T extends string = string> {
  code: T;
  label: string;
  /** Subsource and campaign: their source; model: its make. Null belongs to every one. */
  parent_code?: string | null;
}

/** Response of GET /leads/options: every list the lead screens choose from. */
export type LeadOptions = {
  [K in LeadOptionKind]: LeadOption<OptionCodes[K]>[];
};

/** Body of POST /leads/options: a new entry for one of the dealership's own lists. */
export interface AddLeadOptionDto {
  kind: AddableKind;
  label: string;
  parent_code?: string;
}

/** The saved entry; is_new is false when the list already had this name. */
export interface AddedLeadOption extends LeadOption {
  kind: AddableKind;
  is_new: boolean;
}

export interface PeopleSelectProps {
  label: string;
  /** Ids of the chosen people. */
  value: readonly string[];
  onChange: (ids: string[]) => void;
  /** People of a saved lead, who may not be in the team list any more. */
  saved?: readonly UserSummary[];
  className?: string;
}

/** Who works on a lead; an empty id is nobody. */
export interface LeadPeople {
  owner_id: string;
  bdc_ids: string[];
  finance_advisor_id: string;
}

export interface LeadPeopleFieldsProps {
  value: LeadPeople;
  onChange: (patch: Partial<LeadPeople>) => void;
  /** The saved lead; missing for a new one. */
  lead: LeadDetail | undefined;
}
