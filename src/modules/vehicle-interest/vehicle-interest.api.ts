import { baseApi } from '@/services/base-api';
import type {
  InterestVehicle,
  SavePreferenceArgs,
  TestDriveArgs,
  UpdateInterestArgs,
  UpdateTestDriveArgs,
  VehiclePreference,
} from './vehicle-interest.types';

const preferencesUrl = (leadId: string): string =>
  `/leads/${encodeURIComponent(leadId)}/vehicle-preferences`;
const preferenceUrl = (id: string): string => `/vehicle-preferences/${encodeURIComponent(id)}`;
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
    updateTestDrive: build.mutation<InterestVehicle[], UpdateTestDriveArgs>({
      query: ({ id, body }) => ({
        url: `/test-drives/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) => (result ? ['VehicleInterest', 'Lead'] : []),
    }),
    getVehiclePreferences: build.query<VehiclePreference[], string>({
      query: preferencesUrl,
      providesTags: ['VehicleInterest'],
    }),
    saveVehiclePreference: build.mutation<VehiclePreference[], SavePreferenceArgs>({
      query: ({ lead_id: leadId, id, body }) =>
        id
          ? { url: preferenceUrl(id), method: 'PATCH', body }
          : { url: preferencesUrl(leadId), method: 'POST', body },
      invalidatesTags: (result) => (result ? ['VehicleInterest'] : []),
    }),
    deleteVehiclePreference: build.mutation<VehiclePreference[], string>({
      query: (id) => ({ url: preferenceUrl(id), method: 'DELETE' }),
      invalidatesTags: (result) => (result ? ['VehicleInterest'] : []),
    }),
  }),
});

export const {
  useGetVehicleInterestsQuery,
  useUpdateVehicleInterestMutation,
  useScheduleTestDriveMutation,
  useUpdateTestDriveMutation,
  useGetVehiclePreferencesQuery,
  useSaveVehiclePreferenceMutation,
  useDeleteVehiclePreferenceMutation,
} = vehicleInterestApi;
