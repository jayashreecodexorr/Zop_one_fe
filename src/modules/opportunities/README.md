# Opportunities

Routes `/opportunities/mine`, `/opportunities/all` (needs `leads.viewAll`) and `/opportunities/lost`. `/opportunities`
opens All for users with `leads.viewAll` (Sales Manager, Owner) and My for everyone else. The sidebar has one
Opportunities item (no sub-menu); All, My and Lost are tabs on the page.
Open leads as a board, one column per journey step of the dealership (names and order from `stages`): Created →
Contacted → Appt. → Visit / Test Drive → Numbers, plus the steps it added. Sold is not a column; a lead
leaves the board with Mark as Sold (the deal goes to Deals) or Lost / Junk (it goes to the Lost tab).

Toolbar: Salesperson (All tab only), Lead Source, Vehicle text,
Days in stage, Board / List, Add Lead (`leads.create`). A card opens the lead; Mark as Sold (`leads.markSold`) opens
the dialog of the lead page. The location is the one of the sidebar switcher. Visit cards have Send Quote.

## Drag and drop

- Dropping on a step the dealership added (`is_manual`) marks it done: `PATCH /leads/:id` with
  `{ journey_step: { code, is_done: true } }` (`leads.update`). The card moves at once and goes back if the API refuses.
- Dropping on Appt. opens Book Appointment: booking moves the lead (`{ appointment: { starts_at, purpose } }`).
- Any other column is ticked by the work itself, so the card stays and a message says to do it on the lead.

## API contract

Both lists follow `?store_id` and reload when a lead changes (tags `Opportunity`, `LeadList`). Types:
`opportunities.types.ts`.

| Endpoint                  | Data                                                                                                                                                                                                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /opportunities`      | query `view` (`mine`, `all`), `owner`, `source_id`, `vehicle`, `min_days`; returns `stages` (`stage`, `label`, `is_manual`, `count` per column, with filters), `items` (`OpportunityCard`), `tabs` (`mine`, `all` or null without `leads.viewAll`, `lost`; no filters); 403 `FORBIDDEN` for `all` without `leads.viewAll` |
| `GET /opportunities/lost` | leads closed without a sale: `lead_id`, `name`, `vehicle`, `status_code` (`bought_elsewhere`, `junk_lead`), `reason` (the text typed when closing, or null; shown as —), `lost_at`, `owner`                                                                                                                               |
| `PATCH /leads/:id`        | body `{ journey_step }`; 403 without `leads.update`; 409 `INVALID_STATE` "This lead is closed; reopen it first" for a lost or junk lead, or for a step the work ticks; resets `days_in_stage` and writes a journey entry to the log                                                                                       |

Card fields: `is_hot` is the lead's flag (`is_flagged`); `quote_total` is always null for now (quotes are in the DMS).
Cards are sorted by the backend: appointments (by time), then overdue or missing next steps, hot leads, the rest; inside
one rank the longest in their stage first.

## Mock

`src/mocks/data/pipeline.data.ts` places the seeded leads so the numbers match Home: Devin 12 / 9 / 8 / 5 / 3 (37),
Brampton 142 open with 7 unassigned and 23 lost, Mississauga 57 (199 for all locations). The cards named in the brief
(James Brown, Raj Singh, …) are real leads. Home reads the same counts live, so a move on the board shows on Home.
