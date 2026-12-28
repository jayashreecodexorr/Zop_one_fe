import type { AccountSummary, LinkedAccount } from '@/modules/workspace';
import { isRecord } from '@/shared/utils/is-record';
import type { MockAccount, MockLink } from '../session.types';
import { activeMembershipOf } from './locations.data';
import { TENANTS } from './platform.data';
import { ROLES } from './roles.data';
import { ACCOUNTS } from './users.data';

/** Stands for the linked_accounts table, so a reload keeps the links. */
const LINKS_KEY = 'mock-links';

const isLink = (value: unknown): value is MockLink =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.ownerUserId === 'string' &&
  typeof value.linkedUserId === 'string' &&
  typeof value.credentialVersion === 'number';

const readLinks = (): MockLink[] => {
  const saved: unknown = JSON.parse(localStorage.getItem(LINKS_KEY) ?? '[]');
  return Array.isArray(saved) ? saved.filter(isLink) : [];
};

/** No password or token of the linked user is kept, only its credential version. */
const LINKS: MockLink[] = readLinks();

const keepLinks = () => localStorage.setItem(LINKS_KEY, JSON.stringify(LINKS));

export const accountOf = (userId: string): MockAccount | undefined =>
  ACCOUNTS.find(({ user }) => user.id === userId);

/** The dealership of a login with its single location; undefined when it is not open. */
export const summaryOf = (userId: string): AccountSummary | undefined => {
  const account = accountOf(userId);
  const membership = activeMembershipOf(userId);
  if (!account || !membership) return undefined;
  const tenant = TENANTS.find(({ id }) => id === membership.dealer_id);
  const location = tenant?.location;
  return {
    user_id: userId,
    email: account.user.email,
    dealer_id: membership.dealer_id,
    tenant_name: membership.name,
    location_name: location?.name ?? '',
    role_name: ROLES[membership.roleKey].name,
  };
};

export const findLink = (ownerUserId: string, linkedUserId: string): MockLink | undefined =>
  LINKS.find((link) => link.ownerUserId === ownerUserId && link.linkedUserId === linkedUserId);

/** The links of the user who logged in, with the dealership of each; closed dealerships drop out. */
export const linksOf = (ownerUserId: string): LinkedAccount[] =>
  LINKS.filter((link) => link.ownerUserId === ownerUserId).flatMap((link) => {
    const summary = summaryOf(link.linkedUserId);
    const isCurrent = accountOf(link.linkedUserId)?.credentialVersion === link.credentialVersion;
    return summary ? [{ ...summary, status: isCurrent ? 'active' : 'reauth_required' }] : [];
  });

/** Saves a new link, or brings an old one up to date after the linked user signed in again. */
export const saveLink = (ownerUserId: string, account: MockAccount): void => {
  const link = findLink(ownerUserId, account.user.id);
  if (link) link.credentialVersion = account.credentialVersion;
  else {
    LINKS.push({
      id: crypto.randomUUID(),
      ownerUserId,
      linkedUserId: account.user.id,
      credentialVersion: account.credentialVersion,
    });
  }
  keepLinks();
};
