import { http } from 'msw';
import type {
  InterestVehicle,
  TestDriveDto,
  UpdateInterestDto,
  UpdateTestDriveDto,
  VehiclePreferenceDto,
} from '@/modules/vehicle-interest';
import { LEADS } from '../data/leads.data';
import {
  interestsOf,
  VEHICLE_INTERESTS,
  VEHICLE_PREFERENCES,
} from '../data/vehicle-interests.data';
import { can, leadsInView } from '../data/scope.data';
import { crmUserOf, USERS } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const INTEREST_URL = apiUrl('/vehicle-interests/:id');

/** A vehicle of a lead the user can see and change; a Response otherwise. */
const found = (request: Request, id: string) => {
  const vehicle = VEHICLE_INTERESTS.find((item) => item.id === id);
  if (!vehicle || !leadsInView(request).some(({ id: leadId }) => leadId === vehicle.lead_id))
    return notFound();
  return can(request, 'leads.update') ? vehicle : failure('FORBIDDEN');
};

const nameOf = (id: string | undefined) => Object.values(USERS).find((user) => user.id === id);

const isSeen = (request: Request, leadId: string): boolean =>
  leadsInView(request).some(({ id }) => id === leadId);

const isEmpty = (dto: VehiclePreferenceDto): boolean =>
  !dto.model_year && !dto.make_id && !dto.model_id && !dto.body_style;

const leadOfPreference = (id: string): string | undefined =>
  [...VEHICLE_PREFERENCES].find(([, items]) => items.some((item) => item.id === id))?.[0];

const save = (vehicle: InterestVehicle, message: string) => {
  VEHICLE_INTERESTS.splice(
    VEHICLE_INTERESTS.findIndex(({ id }) => id === vehicle.id),
    1,
    vehicle,
  );
  const lead = LEADS.find(({ id }) => id === vehicle.lead_id);
  return success(lead ? interestsOf(lead) : [], message);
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
    const {
      scheduled_at: scheduledAt,
      employee_id: employeeId,
      appointment_id: appointmentId = null,
    } = await request.json();
    if (!scheduledAt) return failure('VALIDATION_FAILED', 'Choose the date and time');
    const employee = nameOf(employeeId) ?? crmUserOf(request);
    const testDrive = {
      id: crypto.randomUUID(),
      appointment_id: appointmentId,
      status: 'booked' as const,
      scheduled_at: scheduledAt,
      started_at: null,
      completed_at: null,
      employee_id: employee.id,
      employee_name: employee.name,
      feedback: null,
    };
    return save(
      { ...vehicle, status: 'test_drive_booked', test_drives: [testDrive, ...vehicle.test_drives] },
      'Test drive booked',
    );
  }),
  http.patch<IdParams, UpdateTestDriveDto>(
    apiUrl('/test-drives/:id'),
    async ({ params, request }) => {
      const owner = VEHICLE_INTERESTS.find(({ test_drives: drives }) =>
        drives.some(({ id }) => id === params.id),
      );
      const vehicle = owner ? found(request, owner.id) : notFound();
      if (vehicle instanceof Response) return vehicle;
      const body = await request.json();
      const employee = nameOf(body.employee_id);
      if (body.status === 'completed' && !(body.started_at && body.completed_at)) {
        return failure('VALIDATION_FAILED', 'Enter when the drive started and ended');
      }
      const drives = vehicle.test_drives.map((drive) =>
        drive.id === params.id
          ? { ...drive, ...body, ...(employee && { employee_name: employee.name }) }
          : drive,
      );
      const isDone = body.status === 'completed';
      const isGone = body.status === 'cancelled' || body.status === 'no_show';
      const status = isDone ? 'test_driven' : isGone ? 'interested' : vehicle.status;
      return save({ ...vehicle, status, test_drives: drives }, 'Saved');
    },
  ),
  http.get<IdParams>(apiUrl('/leads/:id/vehicle-preferences'), ({ params, request }) =>
    isSeen(request, params.id) ? success(VEHICLE_PREFERENCES.get(params.id) ?? []) : notFound(),
  ),
  http.post<IdParams, VehiclePreferenceDto>(
    apiUrl('/leads/:id/vehicle-preferences'),
    async ({ params, request }) => {
      if (!isSeen(request, params.id)) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      const body = await request.json();
      if (isEmpty(body)) return failure('VALIDATION_FAILED', 'Fill in at least one field');
      const saved = { ...body, id: `preference-${crypto.randomUUID()}`, row_version: 1 };
      const next = [...(VEHICLE_PREFERENCES.get(params.id) ?? []), saved];
      VEHICLE_PREFERENCES.set(params.id, next);
      return created(next, 'Added');
    },
  ),
  http.patch<IdParams, VehiclePreferenceDto>(
    apiUrl('/vehicle-preferences/:id'),
    async ({ params, request }) => {
      const leadId = leadOfPreference(params.id);
      if (!leadId || !isSeen(request, leadId)) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      const body = await request.json();
      if (isEmpty(body)) return failure('VALIDATION_FAILED', 'Fill in at least one field');
      const next = (VEHICLE_PREFERENCES.get(leadId) ?? []).map((item) =>
        item.id === params.id ? { ...item, ...body, row_version: item.row_version + 1 } : item,
      );
      VEHICLE_PREFERENCES.set(leadId, next);
      return success(next, 'Saved');
    },
  ),
  http.delete<IdParams>(apiUrl('/vehicle-preferences/:id'), ({ params, request }) => {
    const leadId = leadOfPreference(params.id);
    if (!leadId || !isSeen(request, leadId)) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const next = (VEHICLE_PREFERENCES.get(leadId) ?? []).filter(({ id }) => id !== params.id);
    VEHICLE_PREFERENCES.set(leadId, next);
    return success(next, 'Removed');
  }),
];
