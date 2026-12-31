import {
  vehicleName,
  type TimelineEvent,
  type Vehicle,
  type VehicleDetail,
  type VehicleLead,
} from '@/modules/inventory';
import type { MockLead } from '../mocks.types';
import { activityAt } from '../mock-utils';
import { DEMO_STEPS, stepIndex } from './journey.data';
import { LEADS } from './leads.data';
import { LOCATIONS } from './locations.data';
import { INVENTORY, isInspected } from './vehicles.data';

const DAY_MS = 24 * 60 * 60 * 1000;
const TIMELINE_LEADS = 5;
const CARFAX_URL = 'https://carfax.example/vhr';

const BODIES: Readonly<Record<string, string>> = {
  Civic: 'Sedan',
  Camry: 'Sedan',
  Elantra: 'Sedan',
  'F-150': 'Pickup truck',
};

const leadsOf = (vehicle: Vehicle): MockLead[] => {
  const name = vehicleName(vehicle);
  return LEADS.filter(({ vehicles }) => vehicles.includes(name));
};

/** Leads come from the vehicle interest of the leads. */
export const withLeadCount = (vehicle: Vehicle): Vehicle => ({
  ...vehicle,
  lead_count: leadsOf(vehicle).length,
});

const toLead = (lead: MockLead): VehicleLead => ({
  id: lead.id,
  name: lead.name,
  journey_stage: lead.journey_stage,
  journey_label: DEMO_STEPS[stepIndex(lead.journey_stage)]?.label ?? '',
  owner: lead.owner,
  last_activity_at: lead.last_activity?.at ?? null,
});

const timelineOf = (vehicle: Vehicle, leads: VehicleLead[]): TimelineEvent[] => {
  const stocked = new Date(`${vehicle.stocked_at}T09:00:00`).getTime();
  const events: TimelineEvent[] = [
    {
      id: 'synced',
      at: new Date(stocked).toISOString(),
      kind: 'synced',
      text: 'Synced from the DMS',
    },
    {
      id: 'price',
      at: new Date(stocked + DAY_MS).toISOString(),
      kind: 'price',
      text: `Price set to $${vehicle.advertised_price.toLocaleString('en-CA')}`,
    },
    ...leads.slice(0, TIMELINE_LEADS).map((lead, index): TimelineEvent => ({
      id: `lead-${index}`,
      at: lead.last_activity_at ?? new Date(stocked + 2 * DAY_MS).toISOString(),
      kind: 'lead',
      text: `Lead added: ${lead.name}`,
    })),
  ];
  if (vehicle.availability === 'sold') {
    events.push({
      id: 'sold',
      at: new Date().toISOString(),
      kind: 'sold',
      text: 'Sold in the DMS',
    });
  }
  return events.sort((first, second) => second.at.localeCompare(first.at));
};

/** GET /inventory/:id: the facts ZOP sends, with the CRM's leads. */
export const vehicleDetailOf = (vehicle: Vehicle): VehicleDetail => {
  const index = INVENTORY.indexOf(vehicle);
  const leads = leadsOf(vehicle)
    .sort((first, second) => activityAt(second).localeCompare(activityAt(first)))
    .map(toLead);
  const body = BODIES[vehicle.model] ?? 'SUV';
  const isFord = vehicle.make === 'Ford';
  return {
    ...withLeadCount(vehicle),
    photos: Array.from({ length: vehicle.photo_count ?? 0 }, () => vehicle.image_url),
    checks: {
      has_photos: Boolean(vehicle.photo_count),
      is_inspected: isInspected(index),
      has_price: vehicle.advertised_price > 0,
      is_live: Boolean(vehicle.website_url),
    },
    spec: {
      vehicle_type: vehicle.condition === 'new' ? 'New' : index % 4 === 0 ? 'Certified' : 'Used',
      body_style: body,
      doors: body === 'Pickup truck' ? 4 : index % 5 === 0 ? 2 : 4,
      displacement: isFord ? 3.5 : 2.5,
      cylinders: isFord ? 6 : 4,
      seats: body === 'SUV' && index % 3 === 0 ? 7 : 5,
      fuel_type: index % 11 === 6 ? 'Hybrid' : 'Gasoline',
      engine: isFord ? '3.5L V6' : '2.5L 4-cylinder',
      transmission: 'Automatic',
      drivetrain: body === 'Sedan' ? 'FWD' : 'AWD',
      interior_colour: index % 2 === 0 ? 'Black cloth' : 'Grey leather',
      location: index % 3 === 0 ? LOCATIONS.mississauga.name : LOCATIONS.brampton.name,
    },
    pricing: {
      special_price: index % 6 === 2 ? vehicle.advertised_price - 1000 : null,
      is_price_hidden: index % 17 === 9,
      has_financing: index % 8 !== 7,
      has_financing_special: index % 10 === 3,
    },
    disclosures: {
      has_accident: index % 13 === 5,
      has_lien: index % 7 === 3,
      brand: 'Clean',
      is_rebuilt: false,
    },
    leads,
    timeline: timelineOf(vehicle, leads),
    carfax_url: vehicle.condition === 'used' ? `${CARFAX_URL}/${vehicle.vin}` : null,
  };
};
