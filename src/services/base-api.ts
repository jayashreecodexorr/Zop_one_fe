import {
  createApi,
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { ENV } from '@/shared/constants/env.constants';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import type {
  ApiError,
  ApiRequestError,
  ApiSuccess,
  EndpointOptions,
} from '@/shared/types/api.types';
import { isRecord } from '@/shared/utils/is-record';
import { endSessionOnPage } from '@/shared/utils/session-ended';
import { tokenRefreshed } from './token-refreshed';

const UNKNOWN_ERROR_CODE = 'UNKNOWN_ERROR';
const UNAUTHORIZED_STATUS = 401;
const SESSION_ENDED = 'SESSION_ENDED';
/** For a login, 401 means a wrong password and not an expired token. */
const LOGIN_ENDPOINT = 'login';

const isApiSuccess = (body: unknown): body is ApiSuccess<unknown> =>
  isRecord(body) && body.success === true && 'data' in body;

const isApiError = (body: unknown): body is ApiError =>
  isRecord(body) && body.success === false && isRecord(body.error);

const toRequestError = ({ status, data }: FetchBaseQueryError): ApiRequestError =>
  isApiError(data)
    ? {
        status,
        code: data.error.code,
        // A sentence in details tells more than the fixed message of the code
        message: typeof data.error.details === 'string' ? data.error.details : data.error.message,
      }
    : { status, code: UNKNOWN_ERROR_CODE, message: COMMON_TEXT.NETWORK_ERROR };

/** Read without RootState, because RootState itself depends on this file. */
const readAccessToken = (state: unknown): string | null =>
  isRecord(state) && isRecord(state.auth) && typeof state.auth.accessToken === 'string'
    ? state.auth.accessToken
    : null;

/** The chosen location; without it the backend answers for all the user's locations. */
const readLocationId = (state: unknown): string | null =>
  isRecord(state) && isRecord(state.workspace) && typeof state.workspace.location_id === 'string'
    ? state.workspace.location_id
    : null;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: ENV.API_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = readAccessToken(getState());
    if (token) headers.set('Authorization', `Bearer ${token}`);
  },
});

let refreshing: Promise<boolean> | null = null;

/** Gets a new access token with the refresh cookie. A refresh token works once, so calls share it. */
const refreshToken = (api: BaseQueryApi): Promise<boolean> => {
  refreshing ??= (async () => {
    const { data } = await rawBaseQuery({ url: '/auth/refresh', method: 'POST' }, api, {});
    const token = isApiSuccess(data) && isRecord(data.data) ? data.data.access_token : undefined;
    if (typeof token !== 'string') return false;
    api.dispatch(tokenRefreshed(token));
    return true;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

/**
 * Lists of the chosen location: the endpoint sends it as ?store_id. Without a chosen location
 * ("All locations") nothing is sent and the backend answers for all the user's locations.
 */
export const BY_LOCATION: EndpointOptions = { byLocation: true };

const withLocation = (args: string | FetchArgs, locationId: string): FetchArgs =>
  typeof args === 'string'
    ? { url: args, params: { store_id: locationId } }
    : { ...args, params: { ...args.params, store_id: locationId } };

/** Removes the { success, data } wrapper, so endpoints are typed with the data itself. */
const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  ApiRequestError,
  EndpointOptions
> = async (request, api, extraOptions = {}) => {
  const locationId = extraOptions.byLocation ? readLocationId(api.getState()) : null;
  const args = locationId ? withLocation(request, locationId) : request;
  let result = await rawBaseQuery(args, api, extraOptions);
  const body = result.error?.data;
  // An ended session stays ended: a new token would not help
  const isEnded = isApiError(body) && body.error.code === SESSION_ENDED;
  const isExpired =
    result.error?.status === UNAUTHORIZED_STATUS && !isEnded && api.endpoint !== LOGIN_ENDPOINT;
  if (isExpired && (await refreshToken(api))) {
    result = await rawBaseQuery(args, api, extraOptions);
  }
  const { data, error } = result;
  if (error) {
    const failed = toRequestError(error);
    // Disabled, or another role: nothing works until the user signs in again
    if (failed.code === SESSION_ENDED && api.endpoint !== LOGIN_ENDPOINT) {
      endSessionOnPage(failed.message);
    }
    return { error: failed };
  }
  if (isApiSuccess(data)) return { data: data.data };
  return { error: toRequestError({ status: 'CUSTOM_ERROR', data, error: UNKNOWN_ERROR_CODE }) };
};

/** Every module adds its endpoints with baseApi.injectEndpoints. */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: [
    'Lead',
    'ContactPreference',
    'Credit',
    'Lender',
    'Appraisal',
    'VehicleInterest',
    'Note',
    'LeadList',
    'Conversation',
    'Message',
    'Tenant',
    'City',
    'PlatformUser',
    'Vehicle',
    'Integration',
    'ApiKey',
    'Website',
    'WebsiteRequest',
    'Home',
    'Opportunity',
    'Deal',
    'Appointment',
    'CalendarEvent',
    'Task',
    'Queue',
    'Team',
    'Role',
    'Audit',
    'Chat',
    'Notification',
    'Call',
    'Report',
    'Quote',
    'TaxProfile',
    'ListColumns',
    'CustomValue',
    'Pipeline',
    'SavedFilter',
  ],
  endpoints: () => ({}),
});
