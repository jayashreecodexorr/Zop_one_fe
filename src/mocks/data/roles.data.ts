import type { Permission } from '@/modules/auth';
import type { MockRole, RoleKey } from '../mocks.types';

const WORK: Permission[] = [
  'leads.view',
  'leads.create',
  'leads.update',
  'opportunities.view',
  'deals.view',
  'customers.view',
  'inventory.view',
  'appointments.view',
  'appointments.book',
  'tasks.view',
  'conversations.view',
  'teamChat.view',
];

// Salespeople work their own call queue (Work My Queue on Home)
const SALES: Permission[] = [
  ...WORK,
  'dashboard.view',
  'reports.view',
  'leads.markSold',
  'bdcQueue.work',
];

const MANAGER: Permission[] = [
  ...SALES.filter((permission) => permission !== 'bdcQueue.work'),
  'leads.viewAll',
  'leads.assign',
  // Watches the BDC queue and reassigns leads; the BDC team does the work
  'bdcQueue.view',
  'reports.team',
];

/**
 * The default roles of a new dealership and their permissions, as the roles table keeps them. The
 * Owner can change them and add custom roles; the frontend only reads the permissions.
 */
export const ROLES: Readonly<Record<RoleKey, MockRole>> = {
  OWNER: {
    name: 'Owner',
    permissions: [
      ...MANAGER,
      'showroom.manage',
      'integrations.manage',
      'users.invite',
      'roles.manage',
      'dealership.manage',
      'credit.viewSensitive',
    ],
  },
  // Runs the floor with the managers and also sees integrations and the team
  GENERAL_MANAGER: {
    name: 'GM',
    permissions: [
      ...MANAGER,
      'showroom.manage',
      'integrations.manage',
      'users.invite',
      'credit.viewSensitive',
    ],
  },
  // Runs the floor too, so checks customers in and out
  SALES_MANAGER: { name: 'Sales Manager', permissions: [...MANAGER, 'showroom.manage'] },
  SALES: { name: 'Sales', permissions: SALES },
  BDC: {
    name: 'BDC',
    permissions: [
      'bdcQueue.view',
      'bdcQueue.work',
      'leads.view',
      'leads.viewAll',
      'leads.create',
      'leads.update',
      'customers.view',
      'inventory.view',
      'appointments.view',
      'appointments.book',
      'tasks.view',
      'conversations.view',
      'teamChat.view',
    ],
  },
  RECEPTIONIST: {
    name: 'Receptionist',
    // Adds walk-ins as leads from the showroom board, without the Leads page
    permissions: ['appointments.view', 'showroom.manage', 'leads.create', 'teamChat.view'],
  },
};

/** A super admin's read-only view sees every screen of the dealership and changes nothing. */
export const VIEW_PERMISSIONS: Permission[] = [
  ...WORK,
  'dashboard.view',
  'leads.viewAll',
  'bdcQueue.view',
  'reports.view',
  'reports.team',
];

export const SUPER_ADMIN_ROLE = 'Super Admin';
