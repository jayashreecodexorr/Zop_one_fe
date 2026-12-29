import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';

/** INVITED until the owner accepts the invite; SUSPENDED is shown as Deactivated. */
export type TenantStatus = 'INVITED' | 'ACTIVE' | 'SUSPENDED';

/** The ZOP DMS link of a dealership: reconnect when the login stopped working. */
export type DmsStatus = 'connected' | 'reconnect' | 'not_connected' | 'paused';

/** Response of GET /admin/tenants/stats. */
export interface TenantStats {
  total: number;
  active: number;
  invited: number;
  suspended: number;
}

/** An inactive location keeps its data, but nobody can pick it any more. */
type LocationStatus = 'ACTIVE' | 'INACTIVE';

interface TenantOwner {
  name: string;
  /** Must not have a login yet (409 ALREADY_EXISTS): no user of any dealership, no super admin. */
  email: string;
  phone: string;
}

/** The `location` of POST and PATCH /admin/tenants. */
export interface LocationDto {
  name: string;
  street_address: string;
  /** A city from GET /cities, or a new one that the backend adds to that list. */
  city: string;
  country: string;
  postal_code: string;
}

/** The only location of a dealership, for example "Cardora Brampton". */
export interface TenantLocation extends Pick<LocationDto, 'name' | 'city'> {
  id: string;
  /** The address parts are null for a dealership saved before they were asked. */
  street_address: string | null;
  country: string | null;
  postal_code: string | null;
  status: LocationStatus;
}

/** A row of GET /admin/tenants. */
export interface TenantListItem {
  id: string;
  /** Unique, for example "Cardora Group". */
  name: string;
  status: TenantStatus;
  owner: TenantOwner;
  /** Uploaded logo; null shows the initials of the name. */
  logo_url: string | null;
  location: TenantLocation;
  /** Users with a login in the dealership, invited ones included. */
  users_count: number;
  dms_status: DmsStatus;
  created_at: string;
}

/** Response of GET /admin/tenants/:id. */
export type TenantDetail = TenantListItem;

/** Body of POST /admin/tenants: one owner and one location. */
export interface CreateTenantDto {
  name: string;
  owner: TenantOwner;
  /** From POST /admin/tenants/logo; null keeps the initials. */
  logo_url: string | null;
  location: LocationDto;
  /** False: no email; the dealership is active and the owner logs in with `initial_password`. */
  send_invite: boolean;
}

/** Body of PATCH /admin/tenants/:id; `location` edits the only location. */
export type UpdateTenantDto = Omit<CreateTenantDto, 'send_invite'>;

/** Response of POST /admin/tenants; the dealership exists even when the email failed. */
export interface CreatedTenant {
  tenant: TenantDetail;
  /** Null when no invite was asked for. */
  email_sent: boolean | null;
  /** The first password of the owner; null when invited. */
  initial_password: string | null;
}

/** Body of PATCH /admin/tenants/:id/status. `delete` is for good and works in any status. */
export interface TenantStatusDto {
  action: 'deactivate' | 'activate' | 'delete';
}

/** One row of GET /cities, the list shared by all dealerships. */
export interface City {
  id: string;
  name: string;
}

export type TenantList = PaginatedList<TenantListItem>;

export interface TenantListArgs extends PageArgs {
  /** Matches the dealership and the owner's name, email and phone. */
  search?: string;
  status?: TenantStatus;
}

export interface TenantArgs<T> {
  id: string;
  body: T;
}

/** Labels of the row icons, also used as its keys. */
export type TenantAction =
  'View in CRM' | 'Edit' | 'Resend invite' | 'Deactivate' | 'Activate' | 'Delete';

/** The actions that ask first. */
export type ConfirmedAction = Extract<TenantAction, 'Deactivate' | 'Activate' | 'Delete'>;

export interface ConfirmCopy {
  title: string;
  /** Follows the name of the dealership. */
  text: string;
  done: string;
}

export interface TenantRowProps {
  tenant: TenantListItem;
  /** The CRM of a dealership is being opened. */
  isOpening: boolean;
  onAction: (tenant: TenantListItem, action: TenantAction) => void;
}

export interface TenantTableProps extends Omit<TenantRowProps, 'tenant'> {
  tenants: TenantListItem[];
}

export interface TenantActionDialogProps {
  tenant: Pick<TenantListItem, 'id' | 'name'>;
  action: ConfirmedAction;
  onClose: () => void;
}

export interface TenantDialogProps {
  /** Edits this dealership; without it a new one is created. */
  id?: string;
  onClose: () => void;
}

export interface TenantFormDialogProps {
  tenant: TenantDetail | undefined;
  onClose: () => void;
}

export interface CityFieldProps {
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
}

/** The open dialog of a dealership: the form (`null` adds one) or a confirm. */
export type TenantDialogState =
  { type: 'form'; id: string | null } | ({ type: 'confirm' } & PendingAction);

/** The dealership and action of an open confirm dialog. */
interface PendingAction {
  tenant: Pick<TenantListItem, 'id' | 'name'>;
  action: ConfirmedAction;
}

/** Response of POST /admin/tenants/logo (multipart field `file`). */
export interface TenantLogo {
  logo_url: string;
}

export interface LogoFieldProps {
  /** The dealership name, for the initials while there is no logo. */
  name: string;
  value: string | null;
  onChange: (logoUrl: string | null) => void;
}

export interface DealershipSwitcherProps {
  /** The dealership being viewed. */
  tenant: Pick<TenantListItem, 'id' | 'name'>;
}

export interface DealershipOptionsProps {
  currentId: string;
  isDisabled: boolean;
  onPick: (id: string) => void;
}

export interface TenantDialogsProps {
  dialog: TenantDialogState | undefined;
  onClose: () => void;
}
