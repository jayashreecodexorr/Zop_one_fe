import { BY_LOCATION, baseApi } from '@/services/base-api';
import type {
  AppointmentArgs,
  AppointmentList,
  ShowroomVisit,
  WalkInDto,
} from './appointments.types';

/** Confirm, reschedule, no show, cancel and check in use the lead endpoints; a lead change reloads these. */
const appointmentsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAppointments: build.query<AppointmentList, AppointmentArgs>({
      extraOptions: BY_LOCATION,
      query: (params) => ({ url: '/appointments', params }),
      providesTags: ['Appointment', 'LeadList', 'Deal'],
    }),
    addWalkIn: build.mutation<ShowroomVisit, WalkInDto>({
      extraOptions: BY_LOCATION,
      query: (body) => ({ url: '/showroom/walk-ins', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Appointment', 'LeadList', 'Home'] : []),
    }),
  }),
});

export const { useGetAppointmentsQuery, useAddWalkInMutation } = appointmentsApi;
