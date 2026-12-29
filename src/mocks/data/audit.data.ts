import type { AuditAction, AuditEntry } from '@/modules/admin/audit-log';
import { dayFromToday } from '../mock-utils';
import { SUPER_ADMIN } from './users.data';

const ARJUN = { name: SUPER_ADMIN.name, email: SUPER_ADMIN.email };
const NOAH = { name: 'Noah Fischer', email: 'noah.fischer@zop1.example' };

const entry = (
  days: number,
  time: string,
  actor: AuditEntry['actor'],
  action: AuditAction,
  tenant: string | null,
  details: string,
): AuditEntry => ({
  id: `audit-${days}-${time}`,
  at: new Date(dayFromToday(days, time)).toISOString(),
  actor,
  action,
  tenant,
  details,
});

/** What super admins did on the platform, newest first, as the audit_log table keeps it. */
export const AUDIT_LOG: AuditEntry[] = [
  entry(
    0,
    '09:12',
    ARJUN,
    'view.started',
    'Cardora Group',
    'Opened the CRM read-only to check the ZOP sync',
  ),
  entry(0, '08:40', NOAH, 'invite.resent', 'Prairie Cars', 'Invite sent again to Ben Morris'),
  entry(
    -1,
    '16:05',
    ARJUN,
    'tenant.suspended',
    'Lakeshore Auto',
    'Suspended: invoice 90 days overdue',
  ),
  entry(-1, '11:30', NOAH, 'view.started', 'Northway Motors', 'Looked at the ZOP reconnect error'),
  entry(
    -2,
    '14:20',
    ARJUN,
    'tenant.created',
    'Prairie Cars',
    'Created with 1 location in Winnipeg',
  ),
  entry(-3, '10:00', ARJUN, 'location.added', 'Cardora Group', 'Added Cardora Mississauga'),
  entry(-4, '15:45', NOAH, 'tenant.updated', 'Maple Auto', 'Owner phone changed'),
  entry(-6, '09:05', ARJUN, 'platform_user.invited', null, 'Invited Jordan Blake as super admin'),
  entry(
    -8,
    '13:10',
    ARJUN,
    'tenant.activated',
    'Maple Auto',
    'Activated after the owner set a password',
  ),
  entry(
    -12,
    '10:30',
    ARJUN,
    'tenant.created',
    'Northway Motors',
    'Created with its location and owner',
  ),
];

export const addAudit = (
  action: AuditAction,
  tenant: string | null,
  details: string,
  actor = ARJUN,
): void => {
  AUDIT_LOG.unshift(
    entry(0, new Date().toTimeString().slice(0, 5), actor, action, tenant, details),
  );
};
