export const WORKSPACE_TEXT = {
  SWITCH: 'Switch account',
  ACCOUNTS: 'Accounts',
  ALL_LOCATIONS: 'All locations',
  SWITCHED: 'Switched to',
  SWITCHED_ACCOUNT: 'Account added. You are now working in it.',
  ADD_ACCOUNT: 'Add account',
  ADD_TITLE: 'Add account',
  ADD_SUBTITLE: 'Sign in with the dealership login to switch to it in one click.',
  REAUTH_TITLE: 'Sign in again',
  REAUTH_ERROR: 'Password changed. Sign in again to switch',
  PASSWORD_CHANGED: 'Password changed',
  EMAIL: 'Email',
  PASSWORD: 'Password',
  SIGN_IN: 'Sign in and switch',
  BACK: 'Back',
} as const;

/** Data that depends on the chosen location. */
export const WORKSPACE_TAGS = [
  'Lead',
  'LeadList',
  'Conversation',
  'Vehicle',
  'Home',
  'Opportunity',
  'Deal',
  'Appointment',
  'Task',
  'Queue',
  'Report',
  'Call',
] as const;
