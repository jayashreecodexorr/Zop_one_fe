import type { CurrentUser } from '@/modules/auth';
import type { ViewedTenant } from './mocks.types';

/** Logins, sessions and linked accounts of the mock. */
export interface MockAccount {
  user: CurrentUser;
  password: string;
  /** Goes up on every password change; a linked account with an older one must sign in again. */
  credentialVersion: number;
}

/** What the mock keeps of a login between page reloads. */
export interface MockSession {
  userId: string;
  viewing: ViewedTenant | null;
  /** The user who logged in, while working in a linked account; null in their own account. */
  originUserId: string | null;
}

export interface MockViewToken {
  adminId: string;
  tenant: ViewedTenant;
}

export interface MockLinkToken {
  originUserId: string;
  user_id: string;
}

/** A row of linked_accounts: the owner may switch into the linked user's dealership. */
export interface MockLink {
  id: string;
  ownerUserId: string;
  linkedUserId: string;
  credentialVersion: number;
}
