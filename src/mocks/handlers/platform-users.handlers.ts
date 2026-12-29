import { http } from 'msw';
import type {
  CreatePlatformUserDto,
  PlatformUser,
  PlatformUserStatusDto,
} from '@/modules/admin/platform-users';
import { issuePlatformInvite } from '../data/invites.data';
import { PLATFORM_USERS } from '../data/platform-users.data';
import { userOf } from '../data/users.data';
import type { EmailResult } from '@/shared/types/api.types';
import { apiUrl, created, failure, notFound, paginate, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

export const platformUsersHandlers = [
  http.get(apiUrl('/admin/users'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const search = params.get('search')?.toLowerCase();
    const found = search
      ? PLATFORM_USERS.filter(({ name, email }) =>
          [name, email].some((text) => text.toLowerCase().includes(search)),
        )
      : PLATFORM_USERS;
    return success(paginate(found, params));
  }),
  http.post<never, CreatePlatformUserDto>(apiUrl('/admin/users'), async ({ request }) => {
    const { name, email } = await request.json();
    const address = email.trim().toLowerCase();
    if (PLATFORM_USERS.some((user) => user.email === address)) {
      return failure('ALREADY_EXISTS', 'A super admin with this email already exists');
    }
    const user: PlatformUser = {
      id: `pu_${crypto.randomUUID().slice(0, 7)}`,
      name: name.trim(),
      email: address,
      status: 'INVITED',
      last_login_at: null,
      created_at: new Date().toISOString(),
    };
    PLATFORM_USERS.unshift(user);
    issuePlatformInvite(user.id);
    return created(user, 'Created successfully');
  }),
  http.patch<IdParams, PlatformUserStatusDto>(
    apiUrl('/admin/users/:id/status'),
    async ({ params, request }) => {
      const user = PLATFORM_USERS.find(({ id }) => id === params.id);
      if (!user) return notFound();
      const { status } = await request.json();
      if (status === 'INACTIVE') {
        if (user.id === userOf(request)?.id) {
          return failure('INVALID_STATE', 'You cannot deactivate your own account');
        }
        const activeCount = PLATFORM_USERS.filter((item) => item.status === 'ACTIVE').length;
        if (user.status === 'ACTIVE' && activeCount === 1) {
          return failure('INVALID_STATE', 'At least one super admin must stay active');
        }
      }
      // A deactivated invite can no longer be accepted
      if (user.status === 'INVITED') issuePlatformInvite(user.id, true);
      user.status = status;
      return success(user, 'Updated successfully');
    },
  ),
  http.post<IdParams>(apiUrl('/admin/users/:id/resend-invite'), ({ params }) => {
    const user = PLATFORM_USERS.find(({ id }) => id === params.id);
    if (!user) return notFound();
    if (user.status !== 'INVITED') {
      return failure('INVALID_STATE', 'Only an invited super admin can get the invite again');
    }
    issuePlatformInvite(user.id);
    const result: EmailResult = { email_sent: true };
    return success(result, 'Invite sent');
  }),
];
