import type { City, LocationDto, TenantListItem, TenantLocation } from '@/modules/admin/tenants';
import { decemberDate } from '../mock-utils';
import type { MockTenant, TenantSeed } from '../mocks.types';
import { DEALERSHIP, findAccount, NORTHWAY_OWNER, OWNER } from './users.data';

/** Saved cities, shared by all dealerships so the same city is never stored twice. */
const CITY_NAMES = [
  'Brampton',
  'Burlington',
  'Calgary',
  'Edmonton',
  'Halifax',
  'Hamilton',
  'Markham',
  'Mississauga',
  'Oakville',
  'Ottawa',
  'Surrey',
  'Toronto',
  'Vancouver',
  'Vaughan',
  'Winnipeg',
];

export const CITIES: City[] = CITY_NAMES.map((name, index) => ({
  id: `city_${String(index + 1).padStart(3, '0')}`,
  name,
}));

/** Cardora's location and an older branch; leads and the CRM location filter use both. */
export const LOCATIONS = {
  brampton: { id: 'loc_4Tq8Rb2Nm', name: DEALERSHIP },
  mississauga: { id: 'loc_9Wd3Kc7Lp', name: 'Cardora Mississauga' },
};

export const CARDORA_ID = '3f6b2c1e-8a4d-4e7f-9b21-5c0d7e8a9f10';

/** The other dealerships of the platform, newest first. Prairie Cars waits for its owner's invite. */
const SEEDS: TenantSeed[] = [
  {
    name: 'Prairie Cars',
    owner_name: 'Ben Morris',
    phone: '(204) 555-0109',
    status: 'INVITED',
    city: 'Winnipeg',
    users_count: 1,
    dms_status: 'not_connected',
  },
  {
    name: 'Lakeshore Auto',
    owner_name: 'Omar Siddiqui',
    phone: '(905) 555-0162',
    status: 'SUSPENDED',
    city: 'Burlington',
    users_count: 6,
    dms_status: 'paused',
  },
  {
    name: 'Northway Motors',
    // Its owner is a separate login that the demo owner can link as a second account
    owner_name: NORTHWAY_OWNER.name,
    ownerEmail: NORTHWAY_OWNER.email,
    phone: '(613) 555-0154',
    status: 'ACTIVE',
    city: 'Ottawa',
    users_count: 22,
    dms_status: 'reconnect',
  },
  {
    name: 'Maple Auto',
    owner_name: 'David Chen',
    phone: '(905) 555-0118',
    status: 'ACTIVE',
    city: 'Markham',
    users_count: 8,
    dms_status: 'connected',
  },
];
const LAST_DAY = 16;

/** The backend sends UTC times, for example 2026-12-12T10:00:00.000Z. */
const toUtc = (day: number): string => new Date(decemberDate(day, '10:00')).toISOString();

const emailOf = (name: string): string => `${name.toLowerCase().replace(' ', '.')}@example.com`;

const locationOf = (id: string, name: string, city: string): TenantLocation => ({
  id,
  name,
  street_address: '100 Main Street',
  city,
  country: 'Canada',
  postal_code: 'L6Y 1N2',
  status: 'ACTIVE',
});

const fromSeed = (
  {
    name,
    owner_name: ownerName,
    ownerEmail,
    phone,
    status,
    city,
    users_count: usersCount,
    dms_status: dmsStatus,
  }: TenantSeed,
  index: number,
): MockTenant => {
  const brand = name.split(' ')[0] ?? name;
  return {
    id: `b7e4a9c2-5d1f-4a6b-8c3e-${String(index + 1).padStart(12, '0')}`,
    name,
    status,
    owner: {
      name: ownerName,
      email: ownerEmail ?? emailOf(ownerName),
      phone,
    },
    location: locationOf(`loc_${index}0Pz${city.slice(0, 3)}`, `${brand} ${city}`, city),
    logo_url: null,
    users_count: usersCount,
    dms_status: dmsStatus,
    created_at: toUtc(LAST_DAY - index),
    deletedAt: null,
  };
};

/** The demo owner's dealership. */
const cardora: MockTenant = {
  id: CARDORA_ID,
  name: 'Cardora Group',
  status: 'ACTIVE',
  owner: { name: OWNER.name, email: OWNER.email, phone: '(416) 555-0100' },
  location: locationOf(LOCATIONS.brampton.id, LOCATIONS.brampton.name, 'Brampton'),
  moreLocations: [locationOf(LOCATIONS.mississauga.id, LOCATIONS.mississauga.name, 'Mississauga')],
  logo_url: null,
  // The team of Settings: Harpreet, Priya, Devin, Laura, Vivek, Sam and Mia
  users_count: 7,
  dms_status: 'connected',
  created_at: toUtc(1),
  deletedAt: null,
};

/** Every dealership, deleted ones included; lists skip those with `deletedAt`. */
export const TENANTS: MockTenant[] = [...SEEDS.map(fromSeed), cardora];

export const findTenant = (id: string): MockTenant | undefined =>
  TENANTS.find((item) => item.id === id && !item.deletedAt);

export const toListItem = (tenant: MockTenant): TenantListItem => ({
  id: tenant.id,
  name: tenant.name,
  status: tenant.status,
  owner: tenant.owner,
  logo_url: tenant.logo_url,
  location: tenant.location,
  users_count: tenant.users_count,
  dms_status: tenant.dms_status,
  created_at: tenant.created_at,
});

/** Every branch of a dealership, for the CRM location filter of the mock. */
export const branchesOf = (tenant: MockTenant): TenantLocation[] => [
  tenant.location,
  ...(tenant.moreLocations ?? []),
];

const sameText = (first: string, second: string): boolean =>
  first.trim().toLowerCase() === second.trim().toLowerCase();

/** True when the email already has a login: a user of any dealership or a super admin. */
export const hasLogin = (email: string): boolean => findAccount(email) !== undefined;

export const isNameUsed = (name: string, id?: string): boolean =>
  TENANTS.some((item) => !item.deletedAt && item.id !== id && sameText(item.name, name));

/** The saved name of a city; a new one is added, so the same city is stored once. */
const saveCity = (name: string): string => {
  const saved = CITIES.find((city) => sameText(city.name, name));
  if (saved) return saved.name;
  const city = { id: `city_${crypto.randomUUID().slice(0, 8)}`, name: name.trim() };
  CITIES.push(city);
  CITIES.sort((first, second) => first.name.localeCompare(second.name));
  return city.name;
};

/** The location as the backend saves it: trimmed, with its city in the shared list. */
export const toSavedLocation = (
  { name, street_address: street, city, country, postal_code: postalCode }: LocationDto,
  current?: TenantLocation,
): TenantLocation => ({
  id: current?.id ?? `loc_${crypto.randomUUID().replaceAll('-', '').slice(0, 9)}`,
  name: name.trim(),
  street_address: street.trim(),
  city: saveCity(city),
  country: country.trim(),
  postal_code: postalCode.trim(),
  status: current?.status ?? 'ACTIVE',
});
