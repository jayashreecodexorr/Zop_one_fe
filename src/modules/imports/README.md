# Imports

One import for leads, customers and inventory: the same wizard (Upload → Map columns → Preview → Import), opened
with a type. Entry points: **Import leads** on Create Lead (`type=leads`) and **Import** on the inventory
(`/inventory/import`, `type=inventory`). Customers has no entry point yet; the type is in the contract.

Types: `imports.types.ts`. Mock: `src/mocks/data/imports.data.ts` and `src/mocks/handlers/imports.handlers.ts` (the
same sample sheet of the type for any file). **Built in the backend** (CSV only). Replaces `POST /inventory/import/preview`,
`POST /inventory/import` and `POST /leads/import`.

## Endpoints

| Endpoint                 | Contract                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /imports/preview`  | multipart: `type` (`leads`, `customers`, `inventory`) **before** `file` (CSV: comma, semicolon or tab; UTF-8; up to 5 MB; XLSX/XLS give 400 for now). Returns `ImportPreview`: `file_id`, `file_name`, `type`, `columns` (`source`, `sample`, guessed `field`), `rows` (the first ones), `total_rows`, `counts` (`new`, `update`, `skip`, `error`), `errors` (every error row: `row`, `message`). Nothing is saved; the file is kept under `file_id` |
| `POST /imports/validate` | `{ type, file_id, mapping }`: checks the rows again with the mapping of the user, nothing saved; same shape as the preview. The wizard calls it on Next of the mapping step                                                                                                                                                                                                                                                                          |
| `POST /imports`          | `ImportDto`: `type`, `file_id`, `mapping` (`source`, `field`; `skip` leaves a column out), `store_id` (leads only). Returns `ImportResult`: `created`, `updated`, `skipped` (repeats in the file), `failed` (error rows), `errors` (`row`, `message`)                                                                                                                                                                                                |

An unknown, used, other user's or other-type `file_id`: 422 LINK_EXPIRED "The file is no longer there; upload it again".

## Fields per type

| Type        | Fields                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Needed                                      |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `inventory` | `stock_number`, `vin`, `year`, `make`, `model_trim` (split into model and trim) or `model` + `trim`, `exterior_colour`, `condition`, `availability`, `odometer_km`, `advertised_price`, `special_price`, `odometer_unit` (miles are converted), `stock_date`, `sub_status`, `interior_colour`, `body_style`, `seats`, `doors`, `engine`, `displacement`, `transmission`, `drivetrain`, `fuel_type`, `photos` (links), `description`, `features`, `location` (read, not used: one location per dealership), `skip` | stock number, VIN, year, make, model, price |
| `leads`     | `full_name` (split into first and last; a "Name" column is guessed as it), `first_name`, `last_name`, `phone`, `email`, `source` (by label; unknown is website), `purchase_type` (unknown is cash), `vehicle` (stock number or VIN), `notes`, `skip`                                                                                                                                                                                                                                                              | a name, and a phone or an email             |
| `customers` | `full_name`, `first_name`, `last_name`, `phone`, `email`, `skip`                                                                                                                                                                                                                                                                                                                                                                                                                                                  | a name, and a phone or an email             |

## Rules

- **Results:** `new`, `update`, `skip` (a repeat inside the file: same phone/email, or same stock number for
  inventory; the first row wins, message "Same as row N; only the first one is used") and `error` (cannot be saved).
- **Leads:** same phone or email = same customer. If that customer has an open lead, it is updated (contact details
  filled in, notes pinned): `update`, no second lead. Otherwise a new lead for that customer: `new`.
- **Customers** match by phone (last 10 digits) or email (no case); **vehicles** by VIN or stock number.
- **Location (leads):** optional for a user with one location; with more it is required (400), and 403 when not
  theirs. The wizard asks for it when the user has more than one (the sidebar location first).
- **Permission:** leads and customers need `leads.create`; inventory needs `integrations.manage` (the inventory Import
  button and `/inventory/import` show only for it).
