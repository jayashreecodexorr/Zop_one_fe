import { TODAY_DATE } from '../mock-utils';
import type { MockTarget } from '../mocks.types';
import { LOCATIONS } from './locations.data';
import { USERS } from './users.data';

/** "2026-12": the month of the demo. */
export const THIS_MONTH = TODAY_DATE.slice(0, 7);
export const LAST_MONTH = '2026-11';

const BRAMPTON = LOCATIONS.brampton.id;
const MISSISSAUGA = LOCATIONS.mississauga.id;

/**
 * Monthly targets. Brampton adds up to 60 (Devin 20, Laura 20, Vivek 10, Sam 10) and Mississauga to 24,
 * so "All locations" is 84, as on Home.
 */
export const TARGETS: MockTarget[] = [
  { month: THIS_MONTH, location_id: BRAMPTON, user: USERS.devin, target: 20 },
  { month: THIS_MONTH, location_id: BRAMPTON, user: USERS.laura, target: 20 },
  { month: THIS_MONTH, location_id: BRAMPTON, user: USERS.vivek, target: 10 },
  { month: THIS_MONTH, location_id: BRAMPTON, user: USERS.sam, target: 10 },
  { month: THIS_MONTH, location_id: MISSISSAUGA, user: USERS.laura, target: 8 },
  { month: THIS_MONTH, location_id: MISSISSAUGA, user: USERS.vivek, target: 8 },
  { month: THIS_MONTH, location_id: MISSISSAUGA, user: USERS.sam, target: 8 },
  { month: LAST_MONTH, location_id: BRAMPTON, user: USERS.devin, target: 18 },
  { month: LAST_MONTH, location_id: BRAMPTON, user: USERS.laura, target: 18 },
  { month: LAST_MONTH, location_id: BRAMPTON, user: USERS.vivek, target: 10 },
  { month: LAST_MONTH, location_id: BRAMPTON, user: USERS.sam, target: 8 },
  { month: LAST_MONTH, location_id: MISSISSAUGA, user: USERS.laura, target: 6 },
  { month: LAST_MONTH, location_id: MISSISSAUGA, user: USERS.vivek, target: 6 },
  { month: LAST_MONTH, location_id: MISSISSAUGA, user: USERS.sam, target: 6 },
];
