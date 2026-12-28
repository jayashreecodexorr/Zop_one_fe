import type { CurrentUser } from '@/modules/auth';

/** A location of the tenant; a dealership has one. */
export interface Location {
  id: string;
  name: string;
}

/** Response of GET /auth/workspace. */
export interface Workspace {
  /** Only the locations of the current tenant that the user may see. */
  locations: Location[];
}

/** One dealership login: the dealership, its single location and the role of that login. */
export interface AccountSummary {
  user_id: string;
  email: string;
  dealer_id: string;
  tenant_name: string;
  location_name: string;
  role_name: string;
}

/** reauth_required: the linked user changed their password since the link was saved. */
type LinkStatus = 'active' | 'reauth_required';

export interface LinkedAccount extends AccountSummary {
  status: LinkStatus;
}

/**
 * Response of GET /auth/accounts: the account that logged in (also while working in a linked one)
 * and its links. A linked account never lists the account that linked it.
 */
export interface AccountList {
  origin: AccountSummary;
  links: LinkedAccount[];
}

/** Body of POST /auth/accounts/link: signs in to the other account and saves the link (also to re-auth). */
export interface LinkAccountDto {
  email: string;
  password: string;
}

/** Body of POST /auth/accounts/switch: a linked user, or the origin user to switch back. */
export interface SwitchAccountDto {
  user_id: string;
}

export interface WorkspaceState {
  /** Sent as ?locationId on the lists of a location (BY_LOCATION); null is all the user's locations. */
  location_id: string | null;
}

export interface AccountSwitcherProps {
  user: CurrentUser;
}

export interface AddAccountPageProps {
  initialEmail: string;
  /** The linked user changed their password: the email is fixed and the reason is shown. */
  isReauth: boolean;
}

export interface AccountOptionProps {
  account: AccountSummary;
  isCurrent: boolean;
  isDisabled: boolean;
  /** Shown under the name, for example "Password changed". */
  note?: string;
  onPick: () => void;
}

export interface LocationFilter {
  locations: Location[];
  /** Undefined while all locations are shown. */
  location: Location | undefined;
  change: (id: string | null) => void;
}
