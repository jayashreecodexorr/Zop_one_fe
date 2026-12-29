import type { PlatformUser } from '@/modules/admin/platform-users';
import { decemberDate } from '../mock-utils';
import type { PlatformUserSeed } from '../mocks.types';
import { SUPER_ADMIN } from './users.data';

/** Newest first; the demo super admin is the oldest. */
const SEEDS: PlatformUserSeed[] = [
  ['Jordan Blake', 'jordan.blake@zop1.example', 'INVITED', null],
  ['Priya Nair', 'priya.nair@zop1.example', 'ACTIVE', 15],
  ['Ethan Clarke', 'ethan.clarke@zop1.example', 'ACTIVE', 14],
  ['Sofia Martins', 'sofia.martins@zop1.example', 'INACTIVE', 3],
  ['Noah Fischer', 'noah.fischer@zop1.example', 'ACTIVE', 16],
  ['Mei Tanaka', 'mei.tanaka@zop1.example', 'ACTIVE', 12],
  ['Omar Haddad', 'omar.haddad@zop1.example', 'INVITED', null],
  ['Chloe Dubois', 'chloe.dubois@zop1.example', 'ACTIVE', 10],
  ['Lucas Moreau', 'lucas.moreau@zop1.example', 'ACTIVE', 9],
  ['Ava Robinson', 'ava.robinson@zop1.example', 'INACTIVE', 2],
  ['Daniel Osei', 'daniel.osei@zop1.example', 'ACTIVE', 11],
  [SUPER_ADMIN.name, SUPER_ADMIN.email, 'ACTIVE', 16],
];

const toUtc = (day: number): string => new Date(decemberDate(day, '09:30')).toISOString();

export const PLATFORM_USERS: PlatformUser[] = SEEDS.map(
  ([name, email, status, lastLogin], index) => ({
    id:
      email === SUPER_ADMIN.email ? SUPER_ADMIN.id : `pu_${String(index + 1).padStart(3, '0')}Kq7`,
    name,
    email,
    status,
    last_login_at: lastLogin === null ? null : toUtc(lastLogin),
    created_at: toUtc(SEEDS.length - index),
  }),
);

export const isInactivePlatformUser = (email: string): boolean =>
  PLATFORM_USERS.some((user) => user.email === email && user.status === 'INACTIVE');
