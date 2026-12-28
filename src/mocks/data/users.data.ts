import { DEMO_ACCOUNTS, DEMO_PASSWORD, type CurrentUser } from '@/modules/auth';
import type { UserSummary } from '@/shared/types/user.types';
import type { RoleKey, ViewedTenant } from '../mocks.types';
import type { MockAccount, MockLinkToken, MockViewToken } from '../session.types';
import { ROLES, SUPER_ADMIN_ROLE, VIEW_PERMISSIONS } from './roles.data';

const TOKEN_PREFIX = 'Bearer ';

/** The team of Cardora Group; `title` is the role shown next to the name. */
export const USERS = {
  harpreet: { id: '5b2e9c41-0a6f-4d7e-8c13-9f4a2b6d1e07', name: 'Harpreet Gill', title: 'Owner' },
  priya: { id: '7d1a4f63-2c8e-4b95-a0f7-3e6c9b2d4a08', name: 'Priya Nair', title: 'Sales Manager' },
  devin: { id: '3f0c1a52-7b1e-4c55-9d0a-1f6f2b7c9e01', name: 'Devin Singh', title: 'Sales' },
  laura: { id: 'c1b7f3d4-9e28-4a6d-8f35-2d9b0a4c6e03', name: 'Laura Kim', title: 'Sales' },
  vivek: { id: 'e59a2c60-1d47-4b83-a7c2-7e8f1b3d5a04', name: 'Vivek Rao', title: 'Sales' },
  sam: { id: '8a4de7b9-52c6-4f0b-b1de-6c0e3d5a7f02', name: 'Sam Ortiz', title: 'BDC' },
  mia: { id: '2c9f6e18-3b7a-4d40-9e25-6a1d8c3f5b09', name: 'Mia Lopez', title: 'Receptionist' },
} satisfies Record<string, UserSummary>;

export const DEALERSHIP = 'Cardora Brampton';

/** A user of Cardora Group with the permissions of the role there. */
const crmUser = (person: UserSummary, email: string, roleKey: RoleKey): CurrentUser => ({
  id: person.id,
  email,
  name: person.name,
  role_name: ROLES[roleKey].name,
  permissions: ROLES[roleKey].permissions,
  tenant: { id: '3f6b2c1e-8a4d-4e7f-9b21-5c0d7e8a9f10', name: 'Cardora Group', status: 'ACTIVE' },
  is_read_only: false,
});

export const OWNER = crmUser(USERS.harpreet, DEMO_ACCOUNTS.owner.email, 'OWNER');

/** Owner of Northway Motors, a separate dealership the demo owner can link as a second account. */
export const NORTHWAY_OWNER = crmUser(
  {
    id: '9e3b7c25-6d1f-4a8e-b2c4-1f7a5d3e9b06',
    name: DEMO_ACCOUNTS.northwayOwner.name,
    title: 'Owner',
  },
  DEMO_ACCOUNTS.northwayOwner.email,
  'OWNER',
);

export const SUPER_ADMIN: CurrentUser = {
  id: '0d6e8b1f-4c3a-4e97-92b5-5a7c9d1e3f05',
  email: DEMO_ACCOUNTS.superAdmin.email,
  name: DEMO_ACCOUNTS.superAdmin.name,
  role_name: SUPER_ADMIN_ROLE,
  permissions: [],
  tenant: null,
  is_read_only: false,
};

const account = (user: CurrentUser): MockAccount => ({
  user,
  password: DEMO_PASSWORD,
  credentialVersion: 1,
});

/** Who can log in. Accepting an invite adds a new account here. */
export const ACCOUNTS: MockAccount[] = [
  account(SUPER_ADMIN),
  account(OWNER),
  account(NORTHWAY_OWNER),
  account(crmUser(USERS.priya, DEMO_ACCOUNTS.manager.email, 'SALES_MANAGER')),
  account(crmUser(USERS.devin, DEMO_ACCOUNTS.devin.email, 'SALES')),
  account(crmUser(USERS.laura, DEMO_ACCOUNTS.laura.email, 'SALES')),
  account(crmUser(USERS.vivek, DEMO_ACCOUNTS.vivek.email, 'SALES')),
  account(crmUser(USERS.sam, DEMO_ACCOUNTS.bdc.email, 'BDC')),
  account(crmUser(USERS.mia, DEMO_ACCOUNTS.receptionist.email, 'RECEPTIONIST')),
];
export const findAccount = (email: string): MockAccount | undefined =>
  ACCOUNTS.find(({ user }) => user.email === email.trim().toLowerCase());

/** Read-only tokens of super admins: who looks, and at which dealership. */
const viewTokens = new Map<string, MockViewToken>();

/** One token for each super admin and dealership while the view is open, as the backend reuses it. */
export const openViewToken = (adminId: string, tenant: ViewedTenant): string => {
  const token = `view_${adminId}_${tenant.id}`;
  viewTokens.set(token, { adminId, tenant });
  return token;
};

/** Tokens of linked accounts: the user worked as, and originUserId, who logged in. */
const linkTokens = new Map<string, MockLinkToken>();

export const openLinkToken = (originUserId: string, userId: string): string => {
  const token = `link_${originUserId}_${userId}`;
  linkTokens.set(token, { originUserId, user_id: userId });
  return token;
};

const tokenOf = (request: Request): string =>
  request.headers.get('Authorization')?.replace(TOKEN_PREFIX, '') ?? '';

/** The logged-in user of a request. The mock access token is the user's id, or a view session. */
export const userOf = (request: Request): CurrentUser | undefined => {
  const token = tokenOf(request);
  const viewed = viewTokens.get(token);
  const userId = viewed?.adminId ?? linkTokens.get(token)?.user_id ?? token;
  const user = ACCOUNTS.find((account) => account.user.id === userId)?.user;
  return user && viewed
    ? { ...user, tenant: viewed.tenant, is_read_only: true, permissions: VIEW_PERMISSIONS }
    : user;
};

/** The user who logged in; while in a linked account the token carries their id as originUserId. */
export const originIdOf = (request: Request): string | undefined => {
  const token = tokenOf(request);
  return linkTokens.get(token)?.originUserId ?? userOf(request)?.id;
};

export const crmUserOf = (request: Request): CurrentUser => userOf(request) ?? OWNER;
