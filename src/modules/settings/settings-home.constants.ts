import { Building2, SlidersHorizontal } from 'lucide-react';
import { ROUTES, settingsModalPath } from '@/shared/constants/routes.constants';
import type { SettingsGroup } from './settings-home.types';

export const SETTINGS_HOME_TEXT = {
  TITLE: 'Settings',
  SEARCH: 'Search settings',
  NO_MATCH: 'No setting matches your search.',
} as const;

/** Every setting of the CRM. One without a page yet has no `href` and stays hidden. */
export const SETTINGS_GROUPS: readonly SettingsGroup[] = [
  {
    title: 'General',
    icon: Building2,
    links: [
      { label: 'My profile', href: ROUTES.PROFILE },
      {
        label: 'Dealership profile',
        href: ROUTES.DEALERSHIP_PROFILE,
        permission: 'dealership.manage',
      },
      { label: 'Location and business hours', href: null },
      { label: 'Linked dealerships', href: ROUTES.ADD_ACCOUNT },
    ],
  },
  {
    title: 'Customization',
    icon: SlidersHorizontal,
    links: [
      {
        label: 'Pipelines',
        href: settingsModalPath('pipelines'),
        modal: 'pipelines',
        permission: 'leads.view',
      },
      {
        label: 'Customize columns',
        href: settingsModalPath('columns'),
        modal: 'columns',
        permission: [
          'leads.view',
          'customers.view',
          'inventory.view',
          'appointments.view',
          'users.invite',
        ],
      },
      { label: 'Lead statuses', href: null },
      { label: 'Custom fields', href: null },
      { label: 'Lead sources', href: null },
    ],
  },
];
