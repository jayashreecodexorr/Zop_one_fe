import { baseApi } from '@/services/base-api';
import type {
  InventorySavedFilter,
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
    getInventoryFilters: build.query<InventorySavedFilter[], void>({
      query: () => ({ url: '/saved-filters', params: { list: 'inventory' } }),
      providesTags: ['SavedFilter'],
    }),
    getVehicle: build.query<VehicleDetail, string>({
      query: (id) => `/inventory/${id}`,
      providesTags: ['Vehicle'],
    }),
  }),
});

export const {
  useGetVehiclesQuery,
  useGetInventoryFiltersQuery,
  useGetInventorySummaryQuery,
  useGetVehicleQuery,
} = inventoryApi;
