import type { CurrentUser } from '@/modules/auth';
import type { UserSummary } from '@/shared/types/user.types';

const TOKEN_PREFIX = 'Bearer ';

/** The team of the demo data; `title` is the role shown next to the name. */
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

/** Who is logged in, by access token, as the real GET /auth/me answered. */
const signedIn = new Map<string, CurrentUser>();

export const tokenOf = (request: Request): string =>
  request.headers.get('Authorization')?.replace(TOKEN_PREFIX, '') ?? '';

export const isKnownToken = (token: string): boolean => signedIn.has(token);

/**
 * The demo records belong to the demo team, so a real user sees those of the demo person with the
 * same kind of work. Name and permissions stay the user's own.
 */
const demoIdOf = ({ permissions, is_read_only: isReadOnly }: CurrentUser): string => {
  const may = (permission: CurrentUser['permissions'][number]) => permissions.includes(permission);
  if (isReadOnly || may('dealership.manage')) return USERS.harpreet.id;
  if (may('leads.assign')) return USERS.priya.id;
  if (!may('leads.update')) return USERS.mia.id;
  return may('bdcQueue.view') ? USERS.sam.id : USERS.devin.id;
};

export const rememberUser = (token: string, user: CurrentUser): void => {
  signedIn.set(token, user.tenant ? { ...user, id: demoIdOf(user) } : user);
};

/** The logged-in user of a request; undefined without a login. */
export const userOf = (request: Request): CurrentUser | undefined => signedIn.get(tokenOf(request));

const NOBODY: CurrentUser = {
  id: '',
  email: '',
  name: '',
  role_name: '',
  permissions: [],
  tenant: null,
  is_read_only: false,
};

export const crmUserOf = (request: Request): CurrentUser => userOf(request) ?? NOBODY;
