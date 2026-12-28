import { http } from 'msw';
import type { AccountList, LinkAccountDto, SwitchAccountDto, Workspace } from '@/modules/workspace';
import { accountOf, findLink, linksOf, saveLink, summaryOf } from '../data/linked-accounts.data';
import { locationsOf } from '../data/locations.data';
import { findAccount, originIdOf, userOf } from '../data/users.data';
import { apiUrl, failure, success } from '../mock-utils';
import { startSession, unauthorized } from './session';

export const workspaceHandlers = [
  http.get<never>(apiUrl('/auth/workspace'), ({ request }) => {
    const user = userOf(request);
    if (!user) return unauthorized();
    const workspace: Workspace = { locations: locationsOf(user) };
    return success(workspace);
  }),
  // The links of the user who logged in, also while working in a linked account
  http.get<never>(apiUrl('/auth/accounts'), ({ request }) => {
    const originId = originIdOf(request);
    const origin = originId && summaryOf(originId);
    if (!originId || !origin) return unauthorized();
    const list: AccountList = { origin, links: linksOf(originId) };
    return success(list);
  }),
  // Add account and re-auth: the other login's email and password, then work in it right away
  http.post<never, LinkAccountDto>(apiUrl('/auth/accounts/link'), async ({ request }) => {
    const originId = originIdOf(request);
    if (!originId) return unauthorized();
    const { email, password } = await request.json();
    const account = findAccount(email);
    if (account?.password !== password) return failure('INVALID_CREDENTIALS');
    if (account.user.id === originId) {
      return failure('VALIDATION_FAILED', 'This is the account you are logged in with');
    }
    if (!summaryOf(account.user.id)) return failure('TENANT_SUSPENDED');
    saveLink(originId, account);
    return startSession(account.user.id, 'Account added', null, originId);
  }),
  // One click, no password: back to the origin, or into a linked account that is still valid
  http.post<never, SwitchAccountDto>(apiUrl('/auth/accounts/switch'), async ({ request }) => {
    const originId = originIdOf(request);
    if (!originId) return unauthorized();
    const { user_id: userId } = await request.json();
    if (userId === originId) return startSession(originId, 'Account switched');
    const link = findLink(originId, userId);
    if (!link) return failure('FORBIDDEN', 'This account is not linked to you');
    if (!summaryOf(userId)) return failure('TENANT_SUSPENDED');
    if (accountOf(userId)?.credentialVersion !== link.credentialVersion) {
      return failure('LINK_REAUTH_REQUIRED');
    }
    return startSession(userId, 'Account switched', null, originId);
  }),
];
