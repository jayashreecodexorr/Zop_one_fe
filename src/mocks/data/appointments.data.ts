import type {
  Appointment,
  AppointmentState,
  AppointmentType,
  ShowroomVisit,
} from '@/modules/appointments';
import type { MockDeal, MockLead } from '../mocks.types';

const TYPE_OF: Readonly<Record<string, AppointmentType>> = {
  'Test Drive': 'test_drive',
  'Showroom Visit': 'showroom_visit',
  'Finance Meeting': 'finance',
  Delivery: 'delivery',
};

const MINUTES: Readonly<Record<AppointmentType, number>> = {
  test_drive: 60,
  showroom_visit: 45,
  finance: 60,
  delivery: 60,
};

const typeOf = (purpose: string): AppointmentType => TYPE_OF[purpose] ?? 'showroom_visit';

/** Where the customer of a lead is now. */
const stateOf = (lead: MockLead): AppointmentState => {
  if (lead.is_in_showroom) return lead.is_on_test_drive ? 'on_test_drive' : 'in_showroom';
  return lead.appointment?.is_confirmed ? 'confirmed' : 'not_confirmed';
};

const leadAppointment = (
  lead: MockLead,
  id: string,
  startsAt: string,
  purpose: string,
  state: AppointmentState,
): Appointment => {
  const type = typeOf(purpose);
  return {
    id,
    lead_id: lead.id,
    deal_id: null,
    customer: lead.name,
    vehicle: lead.vehicles[0] ?? '',
    type,
    starts_at: startsAt,
    duration_minutes: MINUTES[type],
    owner: lead.owner,
    state,
  };
};

/** Booked appointments of open leads, visits that ended, and deliveries of open deals. */
export const appointmentsOf = (leads: MockLead[], deals: MockDeal[]): Appointment[] => [
  ...leads.flatMap((lead) => {
    if (
      lead.status_code === 'sold' ||
      lead.status_code === 'bought_elsewhere' ||
      lead.status_code === 'junk_lead'
    )
      return [];
    const { appointment, last_visit: lastVisit } = lead;
    const sameTime = appointment && lastVisit?.starts_at === appointment.starts_at;
    return [
      ...(appointment
        ? [
            leadAppointment(
              lead,
              `appointment-${lead.id}`,
              appointment.starts_at,
              appointment.purpose,
              sameTime && lastVisit ? lastVisit.outcome : stateOf(lead),
            ),
          ]
        : []),
      ...(lastVisit && !sameTime
        ? [
            leadAppointment(
              lead,
              `visit-${lead.id}`,
              lastVisit.starts_at,
              lastVisit.purpose,
              lastVisit.outcome,
            ),
          ]
        : []),
    ];
  }),
  ...deals.flatMap((deal) =>
    deal.status === 'open' && deal.delivery_at
      ? [
          {
            id: `delivery-${deal.id}`,
            lead_id: deal.lead_id,
            deal_id: deal.id,
            customer: deal.customer,
            vehicle: deal.vehicle,
            type: 'delivery' as const,
            starts_at: deal.delivery_at,
            duration_minutes: MINUTES.delivery,
            owner: deal.delivery_host,
            state: 'confirmed' as const,
          },
        ]
      : [],
  ),
];

/** Today's customers: expected with an appointment, in the showroom now, and those who left. */
export const showroomOf = (leads: MockLead[], today: string): ShowroomVisit[] =>
  leads
    .flatMap((lead): ShowroomVisit[] => {
      const base = {
        lead_id: lead.id,
        customer: lead.name,
        vehicle: lead.vehicles[0] ?? '',
        owner: lead.owner,
        is_walk_in: !lead.appointment && lead.source_id === 'walk_in',
      };
      const visit = lead.appointment ?? lead.last_visit;
      const timing = {
        starts_at: visit?.starts_at ?? null,
        type: visit ? typeOf(visit.purpose) : null,
      };
      if (lead.is_in_showroom)
        return [{ ...base, ...timing, column: 'in_showroom', state: stateOf(lead) }];
      if (lead.last_visit?.starts_at.startsWith(today)) {
        return [{ ...base, ...timing, column: 'left', state: lead.last_visit.outcome }];
      }
      if (
        lead.status_code !== 'bought_elsewhere' &&
        lead.status_code !== 'junk_lead' &&
        lead.appointment?.starts_at.startsWith(today)
      ) {
        return [{ ...base, ...timing, column: 'expected', state: stateOf(lead) }];
      }
      return [];
    })
    .sort((a, b) => (a.starts_at ?? '').localeCompare(b.starts_at ?? ''));
