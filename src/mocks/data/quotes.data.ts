import type { QuoteDto, QuoteVersion, TaxProfile } from '@/modules/quote';
import type { Worksheet } from '@/modules/vehicle-interest';
import type { MockQuote, PaymentPlan, QuoteTotals } from '../static.types';
import { TODAY_DATE } from '../mock-utils';
import { CREDIT_APPLICATIONS } from './credit.data';
import { interestIdOf } from './lead-labels.data';
import { receivedOf, roundCents } from './receipts.data';
import { USERS } from './users.data';

const PERCENT = 100;
const MONTHS_PER_YEAR = 12;
const PAYMENTS_PER_YEAR = { weekly: 52, bi_weekly: 26, semi_monthly: 24, monthly: 12 } as const;

export const TAX_PROFILES: TaxProfile[] = [
  { id: 'tax-hst', name: 'HST Ontario', rate_percent: 13, has_trade_credit: true, is_active: true },
  { id: 'tax-none', name: 'Tax exempt', rate_percent: 0, has_trade_credit: false, is_active: true },
];

const FINANCE_72: MockQuote['options'][number] = {
  id: 'option-1',
  lender_id: 'lender-td',
  terms_source: 'lender_decision',
  rate_percent: 8.99,
  term_months: 72,
  frequency: 'monthly',
};

const MICHAEL_V1: MockQuote = {
  id: 'worksheet-version-1',
  lead_id: 'lead-1',
  worksheet_id: 'worksheet-1',
  worksheet_number: 'WS-2207',
  version_number: 1,
  vehicle_interest_id: interestIdOf('lead-1', '2024 Honda Civic EX'),
  status: 'declined',
  row_version: 1,
  purchase_type: 'finance',
  advertised_price: 27_995,
  selling_price: 27_995,
  appraisal_id: 'appraisal-1042',
  trade_value: 12_500,
  payoff_amount: 8200,
  tax_profile_id: 'tax-hst',
  tax_rate_percent: 13,
  has_trade_credit: true,
  licensing: 59,
  down_payment: 5000,
  expires_on: '2027-01-31',
  lines: [],
  options: [FINANCE_72],
  selected_option: 0,
  deposit_received: 0,
  approved_by: null,
  approved_at: null,
  presented_at: '2026-12-18T11:20',
  responded_at: '2026-12-18T15:00',
  response_notes: 'Wants more for the Corolla.',
  created_by: USERS.devin.name,
  created_at: '2026-12-18T11:15',
};

/** Every version of every worksheet; the Civic worksheet is the one of the brief. */
export const QUOTES: MockQuote[] = [
  MICHAEL_V1,
  {
    ...MICHAEL_V1,
    id: 'worksheet-version-2',
    version_number: 2,
    status: 'presented',
    trade_value: 13_500,
    options: [{ ...FINANCE_72, id: 'option-2' }],
    deposit_received: 5000,
    presented_at: '2026-12-19T16:10',
    responded_at: null,
    response_notes: null,
    created_at: '2026-12-19T16:00',
  },
];

const sumOf = (lines: QuoteDto['lines'], isTaxable = false): number =>
  lines
    .filter(({ is_selected: isSelected, tax_code: code }) =>
      isTaxable ? isSelected && code === 'taxable' : isSelected,
    )
    .reduce((sum, { amount }) => sum + (amount ?? 0), 0);

