import type { DealPayment } from '@/modules/deals';
import { dayFromToday } from '../mock-utils';
import type { DealPlan, MockDeal, MockLead, OpenDealSeed } from '../mocks.types';
import { LOCATIONS } from './locations.data';
import { THIS_MONTH } from './targets.data';
import { USERS } from './users.data';
import { VEHICLE_NAMES } from './vehicles.data';

const BRAMPTON = LOCATIONS.brampton.id;
const MISSISSAUGA = LOCATIONS.mississauga.id;
const FIRST_DEAL_NUMBER = 10482;
const MINUTE_MS = 60 * 1000;
const SYNC_MINUTES_AGO = 2;

const CUSTOMERS = [
  ...['Peter Chen', 'Hannah Ali', 'Carlos Ruiz', 'Megan Scott', 'Ahmed Khan', 'Olivia Brown'],
  ...['Liam Patel', 'Zoe Martin', 'Noah Wilson', 'Ava Singh', 'Ethan Clarke', 'Mia Roberts'],
  ...['Lucas Tremblay', 'Chloe Nguyen', 'Mason Lee', 'Ella Gordon', 'Jacob Dhillon', 'Lily Evans'],
];
const PAYMENTS: readonly DealPayment[] = ['finance', 'finance', 'cash', 'lease'];
const CANCEL_REASONS = ['Financing declined', 'Customer changed mind', 'Vehicle damaged in prep'];

/** The six sold deals of the brief, all Devin's, not delivered yet. Vivek hands over Nina's car while Devin is with Kevin. */
const OPEN_SEEDS: OpenDealSeed[] = [
  {
    dms_number: 'D-10482',
    customer: 'Raj Singh',
    vehicle: '2023 Jeep Wrangler',
    stock_number: 'J2210',
    stage: 'deposit',
    deposit_amount: 1000,
    is_deposit_paid: false,
    payment: 'finance',
    finance_status: null,
    prep_note: null,
    delivery_at: dayFromToday(4, '14:00'),
  },
  {
    dms_number: 'D-10477',
    customer: 'James Kaur',
    vehicle: '2024 Mazda CX-5 GS',
    stock_number: 'M3381',
    stage: 'in_finance',
    deposit_amount: 2000,
    is_deposit_paid: true,
    payment: 'finance',
    finance_status: 'Bank review',
    prep_note: null,
    delivery_at: dayFromToday(3, '15:00'),
  },
  {
    dms_number: 'D-10469',
    customer: 'Mark Evans',
    vehicle: '2023 Toyota RAV4 XLE',
    stock_number: 'T1190',
    stage: 'in_finance',
    deposit_amount: 1500,
    is_deposit_paid: true,
    payment: 'finance',
    finance_status: 'Approved',
    prep_note: null,
    delivery_at: dayFromToday(2, '13:00'),
  },
  {
    dms_number: 'D-10451',
    customer: 'Lisa Wong',
    vehicle: '2024 Honda Civic EX',
    stock_number: 'C1045',
    stage: 'prep',
    deposit_amount: 1000,
    is_deposit_paid: true,
    payment: 'cash',
    finance_status: null,
    prep_note: 'Detailing',
    delivery_at: dayFromToday(1, '12:00'),
  },
  {
    dms_number: 'D-10440',
    customer: 'Kevin Hassan',
    vehicle: '2024 Hyundai Tucson',
    stock_number: 'H5521',
    stage: 'ready',
    deposit_amount: 1000,
    is_deposit_paid: true,
    payment: 'finance',
    finance_status: 'Approved',
    prep_note: null,
    delivery_at: dayFromToday(0, '16:30'),
  },
  {
    dms_number: 'D-10436',
    customer: 'Nina Fernandes',
    vehicle: '2023 Kia Telluride',
    stock_number: 'K0874',
    stage: 'ready',
    deposit_amount: 1500,
    is_deposit_paid: true,
    payment: 'lease',
    finance_status: 'Approved',
    prep_note: null,
    delivery_at: dayFromToday(0, '11:00'),
    host: USERS.vivek,
  },
];

const OPEN_DEALS: MockDeal[] = OPEN_SEEDS.map(({ host, ...seed }, index) => ({
  ...seed,
  id: `deal-${index + 1}`,
  lead_id: null,
  owner: USERS.devin,
  status: 'open',
  sold_at: dayFromToday(-3 - index, '15:00'),
  delivered_at: null,
  cancel_reason: null,
  location_id: BRAMPTON,
  delivery_host: host ?? USERS.devin,
}));

