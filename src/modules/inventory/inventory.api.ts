import { baseApi } from '@/services/base-api';
import type {
  InventorySummary,
  VehicleDetail,
  VehicleList,
  VehicleListArgs,
} from './inventory.types';

const inventoryApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getVehicles: build.query<VehicleList, VehicleListArgs>({
      query: (params) => ({ url: '/inventory', params }),
      providesTags: ['Vehicle'],
    }),
    getInventorySummary: build.query<InventorySummary, void>({
      query: () => '/inventory/summary',
      providesTags: ['Vehicle'],
    }),
    getVehicle: build.query<VehicleDetail, string>({
      query: (id) => `/inventory/${id}`,
      providesTags: ['Vehicle'],
    }),
  }),
});

export const { useGetVehiclesQuery, useGetInventorySummaryQuery, useGetVehicleQuery } =
  inventoryApi;
