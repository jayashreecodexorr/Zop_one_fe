/** The same limits as in the backend. */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX_BYTES = 72;
export const OTP_LENGTH = 6;

/** Longest text per type of input, never above the backend's limit. A field may set a shorter one. */
export const INPUT_MAX = {
  text: 100,
  search: 100,
  email: 254,
  tel: 20,
  url: 500,
  number: 8,
} as const;
export const TEXTAREA_MAX = 1000;
export const POSTAL_CODE_MAX = 12;
/** Names of roles and teams. */
export const SHORT_NAME_MAX = 40;
/** An entry a user adds to a list, for example a lead source. */
export const OPTION_NAME_MAX = 60;

export const VALIDATION_TEXT = {
  REQUIRED: 'This field is required.',
  EMAIL: 'Enter a valid email address.',
  PHONE: 'Enter a valid phone number.',
  POSTAL_CODE: 'Enter a valid postal code.',
  PASSWORD_SHORT: `Use at least ${PASSWORD_MIN} characters.`,
  PASSWORD_LONG: 'This password is too long.',
  OTP: `Enter the ${OTP_LENGTH}-digit code.`,
} as const;
