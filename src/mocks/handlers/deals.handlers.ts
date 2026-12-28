import { http } from 'msw';
import { hasPermission } from '@/modules/auth';
import { DEAL_STAGE_ORDER, type DealStatus } from '@/modules/deals';
import { DEALS, isSoldIn, lastDealSync, syncDeals } from '../data/deals.data';
import { withActiveTenant } from '../data/locations.data';
import { locationIdsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, dayFromToday, failure, notFound, success } from '../mock-utils';
import type { IdParams, MockDeal } from '../mocks.types';

const STATUSES: readonly DealStatus[] = ['open', 'delivered', 'cancelled'];
const DAYS_IN_WEEK = 7;

/** Monday of this week and the Monday after, as dates. */
const thisWeek = (): [string, string] => {
  const weekday = (new Date(dayFromToday(0, '12:00')).getDay() + 6) % DAYS_IN_WEEK;
  return [dayFromToday(-weekday, '00:00'), dayFromToday(DAYS_IN_WEEK - weekday, '00:00')];
};

const isThisWeek = (iso: string | null): boolean => {
  const [start, end] = thisWeek();
  return iso !== null && iso >= start && iso < end;
};

/** Deals of the request: the chosen locations, and only their own without leads.viewAll. */
const dealsInView = (request: Request): MockDeal[] => {
  const user = withActiveTenant(crmUserOf(request));
  const locationIds = locationIdsInView(request);
  const canViewAll = hasPermission(user, 'leads.viewAll');
  return DEALS.filter(
    (deal) => locationIds.includes(deal.location_id) && (canViewAll || deal.owner.id === user.id),
  );
};

const changeDeal = (id: string, change: (deal: MockDeal) => string | undefined) => {
  const deal = DEALS.find((item) => item.id === id);
  if (!deal) return notFound();
  const error = change(deal);
  return error ? failure('INVALID_STATE', error) : success(deal, 'Updated successfully');
};

export const dealsHandlers = [
  http.get(apiUrl('/deals'), ({ request }) => {
    const param = new URL(request.url).searchParams.get('status');
    const status = STATUSES.find((value) => value === param) ?? 'open';
    const deals = dealsInView(request);
    const open = deals.filter((deal) => deal.status === 'open');
    const items = deals
      .filter((deal) => deal.status === status)
      .sort((a, b) =>
        status === 'open'
          ? (a.delivery_at ?? '').localeCompare(b.delivery_at ?? '')
          : b.sold_at.localeCompare(a.sold_at),
      );
    return success({
      kpis: {
        sold_mtd: deals.filter((deal) => isSoldIn(deal)).length,
        pending_delivery: open.length,
        in_finance: open.filter(({ stage }) => stage === 'in_finance').length,
        deliveries_this_week: deals.filter((deal) =>
          isThisWeek(deal.status === 'open' ? deal.delivery_at : deal.delivered_at),
        ).length,
      },
      stages: DEAL_STAGE_ORDER.map((stage) => ({
        stage,
        count: open.filter((deal) => deal.stage === stage).length,
      })),
      items,
      tabs: {
        open: open.length,
        delivered: deals.filter((deal) => deal.status === 'delivered').length,
        cancelled: deals.filter((deal) => deal.status === 'cancelled').length,
      },
      last_sync_at: lastDealSync(),
    });
  }),
  http.post<IdParams>(apiUrl('/deals/:id/deposit'), ({ params }) =>
    changeDeal(params.id, (deal) => {
      if (deal.status !== 'open' || deal.is_deposit_paid) return 'The deposit is already paid';
      deal.is_deposit_paid = true;
      deal.stage = deal.payment === 'cash' ? 'prep' : 'in_finance';
      deal.finance_status = deal.payment === 'cash' ? null : 'Bank review';
      return undefined;
    }),
  ),
  http.post<IdParams>(apiUrl('/deals/:id/deliver'), ({ params }) =>
    changeDeal(params.id, (deal) => {
      if (deal.status !== 'open' || deal.stage !== 'ready') return 'The deal is not ready';
      deal.status = 'delivered';
      deal.delivered_at = dayFromToday(0, new Date().toTimeString().slice(0, 5));
      return undefined;
    }),
  ),
  http.post(apiUrl('/deals/sync'), () => {
    syncDeals();
    return success(null, 'Synced with ZOP DMS');
  }),
];
