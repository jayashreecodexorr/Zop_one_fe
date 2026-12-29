import { http } from 'msw';
import type {
  CreatePlatformUserDto,
  PlatformUser,
  PlatformUserStatusDto,
} from '@/modules/admin/platform-users';
import type {
  CreatedTenant,
  CreateTenantDto,
  TenantDetail,
  TenantStats,
  TenantStatus,
  TenantStatusDto,
  UpdateTenantDto,
} from '@/modules/admin/tenants';
import { DEMO_PASSWORD } from '@/modules/auth';
import { LEAD_STATUS_ITEMS } from '../data/lead-statuses.data';
import { CITIES, PLATFORM_USERS, TENANTS } from '../data/static-tenants.data';
import { userOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, paginate, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const TENANT_URL = apiUrl('/admin/tenants/:id');
const USER_URL = apiUrl('/admin/users/:id');

const countOf = (status: TenantStatus): number =>
  TENANTS.filter((item) => item.status === status).length;

const matches = (search: string | null, ...texts: string[]): boolean =>
  !search || texts.some((text) => text.toLowerCase().includes(search.trim().toLowerCase()));

/** Puts the changed row in its place. */
const replace = <T extends IdParams>(rows: T[], next: T) => {
  rows.splice(
    rows.findIndex(({ id }) => id === next.id),
    1,
    next,
  );
  return success(next, 'Saved');
};

const tenantHandlers = [
  http.get<never>(apiUrl('/admin/tenants/stats'), () => {
    const stats: TenantStats = {
      total: TENANTS.length,
      active: countOf('ACTIVE'),
      invited: countOf('INVITED'),
      suspended: countOf('SUSPENDED'),
    };
    return success(stats);
  }),
  http.get<never>(apiUrl('/admin/tenants'), ({ request }) => {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const rows = TENANTS.filter(
      ({ name, owner, status: current }) =>
        (!status || current === status) &&
        matches(searchParams.get('search'), name, owner.name, owner.email, owner.phone),
    );
    return success(paginate(rows, searchParams));
  }),
  http.post<never>(apiUrl('/admin/tenants/logo'), async ({ request }) => {
    const file = (await request.formData()).get('file');
    return file instanceof File
      ? success({ logo_url: URL.createObjectURL(file) })
      : failure('VALIDATION_FAILED', 'Choose a picture');
  }),
  http.post<never, CreateTenantDto>(apiUrl('/admin/tenants'), async ({ request }) => {
    const { send_invite: isInvited, location, ...fields } = await request.json();
    if (TENANTS.some(({ name }) => name === fields.name)) return failure('ALREADY_EXISTS');
    const tenant: TenantDetail = {
      ...fields,
      id: `tenant-${crypto.randomUUID()}`,
      location: { ...location, id: `location-${crypto.randomUUID()}`, status: 'ACTIVE' },
      status: isInvited ? 'INVITED' : 'ACTIVE',
      users_count: 1,
      dms_status: 'not_connected',
      created_at: new Date().toISOString(),
    };
    TENANTS.unshift(tenant);
    const result: CreatedTenant = {
      tenant,
      email_sent: isInvited || null,
      initial_password: isInvited ? null : DEMO_PASSWORD,
    };
    return created(result, 'Created');
  }),
  http.get<IdParams>(TENANT_URL, ({ params }) => {
    const tenant = TENANTS.find(({ id }) => id === params.id);
    return tenant ? success(tenant) : notFound();
  }),
  http.patch<IdParams, UpdateTenantDto>(TENANT_URL, async ({ params, request }) => {
    const tenant = TENANTS.find(({ id }) => id === params.id);
    if (!tenant) return notFound();
    const { location, ...fields } = await request.json();
    return replace(TENANTS, {
      ...tenant,
      ...fields,
      location: { ...tenant.location, ...location },
    });
  }),
  http.patch<IdParams, TenantStatusDto>(`${TENANT_URL}/status`, async ({ params, request }) => {
    const tenant = TENANTS.find(({ id }) => id === params.id);
    if (!tenant) return notFound();
    const { action } = await request.json();
    if (action !== 'delete') {
      return replace(TENANTS, {
        ...tenant,
        status: action === 'activate' ? 'ACTIVE' : 'SUSPENDED',
      });
    }
    TENANTS.splice(TENANTS.indexOf(tenant), 1);
    return success(null, 'Deleted');
  }),
  http.post<IdParams>(`${TENANT_URL}/resend-invite`, () => success({ email_sent: true })),
];

const platformUserHandlers = [
  http.get<never>(apiUrl('/admin/users'), ({ request }) => {
    const { searchParams } = new URL(request.url);
    const rows = PLATFORM_USERS.filter(({ name, email }) =>
      matches(searchParams.get('search'), name, email),
    );
    return success(paginate(rows, searchParams));
  }),
  http.post<never, CreatePlatformUserDto>(apiUrl('/admin/users'), async ({ request }) => {
    const body = await request.json();
    if (PLATFORM_USERS.some(({ email }) => email === body.email)) return failure('ALREADY_EXISTS');
    const user: PlatformUser = {
      ...body,
      id: `platform-${crypto.randomUUID()}`,
      status: 'INVITED',
      last_login_at: null,
      created_at: new Date().toISOString(),
    };
    PLATFORM_USERS.unshift(user);
    return created(user, 'Created');
  }),
  http.patch<IdParams, PlatformUserStatusDto>(`${USER_URL}/status`, async ({ params, request }) => {
    const user = PLATFORM_USERS.find(({ id }) => id === params.id);
    if (!user) return notFound();
    const { status } = await request.json();
    return replace(PLATFORM_USERS, { ...user, status });
  }),
  http.post<IdParams>(`${USER_URL}/resend-invite`, () => success({ email_sent: true })),
];

/** The Admin Panel and the shared lists, which only the backend answers otherwise. */
export const staticAdminHandlers = [
  http.all(apiUrl('/admin/*'), ({ request }) => {
    const user = userOf(request);
    return user?.tenant && !user.is_read_only ? failure('FORBIDDEN') : undefined;
  }),
  ...tenantHandlers,
  ...platformUserHandlers,
  http.get<never>(apiUrl('/cities'), () => success(CITIES)),
  http.get<never>(apiUrl('/leads/statuses'), () => success(LEAD_STATUS_ITEMS)),
];
