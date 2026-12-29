import { baseApi } from '@/services/base-api';
import type { InterestVehicle, TestDriveArgs, UpdateInterestArgs } from './vehicle-interest.types';

const interestUrl = (id: string): string => `/vehicle-interests/${encodeURIComponent(id)}`;

/** Every change answers with all vehicles of the lead; the list reloads, and the lead with its activity. */
const vehicleInterestApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getVehicleInterests: build.query<InterestVehicle[], string>({
      query: (leadId) => `/leads/${encodeURIComponent(leadId)}/vehicle-interests`,
      // A change to the lead's vehicles reloads the list too
      providesTags: ['VehicleInterest', 'Lead'],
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
