import { http } from 'msw';
import { hasPermission } from '@/modules/auth';
import {
  STAGE_ORDER,
  type LostOpportunity,
  type OpportunityCard,
  type OpportunityView,
} from '@/modules/opportunities';
import { withActiveTenant } from '../data/locations.data';
import { dealInfoOf } from '../data/lead-profile.data';
import { boardStageOf } from '../data/pipeline.data';
import { leadsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, failure, success } from '../mock-utils';
import type { MockLead } from '../mocks.types';

const cardOf = (lead: MockLead): OpportunityCard[] => {
  const stage = boardStageOf(lead);
  if (!stage) return [];
  const [vehicle = '', ...more] = lead.vehicles;
  return [
    {
      lead_id: lead.id,
      name: lead.name,
      vehicle,
      more_vehicles: more.length,
      source: lead.source,
      stage,
      owner: lead.owner,
      days_in_stage: lead.stage_days,
      is_hot: dealInfoOf(lead).is_flagged,
      next_action: lead.next_action,
      appointment: lead.appointment,
      quote_total: null,
    },
  ];
};

/** As the backend ranks: appointments, then overdue or missing next steps, hot leads, the rest. */
const rankOf = ({
  appointment,
  next_action: nextAction,
  is_hot: isHot,
}: OpportunityCard): number => {
  if (appointment) return 0;
  if (!nextAction || nextAction.is_overdue) return 1;
  return isHot ? 2 : 3;
};

/** By rank; appointments by time, the others the longest in their stage first. */
const byUrgency = (a: OpportunityCard, b: OpportunityCard): number =>
  rankOf(a) - rankOf(b) ||
  (a.appointment && b.appointment
    ? a.appointment.starts_at.localeCompare(b.appointment.starts_at)
    : b.days_in_stage - a.days_in_stage) ||
  a.lead_id.localeCompare(b.lead_id);

const matches = (card: OpportunityCard, params: URLSearchParams): boolean => {
  const owner = params.get('owner');
  const source = params.get('source');
  const vehicle = params.get('vehicle')?.toLowerCase();
  const minDays = Number(params.get('min_days') ?? 0);
  return (
    (!owner || card.owner?.id === owner) &&
    (!source || card.source === source) &&
    (!vehicle || card.vehicle.toLowerCase().includes(vehicle)) &&
    card.days_in_stage >= minDays
  );
};

export const opportunitiesHandlers = [
  // "all" needs leads.viewAll; the tab counts ignore the filters
  http.get<never>(apiUrl('/opportunities'), ({ request }) => {
    const user = withActiveTenant(crmUserOf(request));
    const params = new URL(request.url).searchParams;
    const view: OpportunityView = params.get('view') === 'all' ? 'all' : 'mine';
    const canViewAll = hasPermission(user, 'leads.viewAll');
    if (view === 'all' && !canViewAll) return failure('FORBIDDEN');
    const leads = leadsInView(request);
    const all = leads.flatMap(cardOf);
    const mine = all.filter(({ owner }) => owner?.id === user.id);
    const items = (view === 'all' ? all : mine)
      .filter((card) => matches(card, params))
      .sort(byUrgency);
    return success({
      stages: STAGE_ORDER.map((stage) => ({
        stage,
        count: items.filter((card) => card.stage === stage).length,
      })),
      items,
      tabs: {
        mine: mine.length,
        all: canViewAll ? all.length : null,
        lost: leads.filter(({ status_code: status }) => status === 'lost' || status === 'junk')
          .length,
      },
    });
  }),
  http.get(apiUrl('/opportunities/lost'), ({ request }) => {
    const rows: LostOpportunity[] = leadsInView(request).flatMap((lead) =>
      (lead.status_code === 'lost' || lead.status_code === 'junk') && lead.closed_at
        ? [
            {
              lead_id: lead.id,
              name: lead.name,
              vehicle: lead.vehicles[0] ?? '',
              status_code: lead.status_code,
              reason: lead.lost_reason,
              lost_at: lead.closed_at,
              owner: lead.owner,
            },
          ]
        : [],
    );
    return success(rows.sort((a, b) => b.lost_at.localeCompare(a.lost_at)));
  }),
];
