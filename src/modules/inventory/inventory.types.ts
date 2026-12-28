import type { LucideIcon } from 'lucide-react';
import type { Tone } from '@/shared/types/common.types';
import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';
import type { UserSummary } from '@/shared/types/user.types';

export type * from './inventory-filters.types';

export type VehicleCondition = 'new' | 'used';

export type VehicleStatus = 'in_stock' | 'in_transit' | 'sold';

/** Tabs of the list; sold means sold and not delivered yet. */
export type InventoryTab = VehicleStatus | 'all';

/** A vehicle synced from ZOP DMS; the CRM only shows it. */
export interface Vehicle {
  id: string;
  stock_number: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  exterior_colour: string;
  condition: VehicleCondition;
  odometer_km: number;
  advertised_price: number;
  image_url: string;
  availability: VehicleStatus;
  /** For example "Available for sale" or "Arriving Dec 28"; trim is empty when the DMS has none. */
  sub_status: string;
  /** YYYY-MM-DD, the day it came into stock. */
  stocked_at: string;
  days_in_stock: number;
  photo_count: number;
  /** 0 to 100, from photos, price, inspection and website. */
  readiness: number;
  /** The vehicle on the dealership website; null while it is not live there. */
  website_url: string | null;
  /** Open and closed leads that want this vehicle; updatedAt is the last change from ZOP. */
  lead_count: number;
  created_at: string;
  updated_at: string;
}

export type VehicleList = PaginatedList<Vehicle>;

export type VehicleSortKey =
  'days_in_stock' | 'advertised_price' | 'odometer_km' | 'year' | 'created_at' | 'updated_at';
export type VehicleSort = VehicleSortKey | `-${VehicleSortKey}`;

export interface VehicleListArgs extends PageArgs {
  availability?: VehicleStatus | undefined;
  /** In stock or in transit, not sold: what a customer can still be interested in. */
  is_available?: boolean | undefined;
  /** Matches the stock number, VIN, year, make, model and trim. */
  search?: string | undefined;
  sort?: VehicleSort | undefined;
  condition?: VehicleCondition | undefined;
  make?: string | undefined;
  /** Whole numbers ≥ 0, both ends included; min above max is 400 VALIDATION_ERROR. */
  min_days?: number | undefined;
  max_days?: number | undefined;
  min_price?: number | undefined;
  max_price?: number | undefined;
  min_km?: number | undefined;
  max_km?: number | undefined;
}

/** GET /inventory/summary. */
export interface InventorySummary {
  total: number;
  in_stock: number;
  in_transit: number;
  sold_not_delivered: number;
  over60: number;
  over90: number;
  /** False until the owner turns on ZOP DMS on the Integrations page. */
  is_connected: boolean;
}

interface ReadinessChecks {
  has_photos: boolean;
  is_inspected: boolean;
  has_price: boolean;
  is_live: boolean;
}

interface VehicleSpec {
  /** For example "Certified" or "Demo"; empty when the DMS has none. */
  vehicle_type: string;
  body: string;
  doors: number;
  /** Litres. */
  displacement: number;
  cylinders: number;
  passengers: number;
  fuel: string;
  engine: string;
  transmission: string;
  drivetrain: string;
  interior: string;
  location: string;
}

interface VehiclePricing {
  /** Null when there is no special price. */
  special_price: number | null;
  is_price_hidden: boolean;
  has_financing: boolean;
  has_financing_special: boolean;
}

interface VehicleDisclosures {
  has_accident: boolean;
  has_lien: boolean;
  /** For example "Clean"; the brand of the title. */
  brand: string;
  is_rebuilt: boolean;
}

export interface VehicleLead {
  id: string;
  name: string;
  /** Label of the journey stage, for example "Appt. Set". */
  stage: string;
  owner: UserSummary | null;
  last_activity_at: string | null;
}

export type TimelineKind = 'synced' | 'price' | 'lead' | 'sold';

export interface TimelineEvent {
  id: string;
  at: string;
  kind: TimelineKind;
  text: string;
}

/** GET /inventory/:id. */
export interface VehicleDetail extends Vehicle {
  /** Every photo ZOP has, first one is the cover. */
  photos: string[];
  checks: ReadinessChecks;
  spec: VehicleSpec;
  pricing: VehiclePricing;
  disclosures: VehicleDisclosures;
  leads: VehicleLead[];
  timeline: TimelineEvent[];
  /** The Carfax report; null when there is none. */
  carfax_url: string | null;
}

export type VehicleTab = 'general' | 'disclosures' | 'media' | 'inspection' | 'leads' | 'timeline';

export type SummaryKey = 'total' | 'in_stock' | 'in_transit' | 'sold' | 'over60' | 'over90';

export interface SummaryLook {
  icon: LucideIcon;
  tone: Tone;
}

export interface SummaryItem {
  key: SummaryKey;
  label: string;
  value: number;
}

export interface InventorySummaryCardsProps {
  summary: InventorySummary | undefined;
}

interface VehiclesViewProps {
  vehicles: Vehicle[];
  onOpen: (vehicle: Vehicle) => void;
}

export interface InventoryTableProps extends VehiclesViewProps {
  sort: VehicleSort | undefined;
  onSort: (key: VehicleSortKey) => void;
}

export interface InventoryRowProps {
  vehicle: Vehicle;
  onOpen: () => void;
}

export interface InventoryPaginationProps {
  list: VehicleList;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export interface ReadyRingProps {
  value: number;
}

export interface DaysInStockBadgeProps {
  days: number;
}

export interface VehicleStatusProps {
  vehicle: Vehicle;
}

export interface LeadCountProps {
  vehicle: Vehicle;
}

export interface DateCellProps {
  at: string;
  className?: string;
}

export interface VehicleSectionProps {
  vehicle: VehicleDetail;
}

export interface VehicleHeaderProps {
  vehicle: VehicleDetail;
  /** Ids of the list the user came from, for ‹ ›; empty when opened from a link. */
  order: readonly string[];
}

export interface FieldRow {
  label: string;
  value: string;
}

export interface FieldListProps {
  rows: readonly FieldRow[];
}

export interface VehiclePageProps {
  id: string;
}
