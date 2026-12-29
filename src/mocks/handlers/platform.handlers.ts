import { http } from 'msw';
import { DEMO_PASSWORD } from '@/modules/auth';
import type {
  CreatedTenant,
  CreateTenantDto,
  TenantLogo,
  TenantStats,
  TenantStatus,
  TenantStatusDto,
  UpdateTenantDto,
} from '@/modules/admin/tenants';
import type { EmailResult } from '@/shared/types/api.types';
import { addAudit } from '../data/audit.data';
import { closeInvites, issueInvite } from '../data/invites.data';
import { addOwnerAccount } from '../data/owner-account.data';
import {
  CITIES,
  findTenant,
  hasLogin,
  isNameUsed,
  TENANTS,
  toListItem,
  toSavedLocation,
} from '../data/platform.data';
import { apiUrl, created, failure, notFound, paginate, success } from '../mock-utils';
import type { IdParams, MockTenant } from '../mocks.types';

const nameUsed = () => failure('ALREADY_EXISTS', 'A dealership with this name already exists');

const emailUsed = () =>
  failure('ALREADY_EXISTS', 'This email already has a login. Use another email');

/** Checks of the body that the backend's validation would make. */
const invalidBody = ({ name, location }: UpdateTenantDto) => {
  if (!location.name.trim() || !location.city.trim()) {
    return failure('VALIDATION_FAILED', 'Location name and city are required');
  }
  return name.trim() ? undefined : failure('VALIDATION_FAILED', 'Dealership name is required');
};

const toOwner = ({ owner }: UpdateTenantDto) => ({
  name: owner.name.trim(),
  email: owner.email.trim().toLowerCase(),
  phone: owner.phone.trim(),
});

/** Logo files the backend accepts: PNG, JPG or WebP up to 2 MB. */
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const LOGO_MAX_BYTES = 2 * 1024 * 1024;

