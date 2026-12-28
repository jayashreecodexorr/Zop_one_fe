import type { EmailResult } from '@/shared/types/api.types';
import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';

/** INVITED until the owner accepts the invite; a super admin can suspend an active dealership. */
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
  /** A city from GET /cities, or a new one that the backend adds to that list. */
  city: string;
}

/** The only location of a dealership, for example "Cardora Brampton". */
export interface TenantLocation extends LocationDto {
  id: string;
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
}

/** Body of PATCH /admin/tenants/:id; `location` edits the only location. */
export type UpdateTenantDto = CreateTenantDto;

/** Response of POST /admin/tenants; the dealership exists even when the email failed. */
export interface CreatedTenant extends EmailResult {
  tenant: TenantDetail;
}

/** Body of PATCH /admin/tenants/:id/status. */
export interface TenantStatusDto {
  status: Exclude<TenantStatus, 'INVITED'>;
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

/** Labels of the row menu, also used as its keys. */
export type TenantAction =
  'View details' | 'Edit' | 'Resend invite' | 'Suspend' | 'Activate' | 'Delete';

/** The actions that ask first. */
export type ConfirmedAction = Extract<TenantAction, 'Suspend' | 'Activate' | 'Delete'>;

export interface ConfirmCopy {
  title: string;
  /** Follows the name of the dealership. */
  text: string;
  done: string;
}

export interface TenantRowProps {
  tenant: TenantListItem;
  onAction: (tenant: TenantListItem, action: TenantAction) => void;
}

export interface TenantTableProps extends Omit<TenantRowProps, 'tenant'> {
  tenants: TenantListItem[];
}

export interface TenantActionDialogProps {
  tenant: Pick<TenantListItem, 'id' | 'name'>;
  action: ConfirmedAction;
  /** Called after the action is saved; deleting also leaves the details page. */
  onDone?: () => void;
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

export interface TenantPageProps {
  id: string;
}

export interface TenantSummaryProps {
  tenant: TenantDetail;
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

export interface TenantDialogsProps {
  dialog: TenantDialogState | undefined;
  onClose: () => void;
  /** Called after a delete, for example to leave the details page. */
  onDeleted?: () => void;
}
