import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type { AuditAction } from './audit-log.types';

export const AUDIT_TEXT = {
  SEARCH: 'Search by person or details',
  ACTION: 'Action',
  DEALERSHIP: 'Dealership',
  EMPTY: 'No entries match the filters',
  PLATFORM: 'Platform',
} as const;

export const AUDIT_ACTIONS: Readonly<Record<AuditAction, LabelledTone>> = {
  'tenant.created': { label: 'Dealership created', tone: 'primary' },
  'tenant.updated': { label: 'Dealership edited', tone: 'neutral' },
  'tenant.suspended': { label: 'Deactivated', tone: 'danger' },
  'tenant.activated': { label: 'Activated', tone: 'success' },
  'invite.resent': { label: 'Invite resent', tone: 'info' },
  'view.started': { label: 'Read-only view', tone: 'warning' },
  'location.added': { label: 'Location added', tone: 'neutral' },
  'platform_user.invited': { label: 'Super admin invited', tone: 'info' },
};

const ACTION_KEYS: readonly AuditAction[] = [
  'tenant.created',
  'tenant.updated',
  'tenant.suspended',
  'tenant.activated',
  'invite.resent',
  'view.started',
  'location.added',
  'platform_user.invited',
];

export const ACTION_OPTIONS: readonly SelectOption<AuditAction>[] = ACTION_KEYS.map((value) => ({
  value,
  label: AUDIT_ACTIONS[value].label,
}));

export const AUDIT_HEADERS: readonly TableHeader<never>[] = [
  { label: 'When' },
  { label: 'Who' },
  { label: 'Action' },
  { label: 'Dealership' },
  { label: 'Details' },
];
