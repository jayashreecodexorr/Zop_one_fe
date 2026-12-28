# Tasks

Routes `/tasks` (My Tasks) and `/tasks/team` (needs `leads.viewAll`). Groups: Overdue, Today, Upcoming, Done today,
with filters by type and due day, and the week's stats. Done asks "Action done, next step?" so a lead never stays
without a next step. Work My Queue shows with `bdcQueue.work`.

## API contract

Follows `?store_id`. Types: `tasks.types.ts`.

| Endpoint                   | Data                                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /tasks`               | query `view` (`mine`, `team`), `type`, `due`; returns `groups`, `tabs`, `completed_this_week`, `on_time_rate`; 403 for `team` without `leads.viewAll` |
| `POST /tasks/:id/complete` | body `{ next }` (`type`, `title`, `due_at`) or null; the next step becomes the lead's next action                                                     |
| `POST /tasks`              | `CreateTaskDto`: `lead_id`, `type`, `title`, `due_at`                                                                                                 |
