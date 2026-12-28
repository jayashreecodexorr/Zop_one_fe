import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';

/** INVITED until the person accepts the email; an inactive super admin cannot log in. */
export type PlatformUserStatus = 'INVITED' | 'ACTIVE' | 'INACTIVE';

/** A row of GET /admin/users: one super admin of the platform. */
export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  status: PlatformUserStatus;
  /** Null until the first login. */
  last_login_at: string | null;
  created_at: string;
}

/** Body of POST /admin/users; the person gets an invite email to set a password. */
export interface CreatePlatformUserDto {
  name: string;
  email: string;
}

/** Body of PATCH /admin/users/:id/status. */
export interface PlatformUserStatusDto {
  status: Exclude<PlatformUserStatus, 'INVITED'>;
}

export interface PlatformUserStatusArgs {
  id: string;
  body: PlatformUserStatusDto;
}

export type PlatformUserList = PaginatedList<PlatformUser>;

export interface PlatformUserListArgs extends PageArgs {
  /** Matches the name and email. */
  search?: string;
}

export type PlatformUserAction = 'Resend invite' | 'Deactivate' | 'Activate';

export interface PlatformUserTableProps {
  users: PlatformUser[];
  onAction: (user: PlatformUser, action: PlatformUserAction) => void;
}

export interface AddPlatformUserDialogProps {
  onClose: () => void;
}

export interface PlatformUserStatusDialogProps {
  user: PlatformUser;
  onClose: () => void;
}
