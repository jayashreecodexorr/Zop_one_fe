import { baseApi } from '@/services/base-api';
import type { CustomerDetail, CustomerList, CustomerListArgs } from './customers.types';

const customersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCustomers: build.query<CustomerList, CustomerListArgs>({
      query: (params) => ({ url: '/customers', params }),
      // A new lead can add a customer
      providesTags: ['LeadList'],
    }),
    getCustomer: build.query<CustomerDetail, string>({
      query: (id) => `/customers/${encodeURIComponent(id)}`,
      providesTags: ['LeadList'],
    }),
  }),
});

export const { useGetCustomersQuery, useGetCustomerQuery } = customersApi;
