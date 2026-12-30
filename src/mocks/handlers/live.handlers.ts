import { bypass, http, HttpResponse, passthrough } from 'msw';
import type { CurrentUser } from '@/modules/auth';
import { isRecord } from '@/shared/utils/is-record';
import { isKnownToken, rememberUser, tokenOf, userOf } from '../data/users.data';
import { isLivePath, isNotConnected, isRealId, isRealLeadsOnly, isRealMessages } from '../live-api';
import { apiUrl, failure, paginate, success } from '../mock-utils';

const pathOf = (request: Request): string => {
  const { pathname } = new URL(request.url);
  const base = new URL(apiUrl(''), window.location.origin).pathname;
  return pathname.slice(base.length);
};

const isUser = (value: unknown): value is CurrentUser =>
  isRecord(value) && typeof value.id === 'string' && Array.isArray(value.permissions);

/** Asks the real backend who is logged in, once for each access token. */
const checkToken = async (token: string) => {
  const url = new URL(apiUrl('/auth/me'), window.location.origin);
  const answer = await fetch(
    bypass(new Request(url, { headers: { Authorization: `Bearer ${token}` } })),
  );
  const body: unknown = await answer.json().catch(() => null);
  const user = isRecord(body) ? body.data : undefined;
  // The page gets the real answer: an expired token is refreshed, an ended session signs out
  if (!isUser(user)) return new HttpResponse(JSON.stringify(body), { status: answer.status });
  rememberUser(token, user);
  return undefined;
};

/** Tasks are live for a real lead; the lists of everyone's tasks still show the demo ones. */
const isTaskOfRealLead = async (request: Request): Promise<boolean> => {
  if (pathOf(request) !== '/tasks') return false;
  if (request.method === 'GET') return isRealId(new URL(request.url).searchParams.get('lead_id'));
  const body: unknown = await request.clone().json();
  return isRecord(body) && isRealId(body.lead_id);
};

/** Said instead of pretending to save on a lead that is only in the backend. */
const notConnected = () =>
  failure('NOT_FOUND', 'This part of the lead is not connected to the backend yet');

/** Come first: live paths go to the backend, and mocked ones need a real login. */
export const liveHandlers = [
  http.all(apiUrl('/*'), async ({ request }) =>
    isLivePath(pathOf(request)) || (await isTaskOfRealLead(request)) ? passthrough() : undefined,
  ),
  http.all(apiUrl('/*'), async ({ request }) => {
    const token = tokenOf(request);
    if (!token) return failure('AUTH_INVALID');
    return isKnownToken(token) ? undefined : checkToken(token);
  }),
  // The backend refuses every change of a read-only view
  http.all(apiUrl('/*'), ({ request }) =>
    request.method !== 'GET' && userOf(request)?.is_read_only
      ? failure('FORBIDDEN', 'This is a read-only view. Changes are not saved')
      : undefined,
  ),
  http.get(apiUrl('/*'), ({ request }) =>
    isRealMessages(pathOf(request))
      ? success(paginate([], new URL(request.url).searchParams))
      : undefined,
  ),
  http.all(apiUrl('/*'), ({ request }) =>
    isRealLeadsOnly(pathOf(request))
      ? failure('NOT_FOUND', 'This is a demo lead. Open a lead from the Leads page to see this')
      : undefined,
  ),
  http.all(apiUrl('/*'), ({ request }) =>
    isNotConnected(pathOf(request)) ? notConnected() : undefined,
  ),
];
