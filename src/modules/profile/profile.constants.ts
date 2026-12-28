import type { SelectOption } from '@/shared/types/common.types';
import type { ProfileTab } from './profile.types';

export const PROFILE_TABS: readonly SelectOption<ProfileTab>[] = [
  { value: 'details', label: 'My profile' },
  { value: 'password', label: 'Change password' },
];

export const PROFILE_TEXT = {
  TITLE: 'My profile',
  SUBTITLE: 'Your account details and sign-in password.',
  TABS: 'Profile sections',
  DETAILS: 'Account details',
  DETAILS_NOTE: 'Your name, email and role are set by your administrator.',
  PASSWORD: 'Change password',
  PASSWORD_NOTE: 'Enter your current password, then the new one twice.',
  NAME: 'Full name',
  EMAIL: 'Email',
  ROLE: 'Role',
  DEALERSHIP: 'Dealership',
  ACCESS: 'Access',
  PLATFORM: 'zop.CRM Platform',
  FULL_ACCESS: 'Full access',
  READ_ONLY: 'Read-only view',
} as const;
