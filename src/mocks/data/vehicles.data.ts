import {
  vehicleName,
  type Vehicle,
  type VehicleCondition,
  type VehicleStatus,
} from '@/modules/inventory';
import type { VehicleSeed } from '../mocks.types';

/** The vehicles of the demo leads. */
const LEAD_VEHICLES: [VehicleSeed, ...VehicleSeed[]] = [
  [2024, 'Honda', 'Civic', 'EX', 'honda-civic', 'C1045', 28400, 27995],
  [2023, 'Toyota', 'RAV4', 'XLE', 'toyota-rav4', 'T23076', 24100, 36500],
  [2024, 'Hyundai', 'Tucson', '', 'hyundai-tucson', 'Y24033', 8900, 34250],
  [2023, 'Ford', 'F-150', 'XLT', 'ford-f150', 'F23152', 31800, 52900],
  [2024, 'Mazda', 'CX-5', 'GS', 'mazda-cx5', 'M24009', 15300, 35750],
  [2023, 'Toyota', 'Camry', 'SE', 'toyota-camry', 'C1082', 42100, 28995],
  [2024, 'Hyundai', 'Elantra', '', 'hyundai-elantra', 'C1102', 19500, 24995],
];

const MORE_VEHICLES: VehicleSeed[] = [
  [2025, 'Honda', 'Civic', 'Sport', 'honda-civic', 'C2051', 0, 31490],
  [2022, 'Honda', 'Civic', 'LX', 'honda-civic', 'C0987', 54200, 22995],
  [2025, 'Toyota', 'RAV4', 'Hybrid LE', 'toyota-rav4', 'T25011', 0, 39990],
  [2021, 'Toyota', 'RAV4', 'LE', 'toyota-rav4', 'T21140', 68900, 27450],
  [2025, 'Hyundai', 'Tucson', 'Preferred', 'hyundai-tucson', 'Y25002', 0, 36799],
  [2022, 'Hyundai', 'Tucson', 'Essential', 'hyundai-tucson', 'Y22118', 47300, 25900],
  [2025, 'Ford', 'F-150', 'Lariat', 'ford-f150', 'F25007', 0, 72450],
  [2021, 'Ford', 'F-150', 'XL', 'ford-f150', 'F21093', 88100, 36900],
  [2025, 'Mazda', 'CX-5', 'GT', 'mazda-cx5', 'M25014', 0, 41250],
  [2022, 'Mazda', 'CX-5', 'GX', 'mazda-cx5', 'M22067', 51800, 26400],
  [2025, 'Toyota', 'Camry', 'XSE', 'toyota-camry', 'C2114', 0, 38990],
  [2021, 'Toyota', 'Camry', 'LE', 'toyota-camry', 'C0912', 73400, 23750],
  [2025, 'Hyundai', 'Elantra', 'N Line', 'hyundai-elantra', 'C2130', 0, 30499],
  [2022, 'Hyundai', 'Elantra', 'Preferred', 'hyundai-elantra', 'C0955', 39800, 21900],
  [2023, 'Jeep', 'Wrangler', '', 'placeholder', 'J2210', 41200, 42995],
  [2023, 'BMW', 'X5', '', 'placeholder', 'B2307', 38600, 58500],
  [2023, 'Kia', 'Telluride', '', 'placeholder', 'K0874', 35400, 48900],
];

const COLORS = ['White', 'Black', 'Silver', 'Blue', 'Red', 'Grey'];

/** The dealership website; a live vehicle has its page there. */
const WEBSITE_URL = 'https://cardora.example/inventory';

/** ZOP has 186 units: the seeds above and more of the same models. */
const TOTAL_UNITS = 186;
const MODELS = [...LEAD_VEHICLES, ...MORE_VEHICLES].slice(0, 14);
const MORE_COUNT = TOTAL_UNITS - LEAD_VEHICLES.length - MORE_VEHICLES.length;
const GENERATED: VehicleSeed[] = Array.from({ length: MORE_COUNT }, (_, index) => {
  const [year, make, model, trim, image, , kilometres, price] =
    MODELS[index % MODELS.length] ?? LEAD_VEHICLES[0];
  return [
    year - (index % 3),
    make,
    model,
    trim,
    image,
    `${make.charAt(0)}${5000 + index}`,
    kilometres + ((index * 1373) % 30000),
    price - (index % 3) * 1500,
  ];
});

