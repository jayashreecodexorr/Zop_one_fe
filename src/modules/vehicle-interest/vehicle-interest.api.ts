import { baseApi } from '@/services/base-api';
import type { InterestVehicle, TestDriveArgs, UpdateInterestArgs } from './vehicle-interest.types';

const interestUrl = (id: string): string => `/vehicle-interests/${encodeURIComponent(id)}`;

/** Every change answers with all vehicles of the lead; the list reloads, and the lead with its activity. */
const vehicleInterestApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getVehicleInterests: build.query<InterestVehicle[], string>({
      query: (leadId) => `/leads/${encodeURIComponent(leadId)}/vehicle-interests`,
      // An edit of the lead can change its vehicles. It names the lead by id, so the id is needed here
      providesTags: (_result, _error, leadId) => ['VehicleInterest', { type: 'Lead', id: leadId }],
    }),
    updateVehicleInterest: build.mutation<InterestVehicle[], UpdateInterestArgs>({
      query: ({ id, body }) => ({ url: interestUrl(id), method: 'PATCH', body }),
      // The primary vehicle also shows on the lead
      invalidatesTags: (result) => (result ? ['VehicleInterest', 'Lead'] : []),
    }),
    scheduleTestDrive: build.mutation<InterestVehicle[], TestDriveArgs>({
      query: ({ id, body }) => ({ url: `${interestUrl(id)}/test-drives`, method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['VehicleInterest', 'Lead'] : []),
    }),
  }),
});

export const {
  useGetVehicleInterestsQuery,
  useUpdateVehicleInterestMutation,
  useScheduleTestDriveMutation,
} = vehicleInterestApi;
