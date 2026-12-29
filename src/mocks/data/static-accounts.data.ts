import { DEMO_ACCOUNTS, type CurrentUser } from '@/modules/auth';
import type { MockTenant } from '../mocks.types';
import { VIEW_PERMISSIONS, ROLES } from './roles.data';
import { TENANTS } from './static-tenants.data';
import { USERS } from './users.data';

const CARDORA: MockTenant = { id: 'tenant-cardora', name: 'Cardora Group', status: 'ACTIVE' };
const VIEW_PREFIX = 'view:';

/** The person and the permissions behind each demo login; a super admin has neither. */
const CRM_ROLES = {
  owner: [USERS.harpreet.id, ROLES.OWNER],
  manager: [USERS.priya.id, ROLES.SALES_MANAGER],
  sales: [USERS.devin.id, ROLES.SALES],
  bdc: [USERS.sam.id, ROLES.BDC],
  reception: [USERS.mia.id, ROLES.RECEPTIONIST],
} as const;

/** Who can log in on the static demo. */
const STATIC_USERS: readonly CurrentUser[] = DEMO_ACCOUNTS.map(({ key, name, email, role }) => {
  if (key === 'admin') {
    return {
      id: 'super-admin',
      email,
      name,
      role_name: role,
      permissions: [],
      tenant: null,
      is_read_only: false,
    };
  }
  const [id, { name: roleName, permissions }] = CRM_ROLES[key];
  return {
    id,
    email,
    name,
    role_name: roleName,
    permissions,
    tenant: CARDORA,
    is_read_only: false,
  };
});

export const findStaticUser = (email: string): CurrentUser | undefined =>
  STATIC_USERS.find((user) => user.email === email.trim().toLowerCase());

export const viewTokenOf = (tenantId: string): string => `${VIEW_PREFIX}${tenantId}`;

/** The token is the id of the user, or the dealership a super admin looks at. */
export const staticUserOf = (token: string): CurrentUser | undefined => {
  if (!token.startsWith(VIEW_PREFIX)) return STATIC_USERS.find(({ id }) => id === token);
  const admin = STATIC_USERS.find(({ tenant }) => tenant === null);
  const tenant = TENANTS.find(({ id }) => id === token.slice(VIEW_PREFIX.length));
  if (!admin || !tenant) return undefined;
  const { id, name, status } = tenant;
  return {
    ...admin,
    tenant: { id, name, status },
    permissions: VIEW_PERMISSIONS,
    is_read_only: true,
  };
};
