# Home

Route `/dashboard`. One page, two views:

- **Team view** for users with the permission `reports.team` (Sales Manager, Owner): `GET /home/team`.
- **Own view** for everyone else who may open Home (`dashboard.view`): `GET /home/sales`.

BDC lands on `/bdc-queue` and Receptionist on `/appointments`, because they lack `dashboard.view`.
The page picks the view by permission, never by role name.

## API contract

Both endpoints follow the location of the switcher (`?store_id`; none = all the user's locations) and
are reloaded when it changes or a lead changes (tags `Home`, `LeadList`, `Deal`, `Target`, `Task`, `Queue`). Types: `home.types.ts`.

| Endpoint          | Data                                                                                                                                                                                                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /home/sales` | `kpis` (sold, sold_target, opportunities, opportunities_change %, appointments_today, test_drives_today, in_finance, pending_delivery), `action_plan` (overdue, newLeads, confirmAppointments, noNextAction, pendingDeposits, queue), `schedule`, `priorities` (signal + action), `opportunity_pipeline`, `deal_pipeline` |
| `GET /home/team`  | `kpis` (sold, sold_target, open_opportunities, unassigned_leads, appointments_today, in_showroom, pending_delivery), `leaderboard`, `unassigned` (open leads without owner), `attention` (overdue, noNextAction, unconfirmedToday, numbersStale), pipelines; 403 `FORBIDDEN` without `reports.team`                       |

Assign on an unassigned lead uses `PATCH /leads/:id` with `owner_id` and `bdc_ids`, the same as Reassign on the lead page.

## Links

Each count opens the leads list with the same filter (`follow_up`, `tab`, `journey`, and `owner` = the user for the
own view). Work My Queue opens `/bdc-queue`; Collect pending deposits opens `/deals?stage=deposit`. Send Quote of a priority opens the quote.

## Mock

`src/mocks/data/home.data.ts` counts live from the same mock data as the other pages: sold and pending delivery from
the deals, targets from Sales targets, appointments from the calendar, overdue from the tasks, the queue from the BDC
queue and the pipeline from the board. So Home, Opportunities, Deals, Reports and Sales targets show the same numbers
(Devin 8 / 20, Brampton 31 / 60, all locations 43 / 84).
