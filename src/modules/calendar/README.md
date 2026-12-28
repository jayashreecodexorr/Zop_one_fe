# Calendar

Route `/calendar` (`appointments.view`), laid out like Google Calendar:

- **Top:** Today, ‹ ›, the month (or the day), search (customer or title) and Day / Week / Month (Week first).
- **Left:** + Create (Appointment opens the lead picker to book, Task opens Add Task), the small month (a click opens
  that day), Everyone / one salesperson (only with `leads.viewAll`) and My calendars: Appointments, Test drives,
  Tasks, each with its colour; unticking hides that kind.
- **Grid:** Day and Week have the hours (opens at 8 AM), overlapping entries side by side and a red line at the time
  now. Month shows six weeks; a day lists three entries and "+N more", which opens that day.
- A click on an appointment or test drive opens the appointment card (confirm, check in, reschedule, …); on a task,
  its card (open lead, mark done).

Without `leads.viewAll` the user sees only their own appointments and tasks. Weeks start on Sunday.

## Data

No API of its own yet: it reads `GET /appointments` (`from`, `to`, `owner`) and `GET /tasks` (`view`, `owner`) and
puts them together in `calendar.utils.ts`. A test drive is an appointment of type `test_drive`.
