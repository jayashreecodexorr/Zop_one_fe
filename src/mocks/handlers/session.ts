import type { LoginResult } from '@/modules/auth';
import { isRecord } from '@/shared/utils/is-record';
import { ACCOUNTS, openLinkToken, openViewToken } from '../data/users.data';
import { failure, success } from '../mock-utils';
import type { ViewedTenant } from '../mocks.types';
import type { MockSession } from '../session.types';

/** Replaces the refresh cookie of the real backend, so a page reload keeps the login. */
const SESSION_KEY = 'mock-session';

export const unauthorized = () => failure('AUTH_INVALID');

/** Ended sessions by user id, with the reason; in localStorage so every open tab sees them. */
const ENDED_KEY = 'mock-ended-sessions';

export const DISABLED_REASON = 'Your account was disabled. Ask your manager to turn it back on.';
export const ROLE_CHANGED_REASON = 'Your role was changed. Sign in again to continue.';

const readEnded = (): Record<string, string> => {
  const saved: unknown = JSON.parse(localStorage.getItem(ENDED_KEY) ?? '{}');
  if (!isRecord(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved).flatMap(([id, reason]) =>
      typeof reason === 'string' ? [[id, reason]] : [],
    ),
  );
};

/** Ends every session of the user, as the backend does on disable or a role change. */
export const endSessionsOf = (userId: string, reason: string): void =>
  localStorage.setItem(ENDED_KEY, JSON.stringify({ ...readEnded(), [userId]: reason }));

export const endedReasonOf = (userId: string | undefined): string | undefined =>
  userId === undefined ? undefined : readEnded()[userId];

/** A new login (or enabling the member) starts clean. */
export const clearEnded = (userId: string): void => {
  const ended = readEnded();
  delete ended[userId];
  localStorage.setItem(ENDED_KEY, JSON.stringify(ended));
};

const isViewed = (value: unknown): value is ViewedTenant =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  typeof value.status === 'string' &&
  ['INVITED', 'ACTIVE', 'SUSPENDED'].includes(value.status);

const readSession = (): MockSession | undefined => {
  const saved: unknown = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
  if (!isRecord(saved) || typeof saved.userId !== 'string') return undefined;
  return {
    userId: saved.userId,
    viewing: isViewed(saved.viewing) ? saved.viewing : null,
    originUserId: typeof saved.originUserId === 'string' ? saved.originUserId : null,
  };
};

/**
 * Logs in the user, opens a read-only view of a dealership for a super admin, or works in a linked
 * account (originUserId is who logged in).
 */
export const startSession = (
  userId: string,
  message?: string,
  viewing: MockSession['viewing'] = null,
  originUserId: MockSession['originUserId'] = null,
) => {
  const session: MockSession = { userId, viewing, originUserId };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  const accessToken = viewing
    ? openViewToken(userId, viewing)
    : originUserId
      ? openLinkToken(originUserId, userId)
      : userId;
  const result: LoginResult = { access_token: accessToken, expires_in: 900 };
  return success(result, message);
};

export const refreshSession = () => {
  const session = readSession();
  const reason = endedReasonOf(session?.userId);
  if (reason) {
    endSession();
    return failure('SESSION_ENDED', reason);
  }
  return session && ACCOUNTS.some(({ user }) => user.id === session.userId)
    ? startSession(session.userId, undefined, session.viewing, session.originUserId)
    : unauthorized();
};

export const endSession = () => localStorage.removeItem(SESSION_KEY);
