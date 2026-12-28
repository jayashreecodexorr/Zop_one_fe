import { APP_NAME } from '@/shared/constants/text.constants';
import { PASSWORD_MIN } from '@/shared/constants/validation.constants';
import type { FormRules } from '@/shared/types/form.types';
import { newPassword } from '@/shared/utils/validation';
import type { SelectOption } from '@/shared/types/common.types';
import type { DemoAccount, InviteStep, NewPasswordValues, StrengthLevel } from './auth.types';

export const AUTH_TEXT = {
  LOGIN_TITLE: 'Log in',
  BRAND_TITLE: `${APP_NAME} CRM`,
  BRAND_TEXT: 'Leads, conversations and your sales team in one place.',
  EMAIL: 'Email',
  PASSWORD: 'Password',
  LOG_IN: 'Log in',
  DEMO: 'Mock: sign in as',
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
  DEMO_CODE: 'Demo code:',
  CODE_EXPIRES: 'Code expires in',
  CODE_EXPIRED: 'This code expired. Send a new one.',
  VERIFY_CODE: 'Verify code',
  DEMO_INVITES: 'Demo invites:',
  DEMO_NEW_OWNER: 'New owner',
  DEMO_SUPER_ADMIN: 'Super admin',
  DEMO_USED: 'Used',
  DEMO_EXPIRED: 'Expired',
  JOIN_TEAM: `Join the ${APP_NAME} team`,
  INVITE_TITLE: 'Accept invite',
  INVITE_USED_TITLE: 'Invite already used',
  INVITE_EXPIRED_TITLE: 'Invite expired',
  INVITE_EXPIRED_TEXT: 'Ask the person who invited you to send a new invite.',
  VERIFY_TITLE: 'Verify your email',
  VERIFY_SUBTITLE: 'We sent a 6-digit code to',
  SET_PASSWORD_TITLE: 'Set your password',
  SET_PASSWORD_SUBTITLE: 'You will log in with it and',
  JOIN: 'Join',
  ACCEPT: 'Accept invite',
  DONE_TITLE: "You're all set",
  JOINED: 'You joined',
  GO_TO_DASHBOARD: 'Go to dashboard',
  OPEN_MASTER: 'Open the super admin panel',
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

/** Accounts of the mock API, one per role, shown only while it is used. */
export const DEMO_ACCOUNTS = {
  owner: { name: 'Harpreet Gill', role: 'Owner', email: 'harpreet@cardora.example' },
  manager: { name: 'Priya Nair', role: 'Sales Manager', email: 'priya@cardora.example' },
  devin: { name: 'Devin Singh', role: 'Sales', email: 'devin@cardora.example' },
  laura: { name: 'Laura Kim', role: 'Sales', email: 'laura@cardora.example' },
  vivek: { name: 'Vivek Rao', role: 'Sales', email: 'vivek@cardora.example' },
  bdc: { name: 'Sam Ortiz', role: 'BDC', email: 'sam@cardora.example' },
  receptionist: { name: 'Mia Lopez', role: 'Receptionist', email: 'mia@cardora.example' },
  superAdmin: { name: 'Arjun', role: 'Super Admin', email: 'arjun@zop1.example' },
  northwayOwner: { name: 'Rohan Bedi', role: 'Owner, Northway', email: 'rohan@northway.example' },
} satisfies Record<string, DemoAccount>;

/** One button per role on the login page; the other sales users log in with the form. */
export const DEMO_LOGINS = [
  DEMO_ACCOUNTS.superAdmin,
  DEMO_ACCOUNTS.owner,
  DEMO_ACCOUNTS.northwayOwner,
  DEMO_ACCOUNTS.manager,
  DEMO_ACCOUNTS.devin,
  DEMO_ACCOUNTS.bdc,
  DEMO_ACCOUNTS.receptionist,
] as const;

/** The password of every demo account. */
export const DEMO_PASSWORD = 'demo1234';

/** The code of every demo email: invite and forgot password. Login has no code. */
export const DEMO_OTP = '123456';

/** The mock API answers OTP_EXPIRED to this code, to show the expired state. */
export const DEMO_EXPIRED_OTP = '000000';

/** Invite links of the mock API: a new owner, an owner who already logs in, and a new super admin. */
export const DEMO_INVITES = {
  newOwner: 'demo-invite-new-owner',
  superAdmin: 'demo-invite-super-admin',
  used: 'demo-invite-used',
  expired: 'demo-invite-expired',
} as const;

/** A person who already has a login skips the password step. */
export const INVITE_STEPS: readonly SelectOption<InviteStep>[] = [
  { value: 'verify', label: 'Verify email' },
  { value: 'password', label: 'Set password' },
  { value: 'done', label: 'Done' },
];

/** One level per number of passed checks: length, upper and lower case, digit, symbol. */
export const STRENGTH_LEVELS: readonly StrengthLevel[] = [
  { label: '', color: '' },
  { label: 'Weak', color: 'bg-danger' },
  { label: 'Fair', color: 'bg-warning' },
  { label: 'Good', color: 'bg-info' },
  { label: 'Strong', color: 'bg-success' },
];

export const TOO_SHORT: StrengthLevel = { label: 'Too short', color: 'bg-danger' };
