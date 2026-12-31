import { describe, expect, it } from 'vitest';
import { checkBodyOf, checkErrors } from './credit-check.utils';
import type { CreditCheckForm } from './components/applicant-form.types';

const FORM: CreditCheckForm = {
  consent_status: 'granted',
  equifax_score: '',
  transunion_score: '',
  credit_rating: '',
  report_date: '',
  credit_comments: '',
  consent_file: new File(['x'], 'consent.pdf'),
  report_file: null,
};

describe('checkErrors', () => {
  it('needs the evidence only when consent is granted', () => {
    expect(Object.keys(checkErrors({ ...FORM, consent_file: null }, []))).toEqual(['consent_file']);
    expect(checkErrors({ ...FORM, consent_file: null, consent_status: 'requested' }, [])).toEqual(
      {},
    );
  });
  it('needs a date with a report, not in the future', () => {
    const withReport = { ...FORM, report_file: new File(['x'], 'report.pdf') };
    expect(Object.keys(checkErrors(withReport, []))).toEqual(['report_date']);
    expect(checkErrors({ ...withReport, report_date: '2020-01-01' }, [])).toEqual({});
    expect(Object.keys(checkErrors({ ...withReport, report_date: '2999-01-01' }, []))).toEqual([
      'report_date',
    ]);
  });
  it('refuses a score outside 300 to 900', () => {
    expect(Object.keys(checkErrors({ ...FORM, equifax_score: '120' }, []))).toEqual([
      'equifax_score',
    ]);
  });
});

describe('checkBodyOf', () => {
  it('sends no scores without consent', () => {
    expect(checkBodyOf({ ...FORM, consent_status: 'revoked', equifax_score: '700' })).toEqual({
      consent_status: 'revoked',
      credit_comments: null,
    });
  });
});
