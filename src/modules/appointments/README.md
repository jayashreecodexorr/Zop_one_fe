# Appointments

Route `/appointments` (`?type=test_drive` filters by type; Home's "Log Test Drive" opens it). One list of the week's
appointments (‹ week ›, This week, Salesperson, Type), with Add walk-in and Book Appointment. There is no calendar or
showroom board here: the Calendar page (`src/modules/calendar`) shows appointments on a calendar.

An appointment opens a card with Confirm, Check in, Reschedule, No show, Cancel, Check out, and links to the lead or
deal. Check in, no show, reschedule and confirm live here and not in Next Action. Add walk-in needs `leads.create`
and makes a lead that is checked in at once (the Receptionist adds walk-ins without the Leads page).

## API contract

Follows `?store_id`; everyone sees the calendar of the whole location. Types: `appointments.types.ts`.

| Endpoint                  | Data                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| `GET /appointments`       | query `from`, `to` (days), `owner`, `type`; returns `items` (`Appointment`) and `salespeople` |
| `POST /showroom/walk-ins` | `WalkInDto` (`name`, `phone`, `vehicle`, `owner_id`); makes the lead, checked in              |

Appointment actions use `PATCH /leads/:id` (`appointment`, `appointment_status`, `showroom`).
Deliveries come from open deals.
