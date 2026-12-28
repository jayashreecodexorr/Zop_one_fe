import type { CurrentUser } from '@/modules/auth';

export type ProfileTab = 'details' | 'password';

export interface ProfilePageProps {
  tab: ProfileTab;
}

export interface ProfileDetailsProps {
  user: CurrentUser;
}

export interface ProfileField {
  label: string;
  value: string;
}