/** The totals of pages 24 and 25 of the dictionary, worked out like the backend does. */
const totalsOf = (quote: MockQuote): QuoteTotals => {
  const { selling_price: price, trade_value: trade, payoff_amount: payoff } = quote;
  const isFinance = quote.purchase_type === 'finance';
  const subtotal = roundCents(price + sumOf(quote.lines));
  const taxable = price + sumOf(quote.lines, true);
  const credited = quote.has_trade_credit ? Math.min(trade ?? 0, taxable) : 0;
  const rate = (quote.tax_rate_percent ?? 0) / PERCENT;
  const taxTotal = roundCents((taxable - credited) * rate);
  const purchaseTotal = roundCents(subtotal + taxTotal + quote.licensing);
  const knownEquity = trade === null || payoff === null ? null : roundCents(trade - payoff);
  const equity = quote.appraisal_id ? knownEquity : 0;
  const net = equity === null ? null : roundCents(purchaseTotal - equity);
  const received =
    quote.deposit_received ??
    receivedOf(
      quote.lead_id,
      ({ vehicle_interest_id: id, counts_as_down: countsAsDown }) =>
        id === quote.vehicle_interest_id && (!isFinance || countsAsDown),
    );
  const cashDue = net === null ? null : roundCents(net - received);
  return {
    discount: roundCents(quote.advertised_price - price),
    subtotal,
    tax_total: taxTotal,
    trade_tax_credit: roundCents(credited * rate),
    purchase_total: purchaseTotal,
    trade_equity: equity,
    net_price: net,
    amount_financed: isFinance && net !== null ? roundCents(net - quote.down_payment) : null,
    deposit_received: received,
    balance_due: isFinance ? roundCents(quote.down_payment - received) : cashDue,
  };
};

/** Equal payments; the last one takes the cents that rounding left. */
const planOf = (principal: number, option: QuoteDto['options'][number]): PaymentPlan => {
  const perYear = PAYMENTS_PER_YEAR[option.frequency];
  const count = Math.max(Math.round((option.term_months * perYear) / MONTHS_PER_YEAR), 1);
  const rate = option.rate_percent / PERCENT / perYear;
  const payment = roundCents(
    rate ? (principal * rate) / (1 - Math.pow(1 + rate, -count)) : principal / count,
  );
  let balance = principal;
  for (let paid = 1; paid < count; paid += 1) {
    balance = roundCents(balance + balance * rate - payment);
  }
  const last = roundCents(balance + balance * rate);
  const total = roundCents(payment * (count - 1) + last);
  return {
    payment_count: count,
    payment_amount: payment,
    final_payment: last,
    total_payments: total,
    borrowing_cost: roundCents(total - principal),
  };
};

const latestOf = (worksheetId: string): MockQuote | undefined =>
  QUOTES.filter(({ worksheet_id: id }) => id === worksheetId).at(-1);

/** A version with its totals, as the backend answers it. */
export const toVersion = (quote: MockQuote): QuoteVersion => {
  const totals = totalsOf(quote);
  const principal = Math.max(totals.amount_financed ?? 0, 0);
  const options = quote.options.map((option, place) => ({
    ...option,
    ...planOf(principal, option),
    is_selected: place === quote.selected_option,
  }));
  const selected = options.find(({ is_selected: isSelected }) => isSelected);
  return {
    ...quote,
    ...totals,
    options,
    latest_version_id: latestOf(quote.worksheet_id)?.id ?? null,
    deal_id: null,
    credit_application_id:
      quote.purchase_type === 'finance'
        ? (CREDIT_APPLICATIONS.get(quote.lead_id)?.id ?? null)
        : null,
    is_expired: quote.expires_on !== null && quote.expires_on < TODAY_DATE,
    total: totals.amount_financed ?? totals.net_price,
    payment_amount: selected?.payment_amount ?? null,
    payment_frequency: selected?.frequency ?? null,
    apr_percent: selected?.rate_percent ?? null,
    term_months: selected?.term_months ?? null,
  };
};

/** The versions of one vehicle, the newest first. */
export const quotesOf = (interestId: string): QuoteVersion[] =>
  QUOTES.filter(({ vehicle_interest_id: id }) => id === interestId)
    .map(toVersion)
    .reverse();

/** The same versions as the Vehicles tab shows them. */
export const worksheetsOf = (interestId: string): Worksheet[] =>
  quotesOf(interestId).map((version) => ({
    ...version,
    lines: [
      { label: 'Selling price', amount: version.selling_price },
      ...version.lines,
      ...(version.appraisal_id
        ? [
            { label: 'Trade value', amount: version.trade_value },
            { label: 'Lien payoff', amount: version.payoff_amount },
            { label: 'Net trade equity', amount: version.trade_equity },
          ]
        : []),
      ...(version.purchase_type === 'finance'
        ? [{ label: 'Down payment', amount: version.down_payment }]
        : []),
      { label: 'Taxes & licensing', amount: roundCents(version.tax_total + version.licensing) },
    ],
  }));
