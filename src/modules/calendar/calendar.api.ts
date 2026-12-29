import { BY_LOCATION, baseApi } from '@/services/base-api';
import type {
  CalendarEvent,
  CalendarEventArgs,
  CalendarSettings,
  CreateCalendarEventDto,
  UpdateCalendarEventArgs,
} from './calendar.types';

const calendarApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCalendarSettings: build.query<CalendarSettings, void>({
      extraOptions: BY_LOCATION,
      query: () => '/calendar/settings',
    }),
    getCalendarEvents: build.query<CalendarEvent[], CalendarEventArgs>({
      extraOptions: BY_LOCATION,
      query: (params) => ({ url: '/calendar/events', params }),
      providesTags: ['CalendarEvent'],
    }),
    createCalendarEvent: build.mutation<CalendarEvent, CreateCalendarEventDto>({
      query: (body) => ({ url: '/calendar/events', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['CalendarEvent'] : []),
    }),
    updateCalendarEvent: build.mutation<CalendarEvent, UpdateCalendarEventArgs>({
      query: ({ id, body }) => ({
        url: `/calendar/events/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) => (result ? ['CalendarEvent'] : []),
    }),
    deleteCalendarEvent: build.mutation<null, string>({
      query: (id) => ({ url: `/calendar/events/${encodeURIComponent(id)}`, method: 'DELETE' }),
      invalidatesTags: (_result, error) => (error ? [] : ['CalendarEvent']),
    }),
  }),
});

export const {
  useGetCalendarSettingsQuery,
  useGetCalendarEventsQuery,
  useCreateCalendarEventMutation,
  useUpdateCalendarEventMutation,
  useDeleteCalendarEventMutation,
} = calendarApi;
