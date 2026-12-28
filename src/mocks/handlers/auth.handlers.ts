import { http } from 'msw';
import type {
  ChangePasswordDto,
  ForgotPasswordDto,
  ForgotPasswordResult,
  LoginDto,
  ResetPasswordDto,
  VerifyResetCodeDto,
} from '@/modules/auth';
import { codeError, dropCode, issueCode } from '../data/codes.data';
import { isOnlySuspended, withActiveTenant } from '../data/locations.data';
import { isInactivePlatformUser } from '../data/platform-users.data';
import { ACCOUNTS, findAccount, originIdOf, userOf } from '../data/users.data';
import { apiUrl, failure, success } from '../mock-utils';
import type { MockAccount } from '../session.types';
import { MEMBERS } from '../data/settings.data';
import { clearEnded, DISABLED_REASON, endedReasonOf, startSession, unauthorized } from './session';

/** The account of every forgot-password token. */
const passwordResets = new Map<string, MockAccount>();

export const authHandlers = [
  http.post<never, LoginDto>(apiUrl('/auth/login'), async ({ request }) => {
    const { email, password } = await request.json();
    const account = findAccount(email);
    if (account?.password !== password) return failure('INVALID_CREDENTIALS');
    const { user } = account;
    if (isInactivePlatformUser(user.email)) return failure('ACCOUNT_INACTIVE');
    if (isOnlySuspended(user.id)) return failure('TENANT_SUSPENDED');
    const isDisabled =
      MEMBERS.some((member) => member.user.id === user.id && member.status === 'disabled') ||
      endedReasonOf(user.id) === DISABLED_REASON;
    if (isDisabled) return failure('ACCOUNT_INACTIVE', DISABLED_REASON);
    clearEnded(user.id);
    return startSession(user.id, 'Logged in successfully');
  }),
  http.get<never>(apiUrl('/auth/me'), ({ request }) => {
    const user = userOf(request);
    return user ? success(withActiveTenant(user)) : unauthorized();
  }),
  http.post<never, ChangePasswordDto>(apiUrl('/auth/change-password'), async ({ request }) => {
    const user = userOf(request);
    const account = ACCOUNTS.find((item) => item.user.id === user?.id);
    if (!account) return unauthorized();
    if (originIdOf(request) !== account.user.id) {
      return failure('FORBIDDEN', 'Switch back to your own account to change your password');
    }
    const { current_password: currentPassword, new_password: newPassword } = await request.json();
    if (currentPassword !== account.password) {
      return failure('VALIDATION_FAILED', 'The current password is not correct');
    }
    if (newPassword === currentPassword) {
      return failure('VALIDATION_FAILED', 'The new password must differ from the current one');
    }
    account.password = newPassword;
    account.credentialVersion += 1;
    return success(null, 'Password changed');
  }),
  // An unknown email gets a token too, so nobody can find out who has an account
  http.post<never, ForgotPasswordDto>(apiUrl('/auth/forgot-password'), async ({ request }) => {
    const { email } = await request.json();
    const token = crypto.randomUUID();
    const account = findAccount(email);
    if (account) passwordResets.set(token, account);
    const result: ForgotPasswordResult = { token, ...issueCode(token) };
    return success(result, 'If this email is registered, an OTP has been sent to it');
  }),
  http.post<never, VerifyResetCodeDto>(apiUrl('/auth/verify-reset-code'), async ({ request }) => {
    const { token, otp } = await request.json();
    const error = passwordResets.has(token) ? codeError(token, otp) : 'OTP_INVALID';
    return error ? failure(error) : success(null);
  }),
  http.post<never, ResetPasswordDto>(apiUrl('/auth/reset-password'), async ({ request }) => {
    const { token, otp, password } = await request.json();
    const account = passwordResets.get(token);
    const error = account ? codeError(token, otp) : 'OTP_EXPIRED';
    if (error || !account) return failure(error ?? 'OTP_EXPIRED');
    account.password = password;
    account.credentialVersion += 1;
    passwordResets.delete(token);
    dropCode(token);
    return success(null, 'Password changed. Please log in with your new password');
  }),
];
