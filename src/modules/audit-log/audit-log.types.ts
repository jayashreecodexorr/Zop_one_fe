export type AuditAction =
  | 'tenant.created'
  | 'tenant.updated'
  | 'tenant.suspended'
  | 'tenant.activated'
  | 'invite.resent'
  | 'view.started'
  | 'location.added'
  | 'platform_user.invited';

interface AuditActor {
  name: string;
  email: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: AuditActor;
  action: AuditAction;
  /** Name of the dealership; null for platform changes. */
  tenant: string | null;
  details: string;
}

/** Query of GET /admin/audit-log; every filter is optional. */
export interface AuditArgs {
  action?: AuditAction | undefined;
  tenant?: string | undefined;
  search?: string | undefined;
}

/** Response of GET /admin/audit-log, newest first, with the names the filters offer. */
export interface AuditList {
  items: AuditEntry[];
  tenants: string[];
}
