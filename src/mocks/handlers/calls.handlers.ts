import { http } from 'msw';
import { formatDuration } from '@/shared/utils/format-date';
import { logLead } from '../data/lead-activity.data';
import type { EndCallDto, StartCallDto } from '@/modules/calls';
import { OUTCOMES } from '@/modules/bdc-queue';
import { CALL_KPIS, CALLS } from '../data/calls.data';
import { LEADS } from '../data/leads.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const SECOND_MS = 1000;

export const callsHandlers = [
  http.get(apiUrl('/calls'), ({ request }) => {
    const filter = new URL(request.url).searchParams.get('filter') ?? 'all';
    const user = crmUserOf(request);
    const items = CALLS.filter((call) => {
      if (filter === 'missed') return call.status === 'missed';
      return filter === 'all' || call.direction === filter;
    });
    return success({
      kpis: CALL_KPIS,
      items,
      active:
        CALLS.find((call) => call.status === 'in_progress' && call.agent.id === user.id) ?? null,
    });
  }),
  http.post<never, StartCallDto>(apiUrl('/calls'), async ({ request }) => {
    const { number, lead_id: leadId } = await request.json();
    if (!number.trim()) return failure('VALIDATION_FAILED');
    const user = crmUserOf(request);
    if (CALLS.some((call) => call.status === 'in_progress' && call.agent.id === user.id)) {
      return failure('INVALID_STATE', 'End the call that is going on first');
    }
    const digits = number.replace(/\D/g, '').slice(-10);
    const lead =
      LEADS.find((item) => item.id === leadId) ??
      LEADS.find((item) => item.phone.replace(/\D/g, '').slice(-10) === digits);
    const call = {
      id: `call-${CALLS.length + 1}`,
      lead_id: lead?.id ?? null,
      customer: lead?.name ?? null,
      number,
      direction: 'outbound' as const,
      status: 'in_progress' as const,
      duration_seconds: 0,
      started_at: new Date().toISOString(),
      outcome: null,
      vehicle: lead?.vehicles[0] ?? null,
      agent: { id: user.id, name: user.name, title: user.role_name },
    };
    CALLS.unshift(call);
    CALL_KPIS.calls_today += 1;
    return created(call, 'Calling');
  }),
  http.post<IdParams, EndCallDto>(apiUrl('/calls/:id/end'), async ({ params, request }) => {
    const { outcome, notes } = await request.json();
    const call = CALLS.find((item) => item.id === params.id);
    if (!call) return notFound();
    if (call.status !== 'in_progress') return failure('INVALID_STATE', 'The call has ended');
    call.duration_seconds = Math.round(
      (Date.now() - new Date(call.started_at).getTime()) / SECOND_MS,
    );
    call.status = outcome === 'voicemail' ? 'voicemail' : 'completed';
    call.outcome = OUTCOMES.find(({ value }) => value === outcome)?.label ?? (notes.trim() || null);
    logLead(
      call.lead_id,
      request,
      'call_logged',
      [call.outcome, formatDuration(call.duration_seconds)].filter(Boolean).join(' · '),
    );
    return success(call, 'Call saved');
  }),
];
