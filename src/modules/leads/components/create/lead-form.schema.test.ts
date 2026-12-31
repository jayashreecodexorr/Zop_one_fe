import { describe, expect, it } from 'vitest';
import { CREATE_LEAD_TEXT, EMPTY_LEAD } from './lead-create.constants';
import type { CreateLeadValues } from './lead-create.types';
import { LEAD_FORM_RULES } from './lead-form.schema';

const errorOf = (name: keyof CreateLeadValues, patch: Partial<CreateLeadValues>) => {
  const values = { ...EMPTY_LEAD, ...patch };
  return LEAD_FORM_RULES[name]?.(values[name], values);
};

describe('lead form rules', () => {
  it('shows every missing field at once', () => {
    expect(errorOf('first_name', {})).toBeDefined();
    expect(errorOf('phone', {})).toBe(CREATE_LEAD_TEXT.PHONE_OR_EMAIL);
    expect(errorOf('owner_id', {})).toBeDefined();
  });

  it('needs one of phone, mobile and email', () => {
    expect(errorOf('phone', { email: 'a@example.com' })).toBeUndefined();
    expect(errorOf('phone', { mobile: '(905) 555-0107' })).toBeUndefined();
    expect(errorOf('email', { email: 'nope' })).toBeDefined();
  });

  it('checks the budget order and the payment frequency', () => {
    expect(errorOf('budget_max', { budget_min: '30000', budget_max: '20000' })).toBe(
      CREATE_LEAD_TEXT.BUDGET_ORDER,
    );
    expect(errorOf('budget_max', { budget_min: '20000', budget_max: '20000' })).toBeUndefined();
    expect(errorOf('payment_frequency', { payment_goal: '450' })).toBe(
      CREATE_LEAD_TEXT.NEEDS_FREQUENCY,
    );
    expect(
      errorOf('payment_frequency', { payment_goal: '450', payment_frequency: 'monthly' }),
    ).toBeUndefined();
  });
});
