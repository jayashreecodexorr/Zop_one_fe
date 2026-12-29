# Calendar

Route `/calendar` (`appointments.view`), laid out like Google Calendar. Four types only
(`CALENDAR_EVENT_TYPES`): showroom visits, appointments, test drives and tasks.

- **Top:** Today, ‹ ›, the month (or both months), and Day / Week / Month / Schedule
  (Week first). Schedule lists two weeks from the chosen day.
- **Left:** + Create, the small month (a click opens that week), My calendars (unticking hides a type) and the legend.
- **Grid:** 8 AM to 9 PM, 56px an hour. It grows only when an event or the time now is outside. It opens near the
  time now. Closed days are striped; holidays and tasks without a time stand in the "All day" row.
- **Overlap:** `layout-events.ts` packs events into columns; a free place goes to the next event. More than three
  columns become two and a "+N more" chip.
- A click on an event opens its popover: edit, delete, state, open lead, check in, reschedule, mark done.

A sales rep gets only their own events from the API; reception sees everyone's bookings. Weeks start on Sunday.

## Data

Mock API (`src/mocks/data/calendar.data.ts`), built around the real today: 3 days back to 10 days ahead.

- `GET /calendar/settings`: `{ timeZone, closedWeekdays, holidays, salespeople }`
- `GET /calendar/events?from&to&owner`: `CalendarEvent[]`; `from` and `to` are UTC moments
- `POST /calendar/events`, `PATCH /calendar/events/:id`, `DELETE /calendar/events/:id`

Times are saved in UTC and shown in the time zone of the location (`shared/utils/time-zone.ts`), not of the browser.
A booking moved to another time is Not confirmed again. The list is separate from the demo data of `/appointments`
and `/tasks`, so a change here does not show there yet.
