import { describe, expect, it } from 'vitest';
import { todayKey } from '@/shared/utils/format-date';
import { CREDIT_ERRORS } from './applicant-form.constants';
import { applicantBodyOf, applicantErrors, applicantFormOf } from './applicant-form.utils';
import { addressErrors, homesBodyOf, jobErrors, newAddress, newJob } from './applicant-rows.utils';
import type { ApplicantForm } from './components/applicant-form.types';

const HOME = {
  ...newAddress('current_home'),
  key: 'home',
  street_address: '123 Main St',
  city: 'Brampton',
  province: 'ON',
  postal_code: 'l6p 1a2',
  housing_status: 'rent' as const,
  years: '3',
  months: '4',
};
const formWith = (patch: Partial<ApplicantForm>): ApplicantForm => ({
  ...applicantFormOf(undefined),
  relationship: 'spouse',
  first_name: 'Ann',
  last_name: 'Lee',
  ...patch,
});
const errorsOf = (patch: Partial<ApplicantForm>) => applicantErrors(formWith(patch), undefined);

describe('applicantErrors', () => {
  it('accepts a full form', () => {
    expect(addressErrors(HOME)).toEqual({});
    expect(errorsOf({ sin: '046 454 123', date_of_birth: '1990-01-01' })).toEqual({});
  });
  it('refuses today as the date of birth', () => {
    expect(errorsOf({ date_of_birth: todayKey() })).toEqual({
      date_of_birth: CREDIT_ERRORS.BIRTH_DATE,
    });
  });
  it('names the wrong fields of an address', () => {
    const errors = addressErrors({ ...HOME, postal_code: '160055', months: '12' });
    expect(Object.keys(errors)).toEqual(['postal_code', 'months']);
  });
  it('needs an employer only for a type that has one', () => {
    const job = newJob('current');
    expect(jobErrors({ ...job, employment_type: 'retired' })).toEqual({});
    expect(Object.keys(jobErrors({ ...job, employment_type: 'full_time' }))).toEqual([
      'employer_name',
    ]);
  });
  it('needs the expiry of a licence', () => {
    expect(Object.keys(errorsOf({ licence_number: 'S5521' }))).toEqual(['licence_expiry']);
  });
});

describe('applicantBodyOf', () => {
  it('sends total months and a clean postal code', () => {
    const [home] = homesBodyOf([HOME]);
    expect(home?.duration_months).toBe(40);
    expect(home?.place.postal_code).toBe('L6P 1A2');
  });
  it('sends the SIN only when it is typed', () => {
    expect(applicantBodyOf(formWith({}), true)).not.toHaveProperty('sin');
    expect(applicantBodyOf(formWith({ sin: '046-454-123' }), true).sin).toBe('046454123');
  });
});
