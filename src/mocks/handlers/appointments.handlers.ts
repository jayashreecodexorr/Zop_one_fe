import { http } from 'msw';
import { createdLogOf } from '../data/lead-log.data';
import type { WalkInDto } from '@/modules/appointments';
import type { UserSummary } from '@/shared/types/user.types';
import { appointmentsOf, showroomOf } from '../data/appointments.data';
import { DEALS } from '../data/deals.data';
import { LEADS } from '../data/leads.data';
import { leadsInView, locationIdOf, locationIdsInView } from '../data/scope.data';
import { crmUserOf, USERS } from '../data/users.data';
import { apiUrl, created, failure, success, TODAY_DATE } from '../mock-utils';
import { buildNewLead, ownerOf } from './leads.handlers';

/** The order of the calendar columns. */
const SALES_TEAM: UserSummary[] = [USERS.devin, USERS.laura, USERS.vivek, USERS.sam];

const dealsOfLocations = (request: Request) => {
  const locationIds = locationIdsInView(request);
  return DEALS.filter((deal) => locationIds.includes(deal.location_id));
};

export const appointmentsHandlers = [
  // Everyone sees the calendar of the whole location, as the showroom works from it
  http.get(apiUrl('/appointments'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const from = params.get('from') ?? TODAY_DATE;
    const to = params.get('to') ?? from;
    const owner = params.get('owner');
    const type = params.get('type');
    const inRange = appointmentsOf(leadsInView(request), dealsOfLocations(request)).filter(
      ({ starts_at: startsAt }) => startsAt.slice(0, 10) >= from && startsAt.slice(0, 10) <= to,
    );
    const items = inRange
      .filter((item) => (!owner || item.owner?.id === owner) && (!type || item.type === type))
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    return success({
      items,
      salespeople: SALES_TEAM.filter((person) =>
        inRange.some((item) => item.owner?.id === person.id),
      ),
    });
  }),
  http.post<never, WalkInDto>(apiUrl('/showroom/walk-ins'), async ({ request }) => {
    const { name, phone, vehicle, owner_id: ownerId } = await request.json();
    if (!name.trim() || !phone.trim()) return failure('VALIDATION_FAILED');
    const [firstName = '', ...rest] = name.trim().split(' ');
    const lead = buildNewLead(
      {
        customer_id: null,
        first_name: firstName,
        last_name: rest.join(' '),
        phone,
        email: '',
        source: 'walk_in',
        campaign: '',
        owner_id: ownerId || null,
        journey_stage: 'visit',
        purchase_type: 'finance',
        vehicles: [],
        note: '',
      },
      ownerOf(ownerId || null),
      vehicle.trim() ? [vehicle.trim()] : [],
      locationIdOf(request),
    );
    lead.is_in_showroom = true;
    lead.is_untouched = false;
    lead.status_code = 'working';
    lead.log = createdLogOf(crmUserOf(request).name);
    LEADS.unshift(lead);
    const visit = showroomOf([lead], TODAY_DATE)[0];
    return created(visit, 'Walk-in added');
  }),
];
