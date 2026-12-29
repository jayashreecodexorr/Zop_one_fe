import { APP_NAME } from '@/shared/constants/text.constants';
import { PASSWORD_MIN } from '@/shared/constants/validation.constants';
import type { FormRules } from '@/shared/types/form.types';
import { newPassword } from '@/shared/utils/validation';
import type { NewPasswordValues, StrengthLevel } from './auth.types';

export const AUTH_TEXT = {
  DEMO: 'Demo: log in as',
  LOGIN_TITLE: 'Log in',
  BRAND_TITLE: `${APP_NAME} CRM`,
  BRAND_TEXT: 'Leads, conversations and your sales team in one place.',
  EMAIL: 'Email',
  PASSWORD: 'Password',
  LOG_IN: 'Log in',
  FORGOT: 'Forgot password?',
  FORGOT_TITLE: 'Reset your password',
  FORGOT_SUBTITLE: 'We will email you a code.',
  SEND_CODE: 'Send code',
  // Does not tell whether the account exists
  CODE_SUBTITLE: 'If this account exists, a code was sent to its email.',
  RESEND_CODE: 'Send a new code',
  CODE_RESENT: 'A new code was sent.',
  RESET: 'Reset password',
  PASSWORD_CHANGED: 'Password changed. Please log in with your new password.',
  BACK_TO_LOGIN: 'Back to login',
  NEW_PASSWORD: 'New password',
  CONFIRM_PASSWORD: 'Confirm password',
  PASSWORD_HINT: `At least ${PASSWORD_MIN} characters`,
  MISMATCH: 'The passwords are not the same.',
  OTP: 'Code',
  OTP_DIGIT: 'Digit',
  OF: 'of',
  CODE_EXPIRES: 'Code expires in',
  CODE_EXPIRED: 'This code expired. Send a new one.',
  VERIFY_CODE: 'Verify code',
  JOIN_TEAM: `Join the ${APP_NAME} team`,
  INVITE_TITLE: 'Accept invite',
  INVITE_USED_TITLE: 'Invite already used',
  INVITE_EXPIRED_TITLE: 'Invite expired',
  INVITE_EXPIRED_TEXT: 'Ask the person who invited you to send a new invite.',
  JOIN_SUBTITLE: 'You already have a login. You join with',
  SET_PASSWORD_TITLE: 'Set your password',
  SET_PASSWORD_SUBTITLE: 'You will log in with it and',
  JOIN: 'Join',
  ACCEPT: 'Accept invite',
  DONE_TITLE: "You're all set",
  JOINED: 'You joined',
  GO_TO_DASHBOARD: 'Go to dashboard',
  OPEN_ADMIN: 'Open the super admin panel',
  BACK: 'Back',
  PASSWORD_STRENGTH: 'Password strength',
  NEW_PASSWORD_SUBTITLE: 'Choose a new password for',
  NO_TOKEN: 'This link is not complete. Open the link from your email again.',
  SAVE_PASSWORD: 'Save new password',
  CURRENT_PASSWORD: 'Current password',
  SAME_PASSWORD: 'Choose a password that differs from the current one.',
  PASSWORD_SAVED: 'Password changed.',
} as const;

export const NEW_PASSWORD_RULES: FormRules<NewPasswordValues> = {
  password: newPassword,
  confirmation: (value, { password }) => (value === password ? undefined : AUTH_TEXT.MISMATCH),
};

/** One level per number of passed checks: length, upper and lower case, digit, symbol. */
export const STRENGTH_LEVELS: readonly StrengthLevel[] = [
  { label: '', color: '' },
  { label: 'Weak', color: 'bg-danger' },
  { label: 'Fair', color: 'bg-warning' },
  { label: 'Good', color: 'bg-info' },
  { label: 'Strong', color: 'bg-success' },
];

export const TOO_SHORT: StrengthLevel = { label: 'Too short', color: 'bg-danger' };
