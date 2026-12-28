# Calls

Route `/calls`: today's KPIs, the call log (All, Inbound, Outbound, Missed) with Call back, and the panel of the call
going on (timer, mute, hold, transfer, notes, outcome, End). The phone button of the header opens the dialer.

## API contract

Types: `calls.types.ts`. The real calls go through Twilio (Integrations).

| Endpoint              | Data                                                                             |
| --------------------- | -------------------------------------------------------------------------------- |
| `GET /calls`          | query `filter`; returns `kpis`, `items` (`CallLog`) and the user's `active` call |
| `POST /calls`         | `StartCallDto` (`number`, `lead_id`); 409 while another call is going on         |
| `POST /calls/:id/end` | `EndCallDto` (`outcome`, `notes`)                                                |
