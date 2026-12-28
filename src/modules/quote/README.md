# Quote

Route `/leads/:id/quote`, opened by Send Quote on the lead page, on Visit cards of Opportunities and from Home's
priorities. Left: vehicle, price (price, admin fee, discount, HST), trade-in, finance (down payment, term, rate,
frequency). Right: what the customer gets, the channel (SMS, Email, WhatsApp), Save draft, Download PDF (print) and
Send quote. Sending moves the lead to Numbers and puts the total on its card.

## Maths

`quote.utils.ts` (`calculateQuote`, tested in `quote.utils.test.ts`, run `npm test`):

- taxable = price + admin fee − discount − trade-in (never below 0); tax = taxable × HST; total = taxable + tax
- payment = monthly payment of (total − down payment) at rate / 12 over the term, then × 12 / 26 for bi-weekly or
  × 12 / 52 for weekly
- 2024 Honda Civic EX: 27,995 + 699 − 500 − 12,000 = 16,194; HST 2,105.22; total 18,299.22; $148.92 bi-weekly

## API contract

Types: `quote.types.ts`.

| Endpoint                     | Data                                                                        |
| ---------------------------- | --------------------------------------------------------------------------- |
| `GET /leads/:id/quote`       | `Quote`: the saved draft, or a new one from the lead's first vehicle        |
| `PUT /leads/:id/quote`       | `QuoteInput`; saves the draft                                               |
| `POST /leads/:id/quote/send` | `SendQuoteDto`: `channel`, `input`; saves, sends, moves the lead to Numbers |
