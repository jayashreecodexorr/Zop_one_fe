# Quote

Route `/leads/:id/quote?vehicle=&version=`: the worksheet of one vehicle the lead wants. Without `vehicle` it opens the primary vehicle, without `version` the newest version. The Vehicles tab, Create Quote on the lead page, the Visit cards of Opportunities and Home's priorities open it. A demo lead has no worksheet; the page says so.

Left: price, tax, licensing, products and fees, trade-in, and the payment options of a finance deal. Right: what the customer sees, the PDF (print) and the status. Sending by SMS, email or WhatsApp is not built yet.

## Rules

- Every total comes from the backend. The page works nothing out: after a change it asks to save, and the status and the PDF wait until then.
- Only a draft changes. New version copies the latest version into a new draft; a version with a `deal_id` never changes.
- `NEXT_STATUSES` holds the steps a person can take. Approve needs `quotes.approve`. Presenting needs a tax and, for finance, a chosen payment option.
- The trade-in list has the Trade appraisals with an accepted offer. Its equity needs a verified payoff.
- A dealership starts without taxes: a user with `dealership.manage` adds one next to the Tax field. Products are a list of the dealership (`product`), so a new name is added while typing.

## Endpoints

Types: `quote.types.ts`.

| Endpoint                                 | Data                                                               |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `GET /vehicle-interests/:id/worksheets`  | `QuoteVersion[]`, the newest first                                 |
| `POST /vehicle-interests/:id/worksheets` | `{}`; version 1 with the price of the vehicle                      |
| `POST /worksheets/:id/versions`          | `{}`; a new draft; 409 while the latest is a draft                 |
| `PATCH /worksheet-versions/:id`          | `QuoteDto` with `row_version`; answers the version with its totals |
| `POST /worksheet-versions/:id/status`    | `{ status, response_notes? }`                                      |
| `GET`, `POST /tax-profiles`              | `TaxProfile`                                                       |
