import type { CurrentUser } from '@/modules/auth';
import type { Location } from '@/modules/workspace';
import type { MockMembership } from '../mocks.types';
import { branchesOf, CARDORA_ID, LOCATIONS, TENANTS } from './platform.data';
import { ROLES } from './roles.data';
import { NORTHWAY_OWNER, USERS } from './users.data';

const CARDORA = { dealer_id: CARDORA_ID, name: 'Cardora Group' };

/** Who works in which dealership. An owner reaches another dealership only through a linked account. */
const BRAMPTON = [LOCATIONS.brampton.id];
const NORTHWAY = TENANTS.find(({ name }) => name === 'Northway Motors');
const MEMBERSHIPS: Record<string, MockMembership[]> = {
  [USERS.harpreet.id]: [{ ...CARDORA, roleKey: 'OWNER', locationIds: null }],
  ...(NORTHWAY && {
    [NORTHWAY_OWNER.id]: [
      { dealer_id: NORTHWAY.id, name: NORTHWAY.name, roleKey: 'OWNER', locationIds: null },
    ],
  }),
  [USERS.priya.id]: [
    {
      ...CARDORA,
      roleKey: 'SALES_MANAGER',
      locationIds: [LOCATIONS.brampton.id, LOCATIONS.mississauga.id],
    },
  ],
  [USERS.devin.id]: [{ ...CARDORA, roleKey: 'SALES', locationIds: BRAMPTON }],
  [USERS.laura.id]: [{ ...CARDORA, roleKey: 'SALES', locationIds: BRAMPTON }],
  [USERS.vivek.id]: [{ ...CARDORA, roleKey: 'SALES', locationIds: BRAMPTON }],
  [USERS.sam.id]: [{ ...CARDORA, roleKey: 'BDC', locationIds: null }],
  [USERS.mia.id]: [{ ...CARDORA, roleKey: 'RECEPTIONIST', locationIds: BRAMPTON }],
};

const isOpen = ({ dealer_id: tenantId }: MockMembership): boolean =>
  TENANTS.some((item) => item.id === tenantId && item.status === 'ACTIVE' && !item.deletedAt);

/** Memberships of dealerships that are active; suspended and deleted ones cannot be opened. */
const membershipsOf = (userId: string): MockMembership[] =>
  (MEMBERSHIPS[userId] ?? []).filter(isOpen);

/** True when the user belongs to dealerships, but every one of them is suspended. */
export const isOnlySuspended = (userId: string): boolean =>
  (MEMBERSHIPS[userId]?.length ?? 0) > 0 && membershipsOf(userId).length === 0;

export const addMembership = (userId: string, membership: MockMembership): void => {
  MEMBERSHIPS[userId] = [...(MEMBERSHIPS[userId] ?? []), membership];
};

export const activeMembershipOf = (userId: string): MockMembership | undefined =>
  membershipsOf(userId)[0];

/** The user as GET /auth/me answers: with the tenant they work in now and their role there. */
export const withActiveTenant = (user: CurrentUser): CurrentUser => {
  const active = !user.is_read_only && activeMembershipOf(user.id);
  return active && user.tenant
    ? {
        ...user,
        role_name: ROLES[active.roleKey].name,
        permissions: ROLES[active.roleKey].permissions,
        tenant: { id: active.dealer_id, name: active.name, status: 'ACTIVE' },
      }
    : user;
};

/** Active locations of the current tenant that the user may see; a super admin sees all. */
export const locationsOf = (user: CurrentUser): Location[] => {
  const active = activeMembershipOf(user.id);
  const tenantId = user.is_read_only ? user.tenant?.id : active?.dealer_id;
  const tenant = TENANTS.find(({ id }) => id === tenantId);
  return (tenant ? branchesOf(tenant) : [])
    .filter(({ id, status }) => status === 'ACTIVE' && (active?.locationIds?.includes(id) ?? true))
    .map(({ id, name }) => ({ id, name }));
};

/** The location of each seeded lead: every third one is in Mississauga. */
export const locationOfLead = (index: number): Location =>
  index % 3 === 2 ? LOCATIONS.mississauga : LOCATIONS.brampton;
