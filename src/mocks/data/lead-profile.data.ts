import type {
  Engagement,
  LeadDealInfo,
  LeadProfile,
  RequestedItem,
  RequestedItemKey,
  Timeframe,
  TradeIn,
  TradeInDto,
} from '@/modules/leads';
import type { MockLead } from '../mocks.types';
import { vehicleByName } from './vehicles.data';

const TIMEFRAMES: Timeframe[] = ['this_month', 'this_week', 'three_months', 'browsing'];
const ENGAGEMENTS: Engagement[] = ['engaged', 'engaged', 'cooling', 'cold', 'engaged'];
const TRADES = [
  '2018 Honda Civic LX',
  '2017 Ford Escape SE',
  '2019 Mazda 3 GS',
  '2016 Toyota RAV4 LE',
];
const ITEM_KEYS: RequestedItemKey[] = [
  'drivers_license',
  'insurance',
  'proof_of_income',
  'trade_payoff',
];
const DEFAULT_PRICE = 30000;

/** Leads whose customer wrote in the inbox: they count as engaged. */
const REPLIED = new Set<string>();

export const noteCustomerReply = (leadId: string): void => {
  REPLIED.add(leadId);
};

/** Changes made in the demo: flag, edited details and requested items. */
const CHANGES = new Map<string, Partial<LeadDealInfo>>();

const roundTo = (value: number, step: number): number => Math.round(value / step) * step;

const numberOf = (lead: MockLead): number => Number(lead.id.replace('lead-', '')) || 0;

/** Leads that reached the showroom have more of the deal filled in. */
const isAdvanced = (lead: MockLead): boolean =>
  ['visit', 'test_drive', 'numbers', 'sold'].includes(lead.journey_stage);

const tradeOf = (index: number, price: number): TradeIn | null => {
  if (index % 3 !== 0) return null;
  const value = roundTo(price * 0.4, 500);
  return {
    vehicle: TRADES[index % TRADES.length] ?? TRADES[0] ?? '',
    trade_value: value,
    payoff_amount: roundTo(value * 0.55, 100),
    is_agreed: index % 2 === 0,
  };
};

const itemsOf = (lead: MockLead, hasTrade: boolean): RequestedItem[] => {
  const received = isAdvanced(lead) ? 2 : 0;
  return ITEM_KEYS.filter((key) => hasTrade || key !== 'trade_payoff').map((key, at) => ({
    document_type: key,
    status: at < received ? 'received' : 'missing',
  }));
};

/** The first lead matches the lead page of the brief. */
const MICHAEL: Omit<LeadDealInfo, 'engagement' | 'last_contact_at' | 'is_flagged'> = {
  profile: {
    customer_kind: 'retail',
    budget_min: 25000,
    budget_max: 30000,
    payment_goal: 450,
    max_down_payment: 5000,
    purchase_timeframe: 'this_month',
  },
  // Credit is done in the DMS; the backend sends null until it syncs
  trade_in: {
    vehicle: '2019 Toyota Corolla',
    trade_value: 13500,
    payoff_amount: 8200,
    is_agreed: true,
  },
  requested_items: [
    { document_type: 'drivers_license', status: 'received' },
    { document_type: 'insurance', status: 'received' },
    { document_type: 'proof_of_income', status: 'missing' },
    { document_type: 'trade_payoff', status: 'missing' },
  ],
};

const seededInfo = (lead: MockLead): LeadDealInfo => {
  const index = numberOf(lead);
  const price = vehicleByName(lead.vehicles[0] ?? '')?.advertised_price ?? DEFAULT_PRICE;
  // A customer who wrote is engaged; a lead nobody reached has no reply; the rest follow the age
  // of their last answer
  const engagement: Engagement = REPLIED.has(lead.id)
    ? 'engaged'
    : lead.is_untouched
      ? 'no_response'
      : (ENGAGEMENTS[index % ENGAGEMENTS.length] ?? 'engaged');
  const tradeIn = tradeOf(index, price);
  const base = {
    engagement: lead.id === 'lead-1' ? 'engaged' : engagement,
    last_contact_at: engagement === 'no_response' ? null : (lead.last_activity?.at ?? null),
    is_flagged: lead.is_hot,
  } satisfies Pick<LeadDealInfo, 'engagement' | 'last_contact_at' | 'is_flagged'>;
  if (lead.id === 'lead-1') return { ...base, ...MICHAEL };
  return {
    ...base,
    profile: {
      customer_kind: 'retail',
      budget_min: roundTo(price - 3000, 1000),
      budget_max: roundTo(price + 2000, 1000),
      payment_goal: lead.purchase_type === 'cash' ? null : roundTo(price / 62, 10),
      max_down_payment: lead.purchase_type === 'cash' ? null : 2000 + (index % 4) * 1000,
      purchase_timeframe: TIMEFRAMES[index % TIMEFRAMES.length] ?? null,
    },
    trade_in: tradeIn,
    requested_items: itemsOf(lead, tradeIn !== null),
  };
};

/** The deal side of GET /leads/:id, with the demo's changes on top. */
export const dealInfoOf = (lead: MockLead): LeadDealInfo => ({
  ...seededInfo(lead),
  ...CHANGES.get(lead.id),
});

export const changeDealInfo = (lead: MockLead, patch: Partial<LeadDealInfo>): void => {
  CHANGES.set(lead.id, { ...CHANGES.get(lead.id), ...patch });
};

/**
 * The deal details typed on Create or Edit Lead. A new trade-in is not agreed yet; an edited one
 * keeps its agreement. The trade payoff is asked for only with a trade-in.
 */
export const setTypedDealInfo = (
  lead: MockLead,
  profile: LeadProfile | undefined,
  tradeIn: TradeInDto | null | undefined,
  isNew: boolean,
): void => {
  const current = dealInfoOf(lead);
  const patch: Partial<LeadDealInfo> = profile ? { profile } : {};
  if (tradeIn !== undefined) {
    const isAgreed = !isNew && (current.trade_in?.is_agreed ?? false);
    const payoff = current.requested_items.find(({ document_type: key }) => key === 'trade_payoff');
    const others = current.requested_items.filter(
      ({ document_type: key }) => key !== 'trade_payoff',
    );
    patch.trade_in = tradeIn && { ...tradeIn, is_agreed: isAgreed };
    patch.requested_items = tradeIn
      ? [...others, payoff ?? { document_type: 'trade_payoff', status: 'missing' }]
      : others;
  }
  changeDealInfo(lead, patch);
};
