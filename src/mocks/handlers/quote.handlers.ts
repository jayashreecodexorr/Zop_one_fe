import { http } from 'msw';
import { hasPermission } from '@/modules/auth';
import type { QuoteDto, QuoteStatusArgs, TaxProfileDto } from '@/modules/quote';
import type { WorksheetStatus } from '@/modules/vehicle-interest';
import { localDateTime } from '@/shared/utils/format-date';
import { APPRAISALS } from '../data/appraisals.data';
import { changesFor } from '../data/lead-activity.data';
import { LEADS } from '../data/leads.data';
import { QUOTES, quotesOf, TAX_PROFILES, toVersion } from '../data/quotes.data';
import { can, leadsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { VEHICLE_INTERESTS } from '../data/vehicle-interests.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';
import type { MockQuote } from '../static.types';

const WORKSHEETS_URL = apiUrl('/vehicle-interests/:id/worksheets');
const FIRST_NUMBER = 2208;

/** From which statuses a person can set each one. */
const STATUS_FROM: Readonly<Partial<Record<WorksheetStatus, readonly WorksheetStatus[]>>> = {
  draft: ['pending_approval'],
  pending_approval: ['draft'],
  approved: ['pending_approval'],
  presented: ['draft', 'approved'],
  negotiating: ['presented'],
  accepted: ['presented', 'negotiating'],
  declined: ['presented', 'negotiating'],
  expired: ['approved', 'presented', 'negotiating'],
};
/** A new version takes the place of a version in one of these. */
const REPLACED: readonly WorksheetStatus[] = [
  'pending_approval',
  'approved',
  'presented',
  'negotiating',
  'accepted',
];

const refusal = (request: Request, leadId: string | undefined) => {
  if (!leadsInView(request).some(({ id }) => id === leadId)) return notFound();
  return can(request, 'leads.update') ? undefined : failure('FORBIDDEN');
};

/** The trade and tax are read again from their records on every save of a draft. */
const linkedOf = (appraisalId: string | null, taxId: string | null) => {
  const appraisal = APPRAISALS.find(({ id }) => id === appraisalId);
  const tax = TAX_PROFILES.find(({ id }) => id === taxId);
  return {
    trade_value: appraisal?.accepted_value ?? null,
    payoff_amount: appraisal?.total_payoff ?? null,
    tax_rate_percent: tax?.rate_percent ?? null,
    has_trade_credit: tax?.has_trade_credit ?? false,
  };
};

const replace = (quote: MockQuote) => {
  QUOTES.splice(
    QUOTES.findIndex(({ id }) => id === quote.id),
    1,
    quote,
  );
  return success(toVersion(quote), 'Saved');
};

const FRESH = {
  status: 'draft' as const,
  row_version: 1,
  deposit_received: null,
  approved_by: null,
  approved_at: null,
  presented_at: null,
  responded_at: null,
  response_notes: null,
};

export const quoteHandlers = [
  http.get(apiUrl('/tax-profiles'), () => success(TAX_PROFILES)),
  http.post<never, TaxProfileDto>(apiUrl('/tax-profiles'), async ({ request }) => {
    if (!can(request, 'dealership.manage')) return failure('FORBIDDEN');
    const profile = {
      ...(await request.json()),
      id: `tax-${crypto.randomUUID()}`,
      is_active: true,
    };
    TAX_PROFILES.push(profile);
    return created(profile, 'Tax added');
  }),
  http.get<IdParams>(WORKSHEETS_URL, ({ params, request }) => {
    const vehicle = VEHICLE_INTERESTS.find(({ id }) => id === params.id);
    const isSeen = leadsInView(request).some(({ id }) => id === vehicle?.lead_id);
    return isSeen ? success(quotesOf(params.id)) : notFound();
  }),
  http.post<IdParams>(WORKSHEETS_URL, ({ params, request }) => {
    const vehicle = VEHICLE_INTERESTS.find(({ id }) => id === params.id);
    const refused = refusal(request, vehicle?.lead_id);
    if (!vehicle || refused) return refused ?? notFound();
    const lead = LEADS.find(({ id }) => id === vehicle.lead_id);
    const price = vehicle.inventory?.advertised_price ?? 0;
    QUOTES.push({
      ...FRESH,
      id: `worksheet-version-${crypto.randomUUID()}`,
      lead_id: vehicle.lead_id,
      worksheet_id: `worksheet-${crypto.randomUUID()}`,
      worksheet_number: `WS-${FIRST_NUMBER + QUOTES.length}`,
      version_number: 1,
      vehicle_interest_id: vehicle.id,
      purchase_type: lead?.purchase_type === 'cash' ? 'cash' : 'finance',
      advertised_price: price,
      selling_price: price,
      appraisal_id: null,
      tax_profile_id: null,
      ...linkedOf(null, null),
      licensing: 0,
      down_payment: 0,
      expires_on: null,
      lines: [],
      options: [],
      selected_option: null,
      created_by: crmUserOf(request).name,
      created_at: localDateTime(new Date()),
    });
    changesFor(vehicle.lead_id, request)?.event('quote_saved', vehicle.name);
    return created(quotesOf(vehicle.id), 'Worksheet started');
  }),
  http.post<IdParams>(apiUrl('/worksheets/:id/versions'), ({ params, request }) => {
    const latest = QUOTES.filter(({ worksheet_id: id }) => id === params.id).at(-1);
    const refused = refusal(request, latest?.lead_id);
    if (!latest || refused) return refused ?? notFound();
    if (latest.status === 'draft') return failure('INVALID_STATE', 'Finish the open draft first');
    QUOTES.push({
      ...latest,
      ...FRESH,
      ...linkedOf(latest.appraisal_id, latest.tax_profile_id),
      id: `worksheet-version-${crypto.randomUUID()}`,
      version_number: latest.version_number + 1,
      created_by: crmUserOf(request).name,
      created_at: localDateTime(new Date()),
    });
    if (REPLACED.includes(latest.status)) replace({ ...latest, status: 'superseded' });
    return created(quotesOf(latest.vehicle_interest_id), 'New version started');
  }),
  http.patch<IdParams, QuoteDto>(apiUrl('/worksheet-versions/:id'), async ({ params, request }) => {
    const quote = QUOTES.find(({ id }) => id === params.id);
    const refused = refusal(request, quote?.lead_id);
    if (!quote || refused) return refused ?? notFound();
    if (quote.status !== 'draft') return failure('INVALID_STATE', 'Only a draft can be changed');
    const body = await request.json();
    const linked = linkedOf(body.appraisal_id, body.tax_profile_id);
    if (body.appraisal_id && linked.trade_value === null) {
      return failure('VALIDATION_FAILED', 'The trade-in needs an accepted offer');
    }
    if (body.appraisal_id && linked.payoff_amount === null && body.options.length > 0) {
      return failure('VALIDATION_FAILED', 'Verify the payoff of the trade-in first');
    }
    return replace({
      ...quote,
      ...body,
      ...linked,
      options: body.options.map((option) => ({ ...option, id: crypto.randomUUID() })),
      row_version: quote.row_version + 1,
    });
  }),
  http.post<IdParams, Omit<QuoteStatusArgs, 'id'>>(
    apiUrl('/worksheet-versions/:id/status'),
    async ({ params, request }) => {
      const quote = QUOTES.find(({ id }) => id === params.id);
      const refused = refusal(request, quote?.lead_id);
      if (!quote || refused) return refused ?? notFound();
      const { status, response_notes: notes = quote.response_notes } = await request.json();
      const user = crmUserOf(request);
      if (!STATUS_FROM[status]?.includes(quote.status)) {
        return failure('INVALID_STATE', 'This step is not possible from the current status');
      }
      if (status === 'approved' && !hasPermission(user, 'quotes.approve')) {
        return failure('FORBIDDEN');
      }
      const now = localDateTime(new Date());
      const next: MockQuote = { ...quote, status, response_notes: notes };
      if (status === 'approved') {
        next.approved_by = user.name;
        next.approved_at = now;
      }
      if (status === 'accepted' || status === 'declined') next.responded_at = now;
      if (status === 'presented') {
        if (!quote.tax_profile_id) return failure('VALIDATION_FAILED', 'Choose the tax first');
        if (quote.purchase_type === 'finance' && quote.selected_option === null) {
          return failure('VALIDATION_FAILED', 'Choose a payment option first');
        }
        // The first time stays
        next.presented_at = quote.presented_at ?? now;
        next.deposit_received = toVersion(quote).deposit_received;
        // The customer has the numbers: the lead moves on and its vehicle is quoted
        const changes = changesFor(quote.lead_id, request);
        const vehicle = VEHICLE_INTERESTS.find(({ id }) => id === quote.vehicle_interest_id);
        if (vehicle) vehicle.status = 'quoted';
        changes?.event('quote_sent', vehicle?.name ?? null);
        changes?.advance('numbers');
      }
      return replace(next);
    },
  ),
];