/** Delivered deals: Brampton sold 31 this month with the open ones, Mississauga 12. */
const PLANS: DealPlan[] = [
  {
    owner: USERS.devin,
    location_id: BRAMPTON,
    thisMonth: 2,
    lastMonth: 9,
    earlier: 7,
    cancelled: 2,
  },
  {
    owner: USERS.laura,
    location_id: BRAMPTON,
    thisMonth: 11,
    lastMonth: 15,
    earlier: 6,
    cancelled: 0,
  },
  {
    owner: USERS.vivek,
    location_id: BRAMPTON,
    thisMonth: 7,
    lastMonth: 9,
    earlier: 4,
    cancelled: 1,
  },
  { owner: USERS.sam, location_id: BRAMPTON, thisMonth: 5, lastMonth: 6, earlier: 3, cancelled: 0 },
  {
    owner: USERS.laura,
    location_id: MISSISSAUGA,
    thisMonth: 4,
    lastMonth: 5,
    earlier: 2,
    cancelled: 0,
  },
  {
    owner: USERS.vivek,
    location_id: MISSISSAUGA,
    thisMonth: 4,
    lastMonth: 4,
    earlier: 2,
    cancelled: 0,
  },
  {
    owner: USERS.sam,
    location_id: MISSISSAUGA,
    thisMonth: 4,
    lastMonth: 3,
    earlier: 1,
    cancelled: 0,
  },
];

// Older deals have lower numbers than the open ones
let dealNumber = FIRST_DEAL_NUMBER - 50;

const closedDeal = (plan: DealPlan, n: number, daysAgo: number, isCancelled: boolean): MockDeal => {
  dealNumber -= 1;
  const payment = PAYMENTS[n % PAYMENTS.length] ?? 'finance';
  return {
    id: `deal-${OPEN_DEALS.length + n + 1}`,
    dms_number: `D-${dealNumber}`,
    lead_id: null,
    customer: CUSTOMERS[n % CUSTOMERS.length] ?? '',
    vehicle: VEHICLE_NAMES[n % VEHICLE_NAMES.length] ?? '',
    stock_number: `S${4000 + n * 7}`,
    owner: plan.owner,
    status: isCancelled ? 'cancelled' : 'delivered',
    stage: 'ready',
    deposit_amount: 1000 + (n % 3) * 500,
    is_deposit_paid: true,
    payment,
    finance_status: payment === 'cash' ? null : 'Approved',
    prep_note: null,
    delivery_at: null,
    sold_at: dayFromToday(-daysAgo - 4, '14:00'),
    delivered_at: isCancelled ? null : dayFromToday(-daysAgo, '16:00'),
    cancel_reason: isCancelled ? (CANCEL_REASONS[n % CANCEL_REASONS.length] ?? null) : null,
    location_id: plan.location_id,
    delivery_host: plan.owner,
  };
};

/** Days before today of a deal: this month stays inside December, before the 14th for Devin. */
const DAYS_AGO = {
  thisMonth: [5, 9, 6, 8, 10, 11, 12, 13, 14, 15, 16],
  lastMonth: 25,
  earlier: 55,
};

let n = 0;
const CLOSED_DEALS: MockDeal[] = PLANS.flatMap((plan) => {
  const deals: MockDeal[] = [];
  for (let index = 0; index < plan.thisMonth; index += 1) {
    const daysAgo = plan.owner === USERS.devin ? 8 + index * 6 : (DAYS_AGO.thisMonth[index] ?? 4);
    deals.push(closedDeal(plan, (n += 1), Math.min(daysAgo, 13), false));
  }
  for (let index = 0; index < plan.lastMonth; index += 1) {
    deals.push(closedDeal(plan, (n += 1), DAYS_AGO.lastMonth + index, false));
  }
  for (let index = 0; index < plan.earlier; index += 1) {
    deals.push(closedDeal(plan, (n += 1), DAYS_AGO.earlier + index * 3, false));
  }
  for (let index = 0; index < plan.cancelled; index += 1) {
    deals.push(closedDeal(plan, (n += 1), 12 + index * 9, true));
  }
  return deals;
});

export const DEALS: MockDeal[] = [...OPEN_DEALS, ...CLOSED_DEALS];

let lastSyncAt = new Date(Date.now() - SYNC_MINUTES_AGO * MINUTE_MS).toISOString();

export const lastDealSync = (): string => lastSyncAt;

export const syncDeals = (): void => {
  lastSyncAt = new Date().toISOString();
};

/** Sold this month: the day of sale is in the month, and the deal was not cancelled. */
export const isSoldIn = (deal: MockDeal, month = THIS_MONTH): boolean =>
  deal.status !== 'cancelled' && deal.sold_at.startsWith(month);

/** Mark as Sold in the CRM: the DMS makes the deal, which starts in Deposit. */
export const createDealFor = (lead: MockLead, vehicle: string, stockNumber: string): void => {
  const owner = lead.owner ?? USERS.devin;
  DEALS.unshift({
    id: `deal-${DEALS.length + 1}`,
    dms_number: `D-${FIRST_DEAL_NUMBER + DEALS.length}`,
    lead_id: lead.id,
    customer: lead.name,
    vehicle,
    stock_number: stockNumber,
    owner,
    status: 'open',
    stage: 'deposit',
    deposit_amount: 1000,
    is_deposit_paid: false,
    payment: 'finance',
    finance_status: null,
    prep_note: null,
    delivery_at: null,
    sold_at: dayFromToday(0, '12:00'),
    delivered_at: null,
    cancel_reason: null,
    location_id: lead.store_id,
    delivery_host: owner,
  });
};
