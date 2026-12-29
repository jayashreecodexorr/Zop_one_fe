import type { InterestVehicle, Worksheet } from '@/modules/vehicle-interest';
import { APPRAISALS } from './appraisals.data';
import type { MockLead } from '../mocks.types';
import { USERS } from './users.data';
import { vehicleByName } from './vehicles.data';

const ADDED_AT = '2026-12-02T10:30';
const MIN_PHOTOS = 1;

const slugOf = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The Civic worksheet of the brief: the Corolla's equity and the $5,000 down payment. */
const CIVIC_WORKSHEETS: Worksheet[] = [
  {
    id: 'worksheet-2',
    worksheet_number: 'WS-2207',
    version_number: 2,
    status: 'presented',
    lines: [
      { label: 'Selling price', amount: 27_995 },
      { label: 'Trade value', amount: 13_500 },
      { label: 'Lien payoff', amount: 8200 },
      { label: 'Net trade equity', amount: 5300 },
      { label: 'Down payment', amount: 5000 },
      { label: 'Taxes & licensing', amount: 1943.35 },
    ],
    total: 19_638.35,
    payment_amount: 353.89,
    payment_frequency: 'monthly',
    apr_percent: 8.99,
    term_months: 72,
    created_by: USERS.devin.name,
    created_at: '2026-12-19T16:00',
  },
  {
    id: 'worksheet-1',
    worksheet_number: 'WS-2207',
    version_number: 1,
    status: 'declined',
    lines: [
      { label: 'Selling price', amount: 27_995 },
      { label: 'Trade value', amount: 12_500 },
      { label: 'Lien payoff', amount: 8200 },
      { label: 'Net trade equity', amount: 4300 },
      { label: 'Down payment', amount: 5000 },
      { label: 'Taxes & licensing', amount: 2458 },
    ],
    total: 21_153,
    payment_amount: 381.2,
    payment_frequency: 'monthly',
    apr_percent: 8.99,
    term_months: 72,
    created_by: USERS.devin.name,
    created_at: '2026-12-18T11:15',
  },
];

const [COROLLA] = APPRAISALS;

/** A vehicle of a lead; Michael's Civic carries the brief's test drive and worksheets. */
const interestOf = (lead: MockLead, name: string, index: number): InterestVehicle => {
  const inventory = vehicleByName(name);
  const isBrief = lead.id === 'lead-1' && index === 0;
  return {
    id: `${lead.id}-vehicle-${slugOf(name)}`,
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
    worksheets: isBrief ? CIVIC_WORKSHEETS : [],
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
    const id = `${lead.id}-vehicle-${slugOf(name)}`;
    const saved = VEHICLE_INTERESTS.find((item) => item.id === id);
    const vehicle = { ...(saved ?? interestOf(lead, name, index)), is_primary: index === 0 };
    if (!saved) VEHICLE_INTERESTS.push(vehicle);
    return vehicle;
  });
