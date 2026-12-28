import { DEMO_INVITES } from '@/modules/auth';

/** The dealership of each open invite token. A resent invite gets a new token; the old one stops working. */
const INVITES = new Map<string, string>([
  // Prairie Cars: the owner has no login yet
  [DEMO_INVITES.newOwner, 'b7e4a9c2-5d1f-4a6b-8c3e-000000000001'],
]);

/** Accepted invite tokens, which answer INVITE_USED and not LINK_EXPIRED. */
const USED_INVITES = new Set<string>([DEMO_INVITES.used]);

export const isInviteUsed = (token: string): boolean => USED_INVITES.has(token);

/** The super admin of each open platform invite token. */
const PLATFORM_INVITES = new Map<string, string>([
  // Jordan Blake was added as a super admin and has not set a password yet
  [DEMO_INVITES.superAdmin, 'pu_001Kq7'],
]);

export const platformUserOfInvite = (token: string): string | undefined =>
  PLATFORM_INVITES.get(token);

/** Emails a new invite to a super admin; `isClosed` only cancels the open one. */
export const issuePlatformInvite = (userId: string, isClosed = false): void => {
  for (const [token, invited] of PLATFORM_INVITES) {
    if (invited === userId) PLATFORM_INVITES.delete(token);
  }
  if (!isClosed) PLATFORM_INVITES.set(crypto.randomUUID(), userId);
};

export const tenantOfInvite = (token: string): string | undefined => INVITES.get(token);

export const closeInvites = (id: string): void => {
  for (const [token, tenantId] of INVITES) {
    if (tenantId === id) INVITES.delete(token);
  }
};

/** The invite was accepted: its link now says so. */
export const markInviteUsed = (token: string): void => {
  USED_INVITES.add(token);
};

/** Emails a new invite; only the newest token of a dealership works. */
export const issueInvite = (id: string): void => {
  closeInvites(id);
  INVITES.set(crypto.randomUUID(), id);
};
