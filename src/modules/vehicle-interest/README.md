# Vehicle interest

The Vehicles tab of a lead. It shows one card per vehicle the customer wants; the star marks the primary vehicle. The vehicle you pick shows its photos and stock details, the customer's interest in it and the test drive. The worksheet and quotes for it are on the right. The types live in `vehicle-interest.types.ts`. The codes come from the field dictionary: `vehicle_interest` and `test_drive` on pages 21-22, and worksheets on pages 22-26.

The inbox keeps its short vehicle list (`leads/components/detail/vehicles-tab.tsx`). Adding or removing a vehicle still goes through the lead edit page (`PATCH /leads/:id` `vehicles`).

## Endpoints

A real lead uses the backend; a demo lead uses the mock. The GET and every change answer with all vehicles of the lead (`InterestVehicle[]`). The global `?store_id` applies to all of them.

| Method | Path                                 | Body                | Notes                                                                                                                                      |
| ------ | ------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/leads/:id/vehicle-interests`       | —                   | `InterestVehicle[]`, the primary first; it follows the lead's `vehicles`                                                                   |
| PATCH  | `/vehicle-interests/:id`             | `UpdateInterestDto` | `is_primary: true` unsets the others and moves the vehicle first on the lead                                                               |
| POST   | `/vehicle-interests/:id/test-drives` | `{ scheduled_at }`  | `scheduled_at` is an ISO date-time with its time zone; adds a `booked` drive with the current user; the status becomes `test_drive_booked` |

`status: not_interested` needs `end_reason` (400). `interest_level` is null until assessed.

Changes need `leads.update` (403). A lead outside the user's view → 404.

## From other records

- `inventory`, `vin` and `photos` come from the inventory vehicle. They are null or empty when the vehicle is not in stock.
- Interior, transmission and drivetrain come from `spec` of `GET /inventory/:id`; a dash shows until the DMS sends them.
- `test_drives` has one row per visit, newest first. The panel shows the latest drive, plus the feedback and date of the latest completed one.
- `worksheets` are the versions of the deal worksheet, newest first. Each version has its lines, the amount financed and the payment (amount, frequency, APR, term); these are null until a payment option is chosen. The Quote page is not connected to the backend worksheets yet.
- `trade_in` is the appraisal whose equity the worksheet uses (`reference`, `status_code` from Appraisals).
- `notes_count`, `documents_count` and `activity_count` are counts for the links at the bottom of the tab.
