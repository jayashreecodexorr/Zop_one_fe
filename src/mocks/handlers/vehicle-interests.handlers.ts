import { http } from 'msw';
import type { InterestVehicle, TestDriveDto, UpdateInterestDto } from '@/modules/vehicle-interest';
import { LEADS } from '../data/leads.data';
import { interestsOf, VEHICLE_INTERESTS } from '../data/vehicle-interests.data';
import { can, leadsInView } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const INTEREST_URL = apiUrl('/vehicle-interests/:id');

/** A vehicle of a lead the user can see and change; a Response otherwise. */
const found = (request: Request, id: string) => {
  const vehicle = VEHICLE_INTERESTS.find((item) => item.id === id);
  if (!vehicle || !leadsInView(request).some(({ id: leadId }) => leadId === vehicle.lead_id))
    return notFound();
  return can(request, 'leads.update') ? vehicle : failure('FORBIDDEN');
};

const save = (vehicle: InterestVehicle, message: string) => {
  VEHICLE_INTERESTS.splice(
    VEHICLE_INTERESTS.findIndex(({ id }) => id === vehicle.id),
    1,
    vehicle,
  );
  return success(
    VEHICLE_INTERESTS.filter(({ lead_id: leadId }) => leadId === vehicle.lead_id),
    message,
  );
};

export const vehicleInterestsHandlers = [
  http.get<IdParams>(apiUrl('/leads/:id/vehicle-interests'), ({ params, request }) => {
    const lead = leadsInView(request).find(({ id }) => id === params.id);
    return lead ? success(interestsOf(lead)) : notFound();
  }),
  http.patch<IdParams, UpdateInterestDto>(INTEREST_URL, async ({ params, request }) => {
    const vehicle = found(request, params.id);
    if (vehicle instanceof Response) return vehicle;
    const body = await request.json();
    const status = body.status ?? vehicle.status;
    const endReason = body.end_reason === undefined ? vehicle.end_reason : body.end_reason;
    if (status === 'not_interested' && !endReason?.trim()) {
      return failure('VALIDATION_FAILED', 'Give the reason the customer is not interested');
    }
    const lead = LEADS.find(({ id }) => id === vehicle.lead_id);
    // The lead keeps its primary vehicle first
    if (body.is_primary && lead) {
      lead.vehicles = [vehicle.name, ...lead.vehicles.filter((name) => name !== vehicle.name)];
    }
    return save({ ...vehicle, ...body }, 'Saved');
  }),
  http.post<IdParams, TestDriveDto>(`${INTEREST_URL}/test-drives`, async ({ params, request }) => {
    const vehicle = found(request, params.id);
    if (vehicle instanceof Response) return vehicle;
    const { scheduled_at: scheduledAt } = await request.json();
    if (!scheduledAt) return failure('VALIDATION_FAILED', 'Choose the date and time');
    const user = crmUserOf(request);
    const testDrive = {
      id: crypto.randomUUID(),
      appointment_id: null,
      status: 'booked' as const,
      scheduled_at: scheduledAt,
      started_at: null,
      completed_at: null,
      employee_id: user.id,
      employee_name: user.name,
      feedback: null,
    };
    return save(
      { ...vehicle, status: 'test_drive_booked', test_drives: [testDrive, ...vehicle.test_drives] },
      'Test drive booked',
    );
  }),
];
