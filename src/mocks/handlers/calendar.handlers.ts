import { http } from 'msw';
import type {
  CalendarEvent,
  CreateCalendarEventDto,
  UpdateCalendarEventDto,
} from '@/modules/calendar';
import type { MockCalendarEvent } from '../calendar.types';
import {
  CALENDAR_EVENTS,
  CALENDAR_SETTINGS,
  customerOf,
  nextEventId,
  stockOf,
  titleOf,
} from '../data/calendar.data';
import { LEADS } from '../data/leads.data';
import { can, locationIdsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

/**
 * The events the user may see: a manager, BDC and reception (who works the showroom) see everyone's,
 * a sales rep only their own. Tasks need tasks.view.
 */
const eventsInView = (request: Request): MockCalendarEvent[] => {
  const { id } = crmUserOf(request);
  const locationIds = locationIdsInView(request);
  const seesAll = can(request, 'leads.viewAll') || can(request, 'showroom.manage');
  const seesTasks = can(request, 'tasks.view');
  return CALENDAR_EVENTS.filter(
    (event) =>
      locationIds.includes(event.locationId) &&
      (seesAll || event.ownerId === id) &&
      (seesTasks || event.type !== 'task'),
  );
};

const mayChange = (request: Request, type: CalendarEvent['type']): boolean =>
  type === 'task'
    ? can(request, 'tasks.view')
    : can(request, 'appointments.book') || can(request, 'showroom.manage');

const ownerOf = (id: string | null) => {
  const owner = CALENDAR_SETTINGS.salespeople.find((person) => person.id === id);
  return owner && { ownerId: owner.id, ownerName: owner.name };
};

const isEndBeforeStart = ({ startsAt, endsAt }: Pick<CalendarEvent, 'startsAt' | 'endsAt'>) =>
  !(Date.parse(endsAt) > Date.parse(startsAt));

export const calendarHandlers = [
  http.get(apiUrl('/calendar/settings'), () => success(CALENDAR_SETTINGS)),
  http.get<never>(apiUrl('/calendar/events'), ({ request }) => {
    if (!can(request, 'appointments.view')) return failure('FORBIDDEN');
    const params = new URL(request.url).searchParams;
    const from = Date.parse(params.get('from') ?? '');
    const to = Date.parse(params.get('to') ?? '');
    if (Number.isNaN(from) || Number.isNaN(to)) return failure('VALIDATION_FAILED');
    const owner = params.get('owner');
    return success(
      eventsInView(request).filter(({ startsAt, ownerId }) => {
        const start = Date.parse(startsAt);
        return start >= from && start < to && (!owner || ownerId === owner);
      }),
    );
  }),
  http.post<never, CreateCalendarEventDto>(apiUrl('/calendar/events'), async ({ request }) => {
    const { leadId, ownerId, title, ...dto } = await request.json();
    if (!mayChange(request, dto.type)) return failure('FORBIDDEN');
    const lead = LEADS.find(({ id }) => id === leadId);
    if (!lead || isEndBeforeStart(dto) || (dto.type === 'task' && !title.trim())) {
      return failure('VALIDATION_FAILED');
    }
    const { id: userId, name } = crmUserOf(request);
    const event: MockCalendarEvent = {
      ...customerOf(lead),
      ...dto,
      id: nextEventId(),
      title: titleOf(dto.type, lead.name, title.trim()),
      status: dto.type === 'task' ? null : 'not_confirmed',
      stockNumber: stockOf(dto.vehicle),
      ...(ownerOf(ownerId ?? lead.owner?.id ?? null) ?? { ownerId: userId, ownerName: name }),
      ...(dto.type === 'task' && { isDone: false }),
    };
    CALENDAR_EVENTS.push(event);
    return created(event, 'Added to the calendar');
  }),
  http.patch<IdParams, UpdateCalendarEventDto>(
    apiUrl('/calendar/events/:id'),
    async ({ params, request }) => {
      const event = eventsInView(request).find(({ id }) => id === params.id);
      if (!event) return notFound();
      if (!mayChange(request, event.type)) return failure('FORBIDDEN');
      const { ownerId, title, ...dto } = await request.json();
      if (isEndBeforeStart({ ...event, ...dto })) return failure('VALIDATION_FAILED');
      const isMoved = dto.startsAt !== undefined && dto.startsAt !== event.startsAt;
      Object.assign(
        event,
        dto,
        ownerOf(ownerId ?? null),
        event.type === 'task' && title && { title },
        dto.vehicle !== undefined && { stockNumber: stockOf(dto.vehicle) },
        // The customer said yes to the old time, not to the new one
        isMoved && event.type !== 'task' && { status: 'not_confirmed' },
      );
      return success(event, 'Calendar updated');
    },
  ),
  http.delete<IdParams>(apiUrl('/calendar/events/:id'), ({ params, request }) => {
    const event = eventsInView(request).find(({ id }) => id === params.id);
    if (!event) return notFound();
    if (!mayChange(request, event.type)) return failure('FORBIDDEN');
    CALENDAR_EVENTS.splice(CALENDAR_EVENTS.indexOf(event), 1);
    return success(null, 'Deleted from the calendar');
  }),
];
