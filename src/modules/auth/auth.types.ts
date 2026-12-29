import type { ReactNode } from 'react';
import type { TenantStatus } from '@/modules/admin/tenants';
import type { FormField } from '@/shared/types/form.types';

export interface LoginDto {
  email: string;
  password: string;
}

export interface ForgotPasswordDto {
  email: string;
}

/** Answer of every request that emails a code. */
export interface CodeSent {
  /** Seconds until the code stops working: 600. */
  expires_in: number;
}

export interface ForgotPasswordResult extends CodeSent {
  /** Belongs to the emailed code; a new code comes with a new token. Unknown emails get one too. */
  token: string;
}

/** Body of POST /auth/verify-reset-code: checks the code before the new password is asked. */
export interface VerifyResetCodeDto {
  token: string;
  otp: string;
}

export interface ResetPasswordDto {
  token: string;
  otp: string;
  password: string;
}

export interface LoginResult {
  access_token: string;
  expires_in: number;
}

/** Response of GET /auth/invites/:token. */
export interface InviteInfo {
  /** Null for a new super admin, who joins the platform and not one dealership. */
  tenant_name: string | null;
  name: string;
  email: string;
  /** True when this email already has a login: the person only joins, without a new password. */
  has_account: boolean;
}

/** Body of POST /auth/invites/send-code, which emails a code to the invited email. */
export interface InviteCodeDto {
  token: string;
}

/** Body of POST /auth/invites/verify-code: checks the code before the password is asked. */
export interface VerifyInviteCodeDto extends InviteCodeDto {
  otp: string;
}

/**
 * Body of POST /auth/accept-invite; the answer is a LoginResult, so the person is logged in. The
 * passwords are sent only when the email has no login yet.
 */
export interface AcceptInviteDto extends VerifyInviteCodeDto {
  password?: string;
  confirm_password?: string;
}

/** Body of POST /auth/change-password. */
export interface ChangePasswordDto {
  current_password: string;
  /** Must differ from the current one. */
  new_password: string;
}

/**
 * What a user may do. The backend sends the list of the user's role in GET /auth/me; the code
 * checks permissions only, never role names, because roles are set up per dealership.
 */
export type Permission =
  | 'dashboard.view'
  | 'leads.view'
  | 'leads.viewAll'
  | 'leads.create'
  /** Every change of a lead: edit, status, next action, appointment, check-in/out, sold, items. */
  | 'leads.update'
  | 'leads.assign'
  | 'leads.markSold'
  /** Shows the full SIN and driver's licence number of a credit applicant. */
  | 'credit.viewSensitive'
  | 'opportunities.view'
  | 'deals.view'
  | 'customers.view'
  | 'inventory.view'
  | 'appointments.view'
  | 'appointments.book'
  | 'showroom.manage'
  | 'tasks.view'
  | 'bdcQueue.view'
  /** Works the queue (call, book); without it the queue is a read-only monitor. */
  | 'bdcQueue.work'
  | 'conversations.view'
  | 'teamChat.view'
  | 'reports.view'
  | 'reports.team'
  | 'integrations.manage'
  | 'users.invite'
  | 'roles.manage'
  | 'dealership.manage';

/** One permission, or a list of which any one is enough. */
export type PermissionNeed = Permission | readonly Permission[];

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  /** Name of the role in the current dealership, for example "Sales Manager"; shown only. */
  role_name: string;
  /** Empty for a super admin outside a dealership; view permissions only in a read-only view. */
  permissions: Permission[];
  /** Null for a super admin, who belongs to the platform and not to one tenant. */
  tenant: { id: string; name: string; status: TenantStatus } | null;
  /** True while a super admin looks at a dealership: the backend refuses every change. */
  is_read_only: boolean;
}

/** Body of POST /admin/view-sessions; the answer is a read-only LoginResult for that dealership. */
export interface ViewSessionDto {
  dealer_id: string;
}

export interface AuthState {
  /** Kept in memory only, never in localStorage, so scripts cannot steal it. */
  accessToken: string | null;
}

export interface DemoAccount {
  name: string;
  /** Shown next to the name on the mock sign-in list. */
  role: string;
  email: string;
}

export interface OtpBoxesProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  isDisabled?: boolean;
}

/** An emailed code and the time it stops working, in milliseconds. */
export interface SentCode {
  token: string;
  expires_at: number;
}

export interface CodeStepProps {
  expiresAt: number;
  submitLabel: string;
  error: { message?: string } | undefined;
  isBusy: boolean;
  isResending: boolean;
  onVerify: (otp: string) => void;
  onResend: () => void;
}

export type InviteStep = 'verify' | 'password' | 'done';

export interface StrengthLevel {
  label: string;
  /** Class of the filled parts of the bar. */
  color: string;
}

export interface PasswordStrengthProps {
  password: string;
}

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  children: ReactNode;
}

export interface AuthLinkProps {
  href: string;
  children: ReactNode;
}

export interface NewPasswordValues {
  password: string;
  confirmation: string;
}

export interface NewPasswordFieldsProps {
  field: (name: keyof NewPasswordValues) => FormField;
}

export interface ResetPasswordFormProps {
  token: string;
  otp: string;
  /** Back to the code, for example when it expired meanwhile. */
  onBack: () => void;
}

export interface InviteWizardProps {
  token: string;
  invite: InviteInfo;
}

export interface InvitePasswordStepProps {
  error: { message?: string } | undefined;
  isBusy: boolean;
  onSubmit: (values: NewPasswordValues) => Promise<void>;
}

export interface InviteDoneProps {
  invite: InviteInfo;
}

export interface ChangePasswordValues extends NewPasswordValues {
  current: string;
}
