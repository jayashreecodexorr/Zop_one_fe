import {
  OTP_LENGTH,
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN,
  VALIDATION_TEXT,
} from '../constants/validation.constants';
import type { Rule } from '../types/form.types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/;
const POSTAL_CODE_PATTERN = /^[a-z\d][a-z\d -]{1,10}[a-z\d]$/i;
const OTP_PATTERN = new RegExp(`^\\d{${OTP_LENGTH}}$`);

export const required: Rule = (value) => (value.trim() ? undefined : VALIDATION_TEXT.REQUIRED);

export const email: Rule = (value) =>
  required(value) ?? (EMAIL_PATTERN.test(value) ? undefined : VALIDATION_TEXT.EMAIL);

export const phone: Rule = (value) =>
  required(value) ?? (PHONE_PATTERN.test(value.trim()) ? undefined : VALIDATION_TEXT.PHONE);

export const postalCode: Rule = (value) =>
  required(value) ??
  (POSTAL_CODE_PATTERN.test(value.trim()) ? undefined : VALIDATION_TEXT.POSTAL_CODE);

export const newPassword: Rule = (value) => {
  if (value.length < PASSWORD_MIN) return VALIDATION_TEXT.PASSWORD_SHORT;
  const bytes = new TextEncoder().encode(value).length;
  return bytes > PASSWORD_MAX_BYTES ? VALIDATION_TEXT.PASSWORD_LONG : undefined;
};

export const otp: Rule = (value) => (OTP_PATTERN.test(value) ? undefined : VALIDATION_TEXT.OTP);
