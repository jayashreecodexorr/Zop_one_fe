import { numberOf, textOf } from '@/shared/utils/display-value';
import { todayKey } from '@/shared/utils/format-date';
import { CREDIT_ERRORS, SCORE_RANGE } from './applicant-form.constants';
import { needed, onlyErrors } from './applicant-rows.utils';
import type { ApplicantDto, CreditApplicant, CreditDocument } from './credit.types';
import type { ApplicantErrors, CreditCheckForm } from './components/applicant-form.types';

export const checkFormOf = (applicant: CreditApplicant): CreditCheckForm => ({
  consent_status: applicant.consent_status,
  equifax_score: textOf(applicant.equifax_score),
  transunion_score: textOf(applicant.transunion_score),
  credit_rating: applicant.credit_rating ?? '',
  report_date: applicant.report_date ?? '',
  credit_comments: applicant.credit_comments ?? '',
  consent_file: null,
  report_file: null,
});

const scoreError = (text: string): string | undefined => {
  if (!text.trim()) return undefined;
  const score = numberOf(text);
  return score === null || score < SCORE_RANGE.MIN || score > SCORE_RANGE.MAX
    ? CREDIT_ERRORS.SCORE
    : undefined;
};

/** Granted needs its evidence; a report needs its date. `files` are the saved ones of the applicant. */
export const checkErrors = (
  form: CreditCheckForm,
  files: readonly CreditDocument[],
): ApplicantErrors => {
  if (form.consent_status !== 'granted') return {};
  const has = (category: CreditDocument['category']) =>
    files.some((file) => file.category === category);
  const hasReport = form.report_file !== null || has('credit_reports');
  const dateError = hasReport ? needed(form.report_date) : undefined;
  return onlyErrors({
    consent_file: form.consent_file || has('consent_evidence') ? undefined : CREDIT_ERRORS.EVIDENCE,
    equifax_score: scoreError(form.equifax_score),
    transunion_score: scoreError(form.transunion_score),
    report_date: form.report_date > todayKey() ? CREDIT_ERRORS.FUTURE_DATE : dateError,
  });
};

/** Without consent only its status is saved; the scores that are there stay. */
export const checkBodyOf = (form: CreditCheckForm): ApplicantDto => ({
  consent_status: form.consent_status,
  credit_comments: form.credit_comments.trim() || null,
  ...(form.consent_status === 'granted' && {
    equifax_score: numberOf(form.equifax_score),
    transunion_score: numberOf(form.transunion_score),
    credit_rating: form.credit_rating || null,
    report_date: form.report_date || null,
  }),
});
