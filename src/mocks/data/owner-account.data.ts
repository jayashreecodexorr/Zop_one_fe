import type { MockAccount } from '../session.types';
import type { MockTenant } from '../mocks.types';
import { addMembership } from './locations.data';
import { ROLES } from './roles.data';
import { ACCOUNTS } from './users.data';

/** Gives the owner of a dealership a login with this password. */
export const addOwnerAccount = ({ id, name, owner }: MockTenant, password: string): MockAccount => {
  const account: MockAccount = {
    user: {
      id: crypto.randomUUID(),
      email: owner.email,
      name: owner.name,
      role_name: ROLES.OWNER.name,
      permissions: ROLES.OWNER.permissions,
      tenant: { id, name, status: 'ACTIVE' },
      is_read_only: false,
    },
    password,
    credentialVersion: 1,
  };
  ACCOUNTS.push(account);
  addMembership(account.user.id, { dealer_id: id, name, roleKey: 'OWNER', locationIds: null });
  return account;
};
