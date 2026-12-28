# Reports

Routes `/reports` (Sales), `/reports/sources`, `/reports/funnel`, `/reports/activity`. Filters: date range (this
month, last month) and salesperson (with `reports.team`); the location is the sidebar's. Export CSV saves the rows
of the open tab.

KPIs: Sold / target, Leads, Appointments, Show rate (shown of appointments), Close rate (sold of leads). Without
`reports.team` (Sales) every list has only the user's own row.

## API contract

Follows `?store_id`. Types: `reports.types.ts`.

| Endpoint       | Data                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `GET /reports` | query `range` (`this_month`, `last_month`), `owner_id`; returns `kpis`, `sales`, `funnel`, `sources`, `activity`, `salespeople` |

Sold comes from the deals and targets from Sales targets, so Reports, Home and Settings agree: Brampton this month
31 / 60, 248 leads, 96 appointments, show rate 67%, close rate 12.5%.
