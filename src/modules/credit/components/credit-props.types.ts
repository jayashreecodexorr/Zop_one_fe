import type {
  CreditApplicant,
  CreditApplication,
  SensitiveField,
  CreditArgs,
  ApplicantRole,
  Relationship,
  MaritalStatus,
  HousingStatus,
  CreditCondition,
  CreditStatus,
} from '../credit.types';

export interface CreditTabProps {
  leadId: string;
}

export interface CreditSectionProps {
  application: CreditApplication;
}

export interface ApplicantSectionProps extends CreditSectionProps {
  applicant: CreditApplicant;
  /** + Add co-applicant, on the primary applicant only. */
  onAddCoApplicant: () => void;
  onEdit: () => void;
}

export interface MaskedValueProps {
  leadId: string;
  applicantId: string;
  field: SensitiveField;
  masked: string | null;
}

export interface ApplicantDialogProps extends CreditArgs {
  /** Missing adds a co-applicant. */
  applicant?: CreditApplicant;
  onClose: () => void;
}

export interface DecisionDialogProps extends CreditSectionProps {
  /** The status to save with the answer. */
  status: CreditStatus;
  onClose: () => void;
}

/** The text fields of the applicant form; amounts are typed as text. */
export interface ApplicantForm {
  role: Exclude<ApplicantRole, 'primary'>;
  relationship: Relationship | '';
  first_name: string;
  last_name: string;
  date_of_birth: string;
  marital_status: MaritalStatus | '';
  housing_status: HousingStatus | '';
  monthly_housing_payment: string;
  gross_monthly_income: string;
  other_monthly_income: string;
  other_income_description: string;
}

/** The text fields of the decision form. */
export interface DecisionForm {
  lender_id: string;
  decision_date: string;
  approved_amount: string;
  interest_rate_pct: string;
  term_months: string;
  down_payment_required: string;
  conditions: CreditCondition[];
  decision_notes: string;
}

export interface LenderFieldProps {
  value: string;
  onChange: (lenderId: string) => void;
}
