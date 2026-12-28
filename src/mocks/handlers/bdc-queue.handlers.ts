import { http } from 'msw';
import { OUTCOMES } from '@/modules/bdc-queue';
import { changesFor, logLead } from '../data/lead-activity.data';
import { hasPermission } from '@/modules/auth';
import type { OutcomeDto, QueueReason, ReassignDto } from '@/modules/bdc-queue';
import { MAX_ATTEMPTS, QUEUE, queueItemOf, queueLocationOf } from '../data/bdc-queue.data';
import { LEADS } from '../data/leads.data';
import { withActiveTenant } from '../data/locations.data';
import { locationIdsInView } from '../data/scope.data';
import { crmUserOf, USERS } from '../data/users.data';
import { localDateTime } from '@/shared/utils/format-date';
import { apiUrl, failure, notFound, success } from '../mock-utils';
import type { IdParams, MockQueueEntry } from '../mocks.types';

const RETRY_HOURS = 2;
const FILTERS: Readonly<Record<string, readonly QueueReason[]>> = {
  new: ['new'],
  retry: ['retry'],
  overdue: ['overdue', 'stale'],
};

/** A worker sees their own queue; a manager who only watches sees the whole location. */
const queueOf = (request: Request): MockQueueEntry[] => {
  const user = withActiveTenant(crmUserOf(request));
  const locationIds = locationIdsInView(request);
  const isMonitor = !hasPermission(user, 'bdcQueue.work');
  return QUEUE.filter(
    (entry) =>
      locationIds.includes(queueLocationOf(entry)) && (isMonitor || entry.worker.id === user.id),
  );
};

const countOf = (entries: MockQueueEntry[], filter: string): number =>
  entries.filter((entry) => FILTERS[filter]?.includes(entry.reason) ?? true).length;

export const bdcQueueHandlers = [
  http.get(apiUrl('/bdc-queue'), ({ request }) => {
    const filter = new URL(request.url).searchParams.get('filter') ?? 'all';
    const entries = queueOf(request);
    return success({
      items: entries
        .filter((entry) => FILTERS[filter]?.includes(entry.reason) ?? true)
        .flatMap(queueItemOf),
      counts: {
        all: entries.length,
        new: countOf(entries, 'new'),
        retry: countOf(entries, 'retry'),
        overdue: countOf(entries, 'overdue'),
      },
    });
  }),
  // No answer and voicemail come back later until the last try; every other outcome ends the call
  http.post<IdParams, OutcomeDto>(apiUrl('/bdc-queue/:id/outcome'), async ({ params, request }) => {
    const { outcome } = await request.json();
    const index = QUEUE.findIndex((entry) => entry.lead_id === params.id);
    const entry = QUEUE[index];
    if (!entry) return notFound();
    const lead = LEADS.find((item) => item.id === entry.lead_id);
    const tryAgain =
      (outcome === 'no_answer' || outcome === 'voicemail') && entry.attempt < MAX_ATTEMPTS;
    if (tryAgain) {
      entry.attempt += 1;
      entry.reason = 'retry';
      entry.retry_at = localDateTime(new Date(Date.now() + RETRY_HOURS * 60 * 60 * 1000));
    } else {
      QUEUE.splice(index, 1);
    }
    const changes = changesFor(entry.lead_id, request);
    changes?.event('call_logged', OUTCOMES.find(({ value }) => value === outcome)?.label ?? null);
    if (lead && (outcome === 'reached' || outcome === 'booked')) {
      lead.is_untouched = false;
      changes?.advance('contacted');
      if (lead.status_code === 'open') changes?.status('working');
    }
    if (outcome === 'wrong_number') changes?.status('junk');
    if (outcome === 'not_interested') changes?.status('lost');
    return success(null, 'Outcome saved');
  }),
  http.post<IdParams, ReassignDto>(
    apiUrl('/bdc-queue/:id/reassign'),
    async ({ params, request }) => {
      const { worker_id: workerId } = await request.json();
      const entry = QUEUE.find((item) => item.lead_id === params.id);
      const worker = Object.values(USERS).find(({ id }) => id === workerId);
      if (!entry) return notFound();
      if (!worker) return failure('VALIDATION_FAILED');
      entry.worker = worker;
      logLead(params.id, request, 'bdc_reassigned', worker.name);
      return success(null, 'Reassigned');
    },
  ),
];
