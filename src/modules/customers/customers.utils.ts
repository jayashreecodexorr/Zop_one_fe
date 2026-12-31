import type { FormRules } from '@/shared/types/form.types';
import { email, required } from '@/shared/utils/validation';
import { CUSTOMERS_TEXT } from './customers.constants';
import type { CustomerForm } from './customers.types';

const MIN_DIGITS = 10;

const phoneError = (value: string): string | undefined =>
  value.trim() && value.replace(/\D/g, '').length < MIN_DIGITS
    ? CUSTOMERS_TEXT.PHONE_SHORT
    : undefined;

/** Someone without a phone and an email cannot be reached, and would not be found again. */
export const CUSTOMER_RULES: FormRules<CustomerForm> = {
  first_name: required,
  phone: (value, form) =>
    value.trim() || form.mobile.trim() || form.email.trim()
      ? phoneError(value)
      : CUSTOMERS_TEXT.NEEDS_CONTACT,
  mobile: phoneError,
  email: (value) => (value.trim() ? email(value) : undefined),
};
