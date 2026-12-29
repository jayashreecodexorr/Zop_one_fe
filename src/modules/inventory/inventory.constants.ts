import { CarFront, CircleCheck, Clock, Hourglass, PackageCheck, Truck } from 'lucide-react';
import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone, SelectOption, Tone } from '@/shared/types/common.types';
import type {
  SummaryKey,
  SummaryLook,
  TimelineKind,
  VehicleSortKey,
  VehicleStatus,
  VehicleTab,
} from './inventory.types';

export const INVENTORY_PAGE_SIZES = ['25', '50', '100'] as const;

/** In stock this long turns the badge orange, then red. */
export const AGING_DAYS = 60;
export const OLD_DAYS = 90;
export const READY_FULL = 100;

export const VEHICLE_STATUSES: Readonly<Record<VehicleStatus, LabelledTone>> = {
  in_stock: { label: 'In stock', tone: 'success' },
  in_transit: { label: 'In transit', tone: 'warning' },
  reserved: { label: 'Reserved', tone: 'primary' },
  sold: { label: 'Sold', tone: 'info' },
  unavailable: { label: 'Unavailable', tone: 'neutral' },
};

/** Journey stages of the leads tab; the leads module depends on this one, so they are named here. */
export const LEAD_STAGES: Readonly<Record<string, string>> = {
  created: 'Created',
  contacted: 'Contacted',
  appointment: 'Appt.',
  visit: 'Visit',
  test_drive: 'Test Drive',
  numbers: 'Numbers',
  sold: 'Sold',
};

/** Dot colours of the status column. */
export const STATUS_DOTS: Readonly<Record<VehicleStatus, string>> = {
  in_stock: 'bg-success',
  in_transit: 'bg-warning',
  reserved: 'bg-primary',
  sold: 'bg-info',
  unavailable: 'bg-muted',
};

export const SUMMARY_LOOKS: Readonly<Record<SummaryKey, SummaryLook>> = {
  total: { icon: CarFront, tone: 'primary' },
  in_stock: { icon: CircleCheck, tone: 'success' },
  in_transit: { icon: Truck, tone: 'warning' },
  sold: { icon: PackageCheck, tone: 'info' },
  over60: { icon: Clock, tone: 'warning' },
  over90: { icon: Hourglass, tone: 'danger' },
};

export const VEHICLE_COLUMNS: readonly TableHeader<VehicleSortKey>[] = [
  { label: 'Photo' },
  { label: 'Year make model trim · VIN · Stock #', sortKey: 'year' },
  { label: 'Progress' },
  { label: 'Status' },
  { label: 'DIS', sortKey: 'days_in_stock' },
  { label: 'Odometer', sortKey: 'odometer_km' },
  { label: 'Price', sortKey: 'advertised_price' },
  { label: 'Leads' },
  { label: 'Web' },
  { label: 'Created at', sortKey: 'created_at' },
  { label: 'Updated at', sortKey: 'updated_at', className: 'pr-3' },
];

export const TIMELINE_TONES: Readonly<Record<TimelineKind, Tone>> = {
  synced: 'primary',
  price: 'warning',
  lead: 'info',
  sold: 'success',
};

