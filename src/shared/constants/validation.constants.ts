/** The same limits as in the backend. */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX_BYTES = 72;
export const OTP_LENGTH = 6;

export const VALIDATION_TEXT = {
  REQUIRED: 'This field is required.',
  EMAIL: 'Enter a valid email address.',
  PHONE: 'Enter a valid phone number.',
  PASSWORD_SHORT: `Use at least ${PASSWORD_MIN} characters.`,
  PASSWORD_LONG: 'This password is too long.',
  OTP: `Enter the ${OTP_LENGTH}-digit code.`,
} as const;
