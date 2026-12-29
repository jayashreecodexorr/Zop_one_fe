import type { UserSummary } from '@/shared/types/user.types';
import type { PersonStat, SourceStat } from '../settings.types';
import { LOCATIONS } from './locations.data';
import { USERS } from './users.data';

/** This month in Cardora Brampton by lead source; the leads add up to 248 and the sold to 31. */
const SOURCE_STATS: SourceStat[] = [
  { source: 'meta_ads', leads: 82, appointments: 30, sold: 9 },
  { source: 'website', leads: 64, appointments: 24, sold: 8 },
  { source: 'google_ads', leads: 48, appointments: 20, sold: 6 },
  { source: 'walk_in', leads: 30, appointments: 14, sold: 5 },
  { source: 'phone_up', leads: 24, appointments: 8, sold: 3 },
  { source: 'referral', leads: 0, appointments: 0, sold: 0 },
];

/** Cardora Mississauga by lead source this month: 84 leads and 12 sold. */
const MISSISSAUGA_SOURCE_STATS: SourceStat[] = [
  { source: 'meta_ads', leads: 28, appointments: 11, sold: 4 },
  { source: 'website', leads: 22, appointments: 8, sold: 3 },
  { source: 'google_ads', leads: 16, appointments: 6, sold: 2 },
  { source: 'walk_in', leads: 10, appointments: 5, sold: 2 },
  { source: 'phone_up', leads: 8, appointments: 3, sold: 1 },
  { source: 'referral', leads: 0, appointments: 0, sold: 0 },
];

const BRAMPTON = LOCATIONS.brampton.id;
const MISSISSAUGA = LOCATIONS.mississauga.id;

const stat = (
  user: UserSummary,
  locationId: string,
  [leads, contacted, appointments, shown]: readonly number[],
  [calls, sms, emails]: readonly number[],
): PersonStat => ({
  user,
  location_id: locationId,
  leads: leads ?? 0,
  contacted: contacted ?? 0,
  appointments: appointments ?? 0,
  shown: shown ?? 0,
  calls: calls ?? 0,
  sms: sms ?? 0,
  emails: emails ?? 0,
});

/**
 * This month by salesperson and location. Brampton adds up to 248 leads, 178 contacted, 96
 * appointments and 64 shown (show rate 67%); sold comes from the deals (31, close rate 12.5%).
 */
export const PERSON_STATS: PersonStat[] = [
  stat(USERS.devin, BRAMPTON, [80, 58, 30, 20], [142, 96, 38]),
  stat(USERS.laura, BRAMPTON, [72, 52, 28, 19], [128, 88, 41]),
  stat(USERS.vivek, BRAMPTON, [50, 36, 20, 14], [97, 64, 22]),
  stat(USERS.sam, BRAMPTON, [46, 32, 18, 11], [156, 112, 19]),
  stat(USERS.laura, MISSISSAUGA, [30, 21, 12, 8], [54, 37, 15]),
  stat(USERS.vivek, MISSISSAUGA, [28, 20, 11, 7], [49, 33, 12]),
  stat(USERS.sam, MISSISSAUGA, [26, 18, 10, 7], [61, 44, 9]),
];

export const SOURCE_STATS_BY_LOCATION: Readonly<Record<string, SourceStat[]>> = {
  [BRAMPTON]: SOURCE_STATS,
  [MISSISSAUGA]: MISSISSAUGA_SOURCE_STATS,
};

/** Last month had a few more leads; sold and targets of last month come from deals and targets. */
export const LAST_MONTH_FACTOR = 1.08;