export const INVENTORY_TEXT = {
  INVENTORY: 'Inventory',
  TOTAL: 'Total units',
  IN_STOCK: 'In stock',
  IN_TRANSIT: 'In transit',
  SOLD_NOT_DELIVERED: 'Sold, not delivered',
  OVER_60: 'Over 60 days',
  OVER_90: 'Over 90 days',
  SUMMARY: 'Inventory summary',
  IMPORT: 'Import',
  NO_IMPORT: 'Only users who manage integrations can import vehicles.',
  NO_INVENTORY: 'No inventory',
  EMPTY: 'No vehicles found',
  EMPTY_HINT: 'Vehicles show here once the DMS sends them.',
  KM: 'km',
  DAYS: 'd',
  UNIT: 'vehicles',
  PHOTO: 'Photo',
  NO_PHOTOS: 'No photos',
  NOT_ON_WEBSITE: 'Not on the website',
  OPEN_WEBSITE: 'Open on the website',
  NO_LEADS: '—',
  LEADS: 'Leads',
  OPEN_LEADS: 'Open the leads of this vehicle',
  READY: 'ready',
  PREVIOUS: 'Previous vehicle',
  NEXT: 'Next vehicle',
  STOCK: 'Stock #',
  VIN: 'VIN',
  COPIED: 'Copied',
  PRICE: 'Price',
  TIMELINE: 'Timeline',
  READINESS: 'Readiness',
  HAS_PHOTOS: 'Photos',
  INSPECTED: 'Inspection done',
  HAS_PRICE: 'Price set',
  IS_LIVE: 'Live on website',
  DETAILS: 'Vehicle details',
  YEAR: 'Year',
  MAKE: 'Make',
  MODEL: 'Model',
  TRIM: 'Trim',
  BODY: 'Body',
  ENGINE: 'Engine',
  TRANSMISSION: 'Transmission',
  DRIVETRAIN: 'Drivetrain',
  EXTERIOR: 'Exterior',
  INTERIOR: 'Interior',
  ODOMETER: 'Odometer',
  LOCATION: 'Location',
  DISCLOSURES: 'Disclosures',
  ACCIDENT: 'Accident',
  LIEN: 'Lien',
  BRAND: 'Brand',
  REBUILT: 'Rebuilt',
  YES: 'Yes',
  NO: 'No',
  NO_INTERESTED: 'No lead wants this vehicle yet.',
  SEARCH_LEADS: 'Search the leads of this vehicle',
  SEARCH_LEADS_PLACEHOLDER: 'Search by name, salesperson or stage',
  NO_LEAD_FOUND: 'No lead matches this search.',
  UNASSIGNED: 'Unassigned',
  NONE: '—',
  NOT_FOUND: 'This vehicle is not in the inventory.',
  TABS_LABEL: 'Vehicle sections',
  STATS: 'Vehicle numbers',
  DAYS_LABEL: 'DIS',
  FRONT_LINE: 'Front line',
  CARFAX: 'Carfax',
  NO_CARFAX: 'No report',
  INSPECTION: 'Inspection',
  PENDING: 'Pending',
  WEBSITE: 'Website',
  UPDATED: 'Updated:',
  COLOR: 'Colour',
  STATUS: 'Status',
  SUB_STATUS: 'Sub status',
  VEHICLE_TYPE: 'Vehicle type',
  STOCK_DATE: 'Stock date',
  DOORS: 'Doors',
  DISPLACEMENT: 'Displacement',
  LITRES: 'L',
  CYLINDERS: 'Cylinders',
  PASSENGERS: 'Passengers',
  FUEL: 'Fuel type',
  PRICING: 'Pricing and financing',
  SPECIAL_PRICE: 'Special price',
  HIDE_PRICE: 'Hide price on website',
  FINANCING: 'Financing',
  FINANCING_SPECIAL: 'Financing special',
  NOT_SENT: 'The DMS has not sent this for the vehicle yet.',
  READ_ONLY: 'Changes are made in the DMS.',
} as const;

export const VEHICLE_TABS: readonly SelectOption<VehicleTab>[] = [
  { value: 'general', label: 'General' },
  { value: 'disclosures', label: 'Disclosures' },
  { value: 'media', label: 'Media' },
  { value: 'inspection', label: 'Inspection' },
  { value: 'leads', label: 'Leads' },
  { value: 'timeline', label: 'Timeline' },
];

/** Swatch beside the stock number; unknown colours show grey. */
export const COLOR_SWATCHES: Readonly<Record<string, string>> = {
  White: 'bg-white',
  Black: 'bg-slate-900',
  Silver: 'bg-slate-300',
  Grey: 'bg-slate-500',
  Red: 'bg-red-600',
  Blue: 'bg-blue-600',
};
