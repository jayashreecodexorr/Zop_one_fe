# Leads: the list

Mock: `src/mocks/handlers/static-leads.handlers.ts`. The backend does not have the filter names, `sort` keys,
`follow_up` counts and new fields below yet; it still takes `status_code`, `owner` and `source_id` with one value.

## `GET /leads`

Several values of one filter are sent with commas: `?status=working,attempted_1`. A lead passes when it has one of the
values of every filter that is sent.

| Query                  | Values                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `tab`                  | `all`, `mine`, `unread`, `appointments_today`, `in_showroom`, `be_back`              |
| `status`               | Codes of `GET /leads/statuses`. Junk leads only come when `junk_lead` is asked for   |
| `assigned_to`          | User ids or `unassigned`; the second salesperson counts too                          |
| `source`, `lead_type`  | Codes of `GET /leads/options`                                                        |
| `follow_up`            | `overdue`, `no_next_action`, `missed_appointment`                                    |
| `sort`                 | `last_activity`, `created_at`, `updated_at`, `name`, `owner`; `-` before it reverses |
| `journey`              | One step; only from a dashboard link                                                 |
| `inventory_vehicle_id` | One vehicle; only from the inventory                                                 |
| `page`, `limit`        | As in every list                                                                     |

Each lead also has `created_at`, `updated_at` (the last change or activity) and the fields in
`src/modules/pipelines/README.md`.

The settings icon above the list opens the settings (`SettingsDialog` of module `settings`) over it.

## `GET /leads/stats`

Adds `follow_up`: `{ overdue, no_next_action, missed_appointment }`, the counts in the Follow-up filter.

## Lead form (new and edit)

New fields of `POST /leads` and `PATCH /leads/:id` (mock only until the backend has them):

| Field                     | Value                                                 |
| ------------------------- | ----------------------------------------------------- |
| `pipeline_id`, `stage_id` | Without a choice the pipeline follows `purchase_type` |

`GET /leads/possible-match?phone=&email=` answers `{ id, name, matched_on }` (`phone` or `email`) or null.

## Saved filters

The menu and the endpoints are in the module `saved-filters` (list `leads`). A saved filter keeps the tab, the filter bar
and the sort. The page opens with all leads, also after a refresh; a link with its own filter wins.
