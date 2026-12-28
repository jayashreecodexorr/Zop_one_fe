import { http } from 'msw';
import type {
  AcceptInviteDto,
  CodeSent,
  InviteCodeDto,
  InviteInfo,
  VerifyInviteCodeDto,
} from '@/modules/auth';
import { codeError, dropCode, issueCode } from '../data/codes.data';
import {
  closeInvites,
  isInviteUsed,
  issuePlatformInvite,
  markInviteUsed,
  platformUserOfInvite,
  tenantOfInvite,
} from '../data/invites.data';
import { addMembership } from '../data/locations.data';
import { PLATFORM_USERS } from '../data/platform-users.data';
import { findTenant } from '../data/platform.data';
import { ROLES, SUPER_ADMIN_ROLE } from '../data/roles.data';
import { ACCOUNTS, findAccount } from '../data/users.data';
import { apiUrl, failure, success } from '../mock-utils';
import type { TokenParams } from '../mocks.types';
import { startSession } from './session';

/** A dealership invite works while the dealership waits for its owner. */
const invitedTenant = (token: string) => {
  const tenant = findTenant(tenantOfInvite(token) ?? '');
  return tenant?.status === 'INVITED' ? tenant : undefined;
};

const invitedAdmin = (token: string) => {
  const userId = platformUserOfInvite(token);
  return PLATFORM_USERS.find(({ id, status }) => id === userId && status === 'INVITED');
};

/** The invited person, or undefined when the link was used, replaced or never existed. */
const invitedPerson = (token: string) => invitedTenant(token)?.owner ?? invitedAdmin(token);

const closedLink = (token: string) => failure(isInviteUsed(token) ? 'INVITE_USED' : 'LINK_EXPIRED');

/** The code of an invite is kept under its own key, apart from reset tokens. */
const codeKey = (token: string): string => `invite:${token}`;

const ownerRole = { role_name: ROLES.OWNER.name, permissions: ROLES.OWNER.permissions };

const passwordsDiffer = ({
  password,
  confirm_password: confirmPassword,
}: AcceptInviteDto): boolean => !password || password !== confirmPassword;

const mismatch = () => failure('VALIDATION_FAILED', 'The passwords are not the same');

/** Makes the super admin's login; answers the id of the new user. */
const acceptAdmin = (dto: AcceptInviteDto): string | undefined => {
  const admin = invitedAdmin(dto.token);
  if (!admin) return undefined;
  const { id, name, email } = admin;
  const user = { id, name, email, role_name: SUPER_ADMIN_ROLE, permissions: [], tenant: null };
  ACCOUNTS.push({
    user: { ...user, is_read_only: false },
    password: dto.password ?? '',
    credentialVersion: 1,
  });
  admin.status = 'ACTIVE';
  issuePlatformInvite(id, true);
  return id;
};

export const inviteHandlers = [
  http.get<TokenParams>(apiUrl('/auth/invites/:token'), ({ params }) => {
    const tenant = invitedTenant(params.token);
    const person = invitedPerson(params.token);
    if (!person) return closedLink(params.token);
    const result: InviteInfo = {
      tenant_name: tenant?.name ?? null,
      name: person.name,
      email: person.email,
      has_account: tenant ? findAccount(person.email) !== undefined : false,
    };
    return success(result);
  }),
  http.post<never, InviteCodeDto>(apiUrl('/auth/invites/send-code'), async ({ request }) => {
    const { token } = await request.json();
    if (!invitedPerson(token)) return closedLink(token);
    const result: CodeSent = issueCode(codeKey(token));
    return success(result, 'A code was sent to the invited email');
  }),
  http.post<never, VerifyInviteCodeDto>(
    apiUrl('/auth/invites/verify-code'),
    async ({ request }) => {
      const { token, otp } = await request.json();
      if (!invitedPerson(token)) return closedLink(token);
      const error = codeError(codeKey(token), otp);
      return error ? failure(error) : success(null);
    },
  ),
  // Accepting logs the person in: the code proved the email belongs to them
  http.post<never, AcceptInviteDto>(apiUrl('/auth/accept-invite'), async ({ request }) => {
    const dto = await request.json();
    if (!invitedPerson(dto.token)) return closedLink(dto.token);
    const error = codeError(codeKey(dto.token), dto.otp);
    if (error) return failure(error);
    const tenant = invitedTenant(dto.token);
    let userId: string | undefined;
    if (tenant) {
      const { id, name, owner } = tenant;
      let account = findAccount(owner.email);
      if (!account) {
        if (passwordsDiffer(dto)) return mismatch();
        const scope = { id, name, status: 'ACTIVE' as const };
        const user = { id: crypto.randomUUID(), email: owner.email, name: owner.name };
        account = {
          user: { ...user, ...ownerRole, tenant: scope, is_read_only: false },
          password: dto.password ?? '',
          credentialVersion: 1,
        };
        ACCOUNTS.push(account);
      }
      const membership = { dealer_id: id, name, roleKey: 'OWNER' as const, locationIds: null };
      addMembership(account.user.id, membership);
      tenant.status = 'ACTIVE';
      closeInvites(id);
      userId = account.user.id;
    } else {
      if (passwordsDiffer(dto)) return mismatch();
      userId = acceptAdmin(dto);
    }
    if (!userId) return closedLink(dto.token);
    dropCode(codeKey(dto.token));
    markInviteUsed(dto.token);
    return startSession(userId, 'Invite accepted');
  }),
];
