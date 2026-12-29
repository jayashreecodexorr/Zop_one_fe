# Deals

Routes `/deals` (open deals as a board), `/deals/delivered` and `/deals/cancelled`. `/deals?stage=deposit` marks a
column; Home's "Collect pending deposits" opens it. Deals are made in the DMS when a lead is marked as sold; the
number (`D-10482`) is ZOP's.

Board columns: Deposit → In finance → Prep → Ready. KPI strip: sold this month, pending delivery, in finance,
delivered this month, last ZOP sync with Refresh. Collect deposit and Mark Delivered need `leads.markSold`.
Without `leads.viewAll` the user sees only their own deals.

## API contract

Follows `?store_id`. Types: `deals.types.ts`.

| Endpoint                  | Data                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `GET /deals`              | query `status` (`open`, `delivered`, `cancelled`); returns `kpis`, `stages`, `items` (`Deal`), `tabs`, `last_sync_at` |
| `POST /deals/:id/deposit` | marks the deposit paid; the deal moves to In finance, or to Prep when paid in cash                                    |
| `POST /deals/:id/deliver` | only from Ready (409 `INVALID_STATE` otherwise); the deal is delivered today                                          |
| `POST /deals/sync`        | pulls the deals from the DMS now                                                                                      |

## Mock

`src/mocks/data/deals.data.ts`: 6 open deals of Devin (the brief's), and delivered deals so Brampton has 31 sold this
month (Devin 8, Laura 11, Vivek 7, Sam 5) and Mississauga 12. Home, Reports and Sales targets count the same deals.
