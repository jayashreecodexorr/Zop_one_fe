import { numberOf, textOf } from '@/shared/utils/display-value';
import { todayKey } from '@/shared/utils/format-date';
import { CREDIT_ERRORS } from './applicant-form.constants';
import {
  digitsOf,
  durationError,
  durationOf,
  monthsOf,
  needed,
  onlyErrors,
} from './applicant-rows.utils';
import { PERMITS } from './credit.constants';
import type { ApplicantDto, CreditApplicant } from './credit.types';
import type { ApplicantErrors, ApplicantForm } from './components/applicant-form.types';

/** Only a permit ends. */
export const hasPermit = ({ residency_status: status }: ApplicantForm): boolean =>
  status !== '' && PERMITS.includes(status);

const SIN_PATTERN = /^\d{9}$/;

export const applicantFormOf = (applicant: CreditApplicant | undefined): ApplicantForm => ({
  role: applicant?.role === 'co_signer' ? 'co_signer' : 'co_applicant',
  relationship: applicant?.relationship ?? '',
  first_name: applicant?.first_name ?? '',
  middle_name: applicant?.middle_name ?? '',
  last_name: applicant?.last_name ?? '',
  date_of_birth: applicant?.date_of_birth ?? '',
  marital_status: applicant?.marital_status ?? '',
  licence_number: '',
  licence_province: applicant?.licence_province ?? '',
  licence_expiry: applicant?.licence_expiry ?? '',
  sin: '',
  gross_monthly_income: textOf(applicant?.gross_monthly_income ?? null),
  other_monthly_income: textOf(applicant?.other_monthly_income ?? null),
  other_income_description: applicant?.other_income_description ?? '',
  pay_frequency: applicant?.pay_frequency ?? '',
  income_verification: applicant?.income_verification ?? 'unverified',
  income_comments: applicant?.income_comments ?? '',
  paystubs_available: applicant?.paystubs_available ?? '',
  residency_status: applicant?.residency_status ?? '',
  permit_expiry: applicant?.permit_expiry ?? '',
  ...durationOf(applicant?.months_in_country ?? null),
});

/** The message of every field that cannot be saved, by field. */
export const applicantErrors = (
  form: ApplicantForm,
  applicant: CreditApplicant | undefined,
): ApplicantErrors => {
  const hasLicence = Boolean(form.licence_number.trim() || applicant?.licence_number);
  return onlyErrors({
    relationship: applicant?.role === 'primary' ? undefined : needed(form.relationship),
    first_name: needed(form.first_name),
    last_name: needed(form.last_name),
    date_of_birth: form.date_of_birth >= todayKey() ? CREDIT_ERRORS.BIRTH_DATE : undefined,
    licence_expiry: hasLicence ? needed(form.licence_expiry) : undefined,
    sin: form.sin && !SIN_PATTERN.test(digitsOf(form.sin)) ? CREDIT_ERRORS.SIN : undefined,
    other_income_description: numberOf(form.other_monthly_income)
      ? needed(form.other_income_description)
      : undefined,
    months: durationError(form),
  });
};

/** Body of the save. The licence number and SIN are sent only when typed, so empty keeps the saved ones. */
export const applicantBodyOf = (form: ApplicantForm, isPrimary: boolean): ApplicantDto => ({
  first_name: form.first_name.trim(),
  middle_name: form.middle_name.trim() || null,
  last_name: form.last_name.trim(),
  date_of_birth: form.date_of_birth || null,
  marital_status: form.marital_status || null,
  licence_province: form.licence_province || null,
  licence_expiry: form.licence_expiry || null,
  gross_monthly_income: numberOf(form.gross_monthly_income),
  other_monthly_income: numberOf(form.other_monthly_income),
  other_income_description: form.other_income_description.trim() || null,
  pay_frequency: form.pay_frequency || null,
  income_verification: form.income_verification,
  income_comments: form.income_comments.trim() || null,
  paystubs_available: form.paystubs_available || null,
  residency_status: form.residency_status || null,
  permit_expiry: hasPermit(form) ? form.permit_expiry || null : null,
  months_in_country: monthsOf(form),
  ...(form.licence_number.trim() && { licence_number: form.licence_number.trim() }),
  ...(form.sin && { sin: digitsOf(form.sin) }),
  ...(!isPrimary && form.relationship && { role: form.role, relationship: form.relationship }),
});
