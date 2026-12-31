import type { ReactNode } from 'react';
import type { Permission } from '@/modules/auth';

type TeamTab = 'members' | 'teams' | 'roles';

/** A tab of Users; it shows only with its permission. */
export interface TeamTabItem {
  value: TeamTab;
  label: string;
  permission: Permission;
}

export interface TeamPageProps {
  tab: TeamTab;
}

/** disabled (shown as Deactivated): cannot sign in; the leads and activity of the member stay. */
export type MemberStatus = 'active' | 'invited' | 'disabled';
export type MemberStatusFilter = 'all' | MemberStatus;

/** What a member row can do; each shows only when it fits the member. */
export type MemberAction =
  | 'Edit'
  | 'Message'
  | 'Change role'
  | 'Change team'
  | 'Reassign open leads'
  | 'Deactivate'
  | 'Enable'
  | 'Resend invite'
  | 'Cancel invite';

/** The actions shown as icons on a member row. */
export type DirectAction = Extract<MemberAction, 'Edit' | 'Message'>;

interface MemberInvite {
  sent_at: string;
  expires_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role_id: string;
  role_name: string;
  /** Has the role that keeps every permission: the role stays and the member is never deactivated. */
  is_locked: boolean;
  /** A member can be in more than one team, or in none. */
  team_ids: string[];
  status: MemberStatus;
  /** Last sign-in or request; null before the first one. */
  last_active_at: string | null;
  open_leads_count: number;
  /** Only while invited. */
  invite: MemberInvite | null;
}

interface RoleOption {
  id: string;
  name: string;
}

/** A group of members, for example Sales; the lead is one of its members or nobody. */
export interface Team {
  id: string;
  name: string;
  lead_user_id: string | null;
}

/** Response of GET /settings/team. */
export interface TeamList {
  members: TeamMember[];
  roles: RoleOption[];
  teams: Team[];
}

/** Body of POST /settings/team/invites: the member works in this dealership only. */
export interface InviteUserDto {
  name: string;
  email: string;
  role_id: string;
  team_ids: string[];
}

/** Body of PATCH /settings/team/:id; the role of a locked member cannot change (409). */
export type UpdateMemberDto = Partial<Omit<InviteUserDto, 'name' | 'email'>>;

export interface UpdateMemberArgs extends UpdateMemberDto {
  id: string;
}

/** Body of POST /settings/team/:id/disable: the open leads go to this member, or stay unassigned. */
export interface DisableMemberDto {
  reassign_to_id: string | null;
}

export interface DisableMemberArgs extends DisableMemberDto {
  id: string;
}

/** Body of POST /settings/team/:id/reassign-leads; the answer says how many moved. */
export interface ReassignLeadsDto {
  to_user_id: string;
}

export interface ReassignLeadsArgs extends ReassignLeadsDto {
  id: string;
}

export interface ReassignResult {
  moved: number;
}

/** Body of POST /settings/teams and PATCH /settings/teams/:id; memberIds replaces the members. */
export interface TeamDto {
  name: string;
  lead_user_id: string | null;
  member_ids: string[];
}

export interface UpdateTeamArgs extends TeamDto {
  id: string;
}

export interface MemberFilters {
  status: MemberStatusFilter;
  role_id: string | undefined;
  teamId: string | undefined;
}

/** The tabs of Users, shown in the head of the box of each tab. */
export interface TeamTabProps {
  tabs: ReactNode;
}

/** The one white box of Users: the tabs and an action on top, the list below scrolls. */
export interface TeamBoxProps extends TeamTabProps {
  action: ReactNode;
  children: ReactNode;
}

export interface TeamListProps {
  team: TeamList;
}

/** Without the team, grey rows show while it loads. */
export interface MembersTableProps extends Partial<TeamListProps> {
  members?: TeamMember[] | undefined;
  onAction?: (member: TeamMember, action: MemberAction) => void;
}

export interface MemberActionsMenuProps {
  member: TeamMember;
  actions: readonly MemberAction[];
  onAction: (action: MemberAction) => void;
}

export interface CancelInviteDialogProps {
  member: TeamMember;
  onClose: () => void;
}

/** The dialog a member action opens; the other actions run at once. */
export type MemberDialogKind = 'edit' | 'deactivate' | 'reassign' | 'cancel';

export interface OpenMemberDialog {
  kind: MemberDialogKind;
  member: TeamMember;
}

export interface MemberDialogProps extends TeamListProps {
  member: TeamMember;
  onClose: () => void;
}

export interface TeamDialogProps extends TeamListProps {
  /** Null adds a new team. */
  editing: Team | null;
  onClose: () => void;
}

export interface SettingsRole extends RoleOption {
  is_custom: boolean;
  /** The role that keeps every permission, so the dealership never locks itself out; it cannot change. */
  is_locked: boolean;
  permissions: Permission[];
}

/** One row of the permission matrix: every permission of `needs`, and none of `without`. */
export interface PermissionRow {
  /** The part of the CRM, a heading of the matrix. */
  group: string;
  label: string;
  needs: readonly Permission[];
  without?: Permission;
}

/** Body of POST /settings/roles, and of PATCH /settings/roles/:id. */
export interface CreateRoleDto {
  name: string;
  permissions: Permission[];
}

export interface UpdateRoleArgs extends CreateRoleDto {
  id: string;
}

/** Response of GET /settings/profile. */
export interface DealershipProfile {
  name: string;
  legal_name: string;
  owner_name: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  timezone: string;
  currency: string;
  tax_rate: string;
}

export interface InviteUserDialogProps extends TeamListProps {
  /** Null invites someone new. */
  member: TeamMember | null;
  onClose: () => void;
}

export interface RoleDialogProps {
  /** Null adds a custom role. */
  role: SettingsRole | null;
  onClose: () => void;
}

export interface ProfileField {
  key: keyof DealershipProfile;
  label: string;
}
