# Opportunities

Routes `/opportunities/mine`, `/opportunities/all` (needs `leads.viewAll`) and `/opportunities/lost`. `/opportunities`
opens All for users with `leads.viewAll` (Sales Manager, Owner) and My for everyone else. The sidebar has one
Opportunities item (no sub-menu); All, My and Lost are tabs on the page.
Open leads as a board: New → Contacted → Appt. Set → Visit / Test Drive → Numbers. Sold is not a column; a lead
leaves the board with Mark as Sold (the deal goes to Deals) or Lost / Junk (it goes to the Lost tab).

Toolbar: Salesperson (All tab only), Lead Source, Vehicle text,
Days in stage, Board / List, Add Lead (`leads.create`). A card opens the lead; Mark as Sold (`leads.markSold`) opens
the dialog of the lead page. The location is the one of the sidebar switcher. Visit cards have Send Quote.

## Drag and drop

- The card moves at once (`PATCH /leads/:id` with `{ journey_stage }`) and goes back if the API refuses. Column
  → stage: New `created`, Contacted `contacted`, Appt. Set `appointment`, Visit / Test Drive `visit`, Numbers
  `numbers`.
- A card moves to any column, forward or back, with `leads.update` (Edit and work leads); there is no separate
  permission for moving back.
- Dropping on Appt. Set opens Book Appointment instead: booking moves the lead (`PATCH /leads/:id` with
  `{ appointment: { starts_at, purpose } }`, optionally with `journey_stage: 'appointment'`).

## API contract

Both lists follow `?store_id` and reload when a lead changes (tags `Opportunity`, `LeadList`). Types:
`opportunities.types.ts`.

| Endpoint                  | Data                                                                                                                                                                                                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /opportunities`      | query `view` (`mine`, `all`), `owner`, `source`, `vehicle`, `min_days`; returns `stages` (count per column, with filters), `items` (`OpportunityCard`), `tabs` (`mine`, `all` or null without `leads.viewAll`, `lost`; no filters); 403 `FORBIDDEN` for `all` without `leads.viewAll`         |
| `GET /opportunities/lost` | lost and junk leads: `lead_id`, `name`, `vehicle`, `status` (`lost`, `junk`), `reason` (the text typed when closing, or null; shown as —), `lost_at`, `owner`                                                                                                                                 |
| `PATCH /leads/:id`        | body `{ journey_stage }`; 403 without `leads.update`; 409 `INVALID_STATE` "This lead is closed; reopen it first" for a lost or junk lead, "No appointment is booked" for `appointment` without one (booked or in the same body); resets `days_in_stage` and writes a journey entry to the log |

Card fields: `is_hot` is the lead's flag (`is_flagged`); `quote_total` is always null for now (quotes are in the DMS).
Cards are sorted by the backend: appointments (by time), then overdue or missing next steps, hot leads, the rest; inside
one rank the longest in their stage first.

## Mock

`src/mocks/data/pipeline.data.ts` places the seeded leads so the numbers match Home: Devin 12 / 9 / 8 / 5 / 3 (37),
Brampton 142 open with 7 unassigned and 23 lost, Mississauga 57 (199 for all locations). The cards named in the brief
(James Brown, Raj Singh, …) are real leads. Home reads the same counts live, so a move on the board shows on Home.
