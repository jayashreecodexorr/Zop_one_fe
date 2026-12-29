import type { TableHeader } from '@/shared/components/ui/ui.types';
import { ROUTES } from '@/shared/constants/routes.constants';
import type {
  DealPayment,
  DealStage,
  DealStageConfig,
  DealTabConfig,
  PaymentConfig,
} from './deals.types';

export const DEALS_TEXT = {
  TABS: 'Deal views',
  OPEN: 'Sold (Not Delivered)',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  SOLD_MTD: 'Sold MTD',
  PENDING: 'Pending delivery',
  IN_FINANCE: 'In finance',
  THIS_WEEK: 'Deliveries this week',
  LAST_SYNC: 'Last ZOP sync',
  REFRESH: 'Refresh',
  SYNCED: 'Deals are up to date with the DMS',
  ZOP: 'ZOP',
  DEPOSIT_PENDING: 'Deposit pending',
  PAID: 'Paid',
  DELIVERY: 'Delivery',
  COLLECT: 'Collect deposit',
  COLLECTED: 'Deposit collected',
  MARK_DELIVERED: 'Mark Delivered',
  DELIVERED_DONE: 'Deal delivered',
  EMPTY_COLUMN: 'No deals here',
  EMPTY: 'No deals yet.',
  CUSTOMER: 'Customer',
  VEHICLE: 'Vehicle',
  DEAL: 'ZOP deal #',
  SALESPERSON: 'Salesperson',
  SOLD_ON: 'Sold',
  DELIVERED_ON: 'Delivered',
  REASON: 'Cancel reason',
} as const;

export const DEAL_STAGES: Readonly<Record<DealStage, DealStageConfig>> = {
  deposit: { label: 'Deposit', dot: 'bg-warning' },
  in_finance: { label: 'In Finance', dot: 'bg-info' },
  prep: { label: 'Vehicle Prep', dot: 'bg-primary' },
  ready: { label: 'Ready to Deliver', dot: 'bg-success' },
};

export const DEAL_STAGE_ORDER: readonly DealStage[] = ['deposit', 'in_finance', 'prep', 'ready'];

export const DEAL_TABS: readonly DealTabConfig[] = [
  { value: 'open', label: DEALS_TEXT.OPEN, href: ROUTES.DEALS },
  { value: 'delivered', label: DEALS_TEXT.DELIVERED, href: ROUTES.DEALS_DELIVERED },
  { value: 'cancelled', label: DEALS_TEXT.CANCELLED, href: ROUTES.DEALS_CANCELLED },
];

export const PAYMENTS: Readonly<Record<DealPayment, PaymentConfig>> = {
  finance: { label: 'Finance', tone: 'info' },
  cash: { label: 'Cash', tone: 'success' },
  lease: { label: 'Lease', tone: 'primary' },
};

export const DELIVERED_HEADERS: readonly TableHeader<never>[] = [
  { label: DEALS_TEXT.CUSTOMER },
  { label: DEALS_TEXT.VEHICLE },
  { label: DEALS_TEXT.DEAL },
  { label: DEALS_TEXT.SALESPERSON },
  { label: DEALS_TEXT.SOLD_ON },
  { label: DEALS_TEXT.DELIVERED_ON },
];

export const CANCELLED_HEADERS: readonly TableHeader<never>[] = [
  { label: DEALS_TEXT.CUSTOMER },
  { label: DEALS_TEXT.VEHICLE },
  { label: DEALS_TEXT.DEAL },
  { label: DEALS_TEXT.SALESPERSON },
  { label: DEALS_TEXT.SOLD_ON },
  { label: DEALS_TEXT.REASON },
];
