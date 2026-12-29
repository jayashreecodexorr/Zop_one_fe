import type { City, TenantDetail } from '@/modules/admin/tenants';
import type { PlatformUser } from '@/modules/admin/platform-users';
import { dayFromToday } from '../mock-utils';

const daysAgo = (days: number): string => new Date(dayFromToday(-days, '10:00')).toISOString();

const tenant = (
  [id, name, city]: readonly [string, string, string],
  [owner, email, phone]: readonly [string, string, string],
  more: Pick<TenantDetail, 'status' | 'users_count' | 'dms_status' | 'created_at'>,
): TenantDetail => ({
  id: `tenant-${id}`,
  name,
  owner: { name: owner, email, phone },
  logo_url: null,
  location: {
    id: `location-${id}`,
    name: `${name} ${city}`,
    street_address: '100 Main St',
    city,
    country: 'Canada',
    postal_code: 'L6Y 1N2',
    status: 'ACTIVE',
  },
  ...more,
});

/** The dealerships of the static demo; changes stay until the page reloads. */
export const TENANTS: TenantDetail[] = [
  tenant(
    ['cardora', 'Cardora Group', 'Brampton'],
    ['Harpreet Gill', 'harpreet@cardora.example', '+1 905 555 0101'],
    { status: 'ACTIVE', users_count: 7, dms_status: 'connected', created_at: daysAgo(120) },
  ),
  tenant(
    ['northway', 'Northway Motors', 'Toronto'],
    ['Rohan Bedi', 'rohan@northway.example', '+1 416 555 0142'],
    { status: 'ACTIVE', users_count: 4, dms_status: 'reconnect', created_at: daysAgo(80) },
  ),
  tenant(
    ['prairie', 'Prairie Cars', 'Calgary'],
    ['Ben Morris', 'ben@prairie.example', '+1 403 555 0177'],
    { status: 'INVITED', users_count: 1, dms_status: 'not_connected', created_at: daysAgo(3) },
  ),
  tenant(
    ['lakeshore', 'Lakeshore Auto', 'Mississauga'],
    ['Nina Shah', 'nina@lakeshore.example', '+1 905 555 0188'],
    { status: 'SUSPENDED', users_count: 5, dms_status: 'paused', created_at: daysAgo(200) },
  ),
];

export const PLATFORM_USERS: PlatformUser[] = [
  {
    id: 'super-admin',
    name: 'Arjun',
    email: 'arjun@zop1.example',
    status: 'ACTIVE',
    last_login_at: daysAgo(0),
    created_at: daysAgo(300),
  },
  {
    id: 'platform-noah',
    name: 'Noah Fischer',
    email: 'noah.fischer@zop1.example',
    status: 'ACTIVE',
    last_login_at: daysAgo(1),
    created_at: daysAgo(150),
  },
];

export const CITIES: City[] = ['Brampton', 'Calgary', 'Mississauga', 'Ottawa', 'Toronto'].map(
  (name) => ({ id: `city-${name.toLowerCase()}`, name }),
);
