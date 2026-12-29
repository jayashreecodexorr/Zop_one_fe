import { http } from 'msw';
import {
  DEMO_PASSWORD,
  type ChangePasswordDto,
  type ForgotPasswordResult,
  type LoginDto,
  type LoginResult,
  type ViewSessionDto,
} from '@/modules/auth';
import type { AccountList, LinkAccountDto, Workspace } from '@/modules/workspace';
import { locationsOf } from '../data/locations.data';
import { findStaticUser, staticUserOf, viewTokenOf } from '../data/static-accounts.data';
import { TENANTS } from '../data/static-tenants.data';
import { crmUserOf, rememberUser, tokenOf } from '../data/users.data';
import { apiUrl, failure, notFound, success } from '../mock-utils';

/** Stands in for the refresh cookie, so a page reload keeps the login. */
const SESSION_KEY = 'static-demo-session';
const TOKEN_SECONDS = 900;
const CODE_SECONDS = 600;
const OPEN_PATHS =
  /\/auth\/(?:login|refresh|logout|forgot-password|verify-reset-code|reset-password|accept-invite|invites\/.+)$/;
/** Switching the dealership in view is the only change of a read-only view. */
const OPEN_IN_VIEW = /\/admin\/view-sessions(?:\/current)?$/;

const startSession = (token: string, message?: string) => {
  localStorage.setItem(SESSION_KEY, token);
  const result: LoginResult = { access_token: token, expires_in: TOKEN_SECONDS };
  return success(result, message);
};

/** No email is sent on the static demo. */
const noEmail = () => failure('LINK_EXPIRED', 'This is a demo: use a demo account to log in');

export const staticAuthHandlers = [
  http.all(apiUrl('/*'), ({ request }) => {
    const { pathname } = new URL(request.url);
    if (OPEN_PATHS.test(pathname)) return undefined;
    const token = tokenOf(request);
    const user = staticUserOf(token);
    if (!user) return failure('AUTH_INVALID');
    rememberUser(token, user);
    return user.is_read_only && request.method !== 'GET' && !OPEN_IN_VIEW.test(pathname)
      ? failure('FORBIDDEN', 'This is a read-only view. Changes are not saved')
      : undefined;
  }),
  http.post<never, LoginDto>(apiUrl('/auth/login'), async ({ request }) => {
    const { email, password } = await request.json();
    const user = findStaticUser(email);
    return user && password === DEMO_PASSWORD
      ? startSession(user.id, 'Logged in successfully')
      : failure('INVALID_CREDENTIALS');
  }),
  http.post<never>(apiUrl('/auth/refresh'), () => {
    const token = localStorage.getItem(SESSION_KEY) ?? '';
    return staticUserOf(token) ? startSession(token) : failure('AUTH_INVALID');
  }),
  http.post<never>(apiUrl('/auth/logout'), () => {
    localStorage.removeItem(SESSION_KEY);
    return success(null, 'Logged out successfully');
  }),
  http.get<never>(apiUrl('/auth/me'), ({ request }) => {
    const user = staticUserOf(tokenOf(request));
    return user ? success(user) : failure('AUTH_INVALID');
  }),
  http.post<never, ChangePasswordDto>(apiUrl('/auth/change-password'), () =>
    failure('FORBIDDEN', 'The password of a demo account cannot be changed'),
  ),
  http.post<never>(apiUrl('/auth/forgot-password'), () => {
    const result: ForgotPasswordResult = { token: 'demo', expires_in: CODE_SECONDS };
    return success(result);
  }),
  http.post<never>(apiUrl('/auth/verify-reset-code'), noEmail),
  http.post<never>(apiUrl('/auth/reset-password'), noEmail),
  http.post<never>(apiUrl('/auth/accept-invite'), noEmail),
  http.get<never>(apiUrl('/auth/invites/:token'), noEmail),
  http.get<never>(apiUrl('/auth/workspace'), ({ request }) => {
    const workspace: Workspace = { locations: locationsOf(crmUserOf(request)) };
    return success(workspace);
  }),
  http.get<never>(apiUrl('/auth/accounts'), ({ request }) => {
    const user = staticUserOf(tokenOf(request));
    if (!user?.tenant) return failure('AUTH_INVALID');
    const { id, email, role_name: roleName, tenant } = user;
    const list: AccountList = {
      origin: {
        user_id: id,
        email,
        dealer_id: tenant.id,
        tenant_name: tenant.name,
        location_name: locationsOf(crmUserOf(request))[0]?.name ?? '',
        role_name: roleName,
      },
      links: [],
    };
    return success(list);
  }),
  http.post<never, LinkAccountDto>(apiUrl('/auth/accounts/link'), () =>
    failure('FORBIDDEN', 'Accounts cannot be added on the demo'),
  ),
  http.post<never, ViewSessionDto>(apiUrl('/admin/view-sessions'), async ({ request }) => {
    const { dealer_id: tenantId } = await request.json();
    return TENANTS.some(({ id }) => id === tenantId)
      ? startSession(viewTokenOf(tenantId), 'Read-only view started')
      : notFound();
  }),
  http.delete<never>(apiUrl('/admin/view-sessions/current'), () =>
    startSession('super-admin', 'Read-only view ended'),
  ),
];
