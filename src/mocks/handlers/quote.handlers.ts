import { http } from 'msw';
import { logLead } from '../data/lead-activity.data';
import type { Quote, QuoteInput, SendQuoteDto } from '@/modules/quote';
import { LEADS } from '../data/leads.data';
import { vehicleByName } from '../data/vehicles.data';
import { apiUrl, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';
import { changeLead } from '../data/lead-flow.data';

/** Saved quotes by lead; a lead without one gets a new draft from its first vehicle. */
const QUOTES = new Map<string, Quote>();

/** The brief's trade-in comes with the Civic; other leads start without one. */
const BRIEF_VEHICLE = '2024 Honda Civic EX';

const draftOf = (leadId: string): Quote | undefined => {
  const lead = LEADS.find(({ id }) => id === leadId);
  if (!lead) return undefined;
  const name = lead.vehicles[0] ?? '';
  const vehicle = vehicleByName(name);
  const isBrief = name === BRIEF_VEHICLE;
  return {
    lead_id: leadId,
    customer: { name: lead.name, phone: lead.phone, email: lead.email },
    vehicle: vehicle && { name, stock_number: vehicle.stock_number, image_url: vehicle.image_url },
    input: {
      price: vehicle?.advertised_price ?? 0,
      admin_fee: 699,
      discount: 500,
      trade_in_name: isBrief ? '2019 Toyota Corolla LE' : '',
      trade_in_value: isBrief ? 12000 : 0,
      tax_rate: 13,
      down_payment: 2000,
      term_months: 60,
      apr_percent: 6.99,
      frequency: 'bi_weekly',
    },
    status: 'draft',
    sent_at: null,
  };
};

const quoteOf = (leadId: string): Quote | undefined => QUOTES.get(leadId) ?? draftOf(leadId);

const isValid = (input: QuoteInput): boolean =>
  input.price > 0 && input.term_months > 0 && input.tax_rate >= 0 && input.apr_percent >= 0;

export const quoteHandlers = [
  http.get<IdParams>(apiUrl('/leads/:id/quote'), ({ params }) => {
    const quote = quoteOf(params.id);
    return quote ? success(quote) : notFound();
  }),
  http.put<IdParams, QuoteInput>(apiUrl('/leads/:id/quote'), async ({ params, request }) => {
    const input = await request.json();
    const quote = quoteOf(params.id);
    if (!quote) return notFound();
    if (!isValid(input)) return failure('VALIDATION_FAILED', 'Enter the price and the term');
    const saved: Quote = { ...quote, input };
    QUOTES.set(params.id, saved);
    logLead(params.id, request, 'quote_saved', quote.vehicle?.name ?? null);
    return success(saved, 'Quote saved');
  }),
  // Sending moves the lead to Numbers and shows the total on its card
  http.post<IdParams, SendQuoteDto>(
    apiUrl('/leads/:id/quote/send'),
    async ({ params, request }) => {
      const { input } = await request.json();
      const quote = quoteOf(params.id);
      if (!quote) return notFound();
      if (!isValid(input)) return failure('VALIDATION_FAILED', 'Enter the price and the term');
      const moved = changeLead(params.id, request, (lead, changes) => {
        changes.event('quote_sent', quote.vehicle?.name ?? null);
        changes.advance('numbers');
        return undefined;
      });
      if (moved.status >= 400) return failure('INVALID_STATE', 'This lead is closed');
      const sent: Quote = { ...quote, input, status: 'sent', sent_at: new Date().toISOString() };
      QUOTES.set(params.id, sent);
      return success(sent, 'Quote sent');
    },
  ),
];