/** Dealership ids are Postgres UUIDs; anything else is a bad request, as in the backend. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const platformHandlers = [
  http.get(apiUrl('/cities'), () => success(CITIES)),
  http.post<never>(apiUrl('/admin/tenants/logo'), async ({ request }) => {
    const file = (await request.formData()).get('file');
    if (!(file instanceof File) || !LOGO_TYPES.includes(file.type) || file.size > LOGO_MAX_BYTES) {
      return failure('VALIDATION_FAILED', 'Choose a PNG, JPG or WebP image up to 2 MB');
    }
    // The backend stores the file and returns its public URL
    const result: TenantLogo = { logo_url: URL.createObjectURL(file) };
    return created(result, 'Logo uploaded');
  }),
  http.get(apiUrl('/admin/tenants'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const search = params.get('search')?.toLowerCase();
    const status = params.get('status');
    const found = TENANTS.filter(
      ({ name, owner, status: current, deletedAt }) =>
        !deletedAt &&
        (!status || current === status) &&
        (!search ||
          [name, owner.name, owner.email, owner.phone].some((text) =>
            text.toLowerCase().includes(search),
          )),
    );
    return success(paginate(found.map(toListItem), params));
  }),
  http.get(apiUrl('/admin/tenants/stats'), () => {
    const open = TENANTS.filter(({ deletedAt }) => !deletedAt);
    const counted = (status: TenantStatus) => open.filter((item) => item.status === status).length;
    const stats: TenantStats = {
      total: open.length,
      active: counted('ACTIVE'),
      invited: counted('INVITED'),
      suspended: counted('SUSPENDED'),
    };
    return success(stats);
  }),
  http.get<IdParams>(apiUrl('/admin/tenants/:id'), ({ params }) => {
    if (!UUID.test(params.id)) return failure('VALIDATION_FAILED', 'The id must be a UUID');
    const tenant = findTenant(params.id);
    return tenant ? success(toListItem(tenant)) : notFound();
  }),
  http.post<never, CreateTenantDto>(apiUrl('/admin/tenants'), async ({ request }) => {
    const dto = await request.json();
    const invalid = invalidBody(dto);
    if (invalid) return invalid;
    if (isNameUsed(dto.name)) return nameUsed();
    const owner = toOwner(dto);
    if (hasLogin(owner.email)) return emailUsed();
    const tenant: MockTenant = {
      id: crypto.randomUUID(),
      name: dto.name.trim(),
      status: dto.send_invite ? 'INVITED' : 'ACTIVE',
      owner,
      logo_url: dto.logo_url,
      users_count: 1,
      dms_status: 'not_connected',
      location: toSavedLocation(dto.location),
      created_at: new Date().toISOString(),
      deletedAt: null,
    };
    TENANTS.unshift(tenant);
    addAudit('tenant.created', tenant.name, `Created with ${tenant.location.name}`);
    if (dto.send_invite) issueInvite(tenant.id);
    else addOwnerAccount(tenant, DEMO_PASSWORD);
    const result: CreatedTenant = {
      tenant: toListItem(tenant),
      email_sent: dto.send_invite ? true : null,
      initial_password: dto.send_invite ? null : DEMO_PASSWORD,
    };
    return created(result, 'Created successfully');
  }),
  http.patch<IdParams, UpdateTenantDto>(
    apiUrl('/admin/tenants/:id'),
    async ({ params, request }) => {
      if (!UUID.test(params.id)) return failure('VALIDATION_FAILED', 'The id must be a UUID');
      const tenant = findTenant(params.id);
      if (!tenant) return notFound();
      const dto = await request.json();
      const invalid = invalidBody(dto);
      if (invalid) return invalid;
      if (isNameUsed(dto.name, tenant.id)) return nameUsed();
      const owner = toOwner(dto);
      // The invite goes to the new email, so it must not have a login yet
      const isNewEmail = owner.email !== tenant.owner.email;
      if (tenant.status === 'INVITED' && isNewEmail && hasLogin(owner.email)) return emailUsed();
      Object.assign(tenant, {
        name: dto.name.trim(),
        owner,
        logo_url: dto.logo_url,
        location: toSavedLocation(dto.location, tenant.location),
      });
      return success(toListItem(tenant), 'Updated successfully');
    },
  ),
  http.patch<IdParams, TenantStatusDto>(
    apiUrl('/admin/tenants/:id/status'),
    async ({ params, request }) => {
      if (!UUID.test(params.id)) return failure('VALIDATION_FAILED', 'The id must be a UUID');
      const tenant = findTenant(params.id);
      if (!tenant) return notFound();
      const { action } = await request.json();
      if (action === 'delete') {
        tenant.deletedAt = new Date().toISOString();
        closeInvites(tenant.id);
        return success(null, 'Deleted successfully');
      }
      if (tenant.status === 'INVITED') {
        return failure('INVALID_STATE', 'The owner has not accepted the invite yet');
      }
      tenant.status = action === 'activate' ? 'ACTIVE' : 'SUSPENDED';
      addAudit(
        tenant.status === 'SUSPENDED' ? 'tenant.suspended' : 'tenant.activated',
        tenant.name,
        tenant.status === 'SUSPENDED' ? 'Deactivated from the Dealerships list' : 'Activated again',
      );
      return success(toListItem(tenant), 'Updated successfully');
    },
  ),
  http.post<IdParams>(apiUrl('/admin/tenants/:id/resend-invite'), ({ params }) => {
    if (!UUID.test(params.id)) return failure('VALIDATION_FAILED', 'The id must be a UUID');
    const tenant = findTenant(params.id);
    if (!tenant) return notFound();
    if (tenant.status !== 'INVITED') {
      return failure('INVALID_STATE', 'The owner has already accepted the invite');
    }
    issueInvite(tenant.id);
    addAudit('invite.resent', tenant.name, `Invite sent again to ${tenant.owner.name}`);
    const result: EmailResult = { email_sent: true };
    return success(result, 'Invite sent to the owner');
  }),
];
