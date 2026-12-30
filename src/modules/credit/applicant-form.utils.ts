import { numberOf, textOf } from '@/shared/utils/display-value';
import { todayKey } from '@/shared/utils/format-date';
import { CREDIT_ERRORS } from './applicant-form.constants';
import { digitsOf, needed, onlyErrors } from './applicant-rows.utils';
import type { ApplicantDto, CreditApplicant } from './credit.types';
import type { ApplicantErrors, ApplicantForm } from './components/applicant-form.types';

const SIN_PATTERN = /^\d{9}$/;

export const applicantFormOf = (applicant: CreditApplicant | undefined): ApplicantForm => ({
  role: applicant?.role === 'co_signer' ? 'co_signer' : 'co_applicant',
  relationship: applicant?.relationship ?? '',
  first_name: applicant?.first_name ?? '',
  last_name: applicant?.last_name ?? '',
  date_of_birth: applicant?.date_of_birth ?? '',
  marital_status: applicant?.marital_status ?? '',
  licence_number: '',
  licence_province: applicant?.licence_province ?? '',
  licence_expiry: applicant?.licence_expiry ?? '',
  sin: '',
  housing_status: applicant?.housing_status ?? '',
  monthly_housing_payment: textOf(applicant?.monthly_housing_payment ?? null),
  gross_monthly_income: textOf(applicant?.gross_monthly_income ?? null),
  other_monthly_income: textOf(applicant?.other_monthly_income ?? null),
  other_income_description: applicant?.other_income_description ?? '',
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
  });
};

/** Body of the save. The licence number and SIN are sent only when typed, so empty keeps the saved ones. */
export const applicantBodyOf = (form: ApplicantForm, isPrimary: boolean): ApplicantDto => ({
  first_name: form.first_name.trim(),
  last_name: form.last_name.trim(),
  date_of_birth: form.date_of_birth || null,
  marital_status: form.marital_status || null,
  licence_province: form.licence_province || null,
  licence_expiry: form.licence_expiry || null,
  housing_status: form.housing_status || null,
  monthly_housing_payment: numberOf(form.monthly_housing_payment),
  gross_monthly_income: numberOf(form.gross_monthly_income),
  other_monthly_income: numberOf(form.other_monthly_income),
  other_income_description: form.other_income_description.trim() || null,
  ...(form.licence_number.trim() && { licence_number: form.licence_number.trim() }),
  ...(form.sin && { sin: digitsOf(form.sin) }),
  ...(!isPrimary && form.relationship && { role: form.role, relationship: form.relationship }),
});
