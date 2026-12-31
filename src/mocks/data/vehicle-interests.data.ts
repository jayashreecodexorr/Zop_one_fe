import type { InterestVehicle, VehiclePreference } from '@/modules/vehicle-interest';
import { APPRAISALS } from './appraisals.data';
import type { MockLead } from '../mocks.types';
import { interestIdOf } from './lead-labels.data';
import { worksheetsOf } from './quotes.data';
import { USERS } from './users.data';
import { vehicleByName } from './vehicles.data';

const ADDED_AT = '2026-12-02T10:30';
const MIN_PHOTOS = 1;

const [COROLLA] = APPRAISALS;

/** A vehicle of a lead; Michael's Civic carries the brief's test drive and trade-in. */
const interestOf = (lead: MockLead, name: string, index: number): InterestVehicle => {
  const inventory = vehicleByName(name);
  const isBrief = lead.id === 'lead-1' && index === 0;
  return {
    id: interestIdOf(lead.id, name),
    lead_id: lead.id,
    is_primary: index === 0,
    name,
    inventory_vehicle_id: inventory?.id ?? null,
    inventory,
    vin: inventory?.vin ?? null,
    status: isBrief ? 'quoted' : 'interested',
    interest_level: isBrief ? 'high' : null,
    added_at: ADDED_AT,
    added_by: lead.owner?.name ?? USERS.sam.name,
    inquiry_id: null,
    feedback: isBrief ? 'Wants a white car with heated seats; worried about insurance cost.' : null,
    end_reason: null,
    photos: inventory
      ? Array.from(
          { length: Math.max(inventory.photo_count ?? 0, MIN_PHOTOS) },
          () => inventory.image_url,
        )
      : [],
    notes_count: isBrief ? 2 : 0,
    documents_count: isBrief ? 3 : 0,
    activity_count: isBrief ? 9 : 1,
    test_drives: isBrief
      ? [
          {
            id: 'test-drive-1',
            appointment_id: null,
            status: 'completed',
            scheduled_at: '2026-12-15T14:00',
            started_at: '2026-12-15T14:05',
            completed_at: '2026-12-15T14:40',
            employee_id: USERS.devin.id,
            employee_name: USERS.devin.name,
            feedback: 'Loved the handling and the fuel economy. Wants the white one.',
          },
        ]
      : [],
    worksheets: [],
    trade_in:
      isBrief && COROLLA
        ? {
            appraisal_id: COROLLA.id,
            reference: COROLLA.reference,
            name: '2019 Toyota Corolla LE',
            status_code: COROLLA.status_code,
          }
        : null,
  };
};

/** Saved changes; a vehicle is added the first time its lead is read. */
export const VEHICLE_INTERESTS: InterestVehicle[] = [];

/** The vehicles of a lead, kept in step with the lead's own list; the primary comes first. */
export const interestsOf = (lead: MockLead): InterestVehicle[] =>
  lead.vehicles.map((name, index) => {
    const id = interestIdOf(lead.id, name);
    const saved = VEHICLE_INTERESTS.find((item) => item.id === id);
    const vehicle = { ...(saved ?? interestOf(lead, name, index)), is_primary: index === 0 };
    if (!saved) VEHICLE_INTERESTS.push(vehicle);
    return { ...vehicle, worksheets: worksheetsOf(id) };
  });

/** The vehicles a customer looks for before one in stock is chosen, by lead. */
export const VEHICLE_PREFERENCES = new Map<string, VehiclePreference[]>([
  [
    'lead-1',
    [
      {
        id: 'preference-1',
        model_year: 2024,
        make_id: 'honda',
        model_id: 'honda-civic',
        body_style: 'sedan',
        row_version: 1,
      },
    ],
  ],
]);
