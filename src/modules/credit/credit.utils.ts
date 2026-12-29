import { textOf } from '@/shared/utils/display-value';
import { CREDIT_TEXT, DECIDED } from './credit.constants';
import type { CreditApplicant, CreditApplication, CreditStatus } from './credit.types';
import type { ApplicantForm, DecisionForm } from './components/credit-props.types';

const MONTHS_IN_YEAR = 12;

/** 40 months → "3 years 4 months"; 24 → "2 years". */
export const formatMonths = (months: number): string => {
  const years = Math.floor(months / MONTHS_IN_YEAR);
  const rest = months % MONTHS_IN_YEAR;
  const unit = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  const parts = [
    years > 0 && unit(years, CREDIT_TEXT.YEAR, CREDIT_TEXT.YEARS),
    (rest > 0 || years === 0) && unit(rest, CREDIT_TEXT.MONTH, CREDIT_TEXT.MONTHS),
  ];
  return parts.filter(Boolean).join(' ');
};

/** Whether the status needs lender details that are not filled in yet. */
export const needsDecision = (application: CreditApplication, next: CreditStatus): boolean => {
  if (next === 'submitted') return !application.lender_id;
  if (!DECIDED.includes(next)) return false;
  return (
    !application.lender_id ||
    !application.decision_date ||
    (next === 'approved' && application.approved_amount === null) ||
    (next === 'conditional' && application.conditions.length === 0)
  );
};

export const applicantFormOf = (applicant: CreditApplicant | undefined): ApplicantForm => ({
  role: applicant?.role === 'co_signer' ? 'co_signer' : 'co_applicant',
  relationship: applicant?.relationship ?? '',
  first_name: applicant?.first_name ?? '',
  last_name: applicant?.last_name ?? '',
  date_of_birth: applicant?.date_of_birth ?? '',
  marital_status: applicant?.marital_status ?? '',
  housing_status: applicant?.housing_status ?? '',
  monthly_housing_payment: textOf(applicant?.monthly_housing_payment ?? null),
  gross_monthly_income: textOf(applicant?.gross_monthly_income ?? null),
  other_monthly_income: textOf(applicant?.other_monthly_income ?? null),
  other_income_description: applicant?.other_income_description ?? '',
});

export const decisionFormOf = (application: CreditApplication): DecisionForm => ({
  lender_id: application.lender_id ?? '',
  decision_date: application.decision_date ?? '',
  approved_amount: textOf(application.approved_amount),
  interest_rate_pct: textOf(application.interest_rate_pct),
  term_months: textOf(application.term_months),
  down_payment_required: textOf(application.down_payment_required),
  conditions: application.conditions,
  decision_notes: application.decision_notes ?? '',
});
