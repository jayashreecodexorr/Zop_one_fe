import type { CurrentUser } from '@/modules/auth';
import type { Location } from '@/modules/workspace';
import { DEALERSHIP, USERS } from './users.data';

/** The two locations of the demo leads, deals and tasks. */
export const LOCATIONS = {
  brampton: { id: 'loc_4Tq8Rb2Nm', name: DEALERSHIP },
  mississauga: { id: 'loc_9Wd3Kc7Lp', name: 'Cardora Mississauga' },
};

/** Sales and reception work in one location, the others in both. */
const ONE_LOCATION: string[] = [USERS.devin.id, USERS.mia.id];

/** The demo locations the user may see. */
export const locationsOf = ({ id }: CurrentUser): Location[] =>
  ONE_LOCATION.includes(id) ? [LOCATIONS.brampton] : Object.values(LOCATIONS);

/** The location of each seeded lead: every third one is in Mississauga. */
export const locationOfLead = (index: number): Location =>
  index % 3 === 2 ? LOCATIONS.mississauga : LOCATIONS.brampton;
