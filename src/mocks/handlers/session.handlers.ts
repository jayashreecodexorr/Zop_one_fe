import { http } from 'msw';
import type { ViewSessionDto } from '@/modules/auth';
import { findTenant } from '../data/platform.data';
import { userOf } from '../data/users.data';
import { addAudit } from '../data/audit.data';
import { endViewSessions, startViewSession } from '../data/view-sessions.data';
import { apiUrl, failure, notFound, success } from '../mock-utils';
import type { ViewedTenant } from '../mocks.types';
import { endedReasonOf, endSession, refreshSession, startSession, unauthorized } from './session';

/** Only these requests may change something during a read-only view. */
/** Work without a session, so an ended session never blocks them. */
const OPEN_WITHOUT_SESSION = ['/auth/login', '/auth/refresh', '/auth/logout'];

const OPEN_IN_VIEW = [
  '/auth/refresh',
  '/auth/logout',
  '/admin/view-sessions',
  '/admin/view-sessions/current',
  // Adding a dealership is a platform action, not a change of the dealership in view
  '/admin/tenants',
  '/admin/tenants/logo',
];

export const sessionHandlers = [
  // Runs first: a disabled member, or one with another role, is signed out on the next request
  http.all(apiUrl('/*'), ({ request }) => {
    if (OPEN_WITHOUT_SESSION.some((path) => request.url.endsWith(path))) return undefined;
    const reason = endedReasonOf(userOf(request)?.id);
    return reason ? failure('SESSION_ENDED', reason) : undefined;
  }),
  // The backend refuses every change of a read-only view
  http.all(apiUrl('/*'), ({ request }) => {
    const isChange = request.method !== 'GET';
    const isOpen = OPEN_IN_VIEW.some((path) => request.url.endsWith(path));
    if (isChange && !isOpen && userOf(request)?.is_read_only) {
      return failure('FORBIDDEN', 'This is a read-only view. Changes are not saved');
    }
    return undefined;
  }),
  http.post<never>(apiUrl('/auth/refresh'), refreshSession),
  http.post(apiUrl('/auth/logout'), () => {
    endSession();
    return success(null, 'Logged out successfully');
  }),
  http.post<never, ViewSessionDto>(apiUrl('/admin/view-sessions'), async ({ request }) => {
    const admin = userOf(request);
    // A super admin in a read-only view may switch to another dealership
    if (!admin || (admin.tenant && !admin.is_read_only)) return failure('FORBIDDEN');
    const tenant = findTenant((await request.json()).dealer_id);
    if (!tenant) return notFound();
    const { id, name, status } = tenant;
    startViewSession(admin.id, id);
    addAudit('view.started', name, 'Opened the CRM read-only', {
      name: admin.name,
      email: admin.email,
    });
    const viewing: ViewedTenant = { id, name, status };
    return startSession(admin.id, 'Read-only view started', viewing);
  }),
  http.delete<never>(apiUrl('/admin/view-sessions/current'), ({ request }) => {
    const admin = userOf(request);
    if (!admin?.is_read_only) return unauthorized();
    endViewSessions(admin.id);
    return startSession(admin.id, 'Read-only view ended');
  }),
];