/** Places in the generated list: sold and not delivered, in transit, 90+ days and 60-89 days. */
const SOLD_AT = new Set([3, 18, 33, 48, 63, 78, 93, 108]);
const TRANSIT_AT = new Set([10, 40, 70, 100]);
const OLD_AT = new Set([5, 25, 45, 65, 85, 105, 125]);
const AGING_AT = new Set([12, 22, 32, 42, 52, 62, 72, 82, 92, 102, 112, 122, 132, 142, 152, 160]);
const SOLD_STOCK = new Set(['J2210', 'B2307', 'K0874']);
const SEED_COUNT = LEAD_VEHICLES.length + MORE_VEHICLES.length;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const READY_STEP = 25;

const statusOf = (stockNumber: string, at: number): VehicleStatus => {
  if (SOLD_STOCK.has(stockNumber) || SOLD_AT.has(at)) return 'sold';
  return TRANSIT_AT.has(at) ? 'in_transit' : 'in_stock';
};

const daysOf = (at: number, index: number): number => {
  if (OLD_AT.has(at)) return 90 + ((index * 7) % 50);
  if (AGING_AT.has(at)) return 60 + ((index * 3) % 29);
  return 1 + ((index * 13) % 58);
};

const subStatusOf = (status: VehicleStatus, index: number): string => {
  if (status === 'sold') return 'Pending delivery';
  if (status === 'in_transit') return `Arriving Dec ${24 + (index % 6)}`;
  return index % 17 === 9 ? 'At auction' : 'Available for sale';
};

/** Whether the inspection is done; a few are still waiting. */
export const isInspected = (index: number): boolean => index % 11 !== 6;

const toVehicle = (
  [year, make, model, trim, image, stockNumber, kilometres, price]: VehicleSeed,
  index: number,
): Vehicle => {
  const condition: VehicleCondition = kilometres === 0 ? 'new' : 'used';
  const at = index - SEED_COUNT;
  const status = statusOf(stockNumber, at);
  const days = stockNumber === 'Y24033' ? 12 : daysOf(at, index);
  const photoCount = stockNumber === 'Y24033' ? 26 : index % 9 === 4 ? 0 : 8 + ((index * 7) % 24);
  const isLive = status === 'in_stock' && photoCount > 0 && isInspected(index);
  const checks = [photoCount > 0, isInspected(index), price > 0, isLive];
  const stocked = Date.now() - days * DAY_MS;
  const updated = Date.now() - (index % (days + 1)) * DAY_MS - (index % 12) * HOUR_MS;
  return {
    id: `veh_${String(index + 1).padStart(3, '0')}`,
    stock_number: stockNumber,
    vin: `2HG${make.slice(0, 2).toUpperCase()}${year}${stockNumber}`.padEnd(17, '0').slice(0, 17),
    year,
    make,
    model,
    trim,
    exterior_colour: COLORS[index % COLORS.length] ?? 'White',
    condition,
    odometer_km: kilometres,
    advertised_price: price,
    image_url: `/vehicles/${image}.svg`,
    availability: status,
    sub_status: subStatusOf(status, index),
    stocked_at: new Date(stocked).toISOString().slice(0, 10),
    days_in_stock: days,
    photo_count: photoCount,
    readiness: checks.filter(Boolean).length * READY_STEP,
    website_url: isLive ? `${WEBSITE_URL}/${stockNumber}` : null,
    lead_count: 0,
    created_at: new Date(stocked).toISOString(),
    updated_at: new Date(Math.max(stocked, updated)).toISOString(),
  };
};

/** Every unit ZOP DMS sends, as GET /inventory returns them. */
export const INVENTORY: Vehicle[] = [...LEAD_VEHICLES, ...MORE_VEHICLES, ...GENERATED].map(
  toVehicle,
);

/** The vehicle in stock with this name, for example "2024 Honda Civic EX". */
export const vehicleByName = (name: string): Vehicle | null =>
  INVENTORY.find((vehicle) => vehicleName(vehicle) === name) ?? null;

export const VEHICLE_NAMES = INVENTORY.slice(0, LEAD_VEHICLES.length).map(vehicleName);
